import React, { useRef, useEffect } from 'react';
import { Language } from '../types';
import { UI_TEXT, SOUNDSCAPES } from '../constants';
import { SpeakerIcon } from './icons';

interface SoundscapesProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
  activeSound: string | null;
  isPlaying: boolean;
  volume: number;
  onSoundSelect: (soundId: string | null) => void;
  onTogglePlay: () => void;
  onVolumeChange: (volume: number) => void;
}

export const Soundscapes: React.FC<SoundscapesProps> = ({
  isOpen, language, onClose, triggerRef, activeSound, isPlaying, volume,
  onSoundSelect, onTogglePlay, onVolumeChange
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const uiText = UI_TEXT[language];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  const handleSelectSound = (soundId: string) => {
    if (activeSound === soundId) {
        onTogglePlay();
    } else {
        onSoundSelect(soundId);
        if (!isPlaying) {
            onTogglePlay();
        }
    }
  };

  return (
    <div
      ref={popoverRef}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="absolute top-full right-0 mt-2 w-64 bg-gemini-light-blue rounded-lg shadow-xl border border-gemini-dark-blue z-20 p-4"
      role="menu"
      aria-orientation="vertical"
      aria-labelledby="soundscapes-button"
    >
      <h3 className="font-semibold text-gemini-text-gray mb-3">{uiText.soundscapes}</h3>
      <div className="space-y-2">
        {SOUNDSCAPES.map(sound => (
          <button
            key={sound.id}
            onClick={() => handleSelectSound(sound.id)}
            className={`w-full text-left px-3 py-2 rounded-md flex items-center gap-3 transition-colors ${
                activeSound === sound.id ? 'bg-gemini-link-blue text-gemini-dark-blue' : 'hover:bg-gemini-mid-blue'
            }`}
            role="menuitem"
          >
            <span className="text-xl">{sound.icon}</span>
            <span>{uiText[sound.name as keyof typeof uiText]}</span>
            {activeSound === sound.id && isPlaying && (
                <SpeakerIcon className="w-5 h-5 ml-auto"/>
            )}
          </button>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-gemini-mid-blue">
        <label htmlFor="volume-slider" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.volume}</label>
        <input
          id="volume-slider"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-gemini-mid-blue rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
};
