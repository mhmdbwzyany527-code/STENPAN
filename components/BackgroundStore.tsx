import React, { useRef } from 'react';
import { Language, Background } from '../types';
import { UI_TEXT, BACKGROUNDS } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, CoinIcon, CheckIcon, GemIcon } from './icons';

interface BackgroundStoreProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  coins: number;
  gems: number;
  onPurchase: (background: Background) => void;
  onApply: (backgroundId: string) => void;
  purchasedIds: string[];
  activeId: string;
  onNotify: (message: string, type: 'error' | 'success') => void;
}

export const BackgroundStore: React.FC<BackgroundStoreProps> = ({
  isOpen,
  language,
  onClose,
  coins,
  gems,
  onPurchase,
  onApply,
  purchasedIds,
  activeId,
  onNotify,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);

  if (!isOpen) return null;

  const handlePurchase = (background: Background) => {
    if (background.gemPrice && background.gemPrice > 0) {
        if (gems < background.gemPrice) {
            onNotify(UI_TEXT[language].notEnoughGems, 'error');
            return;
        }
    } else {
        if (coins < background.price) {
            onNotify(UI_TEXT[language].notEnoughCoins, 'error');
            return;
        }
    }
    onPurchase(background);
  };

  const backgrounds = BACKGROUNDS;
  const uiText = UI_TEXT[language];
  
  const getTranslatedName = (background: Background): string => {
    switch (background.id) {
      case 'default':
        return uiText.defaultBackground;
      case 'deep_ocean':
        return uiText.bg_deep_ocean;
      case 'sunset_glow':
        return uiText.bg_sunset_glow;
      case 'purple_mist':
        return uiText.bg_purple_mist;
      case 'circuit_board':
        return uiText.bg_circuit_board;
      case 'snowy_mountains':
        return uiText.bg_snowy_mountains;
      case 'fire_volcano':
        return uiText.bg_fire_volcano;
      case 'gentle_dawn':
        return uiText.bg_gentle_dawn;
      case 'lush_forest':
        return uiText.bg_lush_forest;
      case 'cosmic_dream':
        return uiText.bg_cosmic_dream;
      case 'quiet_library':
        return uiText.bg_quiet_library;
      case 'sand_dunes':
        return uiText.bg_sand_dunes;
      default:
        return background.name; // Fallback to original name
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="background-store-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-4xl h-[90vh] flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 id="background-store-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.backgroundStoreTitle}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors"
            aria-label="Close store"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto pr-2 -mr-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {backgrounds.map((bg) => {
                const isPurchased = purchasedIds.includes(bg.id);
                const isActive = activeId === bg.id;
                const name = getTranslatedName(bg);

                return (
                  <div key={bg.id} className="bg-gemini-light-blue p-3 rounded-lg text-left h-full flex flex-col relative overflow-hidden">
                    <div className="w-full h-24 rounded-md mb-3" style={{ background: bg.thumbnail }}></div>
                    <p className="font-semibold text-gemini-text-gray mb-2 flex-grow">{name}</p>
                    
                    {isActive ? (
                        <div className="absolute top-4 right-4 flex items-center gap-1 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                            <CheckIcon className="w-4 h-4"/>
                            <span>{uiText.active}</span>
                        </div>
                    ) : isPurchased && (
                         <div className="absolute top-4 right-4 flex items-center gap-1 bg-gemini-dark-blue text-gemini-text-gray text-xs font-bold px-2 py-1 rounded-full">
                            <span>{uiText.purchased}</span>
                        </div>
                    )}
                    
                    {!isPurchased && (bg.price > 0 || (bg.gemPrice && bg.gemPrice > 0)) ? (
                        <button
                            onClick={() => handlePurchase(bg)}
                            className={`flex items-center justify-center gap-2 w-full p-2 rounded-md font-semibold transition-colors ${
                                bg.gemPrice && bg.gemPrice > 0
                                ? 'bg-cyan-500 text-gemini-dark-blue hover:bg-cyan-400'
                                : 'bg-yellow-500 text-gemini-dark-blue hover:bg-yellow-400'
                            }`}
                        >
                            {bg.gemPrice && bg.gemPrice > 0 ? (
                                <>
                                    <GemIcon className="w-5 h-5"/>
                                    <span>{bg.gemPrice.toLocaleString()}</span>
                                </>
                            ) : (
                                <>
                                    <CoinIcon className="w-5 h-5"/>
                                    <span>{bg.price}</span>
                                </>
                            )}
                        </button>
                    ) : (
                        <button 
                            onClick={() => onApply(bg.id)}
                            disabled={isActive}
                            className="w-full p-2 rounded-md bg-gemini-link-blue text-gemini-dark-blue font-semibold transition-colors hover:bg-opacity-80 disabled:bg-gemini-icon-gray disabled:cursor-not-allowed"
                        >
                            {uiText.apply}
                        </button>
                    )}
                  </div>
                )
            })}
            </div>
        </div>

      </div>
    </div>
  );
};