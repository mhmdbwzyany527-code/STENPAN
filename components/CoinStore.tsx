import React, { useState, useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, CoinIcon } from './icons';

interface CoinStoreProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onRedeem: (code: string, amount: number) => void;
}

export const CoinStore: React.FC<CoinStoreProps> = ({ isOpen, language, onClose, onRedeem }) => {
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);

  const handleRedeemClick = () => {
    const numericAmount = parseInt(amount, 10);
    // Let App.tsx handle all validation and notify the user
    onRedeem(code, isNaN(numericAmount) ? 0 : numericAmount); 
  };
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      // Allow only numbers
      if (/^\d*$/.test(value)) {
          setAmount(value);
      }
  }

  if (!isOpen) return null;

  const uiText = UI_TEXT[language];

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="coin-store-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-sm flex flex-col p-8 rounded-2xl shadow-xl border border-gemini-light-blue relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors ${language === 'ar' ? 'left-4' : 'right-4'}`}
          aria-label="Close store"
        >
          <CloseIcon className="w-6 h-6" />
        </button>

        <div className="text-center w-full">
            <div className="p-4 bg-gemini-light-blue rounded-full inline-block mb-4">
                <CoinIcon className="w-12 h-12 text-yellow-400" />
            </div>
            <h2 id="coin-store-title" className="text-2xl font-bold text-gemini-text-gray mb-6">{uiText.coinStoreTitle}</h2>
            
            <div className="space-y-4 text-left">
                <div>
                    <label htmlFor="redeem-code-coin" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.redeemCode}</label>
                    <input
                        id="redeem-code-coin"
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder={uiText.codePlaceholder}
                        className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
                    />
                </div>
                 <div>
                    <label htmlFor="coin-amount" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.coinAmount}</label>
                    <input
                        id="coin-amount"
                        type="text" // Use text to manage value better, validation is handled
                        value={amount}
                        onChange={handleAmountChange}
                        placeholder={uiText.amountPlaceholder}
                        className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
                    />
                </div>
            </div>
            
            <button
                onClick={handleRedeemClick}
                disabled={!code || !amount}
                className="w-full mt-8 p-3 rounded-lg text-lg font-semibold transition-colors duration-200
                           disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                           bg-yellow-500 text-gemini-dark-blue hover:bg-yellow-400"
            >
                {uiText.redeem}
            </button>
        </div>
      </div>
    </div>
  );
};