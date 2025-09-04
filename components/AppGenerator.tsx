import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Language } from '../types';
import { UI_TEXT } from '../constants';
import { generateWebApp } from '../services/geminiService';
import { useModalFocus } from '../hooks/useModalFocus';
import { CloseIcon, CopyIcon, CheckIcon, DownloadIcon, AndroidIcon } from './icons';

interface AppGeneratorProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onOpenZipToApk: () => void;
}

const LoadingState: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center text-center h-full" role="status" aria-live="polite">
    <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-gemini-link-blue" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <p className="mt-4 text-lg">{message}</p>
  </div>
);

const CodeBlock: React.FC<{ code: string; language: Language }> = ({ code, language }) => {
    const [copied, setCopied] = useState(false);
    const uiText = UI_TEXT[language];

    const handleCopy = () => {
        navigator.clipboard.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="relative bg-gemini-dark-blue rounded-lg h-full">
            <button
                onClick={handleCopy}
                className="absolute top-2 right-2 p-2 bg-gemini-light-blue rounded-md text-gemini-icon-gray hover:text-white"
                aria-label={copied ? uiText.copied : uiText.copyCode}
            >
                {copied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
            </button>
            <pre className="p-4 pt-12 text-sm text-gemini-text-gray overflow-auto h-full"><code className="whitespace-pre-wrap font-mono">{code}</code></pre>
        </div>
    );
};

export const AppGenerator: React.FC<AppGeneratorProps> = ({ isOpen, language, onClose, onOpenZipToApk }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState<{ html: string; css: string; javascript: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [promptUsedForGen, setPromptUsedForGen] = useState<string>('');
  const [loadingMessage, setLoadingMessage] = useState('');
  const loadingIntervalRef = useRef<number | null>(null);
  const [viewMode, setViewMode] = useState<'editor' | 'preview'>('editor');
  
  const modalRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const uiText = UI_TEXT[language];
  
  const handleClose = () => {
    if (viewMode === 'preview') {
      setViewMode('editor');
    } else {
      onClose();
    }
  }
  useModalFocus(viewMode === 'preview' ? previewRef : modalRef, isOpen, handleClose);

  useEffect(() => {
    if (!isOpen) {
        setIsLoading(false);
        setError(null);
        setActiveTab('html');
        setViewMode('editor');
        if (loadingIntervalRef.current) {
            clearInterval(loadingIntervalRef.current);
        }
    }
  }, [isOpen]);

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    if (generatedCode && e.target.value !== promptUsedForGen) {
      setGeneratedCode(null);
      setError(null);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedCode(null);
    setActiveTab('html');

    const loadingMessages = [
        uiText.generatingApp,
        uiText.generatingAppMessage1,
        uiText.generatingAppMessage2,
        uiText.generatingAppMessage3,
    ];
    setLoadingMessage(loadingMessages[0]);

    let messageIndex = 0;
    loadingIntervalRef.current = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[messageIndex]);
    }, 3000);

    try {
      const code = await generateWebApp(prompt);
      setGeneratedCode(code);
      setPromptUsedForGen(prompt);
      setViewMode('preview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
      setViewMode('editor');
    } finally {
      setIsLoading(false);
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
      }
    }
  };

  const fullHtmlForPreview = useMemo(() => {
    if (!generatedCode) return '';
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>App Preview</title>
        <style>
          body { font-family: sans-serif; margin: 0; padding: 20px; background-color: #f0f0f0; }
          ${generatedCode.css}
        </style>
      </head>
      <body>
        ${generatedCode.html}
        <script>
          ${generatedCode.javascript}
        </script>
      </body>
      </html>
    `;
  }, [generatedCode]);

  const handleDownload = () => {
    if (!fullHtmlForPreview) return;
    const blob = new Blob([fullHtmlForPreview], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'generated-app.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  if (viewMode === 'preview' && generatedCode) {
    return (
        <div
            ref={previewRef}
            className="fixed inset-0 bg-gemini-dark-blue flex flex-col z-50 p-4"
            aria-modal="true"
            role="dialog"
            aria-labelledby="preview-title"
            dir={language === 'ar' ? 'rtl' : 'ltr'}
        >
            <div className="flex justify-between items-center mb-4 text-white flex-shrink-0">
                <h2 id="preview-title" className="text-2xl font-bold">{uiText.preview}</h2>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors bg-gemini-mid-blue text-gemini-icon-gray hover:bg-gemini-light-blue"
                    >
                        <DownloadIcon className="w-5 h-5" />
                        {uiText.downloadCode}
                    </button>
                    <button
                        onClick={() => setViewMode('editor')}
                        className="px-4 py-2 rounded-md bg-gemini-light-blue font-semibold hover:bg-opacity-80"
                    >
                        {uiText.backToEditor}
                    </button>
                    <button onClick={onClose} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors" aria-label="Close">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
            <iframe
                srcDoc={fullHtmlForPreview}
                title={uiText.preview}
                className="w-full h-full border-2 border-gemini-light-blue bg-white rounded-lg"
                sandbox="allow-scripts allow-modals"
            />
        </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="app-generator-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="bg-gemini-mid-blue w-full max-w-6xl h-[90vh] flex flex-col p-6 rounded-2xl shadow-xl border border-gemini-light-blue"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 id="app-generator-title" className="text-2xl font-bold text-gemini-text-gray">{uiText.appGeneratorTitle}</h2>
          <button onClick={onClose} className="p-2 rounded-full text-gemini-icon-gray hover:bg-gemini-light-blue transition-colors" aria-label="Close">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <p className="text-sm text-gemini-icon-gray mb-4">{uiText.appGeneratorExperimental}</p>


        <div className="flex-grow flex flex-col md:flex-row gap-6 overflow-hidden">
          {/* Controls */}
          <div className="w-full md:w-1/3 flex flex-col gap-4 flex-shrink-0">
            <div>
              <label htmlFor="app-prompt" className="block text-sm font-medium text-gemini-icon-gray mb-1">{uiText.appGeneratorDescription}</label>
              <textarea
                id="app-prompt"
                rows={15}
                value={prompt}
                onChange={handlePromptChange}
                placeholder={uiText.appGeneratorPlaceholder}
                className="w-full bg-gemini-light-blue rounded-lg py-2 px-4 text-gemini-text-gray placeholder-gemini-icon-gray focus:outline-none focus:ring-2 focus:ring-gemini-link-blue"
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="w-full mt-auto p-3 rounded-lg text-lg font-semibold transition-colors duration-200
                         disabled:bg-gemini-light-blue disabled:text-gemini-icon-gray disabled:cursor-not-allowed
                         bg-gemini-link-blue text-gemini-dark-blue hover:bg-opacity-80"
            >
              {isLoading ? uiText.generatingApp : uiText.generateApp}
            </button>
          </div>

          {/* Output Display */}
          <div className="w-full md:w-2/3 flex flex-col bg-gemini-dark-blue rounded-lg overflow-hidden">
            <div className="flex-shrink-0 flex items-center justify-between border-b border-gemini-light-blue p-2 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                    <button
                        key="preview"
                        disabled={!generatedCode}
                        onClick={() => setViewMode('preview')}
                        className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors text-gemini-icon-gray hover:bg-gemini-light-blue disabled:text-gray-600 disabled:hover:bg-transparent disabled:opacity-50`}
                    >
                        {uiText.preview}
                    </button>
                    {['html', 'css', 'js'].map(tab => (
                        <button
                            key={tab}
                            disabled={!generatedCode}
                            onClick={() => setActiveTab(tab as 'html' | 'css' | 'js')}
                            className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                                activeTab === tab
                                ? 'bg-gemini-light-blue text-white'
                                : 'text-gemini-icon-gray hover:bg-gemini-mid-blue disabled:text-gray-600 disabled:hover:bg-transparent disabled:opacity-50'
                            }`}
                        >
                            {uiText[tab as 'html' | 'css' | 'js']}
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleDownload}
                        disabled={!generatedCode}
                        className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold rounded-md transition-colors text-gemini-icon-gray hover:bg-gemini-light-blue disabled:text-gray-600 disabled:hover:bg-transparent disabled:opacity-50"
                    >
                        <DownloadIcon className="w-4 h-4" />
                        {uiText.downloadCode}
                    </button>
                    <button
                        onClick={onOpenZipToApk}
                        disabled={!generatedCode}
                        className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold rounded-md transition-colors text-gemini-icon-gray hover:bg-gemini-light-blue disabled:text-gray-600 disabled:hover:bg-transparent disabled:opacity-50"
                    >
                        <AndroidIcon className="w-4 h-4" />
                        {uiText.zipToApk}
                    </button>
                </div>
            </div>
            <div className="flex-grow p-2 overflow-auto">
                {isLoading ? (
                <LoadingState message={loadingMessage} />
                ) : error ? (
                <div className="flex items-center justify-center h-full text-red-400 p-4 text-center" role="alert">{error}</div>
                ) : generatedCode ? (
                    <div className="h-full">
                        {activeTab === 'html' && <CodeBlock code={generatedCode.html} language={language} />}
                        {activeTab === 'css' && <CodeBlock code={generatedCode.css} language={language} />}
                        {activeTab === 'js' && <CodeBlock code={generatedCode.javascript} language={language} />}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gemini-icon-gray">
                        <p>Your generated app will appear here.</p>
                    </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};