import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, CoinIcon, GiftIcon } from './icons';

interface GiftStoreProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onClaim: () => void;
  nextClaimTimestamp: number;
}

const formatTime = (ms: number) => {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

export const GiftStore: React.FC<GiftStoreProps> = ({ isOpen, language, onClose, onClaim, nextClaimTimestamp }) => {
  const [timeRemaining, setTimeRemaining] = useState(nextClaimTimestamp - Date.now());
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);

  useEffect(() => {
    setTimeRemaining(nextClaimTimestamp - Date.now());
    const interval = setInterval(() => {
      const remaining = nextClaimTimestamp - Date.now();
      setTimeRemaining(remaining > 0 ? remaining : 0);
    }, 1000);

    return () => clearInterval(interval);
  }, [nextClaimTimestamp]);

  if (!isOpen) return null;

  const isClaimable = timeRemaining <= 0;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="gift-store-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-sm flex flex-col items-center p-8 rounded-2xl shadow-xl border border-gemini-light-blue relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors ${language === 'ar' ? 'left-4' : 'right-4'}`}
          aria-label="Close store"
        >
          <CloseIcon className="w-6 h-6" />
        </button>

        <div className="text-center">
            <div className="p-4 bg-gemini-light-blue rounded-full inline-block mb-4">
                <GiftIcon className="w-12 h-12 text-yellow-400" />
            </div>
            <h2 id="gift-store-title" className="text-2xl font-bold text-gemini-text-gray mb-2">{UI_TEXT[language].dailyRewardTitle}</h2>
            <p className="text-gemini-icon-gray mb-6">
                {isClaimable ? UI_TEXT[language].rewardAvailable : UI_TEXT[language].nextRewardIn}
            </p>
            
            {isClaimable ? (
                 <div className="flex items-center justify-center text-4xl font-bold text-yellow-400 mb-8">
                    <CoinIcon className="w-10 h-10 mr-2" />
                    <span>150</span>
                </div>
            ) : (
                <div className="text-4xl font-mono font-bold text-gemini-text-gray mb-8" suppressHydrationWarning>
                    {formatTime(timeRemaining)}
                </div>
            )}
            
            <button
                onClick={onClaim}
                disabled={!isClaimable}
                className="w-full p-4 rounded-lg text-lg font-semibold transition-colors duration-200
                           disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                           bg-yellow-500 text-gemini-dark-blue hover:bg-yellow-400"
            >
                {UI_TEXT[language].claimReward}
            </button>
        </div>
      </div>
    </div>
  );
};