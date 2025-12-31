export enum Sender {
  User = 'user',
  Bot = 'bot',
  System = 'system'
}

export interface EmailPayload {
  recipient: string;
  subject: string;
  body: string;
  data: {
    user_name: string;
    user_contact: string;
    chat_summary: string;
  };
}

export interface MessageAction {
  label: string;
  // Προσθέτουμε το 'close' στους επιτρεπόμενους τύπους
  type: 'email' | 'link' | 'close'; 
  url?: string;
  payload?: EmailPayload;
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  isError?: boolean;
  action?: MessageAction;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
}