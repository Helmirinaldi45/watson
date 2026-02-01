
import React from 'react';
import { Eye, Ear, Mic, Volume2, Type } from 'lucide-react';

interface Props {
  isHighContrast: boolean;
  setIsHighContrast: (v: boolean) => void;
  isLargeFont: boolean;
  setIsLargeFont: (v: boolean) => void;
  isTTSActive: boolean;
  setIsTTSActive: (v: boolean) => void;
}

const AccessibilityControls: React.FC<Props> = ({
  isHighContrast, setIsHighContrast,
  isLargeFont, setIsLargeFont,
  isTTSActive, setIsTTSActive
}) => {
  return (
    <div className="flex items-center gap-2 bg-white/10 p-2 rounded-lg border border-white/20">
      <button 
        onClick={() => setIsHighContrast(!isHighContrast)}
        className={`p-2 rounded transition-colors ${isHighContrast ? 'bg-yellow-400 text-black' : 'text-gray-400 hover:text-white'}`}
        title="High Contrast Mode (Vision)"
      >
        <Eye size={18} />
      </button>
      <button 
        onClick={() => setIsLargeFont(!isLargeFont)}
        className={`p-2 rounded transition-colors ${isLargeFont ? 'bg-indigo-400 text-white' : 'text-gray-400 hover:text-white'}`}
        title="Large Font Mode (Vision)"
      >
        <Type size={18} />
      </button>
      <button 
        onClick={() => setIsTTSActive(!isTTSActive)}
        className={`p-2 rounded transition-colors ${isTTSActive ? 'bg-emerald-400 text-black' : 'text-gray-400 hover:text-white'}`}
        title="Voice Feedback Mode (Blind/Vision)"
      >
        <Volume2 size={18} />
      </button>
    </div>
  );
};

export default AccessibilityControls;
