import React from 'react';
import { Language } from '../types';

interface SmartRepliesProps {
  replies: string[];
  onSelectReply: (reply: string) => void;
  language: Language;
}

export const SmartReplies: React.FC<SmartRepliesProps> = ({ replies, onSelectReply, language }) => {
  if (replies.length === 0) {
    return null;
  }

  return (
    <div dir="ltr" className="flex items-center justify-center gap-2 mb-3 flex-wrap">
      {replies.map((reply, index) => (
        <button
          key={index}
          onClick={() => onSelectReply(reply)}
          className="px-4 py-2 text-sm rounded-full bg-gemini-light-blue text-gemini-text-gray hover:bg-opacity-80 transition-colors animate-slideInUp"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          {reply}
        </button>
      ))}
    </div>
  );
};
