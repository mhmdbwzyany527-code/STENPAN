import React, { useRef } from 'react';
import { Language, InboxNotification } from '../types';
import { UI_TEXT } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, TrashIcon, GiftIcon } from './icons';

interface InboxProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  notifications: InboxNotification[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const formatTimestamp = (timestamp: number, lang: Language) => {
    return new Date(timestamp).toLocaleString(lang, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
};

export const Inbox: React.FC<InboxProps> = ({ isOpen, language, onClose, notifications, onDelete, onClearAll }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useModalFocus(modalRef, isOpen, onClose);

    if (!isOpen) return null;

    const uiText = UI_TEXT[language];

    // Sort notifications from newest to oldest
    const sortedNotifications = [...notifications].sort((a, b) => b.timestamp - a.timestamp);

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
            aria-modal="true"
            role="dialog"
            aria-labelledby="inbox-title"
            onClick={onClose}
        >
            <div
                ref={modalRef}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="bg-gemini-mid-blue w-full max-w-2xl h-[80vh] flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <h2 id="inbox-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.notifications}</h2>
                    <div className="flex items-center gap-4">
                        {notifications.length > 0 && (
                            <button 
                                onClick={onClearAll} 
                                className="text-sm text-gemini-link-blue hover:underline"
                                aria-label={uiText.clearAll}
                            >
                                {uiText.clearAll}
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors"
                            aria-label="Close"
                        >
                            <CloseIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="overflow-y-auto pr-2 -mr-4 flex-grow">
                    {sortedNotifications.length > 0 ? (
                        <ul className="flex flex-col">
                            {sortedNotifications.map(notification => (
                                <li key={notification.id} className="group flex items-start gap-4 p-4 border-b border-gemini-light-blue last:border-b-0">
                                    <div className="mt-1 flex-shrink-0 bg-yellow-500/20 p-2 rounded-full">
                                        <GiftIcon className="w-6 h-6 text-yellow-400" />
                                    </div>
                                    <div className="flex-grow">
                                        <p className="text-gemini-text-gray">{notification.text}</p>
                                        <p className="text-xs text-gemini-icon-gray mt-1">
                                            {formatTimestamp(notification.timestamp, language)}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => onDelete(notification.id)}
                                        className="p-2 rounded-full text-gemini-icon-gray opacity-0 group-hover:opacity-100 hover:bg-gemini-light-blue hover:text-red-400 transition-all focus:opacity-100"
                                        aria-label="Delete notification"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex items-center justify-center h-full text-center text-gemini-icon-gray p-8">
                            <p>{uiText.noNotifications}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};