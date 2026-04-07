import React, { useMemo, useState } from 'react';
import { LogEntry } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CalendarViewProps {
  entries: LogEntry[];
  onDayClick?: (date: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ entries, onDayClick }) => {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  // Generate last 12 months of days
  const calendarData = useMemo(() => {
    const today = new Date();
    const days = [];
    const entryMap = new Map();
    
    entries.forEach(e => {
      const date = e.date;
      entryMap.set(date, (entryMap.get(date) || 0) + 1);
    });

    // Go back 365 days
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        count: entryMap.get(dateStr) || 0,
        dayOfWeek: d.getDay(),
        month: d.getMonth(),
        dayOfMonth: d.getDate(),
      });
    }
    return days;
  }, [entries]);

  const getColor = (count: number) => {
    if (count === 0) return 'bg-slate-100 dark:bg-slate-800';
    if (count === 1) return 'bg-indigo-200 dark:bg-indigo-900';
    if (count === 2) return 'bg-indigo-400 dark:bg-indigo-700';
    return 'bg-indigo-600 dark:bg-indigo-500';
  };

  // Group by weeks for the grid
  const weeks = useMemo(() => {
    const w = [];
    let currentWeek = [];
    
    // Pad the first week if it doesn't start on Sunday (0)
    const firstDay = new Date(calendarData[0].date).getDay();
    for (let i = 0; i < firstDay; i++) {
      currentWeek.push(null);
    }

    for (const day of calendarData) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        w.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      w.push(currentWeek);
    }
    return w;
  }, [calendarData]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto custom-scrollbar">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center">
          <i className="fas fa-calendar-alt mr-3 text-indigo-600"></i>
          Contribution Graph
        </h3>
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <span>Less</span>
          <div className="w-3 h-3 rounded-sm bg-slate-100 dark:bg-slate-800"></div>
          <div className="w-3 h-3 rounded-sm bg-indigo-200 dark:bg-indigo-900"></div>
          <div className="w-3 h-3 rounded-sm bg-indigo-400 dark:bg-indigo-700"></div>
          <div className="w-3 h-3 rounded-sm bg-indigo-600 dark:bg-indigo-500"></div>
          <span>More</span>
        </div>
      </div>

      <div className="flex gap-1 min-w-max">
        {/* Day labels */}
        <div className="flex flex-col gap-1 pr-2 pt-6 text-[10px] font-bold text-slate-400 uppercase">
          <div className="h-3">Mon</div>
          <div className="h-3"></div>
          <div className="h-3">Wed</div>
          <div className="h-3"></div>
          <div className="h-3">Fri</div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Month labels */}
          <div className="flex gap-1 h-4 relative">
            {weeks.map((week, i) => {
              const firstDay = week.find(d => d !== null);
              if (firstDay && firstDay.dayOfMonth <= 7) {
                return (
                  <div key={i} className="text-[10px] font-bold text-slate-400 uppercase absolute" style={{ left: `${i * 14}px` }}>
                    {months[firstDay.month]}
                  </div>
                );
              }
              return null;
            })}
          </div>

          {/* The Grid */}
          <div className="flex gap-1">
            {weeks.map((week, i) => (
              <div key={i} className="flex flex-col gap-1">
                {week.map((day, j) => (
                  <div key={j} className="relative group">
                    {day ? (
                      <button
                        onClick={() => onDayClick?.(day.date)}
                        onMouseEnter={() => setHoveredDay(day.date)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className={`w-3 h-3 rounded-sm transition-all hover:ring-2 hover:ring-indigo-500 hover:scale-110 cursor-pointer ${getColor(day.count)}`}
                      />
                    ) : (
                      <div className="w-3 h-3" />
                    )}
                    
                    <AnimatePresence>
                      {hoveredDay === day?.date && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 5 }}
                          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] font-bold rounded pointer-events-none z-50 whitespace-nowrap"
                        >
                          {day.count} logs on {new Date(day.date).toLocaleDateString()}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
