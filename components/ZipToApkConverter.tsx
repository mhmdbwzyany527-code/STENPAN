import React, { useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, AndroidIcon } from './icons';

interface ZipToApkConverterProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
}

export const ZipToApkConverter: React.FC<ZipToApkConverterProps> = ({ isOpen, language, onClose }) => {
  const uiText = UI_TEXT[language];
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="zip-to-apk-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-md flex flex-col p-8 rounded-2xl shadow-xl border border-gemini-light-blue relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors ${language === 'ar' ? 'left-4' : 'right-4'}`}
          aria-label="Close"
        >
          <CloseIcon className="w-6 h-6" />
        </button>

        <div className="text-center w-full">
            <div className="p-4 bg-gemini-light-blue rounded-full inline-block mb-4">
                <AndroidIcon className="w-12 h-12 text-green-400" />
            </div>
            <h2 id="zip-to-apk-title" className="text-2xl font-bold text-gemini-text-gray mb-4">{uiText.zipToApkTitle}</h2>
            <p className="text-gemini-icon-gray mb-8">
                {uiText.zipToApkDescription}
            </p>
            <a
                href="https://www.pwabuilder.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block w-full p-4 rounded-lg text-lg font-semibold transition-colors duration-200 bg-gemini-link-blue text-gemini-dark-blue hover:bg-opacity-80 text-center"
            >
                {uiText.goToPwaBuilder}
            </a>
        </div>
      </div>
    </div>
  );
};