
import React from 'react';
import { AIAnalysisResult } from '../types';

interface InsightCardsProps {
  analysis: AIAnalysisResult | null;
  isLoading: boolean;
}

const InsightCards: React.FC<InsightCardsProps> = ({ analysis, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-40 fluent-card animate-pulse"></div>
        <div className="h-40 fluent-card animate-pulse"></div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Intelligence Summary */}
        <section className="fluent-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-1.5 bg-[#0078d4]/10 text-[#0078d4] rounded-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-[14px] font-semibold text-white">Executive Intelligence</h2>
          </div>
          <p className="text-[#adadad] leading-relaxed text-[13px] mb-8 bg-[#161616] p-4 rounded-sm border border-[#333333]">
            {analysis.analyticSummary}
          </p>
          <div>
             <h3 className="text-[11px] font-bold text-[#adadad] uppercase tracking-wider mb-4">Strategic Protocols</h3>
             <ul className="space-y-2">
               {analysis.recommendations.map((rec, idx) => (
                 <li key={idx} className="flex gap-3 text-[12px] text-[#adadad]">
                   <span className="text-[#0078d4] font-bold">{idx+1}.</span>
                   {rec}
                 </li>
               ))}
             </ul>
          </div>
        </section>

        {/* Stock Predictions */}
        <section className="fluent-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-1.5 bg-[#d83b01]/10 text-[#d83b01] rounded-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h2 className="text-[14px] font-semibold text-white">Inventory Watchlist</h2>
          </div>
          <div className="space-y-2">
            {analysis.stockPredictions.length > 0 ? analysis.stockPredictions.map((stock, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-sm bg-[#161616] border border-[#333333] hover:border-[#444444] transition-all">
                <div className="flex flex-col">
                  <span className="text-[12px] font-semibold text-white">{stock.productName}</span>
                  <span className="text-[10px] text-[#adadad] uppercase">TTL: {stock.predictedDaysUntilOut} days left</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-sm font-semibold uppercase ${
                    stock.urgency === 'High' ? 'bg-[#d83b01]/20 text-[#d83b01]' :
                    stock.urgency === 'Medium' ? 'bg-[#ffaa44]/20 text-[#ffaa44]' :
                    'bg-[#107c10]/20 text-[#107c10]'
                  }`}>
                    {stock.urgency}
                  </span>
                  <span className="text-[10px] text-[#adadad] mt-1">Reorder: {stock.recommendedReorderQty}</span>
                </div>
              </div>
            )) : <p className="text-[12px] text-[#adadad] italic text-center py-10">Inventory levels are currently optimized.</p>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default InsightCards;
