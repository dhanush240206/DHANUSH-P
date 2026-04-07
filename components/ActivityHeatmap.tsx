
import React from 'react';
import { LogEntry } from '../types';

interface ActivityHeatmapProps {
  entries: LogEntry[];
  daysToShow?: number;
}

const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ entries, daysToShow = 91 }) => {
  // Generate last N days
  const days = Array.from({ length: daysToShow }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (daysToShow - 1 - i));
    return d.toISOString().split('T')[0];
  });

  // Map entries to hours
  const entryMap = entries.reduce((acc, entry) => {
    acc[entry.date] = (acc[entry.date] || 0) + entry.workingHours;
    return acc;
  }, {} as Record<string, number>);

  const getColor = (hours: number) => {
    if (hours === 0) return 'bg-slate-100'; // No entry
    if (hours <= 3) return 'bg-rose-400';    // Low productivity
    if (hours <= 6) return 'bg-amber-400';   // Medium
    return 'bg-emerald-500';                 // High productivity
  };

  return (
    <div className="glass-card p-6 rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Activity Heatmap</h3>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase">
            <span>Less</span>
            <div className="w-2.5 h-2.5 bg-slate-100 rounded-sm"></div>
            <div className="w-2.5 h-2.5 bg-rose-400 rounded-sm"></div>
            <div className="w-2.5 h-2.5 bg-amber-400 rounded-sm"></div>
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></div>
            <span>More</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 justify-start">
        {days.map((date) => {
          const hours = entryMap[date] || 0;
          const formattedDate = new Date(date).toLocaleDateString('en-US', { 
            month: 'short', day: 'numeric' 
          });
          
          return (
            <div 
              key={date}
              className={`w-3.5 h-3.5 rounded-sm transition-all duration-300 hover:scale-125 cursor-help ${getColor(hours)}`}
              title={`${formattedDate}: ${hours} hours logged`}
            />
          );
        })}
      </div>
      
      <div className="mt-4 flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
        <span>{new Date(days[0]).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
        <span>Today</span>
      </div>
    </div>
  );
};

export default ActivityHeatmap;
