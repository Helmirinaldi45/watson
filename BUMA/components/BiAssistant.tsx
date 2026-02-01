
import React, { useState, useRef, useEffect } from 'react';
import { BiChatMessage, ProductMetric } from '../types';
import { askBiAssistant } from '../services/geminiService';

interface BiAssistantProps {
  metrics: ProductMetric[];
  totalRevenue: number;
}

const BiAssistant: React.FC<BiAssistantProps> = ({ metrics, totalRevenue }) => {
  const [messages, setMessages] = useState<BiChatMessage[]>([
    {
      role: 'assistant',
      content: 'System ready. Ask me anything about your sales performance, top products, or growth opportunities.',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: BiChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const response = await askBiAssistant(input, metrics, totalRevenue);
    
    const aiMsg: BiChatMessage = {
      role: 'assistant',
      content: response,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 flex flex-col h-[500px] overflow-hidden terminal-shadow">
      <div className="bg-slate-800/50 px-6 py-3 border-b border-slate-700 flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400 mono flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
          AI Business Consultant
        </h3>
        <span className="text-[10px] text-slate-500 mono uppercase tracking-tighter">Strategic Terminal v1.0</span>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
              msg.role === 'user' 
              ? 'bg-indigo-600 text-white rounded-tr-none' 
              : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
            }`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] font-black uppercase tracking-widest opacity-50">
                  {msg.role === 'user' ? 'Operator' : 'AI Consultant'}
                </span>
              </div>
              <p className="leading-relaxed whitespace-pre-line">{msg.content}</p>
              <div className="text-[9px] text-right mt-1 opacity-30 mono">{msg.timestamp}</div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-2xl rounded-tl-none border border-slate-700 px-4 py-3">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-75"></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-slate-950 border-t border-slate-800">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about revenue trends, product ROI..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-200 pr-12"
          />
          <button 
            onClick={handleSend}
            disabled={isTyping}
            className="absolute right-2 p-2 text-indigo-400 hover:text-indigo-300 transition-colors disabled:opacity-30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BiAssistant;
