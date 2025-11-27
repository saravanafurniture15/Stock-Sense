import React, { useState, useRef } from 'react';
import { InventoryItem } from '../types';
import { Search, Upload, Download, Trash2, FileSpreadsheet, Plus } from 'lucide-react';

interface InventoryListProps {
  items: InventoryItem[];
  onItemsUpdate: (items: InventoryItem[]) => void;
}

const InventoryList: React.FC<InventoryListProps> = ({ items, onItemsUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  // Search Logic
  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.grossWt.toString().includes(searchTerm) ||
    item.pcs.toString().includes(searchTerm)
  );

  // File Import Logic (CSV)
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        parseCSV(text);
      };
      reader.readAsText(file);
    }
  };

  const parseCSV = (csvText: string) => {
    try {
      const lines = csvText.split(/\r\n|\n/);
      const newItems: InventoryItem[] = [];
      
      // Simple CSV parser - Assumes header in first row or consistent structure
      // Expected Format: Name, Gross Wt, Pcs
      
      let startIdx = 0;
      // Check if first row is header
      if (lines[0].toLowerCase().includes('name')) startIdx = 1;

      for (let i = startIdx; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // Split by comma ignoring quotes
        if (cols.length >= 3) {
            const name = cols[0].replace(/"/g, '').trim();
            const grossWt = parseFloat(cols[1].replace(/"/g, '').trim()) || 0;
            const pcs = parseInt(cols[2].replace(/"/g, '').trim()) || 0;
            
            if (name) {
                newItems.push({
                    id: Math.random().toString(36).substr(2, 9),
                    name,
                    grossWt,
                    pcs,
                    lastUpdated: new Date().toISOString()
                });
            }
        }
      }

      onItemsUpdate([...items, ...newItems]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      alert("Error parsing CSV. Please ensure format is: Name, Gross Wt, Pcs");
    }
  };

  const handleExportCSV = () => {
    if (items.length === 0) {
      alert("No data to export");
      return;
    }

    // Define headers
    const headers = ["Item Name", "Gross Wt", "Pcs"];

    // Generate rows
    const csvRows = [
      headers.join(','),
      ...items.map(item => {
        // Escape double quotes in names by doubling them, wrap in quotes
        const safeName = `"${item.name.replace(/"/g, '""')}"`;
        return `${safeName},${item.grossWt},${item.pcs}`;
      })
    ];

    // Create file and trigger download
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const loadDemoData = () => {
      const demoData: InventoryItem[] = [
          { id: '1', name: 'Gold Ring 22k', grossWt: 12.5, pcs: 10, lastUpdated: new Date().toISOString() },
          { id: '2', name: 'Silver Chain 18 inch', grossWt: 45.2, pcs: 5, lastUpdated: new Date().toISOString() },
          { id: '3', name: 'Diamond Pendant', grossWt: 5.1, pcs: 2, lastUpdated: new Date().toISOString() },
          { id: '4', name: 'Platinum Band', grossWt: 8.0, pcs: 15, lastUpdated: new Date().toISOString() },
          { id: '5', name: 'Gold Bangle Set', grossWt: 85.5, pcs: 3, lastUpdated: new Date().toISOString() },
          { id: '6', name: 'Stud Earrings', grossWt: 2.5, pcs: 50, lastUpdated: new Date().toISOString() },
          { id: '7', name: 'Heavy Bridal Necklace', grossWt: 150.0, pcs: 1, lastUpdated: new Date().toISOString() },
      ];
      onItemsUpdate(demoData);
  };

  const clearData = () => {
    if(window.confirm("Are you sure you want to clear all inventory data?")) {
        onItemsUpdate([]);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Inventory Management</h2>
           <p className="text-sm text-slate-500">Manage your items, weight, and stock levels.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
            <button 
                onClick={loadDemoData}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
            >
                Load Demo
            </button>
            
            <button
                onClick={handleExportCSV}
                disabled={items.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Download size={16} />
                Export CSV
            </button>

            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
                <Upload size={16} />
                Import CSV
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".csv,.txt"
                onChange={handleFileUpload}
            />
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
        <input 
            type="text"
            placeholder="Search by Item Name, Weight, or Pcs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
            <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Item Name</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Gross Wt (g)</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Pcs</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredItems.length > 0 ? (
                    filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-4 px-6 font-medium text-slate-900">{item.name}</td>
                        <td className="py-4 px-6 text-slate-600 text-right">{item.grossWt.toFixed(2)}</td>
                        <td className="py-4 px-6 text-slate-600 text-right">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.pcs < 5 ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'}`}>
                                {item.pcs}
                            </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                             <button 
                                onClick={() => onItemsUpdate(items.filter(i => i.id !== item.id))}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                             >
                                 <Trash2 size={18} />
                             </button>
                        </td>
                    </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-400">
                            {searchTerm ? 'No items found matching your search.' : 'No inventory items yet. Import a CSV or load demo data.'}
                        </td>
                    </tr>
                )}
            </tbody>
            </table>
        </div>
        
        {items.length > 0 && (
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center">
                <span className="text-sm text-slate-500">Showing {filteredItems.length} of {items.length} items</span>
                <button 
                    onClick={clearData}
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                    Clear All Data
                </button>
            </div>
        )}
      </div>

      {/* CSV Instruction Hint */}
      {items.length === 0 && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
              <FileSpreadsheet className="text-blue-500 shrink-0 mt-1" size={20} />
              <div>
                  <h4 className="text-sm font-semibold text-blue-800">CSV Format Guide</h4>
                  <p className="text-xs text-blue-600 mt-1">
                      Your CSV file should correspond to these columns (headers are optional): <br/>
                      <code>Item Name, Gross Weight, Pieces</code>
                  </p>
              </div>
          </div>
      )}
    </div>
  );
};

export default InventoryList;