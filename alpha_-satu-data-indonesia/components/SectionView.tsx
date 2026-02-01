import React, { useState, useEffect } from 'react';
import { Section, GroundingResult } from '../types';
import { getGroundedInformation } from '../services/geminiService';
import { RefreshCw, ExternalLink, Search, X, Globe, Lock } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface SectionViewProps {
  section: Section;
}

const SectionView: React.FC<SectionViewProps> = ({ section }) => {
  const [data, setData] = useState<GroundingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [customQuery, setCustomQuery] = useState("");
  const [activeUrl, setActiveUrl] = useState<string | null>(null);

  const getDisplayTitle = (s: Section) => {
    switch(s) {
      case Section.BUSINESS: return "Bursa & Bisnis";
      case Section.GOVERNMENT: return "Politik & Pemerintahan";
      case Section.ENTERTAINMENT: return "Hiburan & Gaya Hidup";
      case Section.PRODUCT: return "Produk & UMKM Indonesia";
      case Section.HEALTHCARE: return "Kesehatan";
      case Section.EDUCATION: return "Pendidikan";
      case Section.TOURISM: return "Pariwisata";
      case Section.ENVIRONMENT: return "Lingkungan";
      case Section.TRANSPORTATION: return "Transportasi";
      case Section.INCIDENT: return "Info Bencana";
      default: return s;
    }
  }

  const getDefaultQuery = (s: Section) => {
    switch (s) {
      case Section.BUSINESS: return "Tampilkan data terbaru Bursa Efek Indonesia (IDX/IHSG) hari ini. Sertakan nilai IHSG, Top Gainers, Top Losers, saham LQ45, dan nilai tukar Rupiah terhadap USD. Sertakan juga berita bisnis utama hari ini.";
      case Section.PRODUCT: return "Apa saja produk lokal Indonesia yang sedang tren saat ini? Berikan informasi mengenai komoditas ekspor utama, perkembangan UMKM terbaru, dan promosi 'Bangga Buatan Indonesia'.";
      case Section.ENTERTAINMENT: return "Apa kabar terbaru dunia hiburan Indonesia hari ini? Sertakan gosip selebriti terbaru, film Indonesia yang sedang tayang di bioskop, musik trending, dan acara konser mendatang.";
      case Section.HEALTHCARE: return "Apa pembaruan kesehatan masyarakat terbaru, jadwal vaksinasi, dan ketersediaan rumah sakit di Indonesia saat ini?";
      case Section.EDUCATION: return "Apa pengumuman utama terkini dari Kementerian Pendidikan Indonesia mengenai libur sekolah, kurikulum, atau beasiswa?";
      case Section.TOURISM: return "Apa destinasi wisata yang sedang tren di Indonesia bulan ini dan apakah ada himbauan perjalanan?";
      case Section.GOVERNMENT: return "Tampilkan berita politik terbaru dari pemerintah pusat Indonesia. Sertakan update dari Istana Negara, keputusan DPR terbaru, dan kebijakan kementerian utama.";
      case Section.ENVIRONMENT: return "Bagaimana laporan kualitas udara saat ini dan berita lingkungan untuk kota-kota besar di Indonesia?";
      case Section.TRANSPORTATION: return "Apakah ada gangguan lalu lintas utama, perubahan jadwal kereta api, atau penundaan penerbangan di Indonesia hari ini?";
      case Section.INCIDENT: return "Apakah ada bencana alam aktif, gempa bumi, atau peringatan darurat di Indonesia saat ini? Berikan rinciannya.";
      default: return `Pembaruan penting terbaru mengenai ${s} di Indonesia.`;
    }
  };

  const fetchData = async (query: string) => {
    setLoading(true);
    const result = await getGroundedInformation(query);
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchData(getDefaultQuery(section));
    setCustomQuery(""); 
  }, [section]);

  const handleCustomSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (customQuery.trim()) {
      fetchData(customQuery);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto h-full overflow-y-auto">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-4xl font-bold text-gray-900 drop-shadow-sm">{getDisplayTitle(section)}</h2>
          <p className="text-sm text-gray-600 mt-2 flex items-center gap-2 font-medium bg-white/40 px-3 py-1 rounded-full w-fit backdrop-blur-sm border border-white/20">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Data Real-time (Grounding)
          </p>
        </div>
        
        {/* Search Input */}
        <form onSubmit={handleCustomSearch} className="flex gap-2 w-full md:w-auto relative group">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              placeholder={`Cari info di ${getDisplayTitle(section)}...`}
              className="pl-10 pr-4 py-2.5 bg-white/70 backdrop-blur-md border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none w-full shadow-sm transition-all"
            />
          </div>
          <button 
            type="submit" 
            className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-full hover:bg-blue-700 shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-50"
            disabled={loading}
          >
            Cari
          </button>
          <button 
            type="button"
            onClick={() => fetchData(getDefaultQuery(section))}
            className="p-2.5 bg-white/70 backdrop-blur-md border border-gray-200 rounded-full hover:bg-white transition-colors shadow-sm"
            title="Reset ke Laporan Harian"
          >
            <RefreshCw size={20} className={`${loading ? 'animate-spin' : ''} text-gray-600`} />
          </button>
        </form>
      </div>

      {/* Main Content Card (Fluent Style) */}
      <div className="fluent-glass rounded-2xl p-8 min-h-[400px] shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
        {loading ? (
          <div className="space-y-6 max-w-3xl">
            <div className="h-6 bg-gray-400/20 rounded w-1/3 animate-pulse"></div>
            <div className="space-y-3">
                <div className="h-4 bg-gray-400/20 rounded w-full animate-pulse"></div>
                <div className="h-4 bg-gray-400/20 rounded w-full animate-pulse"></div>
                <div className="h-4 bg-gray-400/20 rounded w-5/6 animate-pulse"></div>
            </div>
            <div className="h-40 bg-gray-400/10 rounded-lg animate-pulse mt-8"></div>
          </div>
        ) : (
          <>
            <div className="prose prose-lg prose-blue max-w-none text-gray-800">
               <ReactMarkdown>{data?.text || ""}</ReactMarkdown>
            </div>

            {/* Sources Section */}
            {data?.sources && data.sources.length > 0 && (
              <div className="mt-10 pt-6 border-t border-gray-300/50">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Sumber Referensi & Webview</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {data.sources.map((source, idx) => (
                    <div 
                      key={idx}
                      onClick={() => setActiveUrl(source.uri)}
                      className="group cursor-pointer flex items-start gap-3 p-3 rounded-xl hover:bg-white/50 border border-transparent hover:border-gray-200 transition-all"
                    >
                      <div className="bg-blue-100 p-1.5 rounded-md mt-0.5 group-hover:bg-blue-200 transition-colors">
                        <Globe size={14} className="text-blue-600" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-blue-700">{source.title}</p>
                        <p className="text-xs text-gray-500 truncate">{source.uri}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* WebView Modal */}
      {activeUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in" 
            onClick={() => setActiveUrl(null)}
          />
          
          {/* Modal Content */}
          <div className="bg-white w-full h-full max-w-7xl rounded-2xl overflow-hidden shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200 border border-white/20">
            
            {/* Toolbar */}
            <div className="bg-gray-100/90 backdrop-blur border-b border-gray-200 p-3 flex justify-between items-center select-none">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm text-blue-600">
                        <Globe size={18} />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pratinjau Web</span>
                        <span className="text-sm text-gray-700 truncate font-medium">{activeUrl}</span>
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <a 
                        href={activeUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors border border-blue-200"
                    >
                        <ExternalLink size={16} />
                        <span className="hidden sm:inline">Buka di Browser</span>
                    </a>
                    <button 
                        onClick={() => setActiveUrl(null)} 
                        className="p-2 hover:bg-red-100 text-gray-500 hover:text-red-600 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>
            </div>

            {/* Iframe Container */}
            <div className="flex-1 relative bg-gray-50">
                <iframe 
                    src={activeUrl} 
                    className="w-full h-full border-0 z-10 relative" 
                    title="Web View"
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                    referrerPolicy="no-referrer"
                />
                
                {/* Empty State / Loading Background */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 z-0 bg-gray-50">
                    <Lock size={48} className="mb-4 opacity-20" />
                    <p className="font-medium">Memuat Halaman...</p>
                    <p className="text-xs text-gray-500 max-w-md text-center mt-2 px-4 leading-relaxed">
                        Jika layar ini tetap kosong, situs web tersebut memblokir pratinjau dalam aplikasi demi keamanan (X-Frame-Options).<br/>
                        Silakan gunakan tombol <strong>"Buka di Browser"</strong> di pojok kanan atas.
                    </p>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SectionView;