import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { generateImages } from '../services/geminiService';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, DownloadIcon } from './icons';

interface ImageGeneratorProps {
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

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({ isOpen, language, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [numImages, setNumImages] = useState<number>(1);
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16'>('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  const loadingIntervalRef = useRef<number | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);

  const uiText = UI_TEXT[language];

  useEffect(() => {
    if (!isOpen) {
        if (loadingIntervalRef.current) {
            clearInterval(loadingIntervalRef.current);
        }
        // Reset state on close
        setPrompt('');
        setNumImages(1);
        setAspectRatio('1:1');
        setIsLoading(false);
        setError(null);
        setGeneratedImages([]);
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    const loadingMessages = [
        uiText.generatingImages,
        uiText.generatingImagesMessage1,
        uiText.generatingImagesMessage2,
        uiText.generatingImagesMessage3,
    ];
    setLoadingMessage(loadingMessages[0]);

    let messageIndex = 0;
    loadingIntervalRef.current = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[messageIndex]);
    }, 3000);

    try {
      const images = await generateImages(prompt, numImages, aspectRatio);
      setGeneratedImages(images);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
      }
    }
  };

  const handleDownload = (base64Image: string, index: number) => {
    const link = document.createElement('a');
    link.href = base64Image;
    const safePrompt = prompt.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_') || 'generated_image';
    link.download = `${safePrompt}_${index + 1}.jpeg`;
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
      aria-labelledby="image-generator-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-5xl h-[90vh] flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 id="image-generator-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.imageGeneratorTitle}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors"
            aria-label="Close"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow flex flex-col md:flex-row gap-6 overflow-hidden">
          {/* Controls */}
          <div className="w-full md:w-1/3 flex flex-col gap-4 flex-shrink-0">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.promptPlaceholder}</label>
              <textarea
                id="prompt"
                rows={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={uiText.promptPlaceholder}
                className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
              />
            </div>
            <div>
              <label htmlFor="num-images" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.numberOfImages}</label>
              <select
                id="num-images"
                value={numImages}
                onChange={(e) => setNumImages(Number(e.target.value))}
                className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
              </select>
            </div>
            <div>
              <label htmlFor="aspect-ratio" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.aspectRatio}</label>
              <select
                id="aspect-ratio"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as '1:1' | '16:9' | '9:16')}
                className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
              >
                <option value="1:1">{uiText.square}</option>
                <option value="16:9">{uiText.landscape}</option>
                <option value="9:16">{uiText.portrait}</option>
              </select>
            </div>
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="w-full mt-auto p-3 rounded-lg text-lg font-semibold transition-colors duration-200
                         disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                         bg-gemini-link-blue text-gemini-dark-blue hover:bg-opacity-80"
            >
              {isLoading ? uiText.generatingImages : uiText.generate}
            </button>
          </div>

          {/* Image Display */}
          <div className="w-full md:w-2/3 bg-gemini-dark-blue rounded-lg p-4 overflow-y-auto">
            {isLoading ? (
              <LoadingState message={loadingMessage} />
            ) : error ? (
              <div className="flex items-center justify-center h-full text-red-400" role="alert">{error}</div>
            ) : generatedImages.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {generatedImages.map((imgSrc, index) => (
                  <div key={index} className="relative group rounded-lg overflow-hidden">
                    <img src={imgSrc} alt={`Generated image ${index + 1} from prompt: ${prompt}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                      <button
                        onClick={() => handleDownload(imgSrc, index)}
                        className="p-3 rounded-full bg-white/20 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm focus:opacity-100"
                        aria-label={`${uiText.downloadImage} ${index + 1}`}
                      >
                        <DownloadIcon className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
                <div className="flex items-center justify-center h-full text-gemini-icon-gray">
                    <p>Your generated images will appear here.</p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};