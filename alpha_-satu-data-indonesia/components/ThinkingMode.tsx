import React, { useState } from 'react';
import { getThinkingResponse } from '../services/geminiService';
import { BrainCircuit, Lightbulb, ArrowRight, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ThinkingMode: React.FC = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleThink = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult("");
    
    // Slight artificial delay to emphasize "Thinking" state if API is too fast, 
    // though Thinking Budget usually takes time.
    const response = await getThinkingResponse(query);
    setResult(response);
    setLoading(false);
  };

  const suggestions = [
    "Rancang rencana pengembangan pariwisata berkelanjutan 5 tahun yang komprehensif untuk Raja Ampat.",
    "Analisis potensi dampak ekonomi ibu kota baru (IKN) terhadap industri lokal Kalimantan.",
    "Buat protokol tanggap bencana rinci untuk letusan gunung berapi di Jawa Tengah yang melibatkan berbagai lembaga.",
  ];

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto h-full overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 flex items-center gap-3 drop-shadow-sm">
          <BrainCircuit className="text-purple-700" size={40} />
          Pemikir Kebijakan & Strategi
        </h2>
        <div className="mt-4 p-4 fluent-glass rounded-xl inline-block max-w-2xl">
          <p className="text-gray-800 font-medium">
            Didukung oleh Gemini 3 Pro (Thinking Mode). 
          </p>
          <p className="text-sm text-gray-600 mt-1">
            Mampu melakukan penalaran mendalam untuk analisis kebijakan kompleks dan perencanaan strategis.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Area */}
        <div className="lg:col-span-1 space-y-6">
          <div className="fluent-glass p-6 rounded-2xl shadow-lg">
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Pertanyaan Kompleks</label>
            <textarea
              className="w-full h-40 p-4 bg-white/50 backdrop-blur-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white focus:outline-none resize-none text-sm shadow-inner transition-all"
              placeholder="Jelaskan skenario yang kompleks atau minta rencana terperinci..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            ></textarea>
            <button
              onClick={handleThink}
              disabled={loading || !query.trim()}
              className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-bold shadow-lg hover:shadow-purple-500/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Lightbulb size={20} />}
              Mulai Analisis Mendalam
            </button>
          </div>

          <div className="bg-purple-900/10 backdrop-blur-md p-5 rounded-2xl border border-purple-100/20">
            <h4 className="text-sm font-semibold text-purple-900 mb-3">Coba tanyakan tentang:</h4>
            <ul className="space-y-3">
              {suggestions.map((s, i) => (
                <li 
                  key={i} 
                  onClick={() => setQuery(s)}
                  className="text-xs text-purple-900 bg-white/40 hover:bg-white/80 p-3 rounded-lg border border-purple-100/50 cursor-pointer transition-all flex justify-between items-center group shadow-sm"
                >
                  <span className="line-clamp-2">{s}</span>
                  <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Output Area */}
        <div className="lg:col-span-2">
          <div className={`h-full min-h-[500px] fluent-glass rounded-2xl shadow-xl p-8 ${loading ? 'flex items-center justify-center' : ''}`}>
            {loading ? (
              <div className="text-center space-y-6">
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-purple-200 rounded-full animate-ping"></div>
                  <div className="absolute inset-2 border-4 border-purple-600 rounded-full animate-spin border-t-transparent"></div>
                </div>
                <div className="bg-white/50 backdrop-blur-md px-6 py-3 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-900">Sedang Berpikir...</h3>
                  <p className="text-sm text-gray-600">Menganalisis variabel dan menalar permintaan Anda.</p>
                </div>
              </div>
            ) : result ? (
              <div className="prose prose-purple max-w-none">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <BrainCircuit size={80} className="mb-6 opacity-30 text-purple-900" />
                <p className="font-medium bg-white/30 px-4 py-2 rounded-lg">Hasil akan muncul di sini setelah analisis.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThinkingMode;