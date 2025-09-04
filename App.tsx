// Fix: Add types for the Web Speech API to resolve TypeScript errors.
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  start(): void;
  stop(): void;
}

declare var SpeechRecognition: {
    prototype: SpeechRecognition;
    new(): SpeechRecognition;
};

// FIX: Augment the global Window interface to include Speech Recognition APIs.
// This resolves TypeScript errors when accessing window.SpeechRecognition.
declare global {
  interface Window {
      SpeechRecognition: typeof SpeechRecognition;
      webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { type Chat, type Content } from '@google/genai';
import { Message, Role, Language, Conversation, Background, InboxNotification, AIPersonality } from './types';
import { createChatSession, generateTitle, generateSmartReplies } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { TypingIndicator } from './components/TypingIndicator';
import { LanguageToggle } from './components/LanguageToggle';
import { Settings } from './components/Settings';
import { HistorySidebar } from './components/HistorySidebar';
import { SendIcon, PlusIcon, CloseIcon, SettingsIcon, MenuIcon, StoreIcon, CoinIcon, GemIcon, GiftIcon, PaletteIcon, MailIcon, ImageIcon, SpeakerIcon, MagicWandIcon, VideoIcon, CodeIcon, UserCircleIcon, VaultIcon, MicrophoneIcon, MusicNoteIcon } from './components/icons';
import { UI_TEXT, BACKGROUNDS, AI_PERSONALITIES, SOUNDSCAPE_URLS } from './constants';
import { PromptStore } from './components/PromptStore';
import { GiftStore } from './components/GiftStore';
import { BackgroundStore } from './components/BackgroundStore';
import { GemStore } from './components/GemStore';
import { CoinStore } from './components/CoinStore';
import { Inbox } from './components/Inbox';
import useLocalStorage from './hooks/useLocalStorage';
import { Notification } from './components/Notification';
import { NotificationType } from './components/Notification';
import { ImageGenerator } from './components/ImageGenerator';
import { TextToSpeechGenerator } from './components/TextToSpeechGenerator';
import { ImageStyler } from './components/ImageStyler';
import { TextToVideoGenerator } from './components/TextToVideoGenerator';
import { AppGenerator } from './components/AppGenerator';
import { ZipToApkConverter } from './components/ZipToApkConverter';
import { AvatarGenerator } from './components/AvatarGenerator';
import { SmartReplies } from './components/SmartReplies';
import { Vault } from './components/Vault';
import { Soundscapes } from './components/Soundscapes';

type ModalType =
  | 'settings' | 'promptStore' | 'giftStore' | 'backgroundStore'
  | 'gemStore' | 'coinStore' | 'inbox' | 'imageGenerator'
  | 'textToSpeech' | 'imageStyler' | 'textToVideo' | 'appGenerator' 
  | 'zipToApk' | 'avatarGenerator' | 'vault';

const App: React.FC = () => {
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [selectedImage, setSelectedImage] = useState<{ b64: string; mimeType: string } | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [nextClaimTimestamp, setNextClaimTimestamp] = useState<number>(Date.now());
  const [notification, setNotification] = useState<NotificationType | null>(null);
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);

  const [savedConversations, setSavedConversations] = useLocalStorage<Conversation[]>('stenpan-conversations', []);
  const [purchasedBackgrounds, setPurchasedBackgrounds] = useLocalStorage<string[]>('stenpan-purchased-backgrounds', ['default']);
  const [activeBackgroundId, setActiveBackgroundId] = useLocalStorage<string>('stenpan-active-background-id', 'default');
  const [coins, setCoins] = useLocalStorage<number>('stenpan-coin-balance', 0);
  const [gems, setGems] = useLocalStorage<number>('stenpan-gem-balance', 0);
  const [inboxNotifications, setInboxNotifications] = useLocalStorage<InboxNotification[]>('stenpan-inbox-notifications', []);
  const [userAvatar, setUserAvatar] = useLocalStorage<string | null>('stenpan-user-avatar', null);
  const [aiPersonality, setAiPersonality] = useLocalStorage<AIPersonality>('stenpan-ai-personality', 'default');

  const [isListening, setIsListening] = useState(false);
  const speechRecognition = useRef<SpeechRecognition | null>(null);

  // Soundscapes State
  const [isSoundscapesOpen, setIsSoundscapesOpen] = useState(false);
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [soundVolume, setSoundVolume] = useLocalStorage<number>('stenpan-sound-volume', 0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const soundscapesTriggerRef = useRef<HTMLButtonElement>(null);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const startNewChat = useCallback((lang: Language, personality: AIPersonality = 'default') => {
    try {
      const systemInstruction = AI_PERSONALITIES[personality];
      const session = createChatSession(systemInstruction);
      setChatSession(session);
      setMessages([{
        id: 'initial',
        role: Role.MODEL,
        text: UI_TEXT[lang].initialMessage,
      }]);
      setActiveConversationId(null);
      setSmartReplies([]);
      setEditingMessageId(null);
    } catch (e) {
      setError('Failed to initialize AI session.');
      console.error(e);
    }
  }, []);
  
  const handleNotify = useCallback((message: string, type: NotificationType['type']) => {
    setNotification({ message, type });
  }, []);

  useEffect(() => {
    startNewChat(language, aiPersonality);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Speech Recognition Effect
  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      console.warn("Speech Recognition API is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language === 'ar' ? 'ar-SA' : 'en-US';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setCurrentInput(currentInput + finalTranscript + interimTranscript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.onerror = (event) => {
        console.error("Speech recognition error", event);
        setIsListening(false);
    }

    speechRecognition.current = recognition;
  }, [language, currentInput]);

  // Soundscape Effects
  useEffect(() => {
    if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.loop = true;
    }
  }, []);

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.volume = soundVolume;
    }
  }, [soundVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (activeSound) {
        const soundUrl = SOUNDSCAPE_URLS[activeSound];
        if (audio.src !== soundUrl) {
            audio.src = soundUrl;
        }
    }

    if (isSoundPlaying && activeSound) {
        audio.play().catch(e => console.error("Audio play failed:", e));
    } else {
        audio.pause();
    }
  }, [activeSound, isSoundPlaying]);

  const handleToggleListening = () => {
    if (isListening) {
      speechRecognition.current?.stop();
      setIsListening(false);
    } else {
      speechRecognition.current?.start();
      setIsListening(true);
    }
  };


  useEffect(() => {
    if (currentInput.trim() !== '') {
      setSmartReplies([]);
    }
  }, [currentInput]);

  useEffect(() => {
    chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, isLoading]);

  useEffect(() => {
    const COIN_CLAIM_KEY = 'stenpan-last-coin-claim';
    const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

    const lastClaimStr = localStorage.getItem(COIN_CLAIM_KEY);
    const lastClaimTime = lastClaimStr ? parseInt(lastClaimStr, 10) : 0;
    
    setNextClaimTimestamp(lastClaimTime + TWENTY_FOUR_HOURS_MS);
  }, []);

  useEffect(() => {
    const NOTIFICATION_KEY = 'stenpan-last-video-sound-notification';
    const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

    const lastNotificationStr = localStorage.getItem(NOTIFICATION_KEY);
    const lastNotificationTime = lastNotificationStr ? parseInt(lastNotificationStr, 10) : 0;
    const now = Date.now();

    if (now - lastNotificationTime > TWENTY_FOUR_HOURS_MS) {
        const newNotification: InboxNotification = {
            id: `video-sound-update-${now}`,
            text: UI_TEXT[language].videoSoundUpdateNotification,
            timestamp: now,
            read: false,
        };
        setInboxNotifications(prev => [newNotification, ...prev]);
        localStorage.setItem(NOTIFICATION_KEY, now.toString());
    }
  }, [language, setInboxNotifications]);
  
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleClaimReward = useCallback(() => {
      if (Date.now() < nextClaimTimestamp) return;

      const COIN_CLAIM_KEY = 'stenpan-last-coin-claim';
      const DAILY_REWARD_AMOUNT = 150;
      const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

      setCoins(prevCoins => prevCoins + DAILY_REWARD_AMOUNT);

      const now = Date.now();
      localStorage.setItem(COIN_CLAIM_KEY, now.toString());
      setNextClaimTimestamp(now + TWENTY_FOUR_HOURS_MS);
      handleNotify(UI_TEXT[language].rewardClaimed, 'success');

      const newNotification: InboxNotification = {
        id: `reward-${now}`,
        text: UI_TEXT[language].rewardClaimedNotification,
        timestamp: now,
        read: false,
      };
      setInboxNotifications(prev => [newNotification, ...prev]);
  }, [nextClaimTimestamp, language, setCoins, handleNotify, setInboxNotifications]);

  const handleRedeemGems = useCallback((code: string, amount: number) => {
    const REDEEM_CODE = 'SsSTtTRrRdy7790oopi';
    if (code !== REDEEM_CODE) {
        handleNotify(UI_TEXT[language].invalidCode, 'error');
        return;
    }
    if (amount < 1 || amount > 90000 || !Number.isInteger(amount)) {
        handleNotify(UI_TEXT[language].invalidAmount, 'error');
        return;
    }

    setGems(prevGems => prevGems + amount);
    handleNotify(UI_TEXT[language].gemsRedeemed.replace('{amount}', amount.toLocaleString()), 'success');
    setActiveModal(null);
}, [language, handleNotify, setGems]);

const handleRedeemCoins = useCallback((code: string, amount: number) => {
    const REDEEM_CODE = 'SSSTYUOVERSGOULD';
    if (code !== REDEEM_CODE) {
        handleNotify(UI_TEXT[language].invalidCode, 'error');
        return;
    }
    if (amount < 1 || amount > 90000 || !Number.isInteger(amount)) {
        handleNotify(UI_TEXT[language].invalidAmount, 'error');
        return;
    }

    setCoins(prevCoins => prevCoins + amount);
    handleNotify(UI_TEXT[language].coinsRedeemed.replace('{amount}', amount.toLocaleString()), 'success');
    setActiveModal(null);
}, [language, handleNotify, setCoins]);

  const toggleLanguage = useCallback(() => {
    const newLang = language === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
    if (messages.length === 1 && messages[0].id === 'initial') {
      setMessages([{
        id: 'initial',
        role: Role.MODEL,
        text: UI_TEXT[newLang].initialMessage,
      }]);
    }
  }, [language, messages]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      handleNotify('File is too large. Please select an image smaller than 4MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage({ b64: reader.result as string, mimeType: file.type });
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleSendMessage = async (promptOverride?: string) => {
    let currentChatSession = chatSession;
    const finalPrompt = promptOverride ?? currentInput;
    if ((!finalPrompt.trim() && !selectedImage) || isLoading) return;
    
    let messagesForRequest = messages;
    
    // Logic for handling message edit
    if (editingMessageId) {
      const messageIndex = messages.findIndex(m => m.id === editingMessageId);
      if (messageIndex !== -1) {
        const historyUpToEdit = messages.slice(0, messageIndex);
        
        const genAiHistory: Content[] = historyUpToEdit
          .filter(m => m.id !== 'initial')
          .map(m => {
            const parts: ({ text: string } | { inlineData: { mimeType: string; data: string; }})[] = [];
            if (m.text) parts.push({ text: m.text });
            if (m.image && m.mimeType) {
              parts.push({ inlineData: { mimeType: m.mimeType, data: m.image.split(',')[1] } });
            }
            return { role: m.role as 'user' | 'model', parts };
          });
        
        const newSession = createChatSession(AI_PERSONALITIES[aiPersonality], genAiHistory);
        setChatSession(newSession);
        currentChatSession = newSession;
        
        // The new message list starts from the history before the edit
        messagesForRequest = [...historyUpToEdit];
      }
    }
    
    if (!currentChatSession) return; // Should not happen

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: finalPrompt,
      ...(selectedImage && { image: selectedImage.b64, mimeType: selectedImage.mimeType }),
    };
    
    const updatedMessages = [...messagesForRequest, userMessage];
    setMessages(updatedMessages);
    
    const promptForApi = finalPrompt;
    const imageForApi = selectedImage;
    let tempActiveId = activeConversationId;
    
    // If it was an edit, we need to update the correct conversation
    if (editingMessageId && activeConversationId) {
        setSavedConversations(prev => prev.map(conv =>
            conv.id === activeConversationId ? { ...conv, messages: updatedMessages } : conv
        ));
    } else if (!activeConversationId && promptForApi.trim()) {
        if (savedConversations.length >= 30) {
            console.warn("History limit reached. This conversation will not be saved.");
        } else {
            const newConversationId = Date.now().toString();
            const newConversation: Conversation = {
                id: newConversationId,
                title: '...',
                messages: updatedMessages
            };
            setSavedConversations(prev => [newConversation, ...prev]);
            setActiveConversationId(newConversationId);
            tempActiveId = newConversationId;

            generateTitle(promptForApi).then(newTitle => {
                setSavedConversations(prev =>
                    prev.map(conv =>
                        conv.id === newConversationId ? { ...conv, title: newTitle } : conv
                    )
                );
            });
        }
    }

    setCurrentInput('');
    setSelectedImage(null);
    setIsLoading(true);
    setError(null);
    setSmartReplies([]);
    setEditingMessageId(null);
    
    try {
      const requestParts: ({ text: string } | { inlineData: { mimeType: string; data: string; }})[] = [];
      if (imageForApi) {
        requestParts.push({
          inlineData: { mimeType: imageForApi.mimeType, data: imageForApi.b64.split(',')[1] },
        });
      }
      if (promptForApi.trim()) {
        requestParts.push({ text: promptForApi });
      }

      const stream = await currentChatSession.sendMessageStream({ message: requestParts });
      
      let modelResponse = '';
      const modelMessageId = Date.now().toString() + '-model';

      setMessages(prev => [
          ...prev, 
          { id: modelMessageId, role: Role.MODEL, text: '' }
      ]);
      
      for await (const chunk of stream) {
          modelResponse += chunk.text;
          setMessages(prev => prev.map(msg => 
            msg.id === modelMessageId ? { ...msg, text: modelResponse } : msg
          ));
      }

      const replies = await generateSmartReplies(modelResponse);
      setSmartReplies(replies);

    } catch (e) {
      console.error(e);
      setError(UI_TEXT[language].error);
    } finally {
      setIsLoading(false);
      if (tempActiveId) {
        setSavedConversations(prev => prev.map(conv =>
            conv.id === tempActiveId ? { ...conv, messages: messagesRef.current } : conv
        ));
      }
    }
  };
  
  const handleClearConversation = () => {
    if (window.confirm(UI_TEXT[language].clearConversationConfirm)) {
        if (activeConversationId) {
            setSavedConversations(prev => prev.filter(c => c.id !== activeConversationId));
        }
        startNewChat(language, aiPersonality);
        setActiveModal(null);
    }
  };

  const handleSaveConversation = () => {
    if (!activeConversationId) {
        if (savedConversations.length >= 30) {
            handleNotify(UI_TEXT[language].historyLimitReached, 'error');
            return;
        }
        const firstUserMessage = messages.find(m => m.role === Role.USER)?.text;
        const title = firstUserMessage?.substring(0, 35) + (firstUserMessage && firstUserMessage.length > 35 ? '...' : '') || `Chat ${Date.now()}`;
        const newConversation: Conversation = {
            id: Date.now().toString(),
            title,
            messages: messages,
        };
        setSavedConversations(prev => [newConversation, ...prev]);
        setActiveConversationId(newConversation.id);
    }
    handleNotify(UI_TEXT[language].conversationSaved, 'success');
    setActiveModal(null);
  };

  const handleExportChat = () => {
    const content = messages.map(msg => {
        const prefix = msg.role === Role.USER ? 'User' : 'STENPAN';
        let messageText = `${prefix}: ${msg.text}`;
        if (msg.image) {
            messageText += '\n[Image Attached]';
        }
        return messageText;
    }).join('\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const conversationTitle = savedConversations.find(c => c.id === activeConversationId)?.title || 'chat-export';
    link.download = `${conversationTitle.replace(/ /g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    handleNotify(UI_TEXT[language].chatExported, 'success');
  };
  
  const handleLoadConversation = (id: string) => {
      const conversation = savedConversations.find(c => c.id === id);
      if (conversation) {
          const genAiHistory: Content[] = conversation.messages
            .filter(m => m.id !== 'initial')
            .map(m => {
                const parts: ({ text: string } | { inlineData: { mimeType: string; data: string; }})[] = [];
                if (m.text) parts.push({ text: m.text });
                if (m.image && m.mimeType) {
                parts.push({ inlineData: { mimeType: m.mimeType, data: m.image.split(',')[1] } });
                }
                return { role: m.role as 'user' | 'model', parts };
            });

          const newSession = createChatSession(AI_PERSONALITIES[aiPersonality], genAiHistory);
          setChatSession(newSession);
          setMessages(conversation.messages);
          setActiveConversationId(id);
          setSmartReplies([]);
          setEditingMessageId(null);
      }
  };

  const handleDeleteConversation = (id: string) => {
      if (window.confirm(UI_TEXT[language].deleteConversationConfirm)) {
          setSavedConversations(prev => prev.filter(c => c.id !== id));
          if (activeConversationId === id) {
              startNewChat(language, aiPersonality);
          }
      }
  };

  const handleToggleLike = (messageId: string) => {
    const updatedMessages = messages.map(msg =>
        msg.id === messageId ? { ...msg, liked: !msg.liked } : msg
    );
    setMessages(updatedMessages);

    if (activeConversationId) {
        setSavedConversations(prev =>
            prev.map(conv =>
                conv.id === activeConversationId
                    ? { ...conv, messages: updatedMessages }
                    : conv
            )
        );
    }
  };

  const handleStartEditMessage = (messageId: string, text: string) => {
    setEditingMessageId(messageId);
    setCurrentInput(text);
    // Focus the input field
    document.getElementById('chat-input')?.focus();
  };

  const handlePersonalityChange = (newPersonality: AIPersonality) => {
    if (newPersonality !== aiPersonality) {
      if (messages.length > 1 && window.confirm(UI_TEXT[language].confirmPersonalityChange)) {
        setAiPersonality(newPersonality);
        startNewChat(language, newPersonality);
      } else if (messages.length <= 1) {
        setAiPersonality(newPersonality);
        startNewChat(language, newPersonality);
      }
    }
  };

  const handleSelectPrompt = (prompt: string) => {
    setCurrentInput(prompt);
  };

  const handlePurchaseBackground = (background: Background) => {
    if (background.gemPrice && background.gemPrice > 0) {
      if (gems < background.gemPrice) {
        handleNotify(UI_TEXT[language].notEnoughGems, 'error');
        return;
      }
      setGems(prevGems => prevGems - (background.gemPrice ?? 0));
    } else {
      if (coins < background.price) {
        handleNotify(UI_TEXT[language].notEnoughCoins, 'error');
        return;
      }
      setCoins(prevCoins => prevCoins - background.price);
    }
    setPurchasedBackgrounds(prev => [...prev, background.id]);
    setActiveBackgroundId(background.id);
    handleNotify(UI_TEXT[language].backgroundPurchased, 'success');
    setActiveModal(null);
  };

  const handleApplyBackground = (backgroundId: string) => {
    setActiveBackgroundId(backgroundId);
    handleNotify(UI_TEXT[language].backgroundApplied, 'success');
    setActiveModal(null);
  };

  // Soundscape Handlers
  const handleSoundSelect = (soundId: string | null) => {
      setActiveSound(soundId);
      if (soundId) {
        setIsSoundPlaying(true);
      } else {
        setIsSoundPlaying(false);
      }
  };

  const handleToggleSoundPlay = () => {
      if (activeSound) {
          setIsSoundPlaying(prev => !prev);
      }
  };

  const handleSoundVolumeChange = (volume: number) => {
      setSoundVolume(volume);
  };


  const filteredConversations = useMemo(() => {
    if (!historySearchTerm.trim()) {
        return savedConversations;
    }
    const lowercasedTerm = historySearchTerm.toLowerCase();
    return savedConversations.filter(conv => {
        const titleMatch = conv.title.toLowerCase().includes(lowercasedTerm);
        const messageMatch = conv.messages.some(msg => 
            msg.text.toLowerCase().includes(lowercasedTerm)
        );
        return titleMatch || messageMatch;
    });
  }, [savedConversations, historySearchTerm]);

  const activeBackgroundStyle = useMemo(() => {
    const bg = BACKGROUNDS.find(b => b.id === activeBackgroundId);
    if (bg && bg.id !== 'default') {
        return { background: bg.style, backgroundSize: 'cover', backgroundAttachment: 'fixed' };
    }
    return {};
  }, [activeBackgroundId]);

  const hasUnreadNotifications = useMemo(() => inboxNotifications.some(n => !n.read), [inboxNotifications]);

  const handleOpenInbox = () => {
      setActiveModal('inbox');
      setInboxNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDeleteNotification = (id: string) => {
      setInboxNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearAllNotifications = () => {
      if (window.confirm(UI_TEXT[language].clearAllConfirm)) {
          setInboxNotifications([]);
      }
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="flex h-screen bg-gemini-dark-blue text-gemini-text-gray font-sans overflow-hidden">
      {activeModal === 'settings' && <Settings 
          language={language} 
          onClose={() => setActiveModal(null)}
          onClearConversation={handleClearConversation}
          onSaveConversation={handleSaveConversation}
          onExportChat={handleExportChat}
        />}
        
      {activeModal === 'promptStore' && <PromptStore
          isOpen={activeModal === 'promptStore'}
          language={language}
          onClose={() => setActiveModal(null)}
          onSelectPrompt={handleSelectPrompt}
        />}

      {activeModal === 'giftStore' && <GiftStore
          isOpen={activeModal === 'giftStore'}
          language={language}
          onClose={() => setActiveModal(null)}
          onClaim={handleClaimReward}
          nextClaimTimestamp={nextClaimTimestamp}
        />}
      
      {activeModal === 'backgroundStore' && <BackgroundStore
          isOpen={activeModal === 'backgroundStore'}
          language={language}
          onClose={() => setActiveModal(null)}
          coins={coins}
          gems={gems}
          onPurchase={handlePurchaseBackground}
          onApply={handleApplyBackground}
          purchasedIds={purchasedBackgrounds}
          activeId={activeBackgroundId}
          onNotify={handleNotify}
      />}

      {activeModal === 'vault' && <Vault
          isOpen={activeModal === 'vault'}
          language={language}
          onClose={() => setActiveModal(null)}
          purchasedIds={purchasedBackgrounds}
          activeId={activeBackgroundId}
          onApply={handleApplyBackground}
      />}

      {activeModal === 'gemStore' && <GemStore
        isOpen={activeModal === 'gemStore'}
        language={language}
        onClose={() => setActiveModal(null)}
        onRedeem={handleRedeemGems}
      />}

      {activeModal === 'coinStore' && <CoinStore
        isOpen={activeModal === 'coinStore'}
        language={language}
        onClose={() => setActiveModal(null)}
        onRedeem={handleRedeemCoins}
      />}

      {activeModal === 'inbox' && <Inbox
          isOpen={activeModal === 'inbox'}
          language={language}
          onClose={() => setActiveModal(null)}
          notifications={inboxNotifications}
          onDelete={handleDeleteNotification}
          onClearAll={handleClearAllNotifications}
      />}

      {activeModal === 'imageGenerator' && <ImageGenerator
        isOpen={activeModal === 'imageGenerator'}
        language={language}
        onClose={() => setActiveModal(null)}
      />}
       
      {activeModal === 'avatarGenerator' && <AvatarGenerator
        isOpen={activeModal === 'avatarGenerator'}
        language={language}
        onClose={() => setActiveModal(null)}
        onSetAvatar={(avatarUrl) => {
            setUserAvatar(avatarUrl);
            handleNotify(UI_TEXT[language].avatarSet, 'success');
            setActiveModal(null);
        }}
       />}

      {activeModal === 'textToSpeech' && <TextToSpeechGenerator
        isOpen={activeModal === 'textToSpeech'}
        language={language}
        onClose={() => setActiveModal(null)}
      />}

      {activeModal === 'imageStyler' && <ImageStyler
        isOpen={activeModal === 'imageStyler'}
        language={language}
        onClose={() => setActiveModal(null)}
      />}

      {activeModal === 'textToVideo' && <TextToVideoGenerator
        isOpen={activeModal === 'textToVideo'}
        language={language}
        onClose={() => setActiveModal(null)}
      />}

      {activeModal === 'appGenerator' && <AppGenerator
        isOpen={activeModal === 'appGenerator'}
        language={language}
        onClose={() => setActiveModal(null)}
        onOpenZipToApk={() => setActiveModal('zipToApk')}
      />}

      {activeModal === 'zipToApk' && <ZipToApkConverter
        isOpen={activeModal === 'zipToApk'}
        language={language}
        onClose={() => setActiveModal(null)}
      />}

        <HistorySidebar
            id="history-sidebar"
            isOpen={isSidebarOpen}
            language={language}
            conversations={filteredConversations}
            activeConversationId={activeConversationId}
            onNewChat={() => startNewChat(language, aiPersonality)}
            onLoadConversation={handleLoadConversation}
            onDeleteConversation={handleDeleteConversation}
            onClose={() => setIsSidebarOpen(false)}
            searchTerm={historySearchTerm}
            onSearchChange={setHistorySearchTerm}
        />

      <div className="flex flex-col flex-1 relative">
        <header className="flex items-center justify-between p-4 border-b border-gemini-light-blue shadow-md bg-gemini-dark-blue/80 backdrop-blur-sm z-20">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setIsSidebarOpen(prev => !prev)}
                    className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200"
                    aria-label="Toggle history"
                    aria-expanded={isSidebarOpen}
                    aria-controls="history-sidebar"
                >
                    <MenuIcon className="w-6 h-6" />
                </button>
                <h1 className="text-xl font-bold">{UI_TEXT[language].title}</h1>
                <div className="relative">
                    <select
                        value={aiPersonality}
                        onChange={(e) => handlePersonalityChange(e.target.value as AIPersonality)}
                        className="bg-gemini-mid-blue rounded-full pl-3 pr-8 py-1.5 text-sm font-semibold appearance-none focus:outline-none focus:ring-2 focus:ring-gemini-link-blue cursor-pointer"
                        aria-label={UI_TEXT[language].aiPersonality}
                    >
                        <option value="default">{UI_TEXT[language].personalityDefault}</option>
                        <option value="creative">{UI_TEXT[language].personalityCreative}</option>
                        <option value="sarcastic">{UI_TEXT[language].personalitySarcastic}</option>
                    </select>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setActiveModal('avatarGenerator')}
                    className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200"
                    aria-label={UI_TEXT[language].avatar}
                >
                    <UserCircleIcon className="w-6 h-6" />
                </button>
                <div className="relative">
                    <button
                        ref={soundscapesTriggerRef}
                        onClick={() => setIsSoundscapesOpen(prev => !prev)}
                        className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200"
                        aria-label={UI_TEXT[language].soundscapes}
                    >
                        <MusicNoteIcon className="w-6 h-6" />
                    </button>
                    <Soundscapes 
                        isOpen={isSoundscapesOpen}
                        language={language}
                        onClose={() => setIsSoundscapesOpen(false)}
                        triggerRef={soundscapesTriggerRef}
                        activeSound={activeSound}
                        isPlaying={isSoundPlaying}
                        volume={soundVolume}
                        onSoundSelect={handleSoundSelect}
                        onTogglePlay={handleToggleSoundPlay}
                        onVolumeChange={handleSoundVolumeChange}
                    />
                </div>
                <LanguageToggle language={language} toggleLanguage={toggleLanguage} />
            </div>
        </header>

        {/* Action Bar */}
        <div className="p-2 border-b border-gemini-light-blue shadow-sm bg-gemini-dark-blue/80 backdrop-blur-sm z-10">
            <div className="max-w-3xl mx-auto flex justify-between items-center gap-4">
                {/* Left side: Action Icons */}
                <div className="flex items-center gap-1">
                    <button title={UI_TEXT[language].store} onClick={() => setActiveModal('promptStore')} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200" aria-label={UI_TEXT[language].store}>
                        <StoreIcon className="w-6 h-6" />
                    </button>
                    <button title={UI_TEXT[language].vault} onClick={() => setActiveModal('vault')} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200" aria-label={UI_TEXT[language].vault}>
                        <VaultIcon className="w-6 h-6" />
                    </button>
                    <button title={UI_TEXT[language].backgrounds} onClick={() => setActiveModal('backgroundStore')} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200" aria-label={UI_TEXT[language].backgrounds}>
                        <PaletteIcon className="w-6 h-6" />
                    </button>
                    <button title={UI_TEXT[language].gift} onClick={() => setActiveModal('giftStore')} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200" aria-label={UI_TEXT[language].gift}>
                        <GiftIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* Right side: Currencies & Util Icons */}
                <div className="flex items-center gap-2">
                    <button onClick={() => setActiveModal('coinStore')} className="flex items-center gap-2 bg-gemini-mid-blue rounded-full px-3 py-1.5 cursor-pointer hover:bg-gemini-light-blue transition-colors" aria-label={`${coins.toLocaleString()} coins. Open Coin Store.`}>
                        <CoinIcon className="w-5 h-5 text-yellow-400" />
                        <span className="font-semibold text-sm">{coins.toLocaleString()}</span>
                    </button>
                    <button onClick={() => setActiveModal('gemStore')} className="flex items-center gap-2 bg-gemini-mid-blue rounded-full px-3 py-1.5 cursor-pointer hover:bg-gemini-light-blue transition-colors" aria-label={`${gems.toLocaleString()} gems. Open Gem Store.`}>
                        <GemIcon className="w-5 h-5 text-cyan-400" />
                        <span className="font-semibold text-sm">{gems.toLocaleString()}</span>
                    </button>
                    <button title={UI_TEXT[language].inbox} onClick={handleOpenInbox} className="relative p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200" aria-label={UI_TEXT[language].inbox}>
                        <MailIcon className="w-6 h-6" />
                        {hasUnreadNotifications && (
                            <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-gemini-dark-blue" aria-hidden="true"></span>
                        )}
                    </button>
                    <button title={UI_TEXT[language].settings} onClick={() => setActiveModal('settings')} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors duration-200" aria-label={UI_TEXT[language].settings}>
                        <SettingsIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
      
        <main className="flex-1 overflow-y-auto transition-all duration-500" style={activeBackgroundStyle}>
            <div ref={chatContainerRef} role="log" className="h-full overflow-y-auto p-4 md:p-6">
              <div className="max-w-3xl mx-auto">
                {messages.map((msg, index) => (
                    <ChatMessage 
                        key={msg.id} 
                        message={msg} 
                        language={language} 
                        activeBackgroundId={activeBackgroundId} 
                        onToggleLike={handleToggleLike}
                        onEditMessage={handleStartEditMessage}
                        isStreaming={isLoading && msg.role === Role.MODEL && index === messages.length - 1}
                        userAvatar={userAvatar}
                    />
                ))}
                {isLoading && messages[messages.length - 1]?.role === Role.USER && (
                    <div className="flex gap-3 my-4">
                    <div className="relative w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0" role="img" aria-label="STENPAN AI avatar">
                        <svg className="w-6 h-6 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.18 16.5h-1.36l-.73-2.25h-3.18l-.73 2.25H5l3.81-10.27h1.41L14.03 18.5zM10.9 9.53L9.63 13.5h2.54L10.9 9.53zM19 13.25c0 .97-.78 1.75-1.75 1.75S15.5 14.22 15.5 13.25v-2.5c0-.97.78-1.75 1.75-1.75s1.75.78 1.75 1.75v2.5z"/>
                        </svg>
                    </div>
                    <TypingIndicator />
                    </div>
                )}
                {error && <div role="alert" className="text-red-400 text-center">{error}</div>}
              </div>
            </div>
        </main>

        <footer className="p-4 md:p-6 bg-gemini-dark-blue border-t border-gemini-light-blue z-10">
            <div className="max-w-3xl mx-auto">
            
            <SmartReplies 
                replies={smartReplies}
                onSelectReply={(reply) => handleSendMessage(reply)}
                language={language}
            />

            {editingMessageId && (
                <div className="text-center text-xs text-yellow-400 mb-2 animate-fadeInUp">
                    Editing message... Send to apply changes.
                </div>
            )}
            {selectedImage && (
                <div className="relative inline-block mb-2 bg-gemini-light-blue p-2 rounded-lg">
                    <img src={selectedImage.b64} alt="Selected preview" className="max-h-24 rounded-md" />
                    <button
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-0 right-0 -mt-2 -mr-2 bg-gemini-dark-blue rounded-full p-1 text-gemini-icon-gray hover:text-white transition-colors"
                    aria-label={UI_TEXT[language].removeImage}
                    >
                    <CloseIcon className="w-5 h-5" />
                    </button>
                </div>
                )}
            <div className="flex items-center bg-gemini-mid-blue rounded-full p-2 shadow-inner">
                 <button
                    onClick={() => setActiveModal('appGenerator')}
                    disabled={isLoading}
                    className="p-3 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue disabled:opacity-50 transition-colors duration-200"
                    aria-label={UI_TEXT[language].appGenerator}
                >
                    <CodeIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={() => setActiveModal('imageStyler')}
                    disabled={isLoading}
                    className="p-3 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue disabled:opacity-50 transition-colors duration-200"
                    aria-label={UI_TEXT[language].imageStyler}
                >
                    <MagicWandIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={() => setActiveModal('imageGenerator')}
                    disabled={isLoading}
                    className="p-3 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue disabled:opacity-50 transition-colors duration-200"
                    aria-label={UI_TEXT[language].generateImage}
                >
                    <ImageIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={() => setActiveModal('textToVideo')}
                    disabled={isLoading}
                    className="p-3 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue disabled:opacity-50 transition-colors duration-200"
                    aria-label={UI_TEXT[language].textToVideo}
                >
                    <VideoIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={() => setActiveModal('textToSpeech')}
                    disabled={isLoading}
                    className="p-3 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue disabled:opacity-50 transition-colors duration-200"
                    aria-label={UI_TEXT[language].textToSpeech}
                >
                    <SpeakerIcon className="w-5 h-5" />
                </button>
                <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="p-3 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue disabled:opacity-50 transition-colors duration-200"
                aria-label={UI_TEXT[language].addImage}
                >
                <PlusIcon className="w-5 h-5" />
                </button>
                <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
                />
                <label htmlFor="chat-input" className="visually-hidden">{UI_TEXT[language].placeholder}</label>
                <input
                id="chat-input"
                type="text"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                placeholder={isListening ? UI_TEXT[language].listening : (selectedImage ? UI_TEXT[language].imagePlaceholder : UI_TEXT[language].placeholder)}
                className="flex-grow bg-transparent text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none px-4"
                disabled={isLoading}
                />
                 <button
                    onClick={handleToggleListening}
                    disabled={isLoading}
                    className={`p-3 rounded-full hover:bg-gemini-light-blue disabled:opacity-50 transition-colors duration-200 ${isListening ? 'text-red-500' : 'text-gemini-icon-gray'}`}
                    aria-label={UI_TEXT[language].voiceInput}
                >
                    <MicrophoneIcon className="w-5 h-5" />
                </button>
                <button
                onClick={() => handleSendMessage()}
                disabled={isLoading || (!currentInput.trim() && !selectedImage)}
                className="p-3 rounded-full bg-gemini-light-blue text-gemini-text-gray disabled:bg-gemini-mid-blue disabled:text-gemini-icon-gray hover:bg-gray-600 transition-colors duration-200 disabled:opacity-70"
                aria-label={UI_TEXT[language].send}
                >
                <SendIcon className="w-5 h-5" />
                </button>
            </div>
            </div>
        </footer>

        <Notification notification={notification} onDismiss={() => setNotification(null)} />
      </div>
    </div>
  );
};

export default App;