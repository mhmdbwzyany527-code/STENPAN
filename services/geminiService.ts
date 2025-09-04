import { GoogleGenAI, Chat, Type, Content } from '@google/genai';
import { AI_PERSONALITIES } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });


export const createChatSession = (systemInstructionOverride?: string, history?: Content[]): Chat => {
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: history,
    config: {
      systemInstruction: systemInstructionOverride || AI_PERSONALITIES.default,
    },
  });
  return chat;
};

export const generateTitle = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a very short, concise title (maximum 5 words) for the following user prompt. Respond only with the title itself, and nothing else. The title should be in the same language as the prompt. PROMPT: "${prompt}"`,
      config: { thinkingConfig: { thinkingBudget: 0 } },
    });
    // Clean up response: trim whitespace and remove potential quotation marks
    return response.text.trim().replace(/^"|"$/g, '');
  } catch (error) {
    console.error("Failed to generate title:", error);
    // Fallback to a title based on the first few words
    const words = prompt.trim().split(/\s+/);
    let fallbackTitle = words.slice(0, 5).join(' ');
    if (fallbackTitle.length > 35) {
      fallbackTitle = `${fallbackTitle.substring(0, 32)}...`;
    } else if (words.length > 5) {
      fallbackTitle = `${fallbackTitle}...`;
    }
    return fallbackTitle || 'New Chat'; // Return a default if prompt is empty
  }
};

export const generateImages = async (
    prompt: string,
    numberOfImages: number,
    aspectRatio: '1:1' | '16:9' | '9:16'
  ): Promise<string[]> => {
    try {
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
          numberOfImages,
          outputMimeType: 'image/jpeg',
          aspectRatio,
        },
      });
  
      return response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
    } catch (error) {
      console.error("Failed to generate images:", error);
      if (error instanceof Error) {
          throw new Error(`Image generation failed: ${error.message}`);
      }
      throw new Error("An unknown error occurred during image generation.");
    }
  };

export const generateVideo = async (
    prompt: string,
    image: { b64: string; mimeType: string } | null
  ): Promise<string> => { // Returns the download URI
    try {
      // The type definitions for generateVideos are not fully fleshed out in the SDK yet,
      // so we use `any` to avoid TypeScript errors for the `image` parameter.
      const generateVideosParams: any = {
        model: 'veo-2.0-generate-001',
        prompt,
        config: {
            numberOfVideos: 1,
        }
      };
  
      if (image) {
        generateVideosParams.image = {
            imageBytes: image.b64.split(',')[1],
            mimeType: image.mimeType,
        };
      }
  
      let operation = await ai.models.generateVideos(generateVideosParams);
  
      // Poll for the result
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // wait 10 seconds
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }
  
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  
      if (!downloadLink) {
        throw new Error("Video generation completed, but no download link was provided.");
      }
  
      return downloadLink;
  
    } catch (error) {
      console.error("Failed to generate video:", error);
      if (error instanceof Error) {
        throw new Error(`Video generation failed: ${error.message}`);
      }
      throw new Error("An unknown error occurred during video generation.");
    }
  };
  
export const generateWebApp = async (prompt: string): Promise<{ html: string, css: string, javascript: string }> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `User requirement: "${prompt}"`,
            config: {
                systemInstruction: `You are an expert web developer specializing in creating modern, responsive, and accessible single-page web applications. Your task is to generate a complete web application based on the user's requirements.
You MUST provide the HTML, CSS, and JavaScript code as separate strings in a JSON object.
- The HTML should be the body content only, without \`<html>\`, \`<head>\`, or \`<body>\` tags. It must be semantically correct.
- The CSS should be complete and ready for a \`<style>\` tag. It must create a visually appealing, responsive layout that works on both mobile and desktop screens.
- The JavaScript should be complete and ready for a \`<script>\` tag. It must be functional, efficient, and free of errors.
The final code must be self-contained and not require external libraries unless explicitly asked.`,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        html: {
                            type: Type.STRING,
                            description: 'The HTML body content for the web application.',
                        },
                        css: {
                            type: Type.STRING,
                            description: 'The CSS styles for the web application.',
                        },
                        javascript: {
                            type: Type.STRING,
                            description: 'The JavaScript logic for the web application.',
                        },
                    },
                    required: ["html", "css", "javascript"],
                },
            },
        });

        const jsonString = response.text.trim();
        const parsedJson = JSON.parse(jsonString);

        if (typeof parsedJson.html === 'string' && typeof parsedJson.css === 'string' && typeof parsedJson.javascript === 'string') {
            return parsedJson;
        } else {
            throw new Error("AI response did not match the expected format.");
        }
    } catch (error) {
        console.error("Failed to generate web app:", error);
        if (error instanceof Error) {
            throw new Error(`Web app generation failed: ${error.message}`);
        }
        throw new Error("An unknown error occurred during web app generation.");
    }
};

export const generateSmartReplies = async (lastMessage: string): Promise<string[]> => {
    if (!lastMessage.trim()) {
        return [];
    }
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Based on this message: "${lastMessage}", generate exactly three short, relevant, and diverse reply suggestions for the user. Keep each reply under 5 words. Respond with a JSON array of strings, like ["That's interesting!", "Tell me more.", "How does that work?"]. Do not include any other text or markdown.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          thinkingConfig: { thinkingBudget: 0 },
        },
      });
  
      const jsonString = response.text.trim();
      const replies = JSON.parse(jsonString);
      
      if (Array.isArray(replies) && replies.every(item => typeof item === 'string')) {
        return replies.slice(0, 3);
      }
      return [];
    } catch (error) {
      console.error("Failed to generate smart replies:", error);
      return []; // Return empty array on failure
    }
  };