
import React, { useState } from 'react';
import { X, FileText, Upload, Plus, Cpu, Info, Check, File as LucideFile } from 'lucide-react';
import { CustomAgent } from '../types';

interface Props {
  onClose: () => void;
  onSave: (agent: CustomAgent) => void;
  currentUser: string;
}

const CreateAgentModal: React.FC<Props> = ({ onClose, onSave, currentUser }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    systemPrompt: '',
    mainTask: '',
    price: 0,
    pdfBase64: ''
  });

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setFormData(prev => ({ ...prev, pdfBase64: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000));

    const baseUrl = "https://agent-consulting-bussines-7uwg5m.a.run.app";
    const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const deploymentUrl = `${baseUrl}/${slug}`;

    const newAgent: CustomAgent = {
      id: `task-${Date.now()}`,
      name: formData.name,
      description: formData.description,
      systemPrompt: formData.systemPrompt,
      mainTaskDescription: formData.mainTask,
      pdfContext: formData.pdfBase64,
      price: formData.price,
      author: currentUser,
      isOwned: true,
      type: 'CUSTOM_TASK',
      cloudRunUrl: deploymentUrl
    };

    onSave(newAgent);
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50 text-gray-800 font-bold">
          <h2 className="flex items-center gap-2"><Cpu size={20} className="text-indigo-600" /> Create Task Agent</h2>
          <button onClick={onClose}><X size={20}/></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <input className="w-full p-2 border rounded" placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <input className="w-full p-2 border rounded" placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          <textarea className="w-full p-2 border rounded h-24" placeholder="System Prompt" value={formData.systemPrompt} onChange={e => setFormData({...formData, systemPrompt: e.target.value})} />
          <textarea className="w-full p-2 border rounded h-24" placeholder="Main Task" value={formData.mainTask} onChange={e => setFormData({...formData, mainTask: e.target.value})} />
          <div className="flex items-center gap-3">
            <label className="bg-gray-100 p-2 rounded cursor-pointer text-sm font-bold flex items-center gap-2">
              <Upload size={14}/> {formData.pdfBase64 ? 'Change PDF' : 'Upload PDF (Knowledge Base)'}
              <input type="file" accept="application/pdf" className="hidden" onChange={handlePdfUpload} />
            </label>
            {formData.pdfBase64 && <span className="text-xs text-green-600"><Check size={12} className="inline"/> {fileName}</span>}
          </div>
        </div>
        <div className="p-4 border-t bg-gray-50">
          <button onClick={handleSubmit} disabled={isLoading} className="w-full bg-indigo-600 text-white font-bold py-2 rounded">
            {isLoading ? 'Saving...' : 'Create Agent'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateAgentModal;
