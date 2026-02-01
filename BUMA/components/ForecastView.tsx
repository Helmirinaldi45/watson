
import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Brush, ComposedChart, Legend
} from 'recharts';
import { AIAnalysisResult, CategoryForecast } from '../types';

interface ForecastViewProps {
  analysis: AIAnalysisResult | null;
  isLoading: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-indigo-500/30 p-4 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2">{label}</p>
        <div className="space-y-2">
          {payload.map((entry: any, idx: number) => (
            <div key={idx} className="flex justify-between items-center gap-6">
              <span className="text-[10px] text-slate-400 font-bold uppercase">{entry.name}:</span>
              <span className={`text-xs font-black tabular-nums ${entry.dataKey === 'predictedRevenue' ? 'text-emerald-400' : 'text-red-400'}`}>
                $ {entry.value.toLocaleString()}
              </span>
            </div>
          ))}
          <div className="pt-2 mt-2 border-t border-slate-800 flex justify-between items-center">
             <span className="text-[10px] text-indigo-400 font-bold uppercase">Proj. Profit:</span>
             <span className="text-xs font-black text-white">
               $ {(payload[0].payload.predictedRevenue - payload[0].payload.predictedCost).toLocaleString()}
             </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const StatusBadge = ({ status }: { status: CategoryForecast['marketStatus'] }) => {
  const styles = {
    'Rising Star': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    'Steady': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    'Declining': 'bg-red-500/10 text-red-400 border-red-500/30',
    'Volatile': 'bg-amber-500/10 text-amber-400 border-amber-500/30'
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border tracking-tighter ${styles[status]}`}>
      {status}
    </span>
  );
};

const ForecastView: React.FC<ForecastViewProps> = ({ analysis, isLoading }) => {
  const forecast = analysis?.salesForecast || [];
  const catForecasts = analysis?.categoryForecasts || [];
  const itemCostForecasts = analysis?.itemCostForecasts || [];
  
  // Track expanded statuses
  const [expandedStatuses, setExpandedStatuses] = useState<Record<string, boolean>>({
    'Rising Star': true,
    'Steady': true,
    'Volatile': true,
    'Declining': true
  });

  const toggleStatus = (status: string) => {
    setExpandedStatuses(prev => ({ ...prev, [status]: !prev[status] }));
  };

  // Group categories by status
  const groupedCategories = useMemo(() => {
    const groups: Record<CategoryForecast['marketStatus'], CategoryForecast[]> = {
      'Rising Star': [],
      'Steady': [],
      'Volatile': [],
      'Declining': []
    };
    catForecasts.forEach(cat => {
      if (groups[cat.marketStatus]) {
        groups[cat.marketStatus].push(cat);
      }
    });
    return groups;
  }, [catForecasts]);

  const statusOrder: CategoryForecast['marketStatus'][] = ['Rising Star', 'Steady', 'Volatile', 'Declining'];

  if (isLoading) {
    return <div className="h-64 bg-slate-900 rounded-2xl animate-pulse flex items-center justify-center text-slate-500 mono border border-slate-800 uppercase tracking-widest">Compiling Predictive Profitability Matrix...</div>;
  }

  if (!analysis || forecast.length === 0) {
    return (
      <div className="bg-slate-900 p-12 rounded-2xl border border-slate-800 text-center">
        <p className="text-slate-500 mono">NO FORECAST DATA GENERATED. UPLOAD RECENT SALES FOR AI PROJECTION.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Revenue vs Cost Forecast Chart */}
      <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 terminal-shadow">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-1">Profitability Vector Projection</h3>
            <p className="text-sm text-slate-500 font-medium">Revenue vs Predicted Cost for the next 7 days</p>
          </div>
          <div className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border border-indigo-500/20">
            Margin Forecast: Active
          </div>
        </div>

        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={forecast} margin={{ bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 'bold', paddingBottom: '20px' }} />
              <Area 
                type="monotone" 
                dataKey="predictedRevenue" 
                name="Projected Revenue"
                fill="#10b981" 
                fillOpacity={0.1}
                stroke="#10b981" 
                strokeWidth={3}
              />
              <Area 
                type="monotone" 
                dataKey="predictedCost" 
                name="Projected Cost"
                fill="#f43f5e" 
                fillOpacity={0.1}
                stroke="#f43f5e" 
                strokeWidth={2}
                strokeDasharray="5 5"
              />
              <Brush dataKey="date" height={30} stroke="#475569" fill="#0f172a" travellerWidth={10} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Itemized Cost Forecast Section */}
      <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Itemized Cost Projections</h3>
          <span className="text-[10px] text-indigo-500 font-mono italic">30-Day Unit Cost Estimates</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {itemCostForecasts.map((icf, idx) => (
            <div key={idx} className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between group hover:border-indigo-500/30 transition-all">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h4 className="text-sm font-black text-white group-hover:text-indigo-400 transition-colors uppercase truncate max-w-[140px]">{icf.productName}</h4>
                  <span className={`text-[9px] px-2 py-0.5 rounded font-black uppercase tracking-widest ${
                    icf.impactLevel === 'High' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                    icf.impactLevel === 'Medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                    'bg-slate-800 text-slate-500'
                  }`}>
                    {icf.impactLevel} Impact
                  </span>
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Current Unit Cost</span>
                    <span className="text-xs font-black text-slate-200 tabular-nums">${icf.currentUnitCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Predicted Cost</span>
                    <span className={`text-xs font-black tabular-nums ${icf.predictedUnitCost > icf.currentUnitCost ? 'text-red-400' : 'text-emerald-400'}`}>
                      ${icf.predictedUnitCost.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${icf.predictedUnitCost > icf.currentUnitCost ? 'bg-red-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(100, (icf.predictedUnitCost / (icf.currentUnitCost || 1)) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-800">
                <p className="text-[10px] text-slate-500 italic leading-relaxed">"{icf.reasoning}"</p>
                <div className="mt-2 text-[8px] text-slate-600 font-mono uppercase">Confidence: {(icf.confidence * 100).toFixed(0)}%</div>
              </div>
            </div>
          ))}
          {itemCostForecasts.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-600 border border-dashed border-slate-800 rounded-xl">
              <span className="mono text-xs uppercase">No itemized cost data available for this batch.</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cost Efficiency Analysis */}
        <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-500/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xs font-black uppercase tracking-widest text-white">Efficiency Matrix</h3>
          </div>
          <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 mono">
            <p className="text-indigo-400 text-[11px] leading-relaxed">
              <span className="text-slate-600 mr-2 font-black">SYSTEM_MSG_PROMPT:</span>
              {analysis.costEfficiencyInsight}
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4">
             {forecast.slice(0, 4).map((f, i) => (
               <div key={i} className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-[9px] text-slate-600 block mb-1 font-mono">{f.date}</span>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400">Margin</span>
                    <span className="text-xs font-black text-emerald-400">
                      {(((f.predictedRevenue - f.predictedCost) / f.predictedRevenue) * 100).toFixed(1)}%
                    </span>
                  </div>
               </div>
             ))}
          </div>
        </div>

        {/* Category Momentum - Refined with grouping and collapsible sections */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 h-fit">
           <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Market Momentum Vectors</h3>
           <div className="space-y-4">
              {statusOrder.map(status => {
                const cats = groupedCategories[status];
                if (cats.length === 0) return null;
                const isExpanded = expandedStatuses[status];

                return (
                  <div key={status} className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/30">
                    <button 
                      onClick={() => toggleStatus(status)}
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <StatusBadge status={status} />
                        <span className="text-[10px] text-slate-500 font-mono font-black uppercase">
                          ({cats.length} NODE{cats.length > 1 ? 'S' : ''})
                        </span>
                      </div>
                      <svg 
                        className={`w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-all transform ${isExpanded ? 'rotate-180' : ''}`} 
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {isExpanded && (
                      <div className="p-4 pt-0 space-y-3 border-t border-slate-800/50">
                        {cats.map((cf, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all group/item">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-bold text-slate-300 uppercase group-hover/item:text-indigo-400 transition-colors">{cf.category}</span>
                              <span className={`text-[10px] font-black ${cf.projectedGrowth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {cf.projectedGrowth >= 0 ? '+' : ''}{cf.projectedGrowth}%
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 leading-relaxed italic line-clamp-2">"{cf.reasoning}"</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
           </div>
        </div>
      </div>
    </div>
  );
};

export default ForecastView;
