
import React from 'react';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-center space-x-2 p-4" role="status" aria-live="polite">
      <div className="w-2 h-2 bg-gemini-icon-gray rounded-full animate-bounce [animation-delay:-0.3s]"></div>
      <div className="w-2 h-2 bg-gemini-icon-gray rounded-full animate-bounce [animation-delay:-0.15s]"></div>
      <div className="w-2 h-2 bg-gemini-icon-gray rounded-full animate-bounce"></div>
      <span className="visually-hidden">STENPAN is typing...</span>
    </div>
  );
};