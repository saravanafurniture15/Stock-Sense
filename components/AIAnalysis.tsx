import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { analyzeInventory } from '../services/geminiService';
import { Sparkles, Send, Loader2, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Assuming basic text render if lib unavailable, but markdown support is nice. We will use simple whitespace rendering if markdown lib is issue, but prompt allows libraries. We will use simple div for now to reduce dependency risk, or just CSS whitespace.

interface AIAnalysisProps {
  items: InventoryItem[];
}

const AIAnalysis: React.FC<AIAnalysisProps> = ({ items }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = async () => {
    if (items.length === 0) {
      setError("Please add inventory items first.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await analyzeInventory(items, query);
      setResponse(result);
    } catch (err) {
      setError("Failed to generate insights.");
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "Identify top 3 heaviest items",
    "Which items have dangerously low stock?",
    "Summarize total inventory value estimation",
    "What is the ratio of light vs heavy items?"
  ];

  return (
    <div className="h-full flex flex-col space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Sparkles className="text-indigo-500" />
          AI Smart Assistant
        </h2>
        <p className="text-sm text-slate-500">Powered by Google Gemini. Ask questions about your stock.</p>
      </div>

      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
        
        {/* Chat Area */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-50/50">
          {!response && !loading && (
             <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
                <Sparkles size={48} className="text-indigo-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-700">Ready to Analyze</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-2">
                  I can analyze your stock list, identify patterns, and help you make restocking decisions.
                </p>
             </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              <p className="text-slate-600 font-medium animate-pulse">Consulting Gemini AI...</p>
            </div>
          )}

          {response && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm animate-fade-in">
              <div className="prose prose-slate max-w-none">
                <div className="whitespace-pre-wrap text-slate-800 leading-relaxed font-normal">
                   {/* Simple markdown-like rendering handling bolding */}
                   {response.split('**').map((part, i) => 
                      i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                   )}
                </div>
              </div>
            </div>
          )}
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-3">
              <Info size={20} />
              {error}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
           {/* Suggestions chips */}
           {!response && !loading && (
             <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
               {suggestions.map((s, i) => (
                 <button 
                   key={i}
                   onClick={() => setQuery(s)}
                   className="whitespace-nowrap px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full hover:bg-indigo-100 transition-colors"
                 >
                   {s}
                 </button>
               ))}
             </div>
           )}

           <div className="flex gap-2">
             <input
               type="text"
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleAnalysis()}
               placeholder="Ask about your inventory (e.g., 'Summary of stock health')..."
               className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
             />
             <button
               onClick={handleAnalysis}
               disabled={loading || !query}
               className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
             >
               <Send size={18} />
               <span className="hidden sm:inline">Ask</span>
             </button>
           </div>
           <p className="text-[10px] text-slate-400 mt-2 text-center">AI responses may vary. Check actual data before ordering.</p>
        </div>
      </div>
    </div>
  );
};

export default AIAnalysis;