import React, { useState } from 'react';
import { analyzeVideo } from '../services/geminiService';
import { Upload, Film, AlertCircle, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const VideoAnalysis: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError("Ukuran file terlalu besar. Harap unggah klip di bawah 5MB.");
        return;
      }
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setAnalysis("");
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setAnalysis("");
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        const mimeType = file.type;

        const result = await analyzeVideo(base64Data, mimeType, "Analisis video ini dalam konteks Indonesia. Identifikasi landmark, elemen budaya, masalah lalu lintas, atau kejadian penting yang ditampilkan.");
        setAnalysis(result);
        setLoading(false);
      };
    } catch (err) {
      console.error(err);
      setError("Gagal memproses video.");
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto h-full overflow-y-auto">
      <h2 className="text-4xl font-bold text-gray-900 mb-2 drop-shadow-sm">Analisis Video</h2>
      <p className="text-gray-700 mb-8 bg-white/40 backdrop-blur-sm p-3 rounded-lg inline-block font-medium">
        Unggah klip pendek (berita, lalu lintas, pariwisata) untuk analisis AI instan.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Upload Section */}
        <div className="space-y-6">
          <div className="fluent-glass rounded-2xl p-8 flex flex-col items-center justify-center transition-all hover:bg-white/70 relative overflow-hidden group">
            {preview ? (
              <video src={preview} controls className="max-h-64 rounded-lg shadow-md z-10" />
            ) : (
              <div className="text-center p-4 z-10">
                <div className="bg-blue-100 p-4 rounded-full inline-block mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-lg text-gray-700 font-semibold">Klik untuk unggah video</p>
                <p className="text-xs text-gray-500 mt-1">MP4, WEBM (Maks 5MB)</p>
              </div>
            )}
            <input 
              type="file" 
              accept="video/mp4,video/webm" 
              onChange={handleFileChange} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            />
          </div>

          {error && (
            <div className="bg-red-50/90 backdrop-blur-sm border border-red-200 text-red-700 p-4 rounded-xl text-sm flex items-center gap-2 shadow-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
              !file || loading 
                ? 'bg-gray-200/50 backdrop-blur-sm text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/30 transform active:scale-95'
            }`}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Menganalisis...
              </>
            ) : (
              <>
                <Film size={20} />
                Analisis Video
              </>
            )}
          </button>
        </div>

        {/* Results Section */}
        <div className="fluent-glass rounded-2xl shadow-xl p-8 min-h-[400px]">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 pb-4 border-b border-gray-200/50">
            Hasil Analisis
            {analysis && <CheckCircle size={18} className="text-green-500" />}
          </h3>
          
          {loading ? (
            <div className="space-y-4">
              <div className="h-4 bg-gray-400/20 rounded w-full animate-pulse"></div>
              <div className="h-4 bg-gray-400/20 rounded w-5/6 animate-pulse"></div>
              <div className="h-4 bg-gray-400/20 rounded w-4/6 animate-pulse"></div>
            </div>
          ) : analysis ? (
            <div className="prose prose-sm prose-blue text-gray-800">
               <ReactMarkdown>{analysis}</ReactMarkdown>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <Film size={48} className="mb-3 opacity-20" />
              <p className="text-sm">Wawasan akan muncul di sini.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoAnalysis;