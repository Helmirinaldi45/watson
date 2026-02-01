import React, { useState } from 'react';
import { Bot, Chrome, Shield } from 'lucide-react';

interface Props {
  onLogin: () => void;
}

const LoginModal: React.FC<Props> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    setLoading(true);
    // Simulate auth flow managed by parent via service
    onLogin();
  };

  return (
    <div className="fixed inset-0 bg-gray-900/90 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden text-center p-8 animate-fadeIn">
        <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Bot size={32} />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome to USEE</h1>
        <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-6">Empowering Human with AI</p>
        
        <p className="text-gray-500 mb-8 text-sm leading-relaxed">
          The all-in-one AI platform for professionals. Login to access your custom agents, marketplace, and multi-modal tools.
        </p>

        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-white border border-gray-300 text-gray-700 font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors shadow-sm mb-6"
        >
          {loading ? (
             <div className="w-5 h-5 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin"></div>
          ) : (
             <Chrome size={20} className="text-red-500" />
          )}
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <Shield size={12} />
          <span>Secured by Google Identity Services</span>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;