import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import InventoryList from './components/InventoryList';
import LowStockReport from './components/LowStockReport';
import AIAnalysis from './components/AIAnalysis';
import { InventoryItem, ViewState } from './types';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('stockSenseData');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load data");
      }
    }
  }, []);

  // Save to local storage on update
  useEffect(() => {
    localStorage.setItem('stockSenseData', JSON.stringify(items));
  }, [items]);

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard items={items} />;
      case ViewState.INVENTORY:
        return <InventoryList items={items} onItemsUpdate={setItems} />;
      case ViewState.LOW_STOCK:
        return <LowStockReport items={items} />;
      case ViewState.AI_INSIGHTS:
        return <AIAnalysis items={items} />;
      default:
        return <Dashboard items={items} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
          <div className="font-bold text-slate-800">StockSense</div>
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-auto p-4 md:p-8 relative">
           <div className="max-w-7xl mx-auto h-full">
             {renderContent()}
           </div>
        </div>
      </main>
    </div>
  );
};

export default App;