import React, { useState, useEffect } from 'react';
import { generateLesson, playAudio } from './services/geminiService';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { StageType, AppView, LessonContent, UserProgress } from './types';
import { 
  MicIcon, MicOffIcon, VolumeIcon, BookIcon, HeadphonesIcon, 
  ArrowLeftIcon, PlayIcon, CheckIcon, TrophyIcon 
} from './components/Icons';

export default function App() {
  const [view, setView] = useState<AppView>('HOME');
  const [selectedStage, setSelectedStage] = useState<StageType>('speaking');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'incorrect'>('none');
  
  // Persist progress in local state for the session
  const [progress, setProgress] = useState<UserProgress>({
    speaking: 1,
    listening: 1,
    reading: 1
  });

  const { isListening, transcript, startListening, stopListening, resetTranscript, notSupported } = useSpeechRecognition();

  // Navigation Handlers
  const handleStageSelect = (stage: StageType) => {
    setSelectedStage(stage);
    setView('LEVELS');
  };

  const handleLevelSelect = async (level: number) => {
    setCurrentLevel(level);
    setLoading(true);
    setView('LESSON');
    setFeedback('none');
    setUserAnswer('');
    resetTranscript();
    
    const newLesson = await generateLesson(selectedStage, level);
    setLesson(newLesson);
    setLoading(false);
    
    // Auto-play audio for listening tasks
    if (selectedStage === 'listening' && newLesson.targetText) {
       setTimeout(() => playAudio(newLesson.targetText!), 500);
    }
  };

  const handleBack = () => {
    if (view === 'LESSON') setView('LEVELS');
    else if (view === 'LEVELS') setView('HOME');
    else if (view === 'SUCCESS') setView('LEVELS');
  };

  // Checking Logic
  const checkAnswer = () => {
    if (!lesson) return;
    
    let isCorrect = false;

    if (selectedStage === 'speaking') {
      // Simple inclusion check for demo - in production use fuzzy matching
      // We check if the transcript contains a significant portion of the target
      const target = lesson.targetText?.toLowerCase().replace(/[.,!?'"]/g, '') || '';
      const attempt = transcript.toLowerCase().replace(/[.,!?'"]/g, '');
      
      // Allow 70% match length approximation or direct inclusion
      if (attempt.includes(target) || (target.length > 5 && attempt.length > target.length * 0.7 && target.includes(attempt.substring(0, 5)))) {
        isCorrect = true;
      }
    } else if (selectedStage === 'listening') {
      const target = lesson.targetText?.toLowerCase().trim().replace(/[.,!?'"]/g, '') || '';
      const attempt = userAnswer.toLowerCase().trim().replace(/[.,!?'"]/g, '');
      if (attempt === target) isCorrect = true;
    } else if (selectedStage === 'reading') {
        // Handled directly by option click
    }

    if (isCorrect) {
      setFeedback('correct');
      playAudio("Correct!");
      // Unlock next level
      setProgress(prev => ({
        ...prev,
        [selectedStage]: Math.max(prev[selectedStage], currentLevel + 1)
      }));
      setTimeout(() => setView('SUCCESS'), 1500);
    } else {
      setFeedback('incorrect');
      playAudio("Try again.");
    }
  };

  const handleOptionClick = (index: number) => {
    if (!lesson) return;
    if (index === lesson.correctOptionIndex) {
      setFeedback('correct');
      playAudio("That is correct!");
      setProgress(prev => ({
        ...prev,
        [selectedStage]: Math.max(prev[selectedStage], currentLevel + 1)
      }));
      setTimeout(() => setView('SUCCESS'), 1500);
    } else {
      setFeedback('incorrect');
      playAudio("Incorrect.");
    }
  };

  // Render Helpers
  const renderHome = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
          LinguaFlow
        </h1>
        <p className="text-slate-400">Master English through AI</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        <StageCard 
          title="Speaking" 
          icon={<MicIcon className="w-10 h-10" />} 
          color="bg-violet-600"
          progress={progress.speaking}
          onClick={() => handleStageSelect('speaking')} 
        />
        <StageCard 
          title="Listening" 
          icon={<HeadphonesIcon className="w-10 h-10" />} 
          color="bg-blue-600"
          progress={progress.listening}
          onClick={() => handleStageSelect('listening')} 
        />
        <StageCard 
          title="Reading" 
          icon={<BookIcon className="w-10 h-10" />} 
          color="bg-emerald-600"
          progress={progress.reading}
          onClick={() => handleStageSelect('reading')} 
        />
      </div>
    </div>
  );

  const renderLevels = () => (
    <div className="flex flex-col h-screen">
      <header className="p-4 flex items-center gap-4 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-10">
        <button onClick={handleBack} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
          <ArrowLeftIcon className="w-6 h-6 text-slate-400" />
        </button>
        <h2 className="text-xl font-bold capitalize">{selectedStage} Levels</h2>
      </header>
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-10 gap-3 md:gap-4 max-w-6xl mx-auto">
          {Array.from({ length: 100 }, (_, i) => i + 1).map((level) => {
            const isUnlocked = level <= progress[selectedStage];
            return (
              <button
                key={level}
                onClick={() => handleLevelSelect(level)}
                // Allow playing any level for demo purposes, but visually distinguish
                // disabled={!isUnlocked} 
                className={`
                  aspect-square rounded-2xl flex items-center justify-center text-lg font-bold transition-all relative overflow-hidden group
                  ${level === progress[selectedStage] 
                    ? 'bg-white text-slate-900 ring-4 ring-violet-500/30 scale-105' 
                    : isUnlocked 
                      ? 'bg-slate-800 hover:bg-slate-700 text-white' 
                      : 'bg-slate-900 text-slate-700 border border-slate-800'}
                `}
              >
                {level}
                {isUnlocked && <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"/>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderLesson = () => {
    if (loading || !lesson) {
      return (
        <div className="h-screen flex items-center justify-center flex-col gap-4">
          <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 animate-pulse">Generating Lesson {currentLevel}...</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-screen max-w-3xl mx-auto w-full">
        {/* Header */}
        <header className="p-4 flex items-center justify-between">
          <button onClick={handleBack} className="p-2 hover:bg-slate-800 rounded-full">
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <div className="px-4 py-1 bg-slate-800 rounded-full text-sm font-medium text-slate-300">
            Level {currentLevel}
          </div>
          <div className="w-10"></div> {/* Spacer */}
        </header>

        {/* Content */}
        <main className="flex-1 flex flex-col p-6 space-y-8 overflow-y-auto">
          
          {/* Question/Instruction */}
          <div className="space-y-4">
            <h3 className="text-slate-400 text-sm uppercase tracking-wider font-semibold">
              {selectedStage} Exercise
            </h3>
            
            {selectedStage === 'reading' && lesson.context && (
              <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700 leading-relaxed text-lg">
                {lesson.context}
              </div>
            )}

            <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight">
              {lesson.question}
            </h2>

            {/* Speaking Target Text Display */}
            {selectedStage === 'speaking' && (
              <div className="p-6 bg-violet-500/10 border border-violet-500/20 rounded-2xl text-center">
                <p className="text-xl md:text-3xl font-medium text-violet-200">{lesson.targetText}</p>
                <button 
                  onClick={() => playAudio(lesson.targetText || '')}
                  className="mt-4 p-2 bg-violet-500/20 hover:bg-violet-500/30 rounded-full transition-colors inline-flex"
                >
                  <VolumeIcon className="w-5 h-5 text-violet-300" />
                </button>
              </div>
            )}
          </div>

          {/* Interaction Area */}
          <div className="flex-1 flex flex-col justify-end space-y-6">
            
            {/* SPEAKING INTERFACE */}
            {selectedStage === 'speaking' && (
              <div className="flex flex-col items-center space-y-6 pb-8">
                <div className={`
                    w-full min-h-[100px] p-4 rounded-xl border-2 transition-all flex items-center justify-center text-center text-xl
                    ${isListening ? 'border-violet-500 bg-violet-500/5' : 'border-slate-700 bg-slate-800'}
                    ${feedback === 'correct' ? 'border-green-500 bg-green-500/10' : ''}
                    ${feedback === 'incorrect' ? 'border-red-500 bg-red-500/10' : ''}
                `}>
                  {transcript || <span className="text-slate-500 italic">Tap microphone and speak...</span>}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`
                      h-16 w-16 rounded-full flex items-center justify-center transition-all shadow-lg
                      ${isListening ? 'bg-red-500 animate-pulse' : 'bg-violet-600 hover:bg-violet-500'}
                    `}
                  >
                    {isListening ? <MicOffIcon className="w-8 h-8 text-white"/> : <MicIcon className="w-8 h-8 text-white"/>}
                  </button>
                  {!isListening && transcript && (
                     <button
                        onClick={checkAnswer}
                        className="h-16 w-16 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center transition-all shadow-lg"
                     >
                        <CheckIcon className="w-8 h-8 text-white" />
                     </button>
                  )}
                </div>
              </div>
            )}

            {/* LISTENING INTERFACE */}
            {selectedStage === 'listening' && (
              <div className="flex flex-col space-y-6 pb-8">
                <div className="flex justify-center">
                    <button
                        onClick={() => lesson.targetText && playAudio(lesson.targetText)}
                        className="h-20 w-20 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center shadow-xl transition-transform active:scale-95"
                    >
                        <PlayIcon className="w-10 h-10 text-white ml-1" />
                    </button>
                </div>

                <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Type what you hear..."
                    className="w-full bg-slate-800 border-slate-700 rounded-xl px-4 py-4 text-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                />
                
                <button
                    onClick={checkAnswer}
                    disabled={!userAnswer}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-xl font-bold text-lg transition-colors"
                >
                    Check Answer
                </button>
              </div>
            )}

            {/* READING INTERFACE */}
            {selectedStage === 'reading' && lesson.options && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
                {lesson.options.map((option, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleOptionClick(idx)}
                        className={`
                            p-4 rounded-xl border-2 text-left transition-all hover:scale-[1.02]
                            ${feedback === 'correct' && idx === lesson.correctOptionIndex 
                                ? 'bg-green-500/20 border-green-500' 
                                : 'bg-slate-800 border-slate-700 hover:border-emerald-500'}
                            ${feedback === 'incorrect' && idx !== lesson.correctOptionIndex ? 'opacity-50' : ''}
                        `}
                    >
                        <span className="inline-block w-6 h-6 rounded-full bg-slate-700 text-center text-sm leading-6 mr-3">{String.fromCharCode(65 + idx)}</span>
                        {option}
                    </button>
                ))}
              </div>
            )}
            
            {/* Feedback Message */}
            {feedback === 'incorrect' && (
                <div className="bg-red-500/10 text-red-400 p-4 rounded-xl text-center animate-in slide-in-from-bottom-5">
                    Incorrect. Try again!
                </div>
            )}
          </div>
        </main>
      </div>
    );
  };

  const renderSuccess = () => (
    <div className="flex flex-col items-center justify-center h-screen space-y-8 animate-in zoom-in duration-300">
        <div className="relative">
            <div className="absolute inset-0 bg-yellow-500 blur-3xl opacity-20 rounded-full"></div>
            <TrophyIcon className="w-32 h-32 text-yellow-400 relative z-10" />
        </div>
        <h2 className="text-4xl font-bold text-white">Level Complete!</h2>
        <div className="flex gap-4">
             <button 
                onClick={handleBack}
                className="px-8 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-semibold transition-colors"
            >
                Back to Map
            </button>
            <button 
                onClick={() => handleLevelSelect(currentLevel + 1)}
                className="px-8 py-3 bg-white text-slate-900 hover:bg-slate-200 rounded-xl font-bold transition-colors"
            >
                Next Level
            </button>
        </div>
    </div>
  );

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen font-sans selection:bg-violet-500/30">
      {view === 'HOME' && renderHome()}
      {view === 'LEVELS' && renderLevels()}
      {view === 'LESSON' && renderLesson()}
      {view === 'SUCCESS' && renderSuccess()}
    </div>
  );
}

// Component for the Home Screen Cards
const StageCard = ({ title, icon, color, onClick, progress }: any) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // Animate from 0 to actual progress on mount
    const timer = setTimeout(() => {
        setWidth(progress);
    }, 100);
    return () => clearTimeout(timer);
  }, [progress]);

  return (
    <button 
        onClick={onClick}
        className="group relative flex flex-col items-start p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-slate-600 transition-all hover:translate-y-[-4px] overflow-hidden text-left w-full"
    >
        <div className={`absolute top-0 right-0 p-32 blur-3xl opacity-10 group-hover:opacity-20 transition-opacity ${color}`} />
        
        <div className={`p-4 rounded-2xl ${color} bg-opacity-20 mb-6 text-white`}>
        {icon}
        </div>
        
        <h3 className="text-2xl font-bold mb-2">{title}</h3>
        <p className="text-slate-500 mb-6">100 Steps to mastery.</p>
        
        <div className="w-full bg-slate-800 rounded-full h-2 mt-auto">
        <div 
            className={`h-full rounded-full ${color} transition-all duration-1000 ease-out`} 
            style={{ width: `${width}%` }} 
        />
        </div>
        <span className="text-xs text-slate-400 mt-2">{progress}% Complete</span>
    </button>
  );
};
