
import React from 'react';

interface PerformanceGraphProps {
  data: { day: string; count: number; quality: number; hours: number }[];
}

const PerformanceGraph: React.FC<PerformanceGraphProps> = ({ data }) => {
  // Use either task count or hours to determine max height for scaling
  const maxTasks = Math.max(...data.map(d => d.count), 1);
  const maxHours = Math.max(...data.map(d => d.hours), 1);
  
  return (
    <div className="glass-card p-6 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-800">Activity Trends</h3>
        <div className="flex gap-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-indigo-500"></div> Output
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Hours
          </div>
        </div>
      </div>

      <div className="relative h-48 flex items-end justify-between gap-2 px-2">
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none border-b border-slate-100">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="w-full border-t border-slate-50 border-dashed"></div>
          ))}
        </div>

        {data.map((item, idx) => {
          // Task height calculation
          const taskHeight = (item.count / maxTasks) * 100;
          // Hour height calculation (slightly thinner bar next to it)
          const hourHeight = (item.hours / maxHours) * 80; // Scaled slightly lower for visual balance

          return (
            <div key={idx} className="relative flex-1 group flex flex-col items-center h-full justify-end">
              <div className="flex items-end gap-1 w-full max-w-[40px] h-full">
                {/* Task Bar */}
                <div 
                  className="flex-1 bg-indigo-500 rounded-t-sm transition-all duration-700 ease-out group-hover:bg-indigo-400 cursor-pointer relative"
                  style={{ height: `${taskHeight}%` }}
                >
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-xl whitespace-nowrap z-20 font-bold">
                    <div className="flex flex-col items-center">
                      <span>{item.count} Tasks</span>
                      <span className="text-indigo-400 text-[8px]">{item.hours} hrs logged</span>
                    </div>
                  </div>
                </div>
                {/* Hour Bar */}
                {item.hours > 0 && (
                  <div 
                    className="w-1.5 bg-emerald-500/60 rounded-t-sm transition-all duration-1000 delay-100"
                    style={{ height: `${hourHeight}%` }}
                  ></div>
                )}
              </div>
              <span className={`text-[10px] font-black mt-3 uppercase ${item.count > 0 ? 'text-slate-800' : 'text-slate-300'}`}>
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PerformanceGraph;
