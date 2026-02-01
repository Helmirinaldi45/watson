
import React, { useState, useEffect, useRef } from 'react';
import { ToolId, ToolDef, BillingState, MultiModalInput, CustomAgent, UserProfile, ChatMessage } from './types';
import { TOOLS, INITIAL_TOKENS, INITIAL_MARKET_AGENTS } from './constants';
import InputWizard from './components/InputWizard';
import BillingModal from './components/BillingModal';
import AgentMarketplace from './components/AgentMarketplace';
import LoginModal from './components/LoginModal';
import CreateAgentModal from './components/CreateAgentModal';
import AccessibilityControls from './components/AccessibilityControls';
import { generateContent } from './services/geminiService';
import { authService, dbService } from './services/authService';
import { 
  LayoutDashboard, Coins, Menu, X, ChevronRight, 
  Terminal, Bot, ShoppingBag, CloudLightning, Plus, UserCircle, LogOut,
  Lock, RefreshCw, MoreVertical, Globe, Share2, Send, RotateCcw, Volume2
} from 'lucide-react';

function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [activeToolId, setActiveToolId] = useState<string>(ToolId.TRANSLATOR);
  const [marketAgents, setMarketAgents] = useState<CustomAgent[]>([]);
  const [showMarketplace, setShowMarketplace] = useState(false);
  const [showCreateAgent, setShowCreateAgent] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Accessibility States
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isLargeFont, setIsLargeFont] = useState(false);
  const [isTTSActive, setIsTTSActive] = useState(false);

  const [billing, setBilling] = useState<BillingState>({ 
    tokensRemaining: INITIAL_TOKENS, 
    totalSpent: 0,
    earnings: 0 
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [initialInputData, setInitialInputData] = useState<MultiModalInput | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const init = async () => {
      const currentUser = authService.getCurrentUser();
      setUser(currentUser);
      if (currentUser) {
        const agents = await dbService.getAgents(currentUser.id);
        setMarketAgents(agents);
      } else {
        setMarketAgents(INITIAL_MARKET_AGENTS.map(a => ({...a, type: 'MARKETPLACE'} as CustomAgent)));
      }
      setIsAuthLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const speak = (text: string) => {
    if (!isTTSActive) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const handleLogin = async () => {
    const loggedInUser = await authService.loginWithGoogle();
    setUser(loggedInUser);
    const agents = await dbService.getAgents(loggedInUser.id);
    setMarketAgents(agents);
    speak("Welcome back " + loggedInUser.name);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    speak("Logged out successfully");
  };

  const handleInitialGenerate = async (inputData: MultiModalInput) => {
    setInitialInputData(inputData);
    let userContent = inputData.textData || "Analyze these inputs.";
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userContent,
      timestamp: Date.now()
    };
    setChatMessages([userMsg]);
    await processGeminiRequest(inputData, [userMsg]);
  };

  const handleFollowUp = async () => {
    if (!chatInput.trim() || !initialInputData) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: Date.now()
    };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    await processGeminiRequest({ ...initialInputData, textData: userMsg.content }, [...chatMessages, userMsg]);
  };

  const processGeminiRequest = async (inputData: MultiModalInput, history: ChatMessage[]) => {
    if (billing.tokensRemaining <= 0) {
      speak("Token balance low. Please recharge.");
      setShowBilling(true);
      return;
    }
    setIsLoading(true);
    try {
      const activeTool = getActiveToolDef();
      const toolContext = {
        systemPrompt: activeTool.systemPrompt,
        mainTaskDescription: 'mainTaskDescription' in activeTool ? (activeTool as CustomAgent).mainTaskDescription : undefined,
        pdfContext: 'pdfContext' in activeTool ? (activeTool as CustomAgent).pdfContext : undefined
      };
      const { text, usage } = await generateContent(toolContext, inputData, history.slice(0, -1));
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: text,
        timestamp: Date.now()
      };
      setChatMessages(prev => [...prev, aiMsg]);
      setBilling(prev => ({ ...prev, tokensRemaining: Math.max(0, prev.tokensRemaining - usage) }));
      speak(text);
    } catch (error) {
      const err = "Something went wrong. Please try again.";
      setChatMessages(prev => [...prev, { id: 'err', role: 'model', content: err, timestamp: Date.now() }]);
      speak(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getActiveToolDef = (): ToolDef | CustomAgent => {
    return TOOLS.find(t => t.id === activeToolId) || marketAgents.find(a => a.id === activeToolId) || TOOLS[0];
  };

  const activeTool = getActiveToolDef();
  const isCustomAgent = 'cloudRunUrl' in activeTool;

  if (!user && !isAuthLoading) return <LoginModal onLogin={handleLogin} />;

  return (
    <div className={`min-h-screen flex font-sans transition-all ${isHighContrast ? 'bg-black text-white' : 'bg-gray-50 text-gray-900'} ${isLargeFont ? 'text-lg' : 'text-base'}`}>
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)} />}

      <aside className={`fixed md:static inset-y-0 left-0 z-30 w-72 bg-gray-900 text-gray-300 transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 flex flex-col`}>
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2 text-white font-bold text-xl">
              <Bot className="text-indigo-500" />
              <span>USEE</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden"><X /></button>
          </div>
          <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mb-4">
            EMPOWERING HUMAN WITH AI
          </div>
          <AccessibilityControls 
            isHighContrast={isHighContrast} setIsHighContrast={setIsHighContrast}
            isLargeFont={isLargeFont} setIsLargeFont={setIsLargeFont}
            isTTSActive={isTTSActive} setIsTTSActive={setIsTTSActive}
          />
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {user && (
            <div className="px-3 flex items-center gap-3 mb-4">
              <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full bg-gray-700" />
              <div className="flex-1 overflow-hidden">
                <div className="text-sm font-bold text-white truncate">{user.name}</div>
                <div className="text-xs text-gray-500 truncate">{user.email}</div>
              </div>
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-400"><LogOut size={14} /></button>
            </div>
          )}

          <div>
            <div className="px-4 text-xs font-bold text-gray-500 uppercase mb-2">Tools</div>
            <div className="space-y-1">
              {TOOLS.map(tool => (
                <button
                  key={tool.id}
                  onClick={() => { setActiveToolId(tool.id); setChatMessages([]); speak(`Switching to ${tool.name}`); }}
                  className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg ${activeToolId === tool.id ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-gray-800'}`}
                >
                  <tool.icon size={18} />
                  <span className="text-sm font-medium">{tool.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-800 bg-gray-900">
          <div className="bg-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2 text-xs font-bold uppercase text-gray-500">
              <span>Tokens</span> <Coins size={16} className="text-yellow-500" />
            </div>
            <div className="text-xl font-bold text-white mb-2">{billing.tokensRemaining.toLocaleString()}</div>
            <button onClick={() => setShowBilling(true)} className="w-full py-2 bg-indigo-500 text-white text-xs font-bold rounded">Top Up</button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 shadow-sm shrink-0">
          <div className="flex items-center flex-1">
            <button onClick={() => setIsSidebarOpen(true)} className="mr-4 p-2 md:hidden"><Menu size={24} /></button>
            {isCustomAgent ? (
               <div className="flex-1 flex items-center max-w-2xl bg-gray-100 rounded-full px-4 py-2 border border-gray-200 text-sm">
                  <Lock size={12} className="text-green-600 mr-2" />
                  <div className="flex-1 text-gray-600 truncate font-mono text-xs">{(activeTool as CustomAgent).cloudRunUrl}</div>
                  <RefreshCw size={12} className="text-gray-400 ml-2" />
               </div>
            ) : (
               <h1 className="text-xl font-bold text-gray-800 flex items-center">
                {'icon' in activeTool && <activeTool.icon className="mr-3 text-indigo-600" size={24} />}
                {activeTool.name}
              </h1>
            )}
          </div>
          <div className="hidden md:flex items-center gap-3">
             {isCustomAgent && <div className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full">LIVE</div>}
             <Share2 size={18} className="text-gray-400 cursor-pointer"/>
          </div>
        </header>

        <div className="flex-1 overflow-hidden flex flex-col">
          {chatMessages.length === 0 ? (
             <div className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white rounded-xl shadow-sm border p-6 mb-8 relative">
                    <h2 className="text-lg font-bold text-gray-900 mb-2">{activeTool.name}</h2>
                    <p className="text-gray-600">{activeTool.description}</p>
                  </div>
                  <InputWizard onComplete={handleInitialGenerate} />
                </div>
             </div>
          ) : (
             <div className="flex-1 overflow-y-auto p-4 space-y-6">
               <div className="max-w-3xl mx-auto space-y-6">
                 {chatMessages.map((msg) => (
                   <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                     <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-indigo-100' : 'bg-white border'}`}>
                          {msg.role === 'user' ? <UserCircle className="text-indigo-600" /> : <Bot className="text-emerald-600"/>}
                       </div>
                       <div className={`rounded-2xl px-5 py-4 shadow-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}>
                         {msg.content}
                       </div>
                     </div>
                   </div>
                 ))}
                 {isLoading && <div className="text-xs text-gray-400 animate-pulse">Gemini is thinking...</div>}
                 <div ref={chatEndRef} />
               </div>
             </div>
          )}

          {chatMessages.length > 0 && (
            <div className="p-4 bg-white border-t">
              <div className="max-w-3xl mx-auto flex gap-3">
                 <input 
                    type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleFollowUp()}
                    placeholder="Type a response..."
                    className="flex-1 bg-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                 />
                 <button onClick={handleFollowUp} className="bg-indigo-600 text-white p-3 rounded-xl"><Send size={20} /></button>
              </div>
            </div>
          )}
        </div>
      </main>

      {showBilling && <BillingModal currentTokens={billing.tokensRemaining} onPurchase={(a) => { setBilling(p => ({...p, tokensRemaining: p.tokensRemaining+a})); setShowBilling(false); }} onClose={() => setShowBilling(false)} />}
      {showMarketplace && <AgentMarketplace agents={marketAgents.filter(a => a.type !== 'CUSTOM_TASK')} userTokens={billing.tokensRemaining} onBuy={(id) => { /* logic here */ }} onPublish={(a) => { setMarketAgents(p => [a, ...p]); }} onClose={() => setShowMarketplace(false)} />}
      {showCreateAgent && user && <CreateAgentModal currentUser={user.name} onSave={(a) => { setMarketAgents(p => [a, ...p]); setShowCreateAgent(false); setActiveToolId(a.id); }} onClose={() => setShowCreateAgent(false)} />}
    </div>
  );
}

export default App;
