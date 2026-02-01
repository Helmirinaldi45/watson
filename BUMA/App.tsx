
import React, { useState, useCallback, useMemo } from 'react';
import DashboardHeader from './components/DashboardHeader';
import FileUpload from './components/FileUpload';
import Visuals from './components/Visuals';
import InsightCards from './components/InsightCards';
import PosGrid from './components/PosGrid';
import SqlTerminal from './components/SqlTerminal';
import ForecastView from './components/ForecastView';
import BiDashboard from './components/BiDashboard';
import BiAssistant from './components/BiAssistant';
import { parseCSV } from './utils/csvParser';
import { analyzeSalesData } from './services/geminiService';
import { ProductMetric, SaleRecord, AIAnalysisResult } from './types';
import { exportForecastToCSV, exportAnalysisToPDF } from './utils/exportUtils';

const App: React.FC = () => {
  const [data, setData] = useState<SaleRecord[]>([]);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'POS' | 'SQL' | 'BI_HUB' | 'ANALYTIC' | 'FORECAST'>('POS');

  const stats = useMemo(() => {
    if (data.length === 0) return null;

    const productMap = new Map<string, ProductMetric>();
    const categoryMap = new Map<string, number>();
    const timeMap = new Map<string, number>();
    let totalRev = 0;
    let totalCst = 0;

    data.forEach(record => {
      const existing = productMap.get(record.productName) || {
        name: record.productName,
        category: record.category,
        totalQuantity: 0,
        totalRevenue: 0,
        totalCost: 0,
        saleCount: 0,
        lastSaleDate: record.date
      };
      existing.totalQuantity += record.quantity;
      existing.totalRevenue += record.total;
      existing.totalCost += record.cost * record.quantity;
      existing.saleCount += 1;
      if (new Date(record.date) > new Date(existing.lastSaleDate || 0)) {
        existing.lastSaleDate = record.date;
      }
      productMap.set(record.productName, existing);
      categoryMap.set(record.category, (categoryMap.get(record.category) || 0) + record.total);
      timeMap.set(record.date, (timeMap.get(record.date) || 0) + record.total);
      totalRev += record.total;
      totalCst += record.cost * record.quantity;
    });

    const topProducts = Array.from(productMap.values()).sort((a, b) => b.totalQuantity - a.totalQuantity);
    const categoryData = Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
    const timeData = Array.from(timeMap.entries()).map(([date, revenue]) => ({ date, revenue })).sort((a,b) => a.date.localeCompare(b.date));

    return { 
      topProducts, 
      categoryData, 
      timeData, 
      totalRevenue: totalRev, 
      totalCost: totalCst,
      totalSales: data.length, 
      uniqueDays: timeMap.size 
    };
  }, [data]);

  const handleDataLoaded = useCallback(async (csvText: string) => {
    const parsed = parseCSV(csvText);
    setData(parsed);
    
    setIsAnalyzing(true);
    const productMetrics = Array.from(
      parsed.reduce((acc, curr) => {
        const existing = acc.get(curr.productName) || { 
          name: curr.productName, 
          category: curr.category, 
          totalQuantity: 0, 
          totalRevenue: 0, 
          totalCost: 0,
          saleCount: 0 
        };
        existing.totalQuantity += curr.quantity;
        existing.totalRevenue += curr.total;
        existing.totalCost += curr.cost * curr.quantity;
        existing.saleCount += 1;
        acc.set(curr.productName, existing);
        return acc;
      }, new Map<string, ProductMetric>()).values()
    );

    const totalRevenue = parsed.reduce((sum, item) => sum + item.total, 0);
    const timeMap = new Map();
    parsed.forEach(p => timeMap.set(p.date, true));
    
    const aiResults = await analyzeSalesData(productMetrics.slice(0, 15), totalRevenue, timeMap.size);
    setAnalysis(aiResults);
    setIsAnalyzing(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#0f0f0f]">
      <DashboardHeader />
      
      <main className="flex-1 max-w-screen-2xl mx-auto px-6 w-full">
        {data.length === 0 ? (
          <div className="py-32 max-w-lg mx-auto text-center">
            <h2 className="text-3xl font-semibold text-white mb-4">
              Upload your data to get started
            </h2>
            <p className="text-[#adadad] mb-10 text-md">The analytic terminal will automatically process your sales patterns.</p>
            <FileUpload onDataLoaded={handleDataLoaded} />
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-9 space-y-6">
              {/* Fluent Pivot Navigation */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#333333]">
                <div className="flex overflow-x-auto">
                  {(['POS', 'SQL', 'BI_HUB', 'ANALYTIC', 'FORECAST'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`fluent-pivot-item ${activeTab === tab ? 'active' : ''}`}
                    >
                      {tab.replace('_', ' ')}
                    </button>
                  ))}
                </div>

                {analysis && !isAnalyzing && (
                  <div className="flex items-center gap-2 pb-2">
                    <button 
                      onClick={() => exportForecastToCSV(analysis.salesForecast)}
                      className="px-3 py-1.5 border border-[#444444] hover:bg-[#2d2d2d] rounded-sm text-[12px] font-medium text-[#adadad] hover:text-white transition-all"
                    >
                      Export CSV
                    </button>
                    <button 
                      onClick={() => exportAnalysisToPDF(analysis)}
                      className="px-4 py-1.5 bg-[#0078d4] hover:bg-[#106ebe] rounded-sm text-[12px] font-semibold text-white transition-all shadow-sm"
                    >
                      Download Report
                    </button>
                  </div>
                )}
              </div>

              {activeTab === 'POS' && (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="fluent-card p-5">
                      <span className="text-[11px] text-[#adadad] font-semibold uppercase tracking-wider block mb-1">Total Revenue</span>
                      <div className="text-2xl font-bold text-white tabular-nums">$ {stats?.totalRevenue.toLocaleString()}</div>
                    </div>
                    <div className="fluent-card p-5">
                      <span className="text-[11px] text-[#adadad] font-semibold uppercase tracking-wider block mb-1">Total Cost</span>
                      <div className="text-2xl font-bold text-white tabular-nums">$ {stats?.totalCost.toLocaleString()}</div>
                    </div>
                    <div className="fluent-card p-5 border-l-2 border-l-[#107c10]">
                      <span className="text-[11px] text-[#adadad] font-semibold uppercase tracking-wider block mb-1">Net Margin</span>
                      <div className="text-2xl font-bold text-[#107c10] tabular-nums">
                        $ {((stats?.totalRevenue || 0) - (stats?.totalCost || 0)).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {stats && <PosGrid products={stats.topProducts} />}
                </div>
              )}

              {activeTab === 'SQL' && <SqlTerminal data={data} />}

              {activeTab === 'BI_HUB' && stats && (
                <div className="space-y-6">
                  <BiDashboard 
                    metrics={stats.topProducts} 
                    totalRevenue={stats.totalRevenue} 
                    totalTransactions={stats.totalSales} 
                  />
                  <BiAssistant 
                    metrics={stats.topProducts} 
                    totalRevenue={stats.totalRevenue} 
                  />
                </div>
              )}

              {activeTab === 'ANALYTIC' && (
                <div className="space-y-6">
                   {stats && <Visuals 
                      topProducts={stats.topProducts} 
                      categoryData={stats.categoryData} 
                      timeData={stats.timeData} 
                    />}
                   <InsightCards analysis={analysis} isLoading={isAnalyzing} />
                </div>
              )}

              {activeTab === 'FORECAST' && (
                <ForecastView analysis={analysis} isLoading={isAnalyzing} />
              )}
            </div>

            <div className="col-span-12 lg:col-span-3 space-y-6">
               <div className="fluent-card p-6">
                 <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#adadad] mb-6">Recent Records</h3>
                 <div className="space-y-4">
                    {data.slice(0, 8).map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-[12px]">
                        <div className="flex flex-col max-w-[70%]">
                          <span className="text-white font-semibold truncate">{item.productName}</span>
                          <span className="text-[#8a8a8a] text-[10px]">{item.date}</span>
                        </div>
                        <span className="text-[#adadad] font-medium">${item.total.toFixed(0)}</span>
                      </div>
                    ))}
                 </div>
                 <button 
                  onClick={() => { setData([]); setAnalysis(null); }}
                  className="w-full mt-8 py-2 border border-[#333333] hover:bg-[#323130] text-[#adadad] hover:text-white font-medium text-[12px] rounded-sm transition-all"
                >
                  Reset Terminal
                </button>
               </div>

               {analysis && (
                 <div className="bg-[#0078d4]/10 border border-[#0078d4]/30 p-5 rounded-sm">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0078d4] mb-2">Growth Insight</h3>
                    <p className="text-[12px] text-white leading-relaxed">
                      Projected growth is estimated at <span className="font-bold underline">
                        {analysis.salesForecast.length > 0 
                        ? (analysis.salesForecast.reduce((acc, curr) => acc + curr.expectedGrowth, 0) / analysis.salesForecast.length).toFixed(1)
                        : '0.0'}%
                      </span> over the next cycle.
                    </p>
                 </div>
               )}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-20 py-10 px-6 border-t border-[#333333] bg-[#111111]">
        <div className="max-w-screen-2xl mx-auto flex justify-between items-center text-[#666666]">
          <p className="text-[11px] font-medium uppercase tracking-widest">
            Granite Intelligent Data Systems &copy; 2024
          </p>
          <p className="text-[11px] font-mono">
            SECURE PORTAL 0x8219A
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
