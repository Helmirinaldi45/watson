import React from 'react';
import { Message } from '../types';
import { VolumeIcon, MaximizeIcon } from './Icons';

interface ChatMessageProps {
  message: Message;
  onSpeak: (text: string) => void;
  onMaximize: (text: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onSpeak, onMaximize }) => {
  const isMe = message.sender === 'deaf';

  return (
    <div className={`flex w-full mb-4 ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`
          max-w-[85%] rounded-2xl p-4 relative group
          ${isMe 
            ? 'bg-brand-600 text-white rounded-tr-none' 
            : 'bg-slate-700 text-slate-100 rounded-tl-none border border-slate-600'}
        `}
      >
        <p className="text-lg md:text-xl leading-relaxed whitespace-pre-wrap">{message.text}</p>
        
        <div className={`flex gap-2 mt-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity ${isMe ? 'justify-end' : 'justify-start'}`}>
          {isMe && (
            <button 
              onClick={() => onSpeak(message.text)}
              className="p-2 bg-black/20 hover:bg-black/40 rounded-full transition-colors"
              aria-label="Speak message"
            >
              <VolumeIcon className="w-4 h-4 text-white" />
            </button>
          )}
          
          <button 
            onClick={() => onMaximize(message.text)}
            className="p-2 bg-black/20 hover:bg-black/40 rounded-full transition-colors"
            aria-label="Show large text"
          >
            <MaximizeIcon className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
