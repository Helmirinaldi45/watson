import React, { useEffect, useState } from 'react';
import { getFastDailyBriefing } from '../services/geminiService';
import { DailyBriefing, Section } from '../types';
import { Sun, Car, Activity, Search, Briefcase, Building2 } from 'lucide-react';

interface DashboardProps {
  onNavigate: (section: Section) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [briefing, setBriefing] = useState<DailyBriefing | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    const fetchBriefing = async () => {
      setLoading(true);
      const data = await getFastDailyBriefing();
      setBriefing(data);
      setLoading(false);
    };
    fetchBriefing();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      // Navigate to Government as a default search handler, but prompts will handle the query
      onNavigate(Section.GOVERNMENT); 
    }
  };

  return (
    <div className="h-full flex flex-col justify-center items-center p-4 md:p-10 relative overflow-y-auto">
      
      {/* Central Content */}
      <div className="w-full max-w-5xl z-10 flex flex-col items-center space-y-10">
        
        {/* Branding / Greeting */}
        <div className="text-center text-white drop-shadow-lg">
          <h2 className="text-4xl md:text-5xl font-bold mb-2 tracking-tight">Selamat Pagi, Indonesia</h2>
          <p className="text-lg text-white/90 font-light">Pusat informasi nasional terintegrasi Alpha.</p>
        </div>

        {/* Big Search Bar (Bing Style) */}
        <div className="w-full max-w-2xl relative">
          <div className="fluent-glass rounded-full shadow-2xl flex items-center p-2 transition-transform focus-within:scale-[1.02]">
            <input 
              type="text" 
              placeholder="Tanya apa saja tentang Indonesia (misal: 'IHSG hari ini', 'Cuaca Bali')..." 
              className="flex-1 bg-transparent border-none outline-none px-6 py-3 text-gray-800 placeholder-gray-500 text-lg"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
            <button 
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 transition-colors"
            >
              <Search size={24} />
            </button>
          </div>
        </div>

        {/* Glass Widgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          {/* Business/Economy Widget (Specific request for Stock Info) */}
          <div 
            onClick={() => onNavigate(Section.BUSINESS)}
            className="fluent-glass rounded-2xl p-6 text-gray-800 hover:bg-white/80 transition-all cursor-pointer group border-l-4 border-l-green-500"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="bg-green-100/50 p-2 rounded-lg group-hover:bg-green-100 transition-colors">
                <Briefcase className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-600">Bursa & Bisnis</span>
            </div>
            <p className="text-sm font-medium leading-relaxed">
              Klik untuk melihat pergerakan <strong>IHSG</strong>, saham LQ45, kurs Rupiah, dan berita investasi terkini.
            </p>
          </div>

          {/* Politics Widget (Specific request for Political Info) */}
          <div 
            onClick={() => onNavigate(Section.GOVERNMENT)}
            className="fluent-glass rounded-2xl p-6 text-gray-800 hover:bg-white/80 transition-all cursor-pointer group border-l-4 border-l-red-500"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="bg-red-100/50 p-2 rounded-lg group-hover:bg-red-100 transition-colors">
                <Building2 className="w-6 h-6 text-red-600" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">Politik Pusat</span>
            </div>
            <p className="text-sm font-medium leading-relaxed">
              Pantau kebijakan terbaru dari Istana Negara, DPR, dan kementerian pusat.
            </p>
          </div>

          {/* Weather Widget */}
          <div className="fluent-glass rounded-2xl p-6 text-gray-800 hover:bg-white/80 transition-all cursor-pointer group border-l-4 border-l-blue-400">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-100/50 p-2 rounded-lg group-hover:bg-blue-100 transition-colors">
                <Sun className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Cuaca</span>
            </div>
            {loading ? (
              <div className="space-y-2">
                <div className="h-4 bg-gray-400/20 rounded w-3/4 animate-pulse"></div>
                <div className="h-4 bg-gray-400/20 rounded w-1/2 animate-pulse"></div>
              </div>
            ) : (
              <p className="text-sm font-medium leading-relaxed line-clamp-3">{briefing?.weather}</p>
            )}
          </div>
        </div>

        {/* Quick Nav Chips */}
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { label: "Pariwisata", section: Section.TOURISM },
            { label: "Produk Lokal", section: Section.PRODUCT },
            { label: "Hiburan", section: Section.ENTERTAINMENT },
            { label: "Kesehatan", section: Section.HEALTHCARE },
            { label: "Info Lalu Lintas", section: Section.TRANSPORTATION },
            { label: "Analisis Video", section: Section.VIDEO_ANALYSIS },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => onNavigate(item.section)}
              className="px-4 py-2 rounded-full fluent-glass text-sm font-semibold text-gray-700 hover:bg-white hover:text-black transition-all shadow-sm"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;