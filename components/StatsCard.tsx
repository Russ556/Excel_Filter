import React from 'react';
import { Filter, EyeOff, List } from 'lucide-react';

interface StatsCardProps {
  total: number;
  shown: number;
  hidden: number;
}

const StatsCard: React.FC<StatsCardProps> = ({ total, shown, hidden }) => {
  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
          <List size={20} />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Jobs</p>
          <p className="text-2xl font-bold text-slate-800">{total}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
          <Filter size={20} />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Shown</p>
          <p className="text-2xl font-bold text-slate-800">{shown}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
          <EyeOff size={20} />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Filtered Out</p>
          <p className="text-2xl font-bold text-slate-800">{hidden}</p>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
