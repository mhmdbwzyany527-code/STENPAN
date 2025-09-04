
export enum Role {
  USER = 'user',
  MODEL = 'model',
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  image?: string; // base64 data URL
  mimeType?: string;
  liked?: boolean;
}

export type Language = 'en' | 'ar';

export type AIPersonality = 'default' | 'creative' | 'sarcastic';

export interface Conversation {
  id:string;
  title: string;
  messages: Message[];
}

export interface Background {
  id: string;
  name: string;
  thumbnail: string;
  style: string;
  price: number;
  gemPrice?: number;
}

export interface InboxNotification {
  id: string;
  text: string;
  timestamp: number;
  read: boolean;
}

export interface Soundscape {
  id: string;
  name: string;
  icon: string;
}