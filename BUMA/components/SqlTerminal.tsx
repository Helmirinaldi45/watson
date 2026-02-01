
import React, { useState } from 'react';
import alasql from 'alasql';

interface SqlTerminalProps {
  data: any[];
}

const SqlTerminal: React.FC<SqlTerminalProps> = ({ data }) => {
  const [query, setQuery] = useState('SELECT productName, SUM(quantity) AS totalQty, SUM(total) AS totalRev FROM ? GROUP BY productName ORDER BY totalRev DESC LIMIT 5');
  const [result, setResult] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const executeQuery = () => {
    try {
      setError(null);
      const res = alasql(query, [data]);
      setResult(res);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const presets = [
    { name: 'Top 5 Items', sql: 'SELECT productName, SUM(total) as revenue FROM ? GROUP BY productName ORDER BY revenue DESC LIMIT 5' },
    { name: 'Sales by Category', sql: 'SELECT category, SUM(total) as revenue FROM ? GROUP BY category' },
    { name: 'Average Price', sql: 'SELECT AVG(price) as avg_price FROM ?' }
  ];

  return (
    <div className="fluent-card overflow-hidden">
      <div className="bg-[#252525] px-4 py-2 border-b border-[#333333] flex justify-between items-center">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#adadad] flex items-center gap-2">
          SQL Query Console
        </h3>
        <div className="flex gap-2">
          {presets.map(p => (
            <button 
              key={p.name}
              onClick={() => { setQuery(p.sql); }}
              className="text-[10px] bg-[#333333] hover:bg-[#3d3d3d] px-2 py-1 rounded-sm text-[#adadad] transition-colors"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <div className="p-4 bg-[#1b1b1b]">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-24 bg-[#0a0a0a] text-[#79c379] p-4 font-mono text-[13px] rounded-sm border border-[#333333] focus:outline-none focus:border-[#0078d4] resize-none"
          spellCheck={false}
        />
        <div className="mt-3 flex justify-between items-center">
          <p className="text-[11px] text-[#666666] italic">Use "?" as table reference.</p>
          <button 
            onClick={executeQuery}
            className="bg-[#0078d4] hover:bg-[#106ebe] px-5 py-1.5 rounded-sm text-[12px] font-semibold text-white transition-all shadow-sm"
          >
            Run Command
          </button>
        </div>
        
        {error && <div className="mt-4 p-3 bg-[#3d1a1a] border border-[#d83b01]/30 rounded-sm text-[#f1707b] text-[12px] font-mono">{error}</div>}
        
        {result.length > 0 && (
          <div className="mt-4 overflow-x-auto border border-[#333333] rounded-sm">
            <table className="w-full text-left text-[12px] font-mono">
              <thead className="bg-[#2d2d2d] text-[#adadad] uppercase">
                <tr>
                  {Object.keys(result[0]).map(key => (
                    <th key={key} className="px-4 py-2 border-b border-[#333333]">{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#333333] bg-[#0a0a0a]">
                {result.map((row, i) => (
                  <tr key={i} className="hover:bg-[#1b1b1b] transition-colors">
                    {Object.values(row).map((val: any, j) => (
                      <td key={j} className="px-4 py-2 text-[#adadad]">{typeof val === 'number' ? val.toLocaleString() : String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SqlTerminal;
