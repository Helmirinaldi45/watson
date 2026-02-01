import React, { useState } from 'react';
import { Section } from './types';
import TopNavigation from './components/Sidebar'; // Importing TopNavigation component
import Dashboard from './components/Dashboard';
import SectionView from './components/SectionView';
import VideoAnalysis from './components/VideoAnalysis';
import ThinkingMode from './components/ThinkingMode';
import ChatAssistant from './components/ChatAssistant';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<Section>(Section.DASHBOARD);

  const renderContent = () => {
    switch (activeSection) {
      case Section.DASHBOARD:
        return <Dashboard onNavigate={setActiveSection} />;
      case Section.VIDEO_ANALYSIS:
        return <VideoAnalysis />;
      case Section.POLICY_THINKER:
        return <ThinkingMode />;
      default:
        // Handles Healthcare, Government, Tourism, Business, etc.
        return <SectionView section={activeSection} />;
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden relative">
      {/* Top Navigation Bar */}
      <TopNavigation 
        activeSection={activeSection} 
        onSelectSection={setActiveSection} 
      />

      {/* Main Content Area */}
      {/* pt-20 adds padding to top so content isn't hidden behind fixed navbar */}
      <div className="flex-1 overflow-hidden relative pt-20">
        <main className="h-full overflow-y-auto scroll-smooth">
          {renderContent()}
        </main>
      </div>

      {/* Floating Chat Assistant */}
      <ChatAssistant />
    </div>
  );
};

export default App;