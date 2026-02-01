
import React, { useState } from 'react';

interface FileUploadProps {
  onDataLoaded: (data: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [error, setError] = useState<string | null>(null);
  const MAX_SIZE_MB = 100;
  const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError(null);

    if (file) {
      if (file.size > MAX_SIZE_BYTES) {
        setError(`File size too large. Maximum is ${MAX_SIZE_MB}MB.`);
        e.target.value = ''; // Reset input
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        onDataLoaded(text);
      };
      reader.onerror = () => {
        setError("Failed to read file. Please try again.");
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className={`relative p-8 border-2 border-dashed rounded-2xl bg-white transition-colors cursor-pointer group ${error ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:border-indigo-400'}`}>
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${error ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <h3 className={`text-lg font-semibold ${error ? 'text-red-700' : 'text-slate-800'}`}>
            {error ? 'File Too Large' : 'Upload Sales Data (CSV)'}
          </h3>
          <p className="text-sm text-slate-500 mt-2">
            Ensure your file has columns: Date, Product Name, Category, Quantity, Price.
          </p>
          <div className={`mt-4 px-4 py-2 rounded-full text-xs font-medium ${error ? 'bg-red-200 text-red-800' : 'bg-slate-100 text-slate-600'}`}>
            Max {MAX_SIZE_MB}MB per file
          </div>
        </div>
      </div>
      {error && (
        <p className="text-center text-red-500 text-sm mt-3 font-medium animate-bounce">
          {error}
        </p>
      )}
    </div>
  );
};

export default FileUpload;
