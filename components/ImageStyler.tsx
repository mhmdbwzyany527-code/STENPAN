import React, { useState, useEffect, useMemo, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, DownloadIcon, ImageIcon } from './icons';

interface ImageStylerProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
}

type Style = 'style_anime' | 'style_cartoon_3d' | 'style_cartoon_2d' | 'style_realistic';

const stylePrompts: Record<Style, string> = {
    'style_anime': 'Redraw this image in a vibrant Japanese anime style.',
    'style_cartoon_3d': 'Recreate this image as a 3D animated cartoon, like a modern animated movie.',
    'style_cartoon_2d': 'Transform this image into a classic 2D cartoon style.',
    'style_realistic': 'Enhance this image to make it look more realistic and detailed with sharp focus.'
};

const LoadingState: React.FC<{message: string}> = ({message}) => (
    <div className="flex flex-col items-center justify-center text-center h-full" role="status" aria-live="polite">
        <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-gemini-link-blue" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-lg">{message}</p>
    </div>
);


export const ImageStyler: React.FC<ImageStylerProps> = ({ isOpen, language, onClose }) => {
    const [sourceImage, setSourceImage] = useState<{b64: string, mimeType: string} | null>(null);
    const [styledImage, setStyledImage] = useState<string | null>(null);
    const [selectedStyle, setSelectedStyle] = useState<Style>('style_anime');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState('');
    const loadingIntervalRef = useRef<number | null>(null);
    const modalRef = useRef<HTMLDivElement>(null);
    useModalFocus(modalRef, isOpen, onClose);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uiText = UI_TEXT[language];
    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY }), []);

    useEffect(() => {
        if (!isOpen) {
            // Reset state when closing
            setSourceImage(null);
            setStyledImage(null);
            setIsLoading(false);
            setError(null);
            if (loadingIntervalRef.current) {
                clearInterval(loadingIntervalRef.current);
            }
        }
    }, [isOpen]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.size > 4 * 1024 * 1024) {
            setError('File is too large. Max size is 4MB.');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setSourceImage({ b64: reader.result as string, mimeType: file.type });
            setStyledImage(null); // Clear previous result
            setError(null);
        };
        reader.onerror = () => {
            setError('Failed to read the image file.');
        };
        reader.readAsDataURL(file);
        event.target.value = ''; // Reset file input
    };

    const handleStylize = async () => {
        if (!sourceImage || isLoading) return;

        setIsLoading(true);
        setError(null);
        setStyledImage(null);

        const loadingMessages = [
            uiText.stylizingImage,
            uiText.stylizingImageMessage1,
            uiText.stylizingImageMessage2,
            uiText.stylizingImageMessage3,
        ];
        setLoadingMessage(loadingMessages[0]);

        let messageIndex = 0;
        loadingIntervalRef.current = window.setInterval(() => {
            messageIndex = (messageIndex + 1) % loadingMessages.length;
            setLoadingMessage(loadingMessages[messageIndex]);
        }, 3000);

        try {
            const promptText = stylePrompts[selectedStyle];
            const imagePart = {
                inlineData: {
                    data: sourceImage.b64.split(',')[1],
                    mimeType: sourceImage.mimeType,
                },
            };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: { parts: [imagePart, { text: promptText }] },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });
            
            let foundImage = false;
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes = part.inlineData.data;
                    const mimeType = part.inlineData.mimeType;
                    const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
                    setStyledImage(imageUrl);
                    foundImage = true;
                    break;
                }
            }

            if (!foundImage) {
                throw new Error("The AI did not return an image. Please try again.");
            }

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unexpected error occurred while styling the image.');
        } finally {
            setIsLoading(false);
            if (loadingIntervalRef.current) {
                clearInterval(loadingIntervalRef.current);
            }
        }
    };

    const handleDownload = () => {
        if (!styledImage) return;
        const link = document.createElement('a');
        link.href = styledImage;
        link.download = `styled_image_${selectedStyle}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
            aria-modal="true"
            role="dialog"
            aria-labelledby="image-styler-title"
            onClick={onClose}
        >
            <div
                ref={modalRef}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="bg-gemini-mid-blue w-full max-w-5xl h-[90vh] flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6 flex-shrink-0">
                    <h2 id="image-styler-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.imageStylerTitle}</h2>
                    <button onClick={onClose} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors" aria-label="Close">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-grow bg-gemini-dark-blue rounded-lg p-4 overflow-y-auto flex items-center justify-center">
                    {isLoading ? (
                        <LoadingState message={loadingMessage} />
                    ) : error ? (
                        <div className="text-red-400 text-center" role="alert">{error}</div>
                    ) : styledImage && sourceImage ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full">
                            <div className="flex flex-col items-center">
                                <h3 className="text-lg font-semibold mb-2">{uiText.original}</h3>
                                <img src={sourceImage.b64} alt={uiText.original} className="object-contain w-full h-full max-h-[60vh] rounded-md" />
                            </div>
                            <div className="flex flex-col items-center relative group">
                                <h3 className="text-lg font-semibold mb-2">{uiText.styled}</h3>
                                <img src={styledImage} alt={uiText.styled} className="object-contain w-full h-full max-h-[60vh] rounded-md" />
                                <button onClick={handleDownload} className="absolute top-10 right-2 p-2 rounded-full bg-white/20 text-white backdrop-blur-sm hover:bg-white/30 opacity-0 group-hover:opacity-100 focus:opacity-100" aria-label={uiText.downloadStyledImage}>
                                    <DownloadIcon className="w-6 h-6" />
                                </button>
                            </div>
                        </div>
                    ) : sourceImage ? (
                         <img src={sourceImage.b64} alt="Uploaded preview" className="object-contain w-full h-full max-h-[70vh] rounded-md" />
                    ) : (
                        <div className="text-center text-gemini-icon-gray">
                            <ImageIcon className="w-24 h-24 mx-auto text-gemini-light-blue" />
                            <p className="mt-4 text-lg">{uiText.uploadImagePrompt}</p>
                            <button onClick={() => fileInputRef.current?.click()} className="mt-4 px-6 py-2 rounded-full bg-gemini-link-blue text-gemini-dark-blue font-semibold hover:bg-opacity-80">
                                Upload Image
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex-shrink-0 flex flex-col md:flex-row items-center gap-4">
                    <div className="w-full md:w-auto">
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="w-full md:w-auto px-6 py-2 rounded-full bg-gemini-light-blue text-gemini-text-gray font-semibold hover:bg-opacity-80">
                           {sourceImage ? 'Change Image' : 'Upload Image'}
                        </button>
                    </div>

                    <fieldset className="flex-grow flex items-center justify-center gap-2 sm:gap-4 flex-wrap">
                        <legend className="visually-hidden">{uiText.selectStyle}</legend>
                        {Object.keys(stylePrompts).map((styleKey) => (
                           <label key={styleKey} className="flex items-center gap-2 cursor-pointer">
                               <input 
                                   type="radio"
                                   name="style"
                                   value={styleKey}
                                   checked={selectedStyle === styleKey}
                                   onChange={() => setSelectedStyle(styleKey as Style)}
                                   className="form-radio h-4 w-4 text-gemini-link-blue bg-gemini-light-blue border-gemini-icon-gray focus:ring-gemini-link-blue"
                               />
                               <span className="text-sm font-medium">{uiText[styleKey as Style]}</span>
                           </label>
                        ))}
                    </fieldset>

                    <button onClick={handleStylize} disabled={!sourceImage || isLoading} className="w-full md:w-auto px-8 py-2 rounded-full bg-gemini-link-blue text-gemini-dark-blue font-bold disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed">
                        {uiText.stylize}
                    </button>
                </div>
            </div>
        </div>
    );
};