import React, { useState } from 'react';
import { Message, Role, Language } from '../types';
import { UI_TEXT } from '../constants';
import { CopyIcon, CheckIcon, ThumbUpIcon, EditIcon } from './icons';

interface ChatMessageProps {
  message: Message;
  language: Language;
  activeBackgroundId: string;
  onToggleLike: (messageId: string) => void;
  onEditMessage: (messageId: string, text: string) => void;
  isStreaming?: boolean;
  userAvatar?: string | null;
}

const UserIcon: React.FC<{ avatarUrl?: string | null }> = ({ avatarUrl }) => {
    if (avatarUrl) {
        return (
            <img 
                src={avatarUrl} 
                alt="User avatar" 
                className="w-8 h-8 rounded-full flex-shrink-0 object-cover" 
            />
        );
    }
    return (
        <div className="relative w-8 h-8 overflow-hidden bg-gray-600 rounded-full flex-shrink-0" role="img" aria-label="User avatar">
            <svg className="absolute w-10 h-10 text-gray-400 -left-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path></svg>
        </div>
    );
};

const GeminiIcon: React.FC<{isSnowy?: boolean}> = ({ isSnowy }) => {
    const iconContainerClasses = isSnowy 
      ? "relative w-8 h-8 bg-white/50 backdrop-blur-sm border border-white/60 rounded-full flex items-center justify-center flex-shrink-0"
      : "relative w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0";
    const svgClasses = isSnowy ? "w-6 h-6 text-sky-800" : "w-6 h-6 text-white";

    return (
        <div className={iconContainerClasses} role="img" aria-label="STENPAN AI avatar">
            <svg className={svgClasses} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.18 16.5h-1.36l-.73-2.25h-3.18l-.73 2.25H5l3.81-10.27h1.41L14.03 18.5zM10.9 9.53L9.63 13.5h2.54L10.9 9.53zM19 13.25c0 .97-.78 1.75-1.75 1.75S15.5 14.22 15.5 13.25v-2.5c0-.97.78-1.75 1.75-1.75s1.75.78 1.75 1.75v2.5z"/>
            </svg>
        </div>
    );
};

const renderInlineMarkdown = (text: string): React.ReactNode => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
            return <em key={index}>{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
            return <code key={index} className="bg-gemini-light-blue text-gemini-text-gray px-1.5 py-0.5 rounded-sm text-sm font-mono">{part.slice(1, -1)}</code>;
        }
        return part;
    });
};

const MarkdownRenderer: React.FC<{ text: string, language: Language }> = ({ text, language }) => {
    const blocks = text.split(/(```[\s\S]*?```)/g);

    return (
        <div>
            {blocks.map((block, index) => {
                if (block.startsWith('```') && block.endsWith('```')) {
                    const codeContent = block.slice(3, -3).trim();
                    const lang = codeContent.match(/^(\w+)\n/)?.[1] || '';
                    const code = lang ? codeContent.slice(lang.length).trim() : codeContent;
                    return (
                        <div key={index} className="bg-gemini-dark-blue rounded-md my-2 overflow-hidden">
                           <div className="flex justify-between items-center bg-gemini-light-blue px-4 py-1.5">
                                <span className="text-sm text-gemini-icon-gray">{lang || UI_TEXT[language].codeBlock}</span>
                           </div>
                           <pre className="p-4 text-sm overflow-x-auto"><code className={`language-${lang}`}>{code}</code></pre>
                        </div>
                    );
                }
                
                const lines = block.split('\n');
                const listItems: {type: 'ul' | 'ol', items: React.ReactNode[]}[] = [];

                const renderedLines = lines.reduce((acc, line) => {
                    const ulMatch = line.match(/^\s*[-*]\s+(.*)/);
                    if (ulMatch) {
                        const lastList = listItems[listItems.length - 1];
                        if (lastList && lastList.type === 'ul') {
                            lastList.items.push(<li key={acc.length + lastList.items.length}>{renderInlineMarkdown(ulMatch[1])}</li>);
                        } else {
                            listItems.push({ type: 'ul', items: [<li key={acc.length}>{renderInlineMarkdown(ulMatch[1])}</li>] });
                        }
                        return acc;
                    }
                    
                    const olMatch = line.match(/^\s*\d+\.\s+(.*)/);
                    if (olMatch) {
                        const lastList = listItems[listItems.length - 1];
                        if (lastList && lastList.type === 'ol') {
                            lastList.items.push(<li key={acc.length + lastList.items.length}>{renderInlineMarkdown(olMatch[1])}</li>);
                        } else {
                            listItems.push({ type: 'ol', items: [<li key={acc.length}>{renderInlineMarkdown(olMatch[1])}</li>] });
                        }
                        return acc;
                    }

                    if (listItems.length > 0) {
                       listItems.forEach((list, i) => {
                           if (list.type === 'ul') {
                               acc.push(<ul key={`ul-${i}-${acc.length}`} className="list-disc list-inside my-2 pl-4">{list.items}</ul>);
                           } else {
                               acc.push(<ol key={`ol-${i}-${acc.length}`} className="list-decimal list-inside my-2 pl-4">{list.items}</ol>);
                           }
                       });
                       listItems.length = 0; // Clear the list
                    }

                    if (line.trim()) {
                      acc.push(<div key={acc.length}>{renderInlineMarkdown(line)}</div>);
                    } else if (acc.length > 0 && acc[acc.length - 1] !== '\n') {
                      // Preserve single empty lines for paragraph breaks
                      acc.push('\n');
                    }
                    
                    return acc;
                }, [] as React.ReactNode[]);

                if (listItems.length > 0) {
                    listItems.forEach((list, i) => {
                       if (list.type === 'ul') {
                           renderedLines.push(<ul key={`ul-end-${i}`} className="list-disc list-inside my-2 pl-4">{list.items}</ul>);
                       } else {
                           renderedLines.push(<ol key={`ol-end-${i}`} className="list-decimal list-inside my-2 pl-4">{list.items}</ol>);
                       }
                    });
                }
                
                return <div key={index}>{renderedLines.map((node, i) => <React.Fragment key={i}>{node}{node === '\n' ? <br/> : ''}</React.Fragment>)}</div>;
            })}
        </div>
    );
};


export const ChatMessage: React.FC<ChatMessageProps> = ({ message, language, activeBackgroundId, onToggleLike, onEditMessage, isStreaming, userAvatar }) => {
  const [isCopied, setIsCopied] = useState(false);
  const isUser = message.role === Role.USER;
  const isSnowyTheme = activeBackgroundId === 'snowy_mountains';

  const messageContainerClasses = 'flex gap-3 my-4 animate-fadeInUp';

  let messageBubbleClasses = '';
  let textColorClass = '';
  let copyButtonClass = '';
  let likeButtonClass = '';
  let editButtonClass = '';

  if (isSnowyTheme) {
    messageBubbleClasses = 'bg-white/20 backdrop-blur-md p-4 rounded-xl border border-white/30 shadow-lg';
    textColorClass = 'text-black';
    const baseButtonClass = 'p-1.5 rounded-full transition-all duration-200 bg-white/30 bg-opacity-50 opacity-0 group-hover:opacity-100 hover:bg-white/50';
    copyButtonClass = `${baseButtonClass} ${isCopied ? 'bg-green-500 text-white' : 'text-black'}`;
    likeButtonClass = `${baseButtonClass} ${message.liked ? 'text-blue-800' : 'text-black'}`;
    editButtonClass = `${baseButtonClass} text-black`;
  } else {
    messageBubbleClasses = isUser
      ? 'bg-gemini-light-blue p-4 rounded-lg'
      : 'bg-transparent p-4 rounded-lg';
    textColorClass = 'text-gemini-text-gray';
    const baseButtonClass = 'p-1.5 rounded-full text-gemini-icon-gray transition-all duration-200 bg-gemini-dark-blue bg-opacity-50 opacity-0 group-hover:opacity-100 hover:bg-gemini-light-blue';
    copyButtonClass = `${baseButtonClass} ${isCopied ? 'bg-green-500 text-white' : ''}`;
    likeButtonClass = `${baseButtonClass} ${message.liked ? 'text-gemini-link-blue' : ''}`;
    editButtonClass = baseButtonClass;
  }


  const handleCopy = () => {
    if (isCopied || !message.text) return;
    navigator.clipboard.writeText(message.text)
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      })
      .catch(err => {
        console.error('Could not copy text: ', err);
      });
  };

  return (
    <div className={messageContainerClasses} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex-shrink-0">
        {isUser ? <UserIcon avatarUrl={userAvatar} /> : <GeminiIcon isSnowy={isSnowyTheme} />}
      </div>
      <div className={`flex-grow`}>
        <div className={`${messageBubbleClasses} group relative`}>
          {message.image && (
            <img src={message.image} alt="User upload" className="max-w-xs max-h-64 rounded-lg mb-2" />
          )}
          <div className={`whitespace-pre-wrap ${textColorClass}`}>
            {isUser ? (
                message.text.split('\n').map((line, i) => <div key={i}>{line}</div>)
            ) : (
                <MarkdownRenderer text={message.text} language={language} />
            )}
            {isStreaming && message.text.length > 0 && <span className="inline-block w-0.5 h-5 bg-gemini-link-blue animate-blink align-bottom" />}
          </div>
          {message.text && (
            <div className="absolute bottom-1 right-1 flex items-center gap-1">
                {isUser && (
                     <button
                        onClick={() => onEditMessage(message.id, message.text)}
                        className={editButtonClass}
                        aria-label={UI_TEXT[language].editMessage}
                    >
                        <EditIcon className="w-4 h-4" />
                    </button>
                )}
                {!isUser && (
                    <button
                        onClick={() => onToggleLike(message.id)}
                        className={likeButtonClass}
                        aria-label={message.liked ? 'Unlike message' : 'Like message'}
                    >
                        <ThumbUpIcon className="w-4 h-4" />
                    </button>
                )}
                <button
                    onClick={handleCopy}
                    className={copyButtonClass}
                    aria-label={isCopied ? 'Copied' : 'Copy message'}
                    disabled={isCopied}
                >
                    {isCopied ? (
                        <CheckIcon className="w-4 h-4" />
                    ) : (
                        <CopyIcon className="w-4 h-4" />
                    )}
                </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};