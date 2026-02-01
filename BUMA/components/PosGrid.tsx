
import React from 'react';
import { ProductMetric } from '../types';

interface PosGridProps {
  products: ProductMetric[];
}

const PosGrid: React.FC<PosGridProps> = ({ products }) => {
  return (
    <div className="fluent-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#adadad]">Product Catalog</h3>
        <span className="text-[10px] text-[#666666] uppercase">{products.length} Active SKUs</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {products.map((item, idx) => (
          <div 
            key={idx} 
            className="group relative bg-[#161616] p-4 rounded-sm border border-[#333333] hover:border-[#0078d4] transition-all cursor-default"
          >
            <div className="flex justify-between items-start mb-4">
               <span className="bg-[#0078d4]/10 text-[#0078d4] text-[10px] px-1.5 py-0.5 rounded-sm font-semibold">
                 {item.category}
               </span>
            </div>
            <h4 className="text-[12px] font-semibold text-white line-clamp-2 mb-1 group-hover:text-[#0078d4]">{item.name}</h4>
            <div className="flex justify-between items-end mt-4">
              <span className="text-[10px] text-[#8a8a8a]">QTY: {item.totalQuantity}</span>
              <span className="text-md font-bold text-white tabular-nums">${Math.round(item.totalRevenue / (item.totalQuantity || 1))}</span>
            </div>
            
            {/* Visual Bar Indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#333333]">
              <div 
                className="h-full bg-[#0078d4] transition-all duration-700" 
                style={{ width: `${Math.min(100, (item.totalQuantity / products[0].totalQuantity) * 100)}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PosGrid;
