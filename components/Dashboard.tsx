import React from 'react';
import { InventoryItem } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Package, Scale } from 'lucide-react';

interface DashboardProps {
  items: InventoryItem[];
}

const COLORS = ['#6366f1', '#a5b4fc', '#e0e7ff', '#4338ca'];

const Dashboard: React.FC<DashboardProps> = ({ items }) => {
  // Calculate Stats
  const totalItems = items.length;
  const totalWeight = items.reduce((acc, item) => acc + item.grossWt, 0);
  const totalPcs = items.reduce((acc, item) => acc + item.pcs, 0);
  const avgWeight = totalItems > 0 ? totalWeight / totalItems : 0;

  // Data for Charts
  const topWeightItems = [...items]
    .sort((a, b) => b.grossWt - a.grossWt)
    .slice(0, 5)
    .map(item => ({ name: item.name.substring(0, 15), value: item.grossWt }));

  const categoryDistribution = [
    { name: 'Heavy Stock (>100g)', value: items.filter(i => i.grossWt > 100).length },
    { name: 'Light Stock (<100g)', value: items.filter(i => i.grossWt <= 100).length },
  ];

  const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
          <p className="text-xs text-slate-400 mt-2">{sub}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </div>
  );

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-12">
        <div className="bg-indigo-50 p-6 rounded-full mb-4">
          <Package className="w-12 h-12 text-indigo-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">No Data Available</h2>
        <p className="text-slate-500 mt-2 max-w-md">
          Upload your inventory data via the Inventory tab to see your dashboard insights.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Items" 
          value={totalItems} 
          sub="Unique SKUs" 
          icon={Package} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Total Gross Wt" 
          value={`${totalWeight.toFixed(2)}`} 
          sub="Combined Weight" 
          icon={Scale} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Total Pieces" 
          value={totalPcs} 
          sub="Individual Units" 
          icon={TrendingUp} 
          color="bg-violet-500" 
        />
        <StatCard 
          title="Avg. Item Wt" 
          value={`${avgWeight.toFixed(2)}`} 
          sub="Per SKU" 
          icon={TrendingDown} 
          color="bg-amber-500" 
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Top 5 Heaviest Items</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topWeightItems} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Inventory Distribution (By Weight Class)</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {categoryDistribution.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></div>
                <span className="text-sm text-slate-600">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;