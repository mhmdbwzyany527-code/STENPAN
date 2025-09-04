import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon } from './icons';

interface TextToSpeechGeneratorProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
}

// Keep a single reference to the synthesis object for stability
const synth = window.speechSynthesis;

export const TextToSpeechGenerator: React.FC<TextToSpeechGeneratorProps> = ({ isOpen, language, onClose }) => {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(modalRef, isOpen, onClose);

  const uiText = UI_TEXT[language];

  const filteredVoices = useMemo(() => {
    return voices
      .filter(voice => voice.lang.startsWith(language))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [voices, language]);

  useEffect(() => {
    // Set a default voice when language or voices change
    if (filteredVoices.length > 0) {
        const nonGoogleVoice = filteredVoices.find(v => !v.name.includes('Google'));
        const defaultVoice = nonGoogleVoice || filteredVoices[0];
        setSelectedVoiceURI(defaultVoice.voiceURI);
    } else if (voices.length > 0) {
        // Fallback to the first available voice if no language match
        setSelectedVoiceURI(voices[0].voiceURI);
    }
  }, [filteredVoices, voices]);


  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleVoicesChanged = () => {
      setVoices(synth.getVoices());
    };

    handleVoicesChanged();
    if (synth.onvoiceschanged !== undefined) {
        synth.onvoiceschanged = handleVoicesChanged;
    }

    const keepAliveInterval = setInterval(() => {
        if (synth.speaking) {
            synth.resume();
        }
    }, 12000);

    return () => {
      synth.onvoiceschanged = null;
      clearInterval(keepAliveInterval);
      if (synth.speaking) {
        synth.cancel();
      }
      setIsPlaying(false);
    };
  }, [isOpen]);


  const handlePlay = useCallback(() => {
    if (!text.trim() || !selectedVoiceURI) return;

    if (synth.speaking) {
      synth.cancel();
    }

    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      const selectedVoice = voices.find(v => v.voiceURI === selectedVoiceURI);

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.pitch = pitch;
      utterance.rate = rate;

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = (event) => {
          setIsPlaying(false);
          console.error("Speech synthesis error:", event);
      };

      synth.speak(utterance);
    }, 100);
  }, [text, selectedVoiceURI, voices, pitch, rate]);

  const handleStop = useCallback(() => {
    synth.cancel();
    setIsPlaying(false);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="tts-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-2xl h-[90vh] md:h-auto flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 id="tts-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.textToSpeechGeneratorTitle}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors"
            aria-label="Close"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow flex flex-col gap-4 overflow-y-auto pr-2 -mr-4">
          <div>
            <label htmlFor="tts-text" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.textPlaceholder}</label>
            <textarea
              id="tts-text"
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={uiText.textPlaceholder}
              className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
            />
          </div>
          <div>
            <label htmlFor="tts-voice" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.voice}</label>
            <select
              id="tts-voice"
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue appearance-none"
              style={{
                backgroundImage: `url('data:image/svg+xml;utf8,<svg fill="gray" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>')`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: language === 'ar' ? 'left 0.5rem center' : 'right 0.5rem center',
                backgroundSize: '1.5em',
                paddingRight: language === 'ar' ? '1rem' : '2.5rem',
                paddingLeft: language === 'ar' ? '2.5rem' : '1rem'
              }}
            >
              <option value="" disabled>{uiText.selectVoice}</option>
              {filteredVoices.map(voice => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {`${voice.name} (${voice.lang})`}
                </option>
              ))}
               {/* Show all voices as a fallback if no language-specific ones are found */}
               {filteredVoices.length === 0 && voices.map(voice => (
                  <option key={voice.voiceURI} value={voice.voiceURI}>
                    {`${voice.name} (${voice.lang})`}
                  </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tts-rate" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.rate}: {rate.toFixed(1)}</label>
                <input
                    id="tts-rate"
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={rate}
                    onChange={(e) => setRate(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gemini-light-blue rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div>
                <label htmlFor="tts-pitch" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.pitch}: {pitch.toFixed(1)}</label>
                <input
                    id="tts-pitch"
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={pitch}
                    onChange={(e) => setPitch(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gemini-light-blue rounded-lg appearance-none cursor-pointer"
                />
              </div>
          </div>
        </div>

        <div className="mt-6 flex-shrink-0">
            <button
              onClick={isPlaying ? handleStop : handlePlay}
              disabled={!text.trim() || voices.length === 0}
              className={`w-full p-3 rounded-lg text-lg font-semibold transition-colors duration-200
                         disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                         ${isPlaying ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-gemini-link-blue text-gemini-dark-blue hover:bg-opacity-80'}`}
            >
              {isPlaying ? uiText.stopSpeech : uiText.generateSpeech}
            </button>
        </div>

      </div>
    </div>
  );
};