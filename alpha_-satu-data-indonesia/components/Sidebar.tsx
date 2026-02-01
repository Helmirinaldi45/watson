import React, { useState } from 'react';
import { Section } from '../types';
import {
  LayoutDashboard,
  Building2,
  Stethoscope,
  GraduationCap,
  Palmtree,
  Leaf,
  Bus,
  AlertTriangle,
  Video,
  BrainCircuit,
  Briefcase,
  Menu,
  X,
  ChevronRight,
  Clapperboard,
  ShoppingBag
} from 'lucide-react';

interface TopBarProps {
  activeSection: Section;
  onSelectSection: (section: Section) => void;
  isOpen?: boolean; // Kept for compatibility if passed, though unused in TopBar logic directly
}

const TopNavigation: React.FC<TopBarProps> = ({ activeSection, onSelectSection }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { section: Section.DASHBOARD, icon: <LayoutDashboard size={18} />, label: "Beranda" },
    { section: Section.BUSINESS, icon: <Briefcase size={18} />, label: "Bisnis" },
    { section: Section.PRODUCT, icon: <ShoppingBag size={18} />, label: "Produk" },
    { section: Section.GOVERNMENT, icon: <Building2 size={18} />, label: "Politik" },
    { section: Section.ENTERTAINMENT, icon: <Clapperboard size={18} />, label: "Hiburan" },
    { section: Section.HEALTHCARE, icon: <Stethoscope size={18} />, label: "Kesehatan" },
    { section: Section.EDUCATION, icon: <GraduationCap size={18} />, label: "Pendidikan" },
    { section: Section.TOURISM, icon: <Palmtree size={18} />, label: "Wisata" },
    { section: Section.ENVIRONMENT, icon: <Leaf size={18} />, label: "Lingkungan" },
    { section: Section.TRANSPORTATION, icon: <Bus size={18} />, label: "Transport" },
    { section: Section.INCIDENT, icon: <AlertTriangle size={18} />, label: "Bencana" },
    { section: Section.VIDEO_ANALYSIS, icon: <Video size={18} />, label: "Video" },
    { section: Section.POLICY_THINKER, icon: <BrainCircuit size={18} />, label: "Strategi" },
  ];

  return (
    <>
      {/* Fixed Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 px-4 py-3">
        <div className="fluent-glass rounded-2xl h-14 flex items-center justify-between px-4 shadow-lg transition-all">
          
          {/* Left: Logo & Mobile Toggle */}
          <div className="flex items-center gap-4 shrink-0">
             <button
              className="lg:hidden text-gray-700 hover:bg-white/50 p-2 rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            
            <div className="flex flex-col cursor-pointer" onClick={() => onSelectSection(Section.DASHBOARD)}>
              <h1 className="text-xl font-bold tracking-tight text-blue-700 leading-none">ALPHA</h1>
              <span className="text-[9px] text-gray-500 uppercase tracking-widest hidden sm:block">Satu Data Indonesia</span>
            </div>
          </div>

          {/* Center: Desktop Navigation (Horizontal Scroll) */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar mx-4 mask-fade-sides py-1">
            {menuItems.map((item) => {
              const isActive = activeSection === item.section;
              return (
                <button
                  key={item.section}
                  onClick={() => onSelectSection(item.section)}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-gray-600 hover:bg-white/50 hover:text-gray-900'
                  }`}
                >
                  <span className={`mr-2 ${isActive ? 'text-white' : 'text-gray-500'} transition-colors`}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Date/Status */}
          <div className="shrink-0 flex items-center gap-3">
             <div className="hidden sm:block bg-white/40 px-3 py-1 rounded-full border border-white/30 backdrop-blur-sm text-xs text-gray-600 font-semibold shadow-sm">
                {new Date().toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
             </div>
             <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
                A
             </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200" 
            onClick={() => setIsMobileMenuOpen(false)} 
          />
          
          {/* Drawer Content */}
          <div className="absolute top-0 bottom-0 left-0 w-80 fluent-glass bg-white/95 text-gray-800 shadow-2xl flex flex-col transform transition-transform animate-in slide-in-from-left duration-300 border-r border-white/40">
             <div className="p-6 border-b border-gray-200/30 flex items-center justify-between">
                <div>
                   <h2 className="text-2xl font-bold text-blue-700">ALPHA</h2>
                   <p className="text-xs text-gray-500">Navigasi Utama</p>
                </div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)} 
                  className="p-2 hover:bg-red-50 text-gray-500 hover:text-red-500 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                {menuItems.map((item) => (
                  <button
                    key={item.section}
                    onClick={() => {
                      onSelectSection(item.section);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                       activeSection === item.section
                       ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                       : 'text-gray-700 hover:bg-blue-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {item.icon}
                      {item.label}
                    </div>
                    {activeSection === item.section && <ChevronRight size={16} />}
                  </button>
                ))}
             </div>
             
             <div className="p-4 border-t border-gray-200/30 text-center">
                <p className="text-xs text-gray-400">Alpha Indonesia &copy; 2025</p>
             </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TopNavigation;