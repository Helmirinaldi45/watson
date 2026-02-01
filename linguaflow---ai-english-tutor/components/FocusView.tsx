import React from 'react';
import { MinimizeIcon } from './Icons';

interface FocusViewProps {
  text: string;
  onClose: () => void;
}

export const FocusView: React.FC<FocusViewProps> = ({ text, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 p-4 bg-slate-800 rounded-full text-white hover:bg-slate-700 transition-colors"
      >
        <MinimizeIcon className="w-8 h-8" />
      </button>
      
      <div className="flex-1 flex items-center justify-center w-full">
        <p className="text-white text-center font-bold text-5xl md:text-7xl leading-tight break-words max-w-4xl">
          {text}
        </p>
      </div>
      
      <p className="text-slate-500 text-sm mt-8 pb-4">Tap close to return to chat</p>
    </div>
  );
};
