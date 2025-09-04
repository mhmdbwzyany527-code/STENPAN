import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { generateImages } from '../services/geminiService';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, ImageIcon } from './icons';

interface AvatarGeneratorProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onSetAvatar: (avatarUrl: string) => void;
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

export const AvatarGenerator: React.FC<AvatarGeneratorProps> = ({ isOpen, language, onClose, onSetAvatar }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAvatar, setGeneratedAvatar] = useState<string | null>(null);
  
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);

  const uiText = UI_TEXT[language];

  useEffect(() => {
    if (!isOpen) {
        setPrompt('');
        setIsLoading(false);
        setError(null);
        setGeneratedAvatar(null);
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedAvatar(null);

    try {
      const images = await generateImages(prompt, 1, '1:1');
      if (images.length > 0) {
        setGeneratedAvatar(images[0]);
      } else {
        throw new Error('Image generation failed to return an image.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="avatar-generator-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-lg flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 id="avatar-generator-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.avatarGeneratorTitle}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors"
            aria-label="Close"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow flex flex-col gap-4">
            <div className="w-full h-64 bg-gemini-dark-blue rounded-lg flex items-center justify-center p-4">
                {isLoading ? (
                    <LoadingState message={uiText.generatingAvatar} />
                ) : error ? (
                    <div className="text-red-400 text-center" role="alert">{error}</div>
                ) : generatedAvatar ? (
                    <img src={generatedAvatar} alt="Generated avatar" className="w-full h-full object-contain rounded-md" />
                ) : (
                    <div className="text-center text-gemini-icon-gray">
                        <ImageIcon className="w-24 h-24 mx-auto text-gemini-light-blue" />
                        <p className="mt-2">Your new avatar will appear here</p>
                    </div>
                )}
            </div>
            
            <div>
              <label htmlFor="avatar-prompt" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.avatar}</label>
              <textarea
                id="avatar-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={uiText.avatarPromptPlaceholder}
                className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
              />
            </div>
        </div>
        
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="w-full p-3 rounded-lg text-lg font-semibold transition-colors duration-200
                         disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                         bg-gemini-link-blue text-gemini-dark-blue hover:bg-opacity-80"
            >
              {uiText.generate}
            </button>
            <button
              onClick={() => generatedAvatar && onSetAvatar(generatedAvatar)}
              disabled={!generatedAvatar || isLoading}
              className="w-full p-3 rounded-lg text-lg font-semibold transition-colors duration-200
                         disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                         bg-green-600 text-white hover:bg-green-500"
            >
              {uiText.setAvatar}
            </button>
        </div>

      </div>
    </div>
  );
};
