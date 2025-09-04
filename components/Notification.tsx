import React from 'react';
import { CloseIcon } from './icons';

export interface NotificationType {
  message: string;
  type: 'error' | 'success' | 'info';
}

interface NotificationProps {
  notification: NotificationType | null;
  onDismiss: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ notification, onDismiss }) => {
  if (!notification) return null;

  const baseClasses = "fixed bottom-24 left-1/2 -translate-x-1/2 max-w-md w-11/12 p-4 rounded-lg shadow-xl flex items-center justify-between z-50 transition-transform duration-300";
  
  const typeClasses = {
    error: 'bg-red-800 text-white',
    success: 'bg-green-700 text-white',
    info: 'bg-blue-700 text-white',
  };

  const role = notification.type === 'error' ? 'alert' : 'status';

  return (
    <div className={`${baseClasses} ${typeClasses[notification.type]}`} role={role}>
      <span className="flex-grow">{notification.message}</span>
      <button onClick={onDismiss} aria-label="Dismiss notification" className="p-1 rounded-full hover:bg-black/20">
        <CloseIcon className="w-5 h-5" />
      </button>
    </div>
  );
};