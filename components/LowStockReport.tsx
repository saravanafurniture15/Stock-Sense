import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { AlertTriangle, Filter, ArrowRight } from 'lucide-react';

interface LowStockReportProps {
  items: InventoryItem[];
}

const LowStockReport: React.FC<LowStockReportProps> = ({ items }) => {
  const [minPcs, setMinPcs] = useState(5);
  const [minWt, setMinWt] = useState(10);

  // Filter items based on thresholds
  const lowStockItems = items.filter(
    item => item.pcs < minPcs || item.grossWt < minWt
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" />
            Low Stock Alerts
          </h2>
          <p className="text-sm text-slate-500">Items below your defined quantity or weight thresholds.</p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-slate-700 font-medium">
          <Filter size={18} />
          <span>Configure Thresholds</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">Minimum Pieces (Pcs)</label>
                <input 
                    type="range" 
                    min="1" 
                    max="50" 
                    value={minPcs} 
                    onChange={(e) => setMinPcs(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between mt-2 text-sm">
                    <span className="text-slate-400">1</span>
                    <span className="font-bold text-indigo-600">{minPcs} pcs</span>
                    <span className="text-slate-400">50</span>
                </div>
            </div>
            <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">Minimum Weight (g)</label>
                <input 
                    type="range" 
                    min="1" 
                    max="200" 
                    value={minWt} 
                    onChange={(e) => setMinWt(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between mt-2 text-sm">
                    <span className="text-slate-400">1g</span>
                    <span className="font-bold text-indigo-600">{minWt}g</span>
                    <span className="text-slate-400">200g</span>
                </div>
            </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Items Needing Attention ({lowStockItems.length})</h3>
        
        {lowStockItems.length === 0 ? (
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-8 text-center">
                <p className="text-emerald-700 font-medium">All items are well stocked based on current thresholds!</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lowStockItems.map(item => {
                    const isLowPcs = item.pcs < minPcs;
                    const isLowWt = item.grossWt < minWt;

                    return (
                        <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-amber-500">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-slate-900 truncate pr-2">{item.name}</h4>
                            </div>
                            
                            <div className="space-y-2 text-sm mt-3">
                                <div className={`flex justify-between p-2 rounded-lg ${isLowWt ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'}`}>
                                    <span>Weight</span>
                                    <span className="font-semibold">{item.grossWt.toFixed(2)}g</span>
                                </div>
                                <div className={`flex justify-between p-2 rounded-lg ${isLowPcs ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'}`}>
                                    <span>Pieces</span>
                                    <span className="font-semibold">{item.pcs}</span>
                                </div>
                            </div>
                            
                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end text-indigo-600 text-xs font-semibold cursor-pointer hover:underline">
                                Order Details <ArrowRight size={14} className="ml-1" />
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
      </div>
    </div>
  );
};

export default LowStockReport;