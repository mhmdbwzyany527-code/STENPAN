import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { generateVideo } from '../services/geminiService';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, DownloadIcon, VideoIcon, TrashIcon, ImageIcon } from './icons';

interface TextToVideoGeneratorProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
}

const LoadingState: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center text-center h-full" role="status" aria-live="polite">
    <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-gemini-link-blue" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <p className="mt-4 text-lg">{message}</p>
  </div>
);

export const TextToVideoGenerator: React.FC<TextToVideoGeneratorProps> = ({ isOpen, language, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<{ b64: string; mimeType: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadingIntervalRef = useRef<number | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);
  
  const uiText = UI_TEXT[language];

  const loadingMessages = [
    uiText.generatingVideo,
    uiText.generatingVideoMessage1,
    uiText.generatingVideoMessage2,
    uiText.generatingVideoMessage3,
  ];

  useEffect(() => {
    if (!isOpen) {
        if (generatedVideoUrl) URL.revokeObjectURL(generatedVideoUrl);
        if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current);
        setPrompt('');
        setSourceImage(null);
        setIsLoading(false);
        setError(null);
        setGeneratedVideoUrl(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      setError(null);
    };
    reader.onerror = () => {
      setError('Failed to read the image file.');
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };
  
  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    if (generatedVideoUrl) {
        URL.revokeObjectURL(generatedVideoUrl);
    }
    setGeneratedVideoUrl(null);
    setLoadingMessage(loadingMessages[0]);

    let messageIndex = 0;
    loadingIntervalRef.current = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[messageIndex]);
    }, 5000);

    try {
      const downloadLink = await generateVideo(prompt, sourceImage);
      
      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch video file: ${response.statusText}`);
      }
      const videoBlob = await response.blob();
      const objectUrl = URL.createObjectURL(videoBlob);
      setGeneratedVideoUrl(objectUrl);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
      }
    }
  };

  const handleDownload = () => {
    if (!generatedVideoUrl) return;
    const link = document.createElement('a');
    link.href = generatedVideoUrl;
    link.download = 'generated_video.mp4';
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
      aria-labelledby="video-generator-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-5xl h-[90vh] flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 id="video-generator-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.textToVideoGeneratorTitle}</h2>
          <button onClick={onClose} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors" aria-label="Close">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow flex flex-col md:flex-row gap-6 overflow-hidden">
          {/* Controls */}
          <div className="w-full md:w-1/3 flex flex-col gap-4 flex-shrink-0">
            <div>
              <label htmlFor="video-prompt" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.videoPromptPlaceholder}</label>
              <textarea
                id="video-prompt"
                rows={8}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={uiText.videoPromptPlaceholder}
                className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
              />
            </div>
            
            <div className="w-full h-40 bg-gemini-light-blue rounded-lg flex items-center justify-center p-2 relative">
                {sourceImage ? (
                    <>
                        <img src={sourceImage.b64} alt="Preview" className="max-h-full max-w-full object-contain rounded-md" />
                        <button 
                            onClick={() => setSourceImage(null)}
                            className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white hover:bg-black/70"
                            aria-label={uiText.removeImage}
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </>
                ) : (
                    <div className="text-center text-gemini-icon-gray">
                        <ImageIcon className="w-12 h-12 mx-auto mb-2" />
                        <button onClick={() => fileInputRef.current?.click()} className="text-sm text-gemini-link-blue hover:underline">
                            {uiText.uploadOptionalImage}
                        </button>
                    </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="w-full mt-auto p-3 rounded-lg text-lg font-semibold transition-colors duration-200
                         disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                         bg-gemini-link-blue text-gemini-dark-blue hover:bg-opacity-80"
            >
              {isLoading ? uiText.generatingVideo : uiText.generateVideo}
            </button>
          </div>

          {/* Video Display */}
          <div className="w-full md:w-2/3 bg-gemini-dark-blue rounded-lg p-4 overflow-y-auto flex items-center justify-center relative">
            {isLoading ? (
              <LoadingState message={loadingMessage} />
            ) : error ? (
              <div className="text-red-400 text-center p-4" role="alert">{error}</div>
            ) : generatedVideoUrl ? (
                <>
                    <video
                        key={generatedVideoUrl}
                        controls
                        autoPlay
                        loop
                        className="max-w-full max-h-full object-contain"
                        title={prompt || 'Generated video'}
                    >
                        <source src={generatedVideoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                    <button
                        onClick={handleDownload}
                        className="absolute top-4 right-4 p-3 rounded-full bg-white/20 text-white opacity-80 hover:opacity-100 transition-opacity backdrop-blur-sm"
                        aria-label={uiText.downloadVideo}
                    >
                        <DownloadIcon className="w-6 h-6" />
                    </button>
              </>
            ) : (
                <div className="text-center text-gemini-icon-gray">
                    <VideoIcon className="w-24 h-24 mx-auto text-gemini-light-blue" />
                    <p className="mt-4">Your generated video will appear here.</p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};