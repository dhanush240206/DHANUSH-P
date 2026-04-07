
import React, { useState, useEffect, useMemo } from 'react';
import { User, LogEntry } from '../types';

interface ProfileViewProps {
  user: User;
  onUpdate: (user: User) => void;
  performanceScore: number;
  entries: LogEntry[];
  currentStreak: number;
  onConnectGithub?: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdate, performanceScore, entries, currentStreak, onConnectGithub }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(user);

  // Sync state if user prop changes externally
  useEffect(() => {
    setFormData(user);
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(formData);
    setIsEditing(false);
  };

  const rating = Math.round((performanceScore / 100) * 5);
  const levelBadge = performanceScore > 90 ? 'Elite' : performanceScore > 75 ? 'Professional' : 'Rising Star';

  const badges = useMemo(() => {
    const list = [];
    if (currentStreak >= 3) list.push({ icon: '🔥', text: '3-Day Streak', color: 'bg-orange-100 text-orange-600' });
    if (currentStreak >= 10) list.push({ icon: '🔥', text: '10-Day Consistency', color: 'bg-red-100 text-red-600' });
    
    // Check for "Perfect Week" (at least 7 entries in the last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const last7DaysCount = new Set(entries.filter(e => new Date(e.date) >= sevenDaysAgo).map(e => e.date)).size;
    if (last7DaysCount >= 7) list.push({ icon: '🏆', text: 'Perfect Week', color: 'bg-amber-100 text-amber-600' });
    
    return list;
  }, [currentStreak, entries]);

  const formatJoinedDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="relative group">
            <img 
              src={`https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff&size=256`} 
              className="w-32 h-32 rounded-3xl border-4 border-slate-800 shadow-xl"
              alt="Profile" 
            />
            <div className="absolute -bottom-2 -right-2 bg-emerald-500 w-6 h-6 rounded-full border-4 border-slate-900"></div>
            {currentStreak > 0 && (
              <div className="absolute -top-3 -right-3 bg-orange-500 text-white px-3 py-1 rounded-full text-[10px] font-black shadow-lg animate-pulse border-2 border-slate-900">
                🔥 {currentStreak}
              </div>
            )}
          </div>
          <div className="text-center md:text-left flex-1">
            <div className="flex flex-col md:flex-row items-center gap-3 mb-1">
               <h2 className="text-4xl font-black tracking-tight text-white">{user.name}</h2>
               <span className="bg-indigo-500/30 text-indigo-200 text-[10px] font-black uppercase px-3 py-1 rounded-full border border-indigo-500/50">
                 {levelBadge}
               </span>
            </div>
            <p className="text-indigo-300 font-bold text-lg mb-4">{user.role}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <span className="bg-slate-800/80 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-100 border border-slate-700">
                <i className="fas fa-envelope mr-2 text-indigo-300"></i> {user.email}
              </span>
              <span className="bg-slate-800/80 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-100 border border-slate-700">
                <i className="fas fa-calendar-alt mr-2 text-indigo-300"></i> Joined: {formatJoinedDate(user.joinedDate)}
              </span>
            </div>
          </div>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-all shrink-0 shadow-lg shadow-indigo-900"
          >
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="glass-card p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Full Name</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Role</label>
                  <select 
                    value={formData.role}
                    disabled
                    className="w-full p-4 bg-slate-100 border border-slate-200 rounded-xl outline-none transition-all text-slate-500 font-bold cursor-not-allowed"
                  >
                    <option value="Intern">Intern</option>
                    <option value="Mentor">Mentor</option>
                  </select>
                </div>
                {user.role === 'Intern' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">University</label>
                      <input 
                        type="text" 
                        value={formData.university || ''}
                        onChange={e => setFormData({...formData, university: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Mentor Name</label>
                      <input 
                        type="text" 
                        value={formData.mentor || ''}
                        onChange={e => setFormData({...formData, mentor: e.target.value})}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black font-bold"
                      />
                    </div>
                  </>
                )}
                <div className="md:col-span-2 bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                        <i className="fas fa-bell"></i>
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900">Daily Reminders</h4>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Never miss a log entry</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={formData.remindersEnabled || false}
                        onChange={e => setFormData({...formData, remindersEnabled: e.target.checked})}
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  {formData.remindersEnabled && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                      <label className="block text-[10px] font-black text-indigo-600 uppercase mb-2 ml-1 tracking-widest">Reminder Time</label>
                      <input 
                        type="time" 
                        value={formData.reminderTime || '18:00'}
                        onChange={e => setFormData({...formData, reminderTime: e.target.value})}
                        className="w-full p-4 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black font-bold"
                      />
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Professional Statement</label>
                <textarea 
                  value={formData.bio || ''}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all min-h-[120px] text-black font-medium"
                  placeholder="Describe your goals and learning journey..."
                />
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">
                Update Profile
              </button>
            </form>
          ) : (
            <>
              <div className="glass-card p-8 rounded-3xl border border-slate-200 shadow-sm bg-white">
                <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight text-[11px] border-b border-slate-100 pb-2">Achievement Badges</h3>
                <div className="flex flex-wrap gap-4">
                  {badges.length > 0 ? badges.map((badge, i) => (
                    <div key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border shadow-sm transition-all hover:scale-105 cursor-default ${badge.color} border-current opacity-90`}>
                      <span className="text-xl">{badge.icon}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest">{badge.text}</span>
                    </div>
                  )) : (
                    <p className="text-xs text-slate-400 font-medium italic">Log daily entries to unlock achievement badges.</p>
                  )}
                </div>
              </div>

              {user.role === 'Intern' && (
                <div className="glass-card p-8 rounded-3xl border border-slate-200 shadow-sm bg-white">
                   <h3 className="text-xl font-black text-slate-900 mb-6 uppercase tracking-tight text-[11px] border-b border-slate-100 pb-2">Profile Details</h3>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="flex items-center gap-4">
                         <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                            <i className="fas fa-university text-xl"></i>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">University</p>
                            <p className="text-slate-900 font-black text-lg">{user.university || 'Not Provided'}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-4">
                         <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm">
                            <i className="fas fa-user-tie text-xl"></i>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Mentor</p>
                            <p className="text-slate-900 font-black text-lg">{user.mentor || 'Not Assigned'}</p>
                         </div>
                      </div>
                   </div>
                   {user.remindersEnabled && (
                     <div className="mt-8 pt-6 border-t border-slate-100 flex items-center gap-4">
                       <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                         <i className="fas fa-clock"></i>
                       </div>
                       <div>
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Daily Reminder</p>
                         <p className="text-slate-900 font-bold">Set for {user.reminderTime}</p>
                       </div>
                     </div>
                   )}
                </div>
              )}

              <div className="glass-card p-8 rounded-3xl border border-slate-200 shadow-sm bg-white">
                <h3 className="text-xl font-black text-slate-800 mb-4 uppercase tracking-tight text-[11px] border-b border-slate-100 pb-2">Professional Statement</h3>
                <p className="text-slate-700 leading-relaxed font-medium italic text-sm">
                  "{user.bio || "No professional statement has been crafted yet. Click 'Edit Profile' to add your goals."}"
                </p>
              </div>
            </>
          )}
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6 tracking-tight">Technical Proficiency</h3>
            <div className="flex flex-wrap gap-2.5">
              {['Leadership', 'Critical Analysis', 'AI Productivity', 'Communication'].map(skill => (
                <span key={skill} className="px-3 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-black uppercase tracking-wider rounded-lg border border-slate-200 hover:border-indigo-200 transition-all cursor-default">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl shadow-2xl text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
              <i className="fab fa-github text-8xl"></i>
            </div>
            <h3 className="text-lg font-bold mb-6 tracking-tight relative z-10">Integrations</h3>
            <div className="space-y-5 relative z-10">
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-110 ${user.githubToken ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-slate-800 border-slate-700'}`}>
                    <i className={`fab fa-github text-xs ${user.githubToken ? 'text-emerald-400' : 'text-slate-500'}`}></i>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white leading-tight uppercase tracking-wide">GitHub</p>
                    <p className="text-[9px] text-slate-500 uppercase font-black">{user.githubToken ? `Connected as ${user.githubUsername}` : 'Not Connected'}</p>
                  </div>
                </div>
                {!user.githubToken && (
                  <button 
                    onClick={onConnectGithub}
                    className="text-[9px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Connect
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl shadow-2xl text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
              <i className="fas fa-award text-8xl"></i>
            </div>
            <h3 className="text-lg font-bold mb-6 tracking-tight relative z-10">Internship Milestones</h3>
            <div className="space-y-5 relative z-10">
              <div className="flex items-center gap-4 group">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 group-hover:scale-110 transition-transform">
                  <i className="fas fa-check text-emerald-400 text-xs"></i>
                </div>
                <div>
                  <p className="text-xs font-bold text-white leading-tight uppercase tracking-wide">Verification</p>
                  <p className="text-[9px] text-slate-500 uppercase font-black">Identity Confirmed</p>
                </div>
              </div>
              <div className="flex items-center gap-4 group">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 group-hover:scale-110 transition-transform">
                  <i className="fas fa-bolt text-indigo-400 text-xs"></i>
                </div>
                <div>
                  <p className="text-xs font-bold text-white leading-tight uppercase tracking-wide">AI Enabled</p>
                  <p className="text-[9px] text-slate-500 uppercase font-black">Efficiency Active</p>
                </div>
              </div>
              {currentStreak >= 3 && (
                <div className="flex items-center gap-4 group">
                  <div className="w-9 h-9 rounded-xl bg-orange-500/20 flex items-center justify-center border border-orange-500/30 group-hover:scale-110 transition-transform">
                    <i className="fas fa-fire text-orange-400 text-xs"></i>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white leading-tight uppercase tracking-wide">Consistency</p>
                    <p className="text-[9px] text-slate-500 uppercase font-black">{currentStreak} Day Streak</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
