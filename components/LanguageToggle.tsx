
import React from 'react';
import { Language } from '../types';
import { LanguageIcon } from './icons';

interface LanguageToggleProps {
  language: Language;
  toggleLanguage: () => void;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ language, toggleLanguage }) => {
  return (
    <button
      onClick={toggleLanguage}
      className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200"
      aria-label="Toggle language"
    >
      <LanguageIcon className="w-6 h-6" />
    </button>
  );
};
