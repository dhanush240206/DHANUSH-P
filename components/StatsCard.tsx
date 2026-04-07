
import React from 'react';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, icon, color }) => {
  return (
    <div className="glass-card p-6 rounded-2xl flex items-center shadow-sm">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${color}`}>
        <i className={`fas ${icon} text-white text-lg`}></i>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
};

export default StatsCard;
