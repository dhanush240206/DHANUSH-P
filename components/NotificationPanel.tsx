
import React from 'react';
import { Notification } from '../types';

interface NotificationPanelProps {
  notifications: Notification[];
  onClear: () => void;
  onRead: (id: string) => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ notifications, onClear, onRead }) => {
  return (
    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in duration-200 origin-top-right">
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-bold text-slate-800">Notifications</h3>
        <button 
          onClick={onClear}
          className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
        >
          Clear All
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <i className="fas fa-bell-slash text-slate-200 text-4xl mb-3"></i>
            <p className="text-sm text-slate-400">No new notifications</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div 
              key={notif.id}
              onClick={() => onRead(notif.id)}
              className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer relative ${!notif.read ? 'bg-indigo-50/30' : ''}`}
            >
              {!notif.read && <div className="absolute top-4 right-4 w-2 h-2 bg-indigo-600 rounded-full"></div>}
              <div className="flex gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  notif.type === 'ai' ? 'bg-purple-100 text-purple-600' : 
                  notif.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 
                  'bg-blue-100 text-blue-600'
                }`}>
                  <i className={`fas ${
                    notif.type === 'ai' ? 'fa-wand-magic-sparkles' : 
                    notif.type === 'success' ? 'fa-check-circle' : 
                    'fa-info-circle'
                  } text-xs`}></i>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 leading-none mb-1">{notif.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{notif.message}</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">{notif.time}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {notifications.length > 0 && (
        <div className="p-3 text-center border-t border-slate-100">
          <button className="text-xs font-bold text-slate-500 hover:text-slate-700">View All Activity</button>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
