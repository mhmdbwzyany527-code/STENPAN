import React, { useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, TrashIcon, DownloadIcon, ExportIcon } from './icons';

interface SettingsProps {
  language: Language;
  onClose: () => void;
  onClearConversation: () => void;
  onSaveConversation: () => void;
  onExportChat: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ language, onClose, onClearConversation, onSaveConversation, onExportChat }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, true, onClose);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50"
      aria-modal="true"
      role="dialog"
      aria-labelledby="settings-title"
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-md m-4 p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 id="settings-title" className="text-2xl font-bold text-gemini-text-gray">{UI_TEXT[language].settings}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors"
            aria-label="Close settings"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="flex flex-col gap-4">
            <button
                onClick={onSaveConversation}
                className="flex items-center justify-center gap-3 w-full p-3 rounded-lg bg-gemini-light-blue text-gemini-text-gray hover:bg-opacity-80 transition-colors"
            >
                <DownloadIcon className="w-5 h-5" />
                <span>{UI_TEXT[language].saveConversation}</span>
            </button>
            <button
                onClick={onExportChat}
                className="flex items-center justify-center gap-3 w-full p-3 rounded-lg bg-gemini-light-blue text-gemini-text-gray hover:bg-opacity-80 transition-colors"
            >
                <ExportIcon className="w-5 h-5" />
                <span>{UI_TEXT[language].exportChat}</span>
            </button>
            <button
                onClick={onClearConversation}
                className="flex items-center justify-center gap-3 w-full p-3 rounded-lg bg-red-900 bg-opacity-50 text-red-300 hover:bg-opacity-70 transition-colors"
            >
                <TrashIcon className="w-5 h-5" />
                <span>{UI_TEXT[language].clearConversation}</span>
            </button>
        </div>
      </div>
    </div>
  );
};