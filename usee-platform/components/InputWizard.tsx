import React, { useState, useRef } from 'react';
import { MultiModalInput } from '../types';
import { Video, Image as ImageIcon, Mic, FileText, File, Code, ArrowRight, X, Check, MousePointerClick } from 'lucide-react';

interface Props {
  onComplete: (data: MultiModalInput) => void;
}

type Step = 'VIDEO' | 'IMAGE' | 'AUDIO' | 'TEXT' | 'DOC' | 'CODE' | 'REVIEW';

const InputWizard: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState<Step>('VIDEO');
  const [data, setData] = useState<MultiModalInput>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const steps: Step[] = ['VIDEO', 'IMAGE', 'AUDIO', 'TEXT', 'DOC', 'CODE', 'REVIEW'];
  const stepIndex = steps.indexOf(step);

  const handleNext = () => {
    if (stepIndex < steps.length - 1) {
      setStep(steps[stepIndex + 1]);
    } else {
      onComplete(data);
    }
  };

  const handleSkip = () => handleNext();

  const handleJumpTo = (targetStep: Step) => {
    setStep(targetStep);
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'video' | 'image' | 'audio') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      if (type === 'video') setData({ ...data, videoData: base64 });
      if (type === 'image') setData({ ...data, imageData: base64 });
      if (type === 'audio') setData({ ...data, audioData: base64 });
    };
    reader.readAsDataURL(file);
  };

  const getStepIcon = (s: Step) => {
    switch (s) {
      case 'VIDEO': return Video;
      case 'IMAGE': return ImageIcon;
      case 'AUDIO': return Mic;
      case 'TEXT': return FileText;
      case 'DOC': return File;
      case 'CODE': return Code;
      case 'REVIEW': return Check;
      default: return FileText;
    }
  };

  const getStepLabel = (s: Step) => {
    switch (s) {
      case 'VIDEO': return 'VIDEO';
      case 'IMAGE': return 'IMAGE';
      case 'AUDIO': return 'AUDIO';
      case 'TEXT': return 'TEXT';
      case 'DOC': return 'DOC';
      case 'CODE': return 'CODE';
      case 'REVIEW': return 'REVIEW';
      default: return s;
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 'VIDEO':
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <Video size={32} />
            </div>
            <h3 className="text-xl font-bold">Video Input</h3>
            <p className="text-gray-500">Upload video file for context (optional).</p>
            {data.videoData ? (
              <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center justify-center cursor-pointer hover:bg-green-100 transition-colors" onClick={() => document.getElementById('video-input')?.click()}>
                <Check className="mr-2" /> Video Uploaded (Click to change)
              </div>
            ) : (
              <label className="block w-full cursor-pointer bg-blue-50 hover:bg-blue-100 border-2 border-dashed border-blue-200 rounded-lg p-8 transition-colors">
                <input id="video-input" type="file" accept="video/*" onChange={(e) => handleFileUpload(e, 'video')} className="hidden"/>
                <span className="text-blue-600 font-medium">Click to Upload Video</span>
              </label>
            )}
          </div>
        );
      case 'IMAGE':
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
              <ImageIcon size={32} />
            </div>
            <h3 className="text-xl font-bold">Image Input</h3>
            <p className="text-gray-500">Upload image for visual analysis.</p>
             {data.imageData ? (
              <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center justify-center cursor-pointer hover:bg-green-100 transition-colors" onClick={() => document.getElementById('image-input')?.click()}>
                <Check className="mr-2" /> Image Uploaded (Click to change)
              </div>
            ) : (
              <label className="block w-full cursor-pointer bg-purple-50 hover:bg-purple-100 border-2 border-dashed border-purple-200 rounded-lg p-8 transition-colors">
                 <input id="image-input" type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'image')} className="hidden"/>
                 <span className="text-purple-600 font-medium">Click to Upload Image</span>
              </label>
            )}
          </div>
        );
      case 'AUDIO':
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center">
              <Mic size={32} />
            </div>
            <h3 className="text-xl font-bold">Audio Input</h3>
            <p className="text-gray-500">Upload audio file or voice recording.</p>
             {data.audioData ? (
              <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center justify-center cursor-pointer hover:bg-green-100 transition-colors" onClick={() => document.getElementById('audio-input')?.click()}>
                <Check className="mr-2" /> Audio Uploaded (Click to change)
              </div>
            ) : (
              <label className="block w-full cursor-pointer bg-pink-50 hover:bg-pink-100 border-2 border-dashed border-pink-200 rounded-lg p-8 transition-colors">
                <input id="audio-input" type="file" accept="audio/*" onChange={(e) => handleFileUpload(e, 'audio')} className="hidden"/>
                <span className="text-pink-600 font-medium">Click to Upload Audio</span>
              </label>
            )}
          </div>
        );
      case 'TEXT':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-indigo-600">
              <FileText size={24} />
              <h3 className="text-xl font-bold">Text Input</h3>
            </div>
            <textarea 
              value={data.textData || ''}
              onChange={(e) => setData({...data, textData: e.target.value})}
              className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Type main instructions or content here..."
            />
          </div>
        );
      case 'DOC':
        return (
           <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-orange-600">
              <File size={24} />
              <h3 className="text-xl font-bold">Document Input</h3>
            </div>
            <p className="text-center text-sm text-gray-500">Paste document content below.</p>
            <textarea 
              value={data.docData || ''}
              onChange={(e) => setData({...data, docData: e.target.value})}
              className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-mono text-sm"
              placeholder="Paste text content from your document here..."
            />
          </div>
        );
      case 'CODE':
        return (
           <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-gray-800">
              <Code size={24} />
              <h3 className="text-xl font-bold">Code Input</h3>
            </div>
            <textarea 
              value={data.codeData || ''}
              onChange={(e) => setData({...data, codeData: e.target.value})}
              className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 font-mono text-sm bg-gray-50"
              placeholder="// Paste relevant code snippets here..."
            />
          </div>
        );
      case 'REVIEW':
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-center">Ready to Generate</h3>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Video size={14}/> Video:</span>
                <span className={data.videoData ? 'text-green-600 font-medium' : 'text-gray-400'}>{data.videoData ? 'Present' : 'Empty'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><ImageIcon size={14}/> Image:</span>
                <span className={data.imageData ? 'text-green-600 font-medium' : 'text-gray-400'}>{data.imageData ? 'Present' : 'Empty'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Mic size={14}/> Audio:</span>
                <span className={data.audioData ? 'text-green-600 font-medium' : 'text-gray-400'}>{data.audioData ? 'Present' : 'Empty'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><FileText size={14}/> Text:</span>
                <span className={data.textData ? 'text-green-600 font-medium' : 'text-gray-400'}>{data.textData ? 'Present' : 'Empty'}</span>
              </div>
               <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><File size={14}/> Doc:</span>
                <span className={data.docData ? 'text-green-600 font-medium' : 'text-gray-400'}>{data.docData ? 'Present' : 'Empty'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Code size={14}/> Code:</span>
                <span className={data.codeData ? 'text-green-600 font-medium' : 'text-gray-400'}>{data.codeData ? 'Present' : 'Empty'}</span>
              </div>
            </div>
            <p className="text-center text-xs text-gray-500">
              All inputs will be combined ("Plus") for the final prompt.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-3xl mx-auto border border-gray-200">
      
      {/* Quick Action Selector */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3 text-sm font-bold text-gray-700">
            <MousePointerClick size={16} />
            <span>Quick Action Selection</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
            {steps.map((s, idx) => {
                const Icon = getStepIcon(s);
                const isActive = step === s;
                // Determine if this step has data
                let hasData = false;
                if (s === 'VIDEO' && data.videoData) hasData = true;
                if (s === 'IMAGE' && data.imageData) hasData = true;
                if (s === 'AUDIO' && data.audioData) hasData = true;
                if (s === 'TEXT' && data.textData) hasData = true;
                if (s === 'DOC' && data.docData) hasData = true;
                if (s === 'CODE' && data.codeData) hasData = true;

                return (
                    <button
                        key={s}
                        onClick={() => handleJumpTo(s)}
                        className={`
                            flex flex-col items-center justify-center p-2 rounded-lg transition-all
                            ${isActive ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}
                            ${hasData ? 'border-b-4 border-green-500' : ''}
                        `}
                        title={getStepLabel(s)}
                    >
                        <Icon size={20} />
                        <span className="text-[10px] font-bold mt-1 hidden md:block">{getStepLabel(s)}</span>
                    </button>
                )
            })}
        </div>
      </div>

      <div className="min-h-[300px] flex flex-col justify-center border-t border-gray-100 pt-6">
        {renderStepContent()}
      </div>

      <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
        {step !== 'REVIEW' && (
           <button onClick={handleSkip} className="text-gray-400 hover:text-gray-600 px-4 text-sm font-medium">Skip</button>
        )}
        
        {step === 'REVIEW' ? (
           <button 
            onClick={handleNext}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg flex items-center justify-center shadow-lg transform transition hover:scale-105"
          >
            PROCESS NOW <ArrowRight size={18} className="ml-2"/>
          </button>
        ) : (
          <button 
            onClick={handleNext}
            className="ml-auto bg-gray-900 hover:bg-black text-white px-6 py-2 rounded-lg flex items-center shadow-md transition-transform hover:-translate-y-0.5"
          >
            {step === 'CODE' ? 'Review' : 'Next'} <ArrowRight size={16} className="ml-2" />
          </button>
        )}
      </div>
    </div>
  );
};

export default InputWizard;