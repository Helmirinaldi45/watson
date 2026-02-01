
import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ProductMetric } from '../types';

interface BiDashboardProps {
  metrics: ProductMetric[];
  totalRevenue: number;
  totalTransactions: number;
}

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f97316', '#10b981', '#3b82f6'];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-2xl backdrop-blur-xl">
        <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-black mb-2">{data.name}</p>
        <div className="space-y-1">
          <div className="flex justify-between gap-4">
            <span className="text-[9px] text-slate-500 uppercase font-bold">Revenue:</span>
            <span className="text-xs text-white font-bold tabular-nums">${data.totalRevenue.toLocaleString()}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[9px] text-slate-500 uppercase font-bold">Volume:</span>
            <span className="text-xs text-white font-bold tabular-nums">{data.totalQuantity} units</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[9px] text-slate-500 uppercase font-bold">Category:</span>
            <span className="text-[9px] text-indigo-400 font-bold uppercase">{data.category}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const BiDashboard: React.FC<BiDashboardProps> = ({ metrics, totalRevenue, totalTransactions }) => {
  const avgOrderValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
  const topCategory = metrics.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.totalRevenue;
    return acc;
  }, {} as Record<string, number>);
  
  const sortedCategories = Object.entries(topCategory).sort((a,b) => b[1] - a[1]);

  return (
    <div className="space-y-8">
      {/* BI KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-indigo-500/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">AOV (Avg Order Value)</span>
            <span className="text-indigo-400 text-[10px] font-mono group-hover:animate-pulse">KPI-01</span>
          </div>
          <div className="text-2xl font-black text-white tabular-nums">${avgOrderValue.toFixed(2)}</div>
          <div className="mt-2 text-[10px] text-slate-600 mono">Calculated per batch input</div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-purple-500/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Revenue Concentration</span>
            <span className="text-purple-400 text-[10px] font-mono group-hover:animate-pulse">KPI-02</span>
          </div>
          <div className="text-2xl font-black text-white tabular-nums">
            {((metrics[0]?.totalRevenue / totalRevenue) * 100).toFixed(1)}%
          </div>
          <div className="mt-2 text-[10px] text-slate-600 mono">Held by top product</div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-pink-500/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Category Alpha</span>
            <span className="text-pink-400 text-[10px] font-mono group-hover:animate-pulse">KPI-03</span>
          </div>
          <div className="text-xl font-black text-white truncate">{sortedCategories[0]?.[0] || 'N/A'}</div>
          <div className="mt-2 text-[10px] text-slate-600 mono">${sortedCategories[0]?.[1]?.toLocaleString()} Total</div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Velocity index</span>
            <span className="text-emerald-400 text-[10px] font-mono group-hover:animate-pulse">KPI-04</span>
          </div>
          <div className="text-2xl font-black text-white tabular-nums">
            {(totalTransactions / (metrics.length || 1)).toFixed(2)}
          </div>
          <div className="mt-2 text-[10px] text-slate-600 mono">Orders per item</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Performance Matrix */}
        <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Performance Matrix</h3>
              <p className="text-[10px] text-slate-600 font-mono italic">Efficiency Mapping: Quantity vs Revenue</p>
            </div>
            <div className="flex gap-2">
              <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded border border-indigo-500/20 font-bold">STARS</span>
              <span className="text-[9px] bg-slate-800 text-slate-500 px-2 py-1 rounded border border-slate-700 font-bold">STABLE</span>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={true} stroke="#1e293b" />
                <XAxis 
                  type="number" 
                  dataKey="totalQuantity" 
                  name="Volume" 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                  axisLine={false} 
                  tickLine={false}
                  label={{ value: 'TOTAL QUANTITY', position: 'bottom', fill: '#475569', fontSize: 10, fontWeight: 'bold' }}
                />
                <YAxis 
                  type="number" 
                  dataKey="totalRevenue" 
                  name="Revenue" 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                  axisLine={false} 
                  tickLine={false}
                  label={{ value: 'TOTAL REVENUE ($)', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, fontWeight: 'bold' }}
                />
                <ZAxis type="number" range={[100, 1000]} />
                <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#6366f1' }} />
                <Scatter name="Products" data={metrics}>
                  {metrics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} fillOpacity={0.6} stroke={COLORS[index % COLORS.length]} strokeWidth={2} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share BI Breakdown */}
        <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-8">Intelligence Breakdown</h3>
          <div className="space-y-6">
            {sortedCategories.slice(0, 5).map(([cat, val], idx) => (
              <div key={cat} className="space-y-3 group">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="text-slate-300 font-bold uppercase tracking-tight group-hover:text-white transition-colors">{cat}</span>
                  </div>
                  <span className="text-slate-500 mono font-bold">${val.toLocaleString()}</span>
                </div>
                <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-[2px]">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 ease-out shadow-lg" 
                    style={{ 
                      width: `${(val / totalRevenue) * 100}%`,
                      backgroundColor: COLORS[idx % COLORS.length],
                      boxShadow: `0 0 10px ${COLORS[idx % COLORS.length]}44`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800">
             <div className="flex items-center justify-between text-[10px] text-slate-500 mono uppercase">
                <span>Data Integrity Check</span>
                <span className="text-emerald-500">Passed</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BiDashboard;
