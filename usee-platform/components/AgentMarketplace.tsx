import React, { useState, useEffect } from 'react';
import { CustomAgent } from '../types';
import { ShoppingBag, Plus, Terminal, CloudLightning, ShieldCheck, DollarSign, User, Server } from 'lucide-react';

interface Props {
  agents: CustomAgent[];
  userTokens: number;
  onBuy: (agentId: string) => void;
  onPublish: (agent: CustomAgent) => void;
  onClose: () => void;
}

const AgentMarketplace: React.FC<Props> = ({ agents, userTokens, onBuy, onPublish, onClose }) => {
  const [view, setView] = useState<'BROWSE' | 'CREATE'>('BROWSE');
  
  // Create Form State
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newPrice, setNewPrice] = useState(1000);
  
  // Deployment Simulation State
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployLogs, setDeployLogs] = useState<string[]>([]);

  const handlePublish = () => {
    if (!newName || !newPrompt) return;
    
    setIsDeploying(true);
    setDeployLogs(['> Initializing Google Cloud SDK...']);

    const slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const baseUrl = "https://agent-consulting-bussines-7uwg5m.a.run.app";
    const deployUrl = `${baseUrl}/${slug}`;

    // Simulate Cloud Run Deployment Sequence
    const steps = [
      { msg: '> gcloud config set project usee-ai-platform', delay: 800 },
      { msg: '> Building container image...', delay: 1500 },
      { msg: '> Pushing image to Container Registry...', delay: 2500 },
      { msg: `> gcloud run deploy ${slug} --image gcr.io/usee/agent:latest --platform managed`, delay: 3500 },
      { msg: '> Routing traffic...', delay: 4500 },
      { msg: '> Done.', delay: 5000 },
    ];

    steps.forEach(({ msg, delay }) => {
      setTimeout(() => {
        setDeployLogs(prev => [...prev, msg]);
      }, delay);
    });

    setTimeout(() => {
      const newAgent: CustomAgent = {
        id: `agent-${Date.now()}`,
        name: newName,
        description: newDesc || 'Custom AI Agent',
        systemPrompt: newPrompt,
        price: Number(newPrice),
        author: 'You',
        cloudRunUrl: deployUrl,
        isOwned: true,
        type: 'MARKETPLACE'
      };
      onPublish(newAgent);
      setIsDeploying(false);
      setView('BROWSE');
      setNewName('');
      setNewDesc('');
      setNewPrompt('');
      setDeployLogs([]);
    }, 5500);
  };

  return (
    <div className="fixed inset-0 bg-gray-900/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[80vh] flex overflow-hidden">
        
        {/* Sidebar Navigation for Modal */}
        <div className="w-64 bg-gray-50 border-r border-gray-200 p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-8 text-indigo-700 font-bold text-xl">
            <ShoppingBag /> <span>Marketplace</span>
          </div>
          
          <nav className="space-y-2 flex-1">
            <button 
              onClick={() => setView('BROWSE')}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${view === 'BROWSE' ? 'bg-indigo-600 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <ShoppingBag size={18} /> Browse Agents
            </button>
            <button 
              onClick={() => setView('CREATE')}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${view === 'CREATE' ? 'bg-indigo-600 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Plus size={18} /> Create & Sell
            </button>
          </nav>

          <div className="mt-auto bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="text-xs text-gray-500 font-bold uppercase mb-1">Your Balance</div>
            <div className="text-xl font-bold text-gray-800">{userTokens.toLocaleString()} Tokens</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto relative">
          <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">
            ✕
          </button>

          {view === 'BROWSE' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-2">Discover Community Agents</h2>
              <p className="text-gray-500 mb-6">Purchase specialized agents deployed on Google Cloud Run.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {agents.map(agent => (
                  <div key={agent.id} className="border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-50 group-hover:opacity-100 transition-opacity">
                      <CloudLightning size={80} className="text-gray-100" />
                    </div>
                    
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg">{agent.name}</h3>
                        <span className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded font-mono">
                          {agent.isOwned ? 'OWNED' : `${agent.price.toLocaleString()} T`}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4 h-10 line-clamp-2">{agent.description}</p>
                      
                      <div className="flex items-center gap-2 text-xs text-gray-400 mb-4 font-mono">
                        <Server size={12} />
                        <span className="truncate max-w-[200px]">{agent.cloudRunUrl || 'https://agent-consulting-bussines-7uwg5m.a.run.app'}</span>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <User size={12} /> {agent.author}
                        </div>
                        
                        {agent.isOwned ? (
                          <button disabled className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 cursor-default">
                            <ShieldCheck size={16} /> Installed
                          </button>
                        ) : (
                          <button 
                            onClick={() => onBuy(agent.id)}
                            disabled={userTokens < agent.price}
                            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm transition-all
                              ${userTokens >= agent.price 
                                ? 'bg-black text-white hover:bg-gray-800' 
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                          >
                            {userTokens >= agent.price ? 'Buy Agent' : 'Insufficient Tokens'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'CREATE' && (
            <div className="p-8 h-full flex flex-col">
              <h2 className="text-2xl font-bold mb-2">Deploy New Agent</h2>
              <p className="text-gray-500 mb-6">Create a custom AI agent and deploy it to the marketplace via Google Cloud Run.</p>

              <div className="space-y-4 max-w-2xl">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Agent Name</label>
                  <input 
                    type="text" 
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="e.g., Medical Summary Bot"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                  <input 
                    type="text" 
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Short description for the marketplace..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">System Prompt (Role Definition)</label>
                  <textarea 
                    value={newPrompt}
                    onChange={e => setNewPrompt(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 h-32 focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                    placeholder="You are an expert in..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Selling Price (Tokens)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input 
                      type="number" 
                      value={newPrice}
                      onChange={e => setNewPrice(Number(e.target.value))}
                      className="w-full border border-gray-300 rounded-lg pl-9 p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handlePublish}
                    disabled={!newName || !newPrompt}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CloudLightning size={20} /> Deploy to Google Cloud Run & Sell
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cloud Run Deployment Simulation Overlay */}
      {isDeploying && (
        <div className="absolute inset-0 bg-black/90 z-[60] flex flex-col items-center justify-center font-mono p-8">
           <div className="w-full max-w-3xl bg-gray-900 rounded-xl overflow-hidden shadow-2xl border border-gray-700">
             <div className="bg-gray-800 px-4 py-2 flex items-center gap-2 border-b border-gray-700">
                <Terminal size={14} className="text-gray-400" />
                <span className="text-xs text-gray-300">Google Cloud SDK Shell</span>
             </div>
             <div className="p-6 h-96 overflow-y-auto space-y-2 text-sm">
                {deployLogs.map((log, idx) => (
                  <div key={idx} className={`${log.includes('Done') ? 'text-green-400 font-bold' : 'text-gray-300'}`}>
                    {log}
                  </div>
                ))}
                <div className="animate-pulse text-indigo-400">_</div>
             </div>
           </div>
           <p className="mt-6 text-white font-bold animate-pulse">Deploying container to Google Cloud Run...</p>
        </div>
      )}
    </div>
  );
};

export default AgentMarketplace;