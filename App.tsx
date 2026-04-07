
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { LogEntry, User, Notification } from './types.ts';
import StatsCard from './components/StatsCard';
import LogForm from './components/LogForm';
import HistoryList from './components/HistoryList';
import ProfileView from './components/ProfileView';
import PerformanceGraph from './components/PerformanceGraph';
import NotificationPanel from './components/NotificationPanel';
import ActivityHeatmap from './components/ActivityHeatmap';
import SignatureModal from './components/SignatureModal';
import ProofOfWorkVault from './components/ProofOfWorkVault';
import ReportGenerator from './components/ReportGenerator';
import CalendarView from './components/CalendarView';
import { professionalizeLog } from './services/geminiService';
import { LoginForm, RegisterForm } from './components/AuthForms';

const App: React.FC = () => {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [view, setView] = useState<'dashboard' | 'history' | 'profile' | 'vault' | 'reports'>('dashboard');
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [showNotifs, setShowNotifs] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [editingEntry, setEditingEntry] = useState<LogEntry | null>(null);
  const [entryToApprove, setEntryToApprove] = useState<LogEntry | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Mentor Search Isolation Logic
  const searchedStudent = useMemo(() => {
    if (currentUser?.role !== 'Mentor' || !searchQuery.trim()) return null;
    const q = searchQuery.trim().toLowerCase();
    return allUsers.find(u => u && u.role === 'Intern' && u.rollNo?.toLowerCase() === q);
  }, [allUsers, searchQuery, currentUser]);

  const displayEntries = useMemo(() => {
    if (searchedStudent) {
      return entries.filter(e => e.internId === searchedStudent.id);
    }
    return entries;
  }, [entries, searchedStudent]);

  // Live Clock Effect
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Persistence Effects
  useEffect(() => {
    const savedUser = localStorage.getItem('internlog_current_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));

    const savedEntries = localStorage.getItem('internlog_entries');
    if (savedEntries) setEntries(JSON.parse(savedEntries));

    const savedNotifs = localStorage.getItem('internlog_notifications');
    if (savedNotifs) setNotifications(JSON.parse(savedNotifs));

    const savedUsers = localStorage.getItem('internlog_users');
    if (savedUsers) setAllUsers(JSON.parse(savedUsers));
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('internlog_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('internlog_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('internlog_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem('internlog_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('internlog_users', JSON.stringify(allUsers));
  }, [allUsers]);

  // Theme Effect (Force Light Mode)
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('internlog_theme');
  }, []);

  // Reminder System
  useEffect(() => {
    if (!currentUser || !currentUser.remindersEnabled || !currentUser.reminderTime) return;

    const checkReminder = () => {
      const now = new Date();
      const [hours, minutes] = currentUser.reminderTime!.split(':').map(Number);
      
      // Check if it's the reminder time (within the last minute)
      if (now.getHours() === hours && now.getMinutes() === minutes) {
        // Check if log already exists for today
        const todayStr = now.toISOString().split('T')[0];
        const hasLoggedToday = entries.some(e => e.internId === currentUser.id && e.date === todayStr);
        
        if (!hasLoggedToday) {
          const lastReminderKey = `last_reminder_${currentUser.id}_${todayStr}`;
          if (!localStorage.getItem(lastReminderKey)) {
            addNotification(
              "Don't forget to log today's work!",
              "Keep your streak alive! Submit your daily log now.",
              'info'
            );
            localStorage.setItem(lastReminderKey, 'true');
          }
        }
      }
    };

    const interval = setInterval(checkReminder, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [currentUser, entries]);

  // GitHub OAuth Message Listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) return;

      if (event.data?.type === 'GITHUB_AUTH_SUCCESS') {
        const { token, username } = event.data;
        if (currentUser) {
          handleUpdateProfile({ 
            ...currentUser, 
            githubToken: token, 
            githubUsername: username 
          });
          addNotification('GitHub Connected', `Successfully connected as ${username}`, 'success');
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [currentUser]);

  const addNotification = useCallback((title: string, message: string, type: Notification['type'], targetUserId?: string) => {
    const userId = targetUserId || currentUser?.id;
    if (!userId) return;

    const newNotif: Notification = {
      id: Date.now().toString(),
      userId,
      title,
      message,
      time: new Date().toISOString(),
      type,
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, [currentUser]);

  const performanceScore = useMemo(() => {
    if (displayEntries.length === 0) return 0;
    const consistencyScore = Math.min(displayEntries.length * 5, 40);
    const qualityScore = displayEntries.filter(e => e.professionalVersion).length * 4;
    const engagementScore = Math.min(new Set(displayEntries.map(e => e.date)).size * 2, 30);
    return Math.min(consistencyScore + qualityScore + engagementScore, 100);
  }, [displayEntries]);

  const totalHours = useMemo(() => {
    return displayEntries.reduce((acc, curr) => acc + (curr.workingHours || 0), 0).toFixed(1);
  }, [displayEntries]);

  const currentProjectProgress = useMemo(() => {
    if (displayEntries.length === 0) return 0;
    const sorted = [...displayEntries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return sorted[0]?.projectProgress || 0;
  }, [displayEntries]);

  // Streak Calculation
  const currentStreak = useMemo(() => {
    if (displayEntries.length === 0) return 0;
    const logDates = new Set(displayEntries.map(e => e.date));
    let streak = 0;
    let checkDate = new Date();
    
    // Check if entry exists for today
    const todayStr = checkDate.toISOString().split('T')[0];
    if (!logDates.has(todayStr)) {
      // If no entry today, check if entry exists for yesterday to continue streak
      checkDate.setDate(checkDate.getDate() - 1);
      const yesterdayStr = checkDate.toISOString().split('T')[0];
      if (!logDates.has(yesterdayStr)) return 0;
    }

    // Count backwards
    while (logDates.has(checkDate.toISOString().split('T')[0])) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }
    return streak;
  }, [displayEntries]);

  // Attendance Logic: Starts at 100%, 1 log required per day.
  const attendanceRate = useMemo(() => {
    const targetUser = searchedStudent || currentUser;
    if (!targetUser) return 100;
    const joined = new Date(targetUser.joinedDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - joined.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    const uniqueLogDays = new Set(displayEntries.map(e => e.date)).size;
    const rate = Math.round((uniqueLogDays / diffDays) * 100);
    return Math.min(rate, 100);
  }, [displayEntries, currentUser, searchedStudent]);

  // Robust Search Engine
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return displayEntries;
    
    // Create a map of internId to rollNo for searching
    const internRollMap: Record<string, string> = {};
    allUsers.forEach(u => {
      if (u.role === 'Intern' && u.rollNo) {
        internRollMap[u.id] = u.rollNo.toLowerCase();
      }
    });

    return displayEntries.filter(e => {
      const dateObj = new Date(e.date);
      const dateTokens = [
        dateObj.toLocaleDateString('en-US', { month: 'long' }),
        dateObj.toLocaleDateString('en-US', { month: 'short' }),
        dateObj.toLocaleDateString('en-US', { weekday: 'long' }),
        dateObj.getFullYear().toString(),
        (dateObj.getMonth() + 1).toString(),
        dateObj.getDate().toString(),
        e.date
      ].map(str => str.toLowerCase());

      const internRollNo = internRollMap[e.internId] || '';

      const contentToSearch = [
        e.tasks,
        e.learning,
        e.challenges || '',
        e.projectDetails || '',
        e.professionalVersion || '',
        e.internName,
        internRollNo,
        ...dateTokens
      ].join(' ').toLowerCase();

      const queryWords = q.split(/\s+/).filter(word => word.length > 0);
      return queryWords.every(word => contentToSearch.includes(word));
    });
  }, [displayEntries, searchQuery, allUsers]);

  const pendingInterns = useMemo(() => {
    if (currentUser?.role !== 'Mentor') return [];
    const today = new Date().toISOString().split('T')[0];
    const internsWithLogsToday = new Set(entries.filter(e => e && e.date === today).map(e => e.internId));
    return allUsers.filter(u => u && u.role === 'Intern' && !internsWithLogsToday.has(u.id));
  }, [allUsers, entries, currentUser]);

  const handleAuth = (user: User) => {
    setCurrentUser(user);
    addNotification('Welcome!', `Session started successfully.`, 'info');
  };

  const handleUpdateProfile = (updatedUser: User) => {
    const withActivity = { ...updatedUser, lastActive: new Date().toISOString() };
    setCurrentUser(withActivity);
    setAllUsers(prev => prev.map(u => u.id === withActivity.id ? withActivity : u));
    addNotification('Profile Updated', 'Information saved successfully.', 'success');
  };

  const handleUpdatePoW = (entryId: string, powId: string, status: 'approved' | 'rejected', feedback: string) => {
    setEntries(prev => prev.map(entry => {
      if (entry.id === entryId && entry.proofOfWork) {
        return {
          ...entry,
          proofOfWork: entry.proofOfWork.map(pow => 
            pow.id === powId ? { ...pow, status, feedback } : pow
          )
        };
      }
      return entry;
    }));
    addNotification('PoW Updated', `Proof-of-work has been ${status}.`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('dashboard');
  };

  const handleConnectGithub = async () => {
    try {
      const response = await fetch('/api/auth/github/url');
      const { url } = await response.json();
      window.open(url, 'github_oauth', 'width=600,height=700');
    } catch (error) {
      console.error('GitHub Connect Error:', error);
      addNotification('Error', 'Failed to start GitHub connection', 'info');
    }
  };

  const handleSaveLog = (newEntry: Partial<LogEntry>) => {
    const now = new Date();
    if (!currentUser) return;
    
    if (newEntry.id) {
      setEntries(prev => prev.map(e => e.id === newEntry.id ? { ...e, ...newEntry, status: 'submitted' } as LogEntry : e));
      addNotification('Entry Updated', `Log for ${newEntry.date} updated.`, 'success');
      setEditingEntry(null);
    } else {
      const entry: LogEntry = {
        id: Date.now().toString(),
        internId: currentUser.id,
        internName: currentUser.name,
        rollNo: newEntry.rollNo || currentUser.rollNo,
        date: newEntry.date || now.toISOString().split('T')[0],
        createdAt: now.toISOString(),
        tasks: newEntry.tasks || '',
        learning: newEntry.learning || '',
        challenges: newEntry.challenges || '',
        workingHours: newEntry.workingHours || 0,
        projectDetails: newEntry.projectDetails,
        projectProgress: newEntry.projectProgress,
        professionalVersion: newEntry.professionalVersion,
        status: 'submitted',
        tags: ['Daily'],
        proofOfWork: newEntry.proofOfWork || [],
      };
      setEntries(prev => [entry, ...prev]);
      addNotification('Entry Saved', `Daily log recorded with ${entry.proofOfWork?.length || 0} PoW assets.`, 'ai');
    }
  };

  const handleApproveEntry = (entry: LogEntry) => {
    setEntryToApprove(entry);
  };

  const finalizeApproval = (signatureData: string, comment: string) => {
    if (entryToApprove) {
      setEntries(prev => prev.map(e => e.id === entryToApprove.id ? {
        ...e,
        isApproved: true,
        mentorSignature: signatureData,
        mentorComment: comment,
        approvedAt: new Date().toISOString()
      } : e));
      addNotification('Log Approved', `Entry for ${entryToApprove.date} has been signed and locked.`, 'success');
      setEntryToApprove(null);
    }
  };

  const sendReminder = (internId: string, internName: string) => {
    addNotification(
      'Log Submission Reminder', 
      `Your mentor ${currentUser?.name} has requested you to submit your pending daily logs. Please update your activity history.`, 
      'info', 
      internId
    );
    addNotification('Reminder Sent', `Submission reminder successfully sent to ${internName}.`, 'success');
  };

  const sendAllReminders = () => {
    if (pendingInterns.length === 0) return;
    pendingInterns.forEach(intern => {
      addNotification(
        'Log Submission Reminder', 
        `Your mentor ${currentUser?.name} has requested you to submit your pending daily logs. Please update your activity history.`, 
        'info', 
        intern.id
      );
    });
    addNotification('Bulk Reminders Sent', `Reminders successfully sent to ${pendingInterns.length} interns.`, 'success');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-6">
        {authView === 'login' ? (
          <LoginForm onAuth={handleAuth} onToggle={() => setAuthView('register')} />
        ) : (
          <RegisterForm onAuth={handleAuth} onToggle={() => setAuthView('login')} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-slate-900 text-white md:min-h-screen flex flex-col z-20">
        <div className="p-8">
          <h1 className="text-2xl font-black tracking-tighter text-indigo-400 flex items-center">
            <i className="fas fa-book-open mr-3"></i> INTERN<span className="text-white">LOG</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-widest">Growth Tracker</p>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <button onClick={() => { setView('dashboard'); setEditingEntry(null); }} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${view === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
            <i className="fas fa-chart-line mr-3 w-5"></i> Dashboard
          </button>
          <button onClick={() => { setView('history'); setSearchQuery(''); }} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${view === 'history' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
            <i className="fas fa-history mr-3 w-5"></i> History
          </button>
          <button onClick={() => setView('vault')} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${view === 'vault' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
            <i className="fas fa-vault mr-3 w-5"></i> PoW Vault
          </button>
          {currentUser.role === 'Intern' && (
            <button onClick={() => setView('reports')} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${view === 'reports' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
              <i className="fas fa-file-invoice mr-3 w-5"></i> AI Reports
            </button>
          )}
          <button onClick={() => setView('profile')} className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${view === 'profile' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
            <i className="fas fa-user-circle mr-3 w-5"></i> Profile
          </button>
          <div className="pt-4 border-t border-slate-800 mt-4">
             <button onClick={handleLogout} className="w-full flex items-center px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 transition-all">
              <i className="fas fa-sign-out-alt mr-3 w-5"></i> Logout
            </button>
          </div>
        </nav>
      </aside>

      <main className="flex-1 p-4 md:p-12 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              {view === 'dashboard' ? `Hello, ${currentUser.name}!` : 
               view === 'profile' ? 'Profile' : 
               view === 'vault' ? 'Proof-of-Work Vault' : 
               view === 'reports' ? 'AI Report Generator' : 'Log History'}
            </h2>
            <div className="flex items-center gap-3 mt-1">
              <p className="text-indigo-600 font-bold text-sm">
                {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              {currentStreak > 0 && (
                <span className="bg-orange-100 text-orange-600 text-[10px] font-black uppercase px-2 py-0.5 rounded-md flex items-center gap-1 animate-bounce">
                  🔥 {currentStreak} Day Streak
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
             {(view === 'history' || view === 'dashboard' || view === 'vault') && (
                <div className="relative group">
                   <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-600 transition-colors"></i>
                   <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={currentUser.role === 'Mentor' ? "Search roll no or logs..." : "Search logs..."} 
                    className="pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-80 md:w-96 shadow-sm font-black text-sm text-slate-900 placeholder-slate-500"
                   />
                </div>
             )}
          </div>
        </header>

        {entryToApprove && (
          <SignatureModal 
            mentorName={currentUser.mentor || 'Assigned Supervisor'} 
            onClose={() => setEntryToApprove(null)} 
            onSave={finalizeApproval} 
          />
        )}

        {searchedStudent && (
          <div className="mb-8 p-6 bg-indigo-600 rounded-3xl shadow-xl text-white animate-in slide-in-from-top duration-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-black border border-white/30">
                  {searchedStudent.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tight">{searchedStudent.name}</h3>
                  <div className="flex flex-wrap gap-3 mt-2">
                    <span className="px-3 py-1 bg-white/10 rounded-lg text-xs font-bold uppercase tracking-widest border border-white/20">
                      <i className="fas fa-id-card mr-2"></i> {searchedStudent.rollNo}
                    </span>
                    <span className="px-3 py-1 bg-white/10 rounded-lg text-xs font-bold uppercase tracking-widest border border-white/20">
                      <i className="fas fa-university mr-2"></i> {searchedStudent.university}
                    </span>
                    <span className="px-3 py-1 bg-white/10 rounded-lg text-xs font-bold uppercase tracking-widest border border-white/20">
                      <i className="fas fa-envelope mr-2"></i> {searchedStudent.email}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right hidden md:block">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Intern Since</p>
                <p className="text-lg font-black mb-4">{new Date(searchedStudent.joinedDate).toLocaleDateString()}</p>
                <button 
                  onClick={() => sendReminder(searchedStudent.id, searchedStudent.name)}
                  className="px-4 py-2 bg-white text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-lg flex items-center gap-2"
                >
                  <i className="fas fa-bell"></i> Send Log Reminder
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {currentUser.role === 'Intern' || searchedStudent ? (
                <>
                  <StatsCard label="Attendance" value={`${attendanceRate}%`} icon="fa-user-check" color="bg-emerald-600" />
                  <StatsCard label="Hours" value={totalHours} icon="fa-clock" color="bg-indigo-600" />
                  <StatsCard label="Progress" value={`${currentProjectProgress}%`} icon="fa-tasks" color="bg-blue-600" />
                  <StatsCard label="Streak" value={`${currentStreak} Days`} icon="fa-fire" color="bg-orange-500" />
                </>
              ) : (
                <>
                  <StatsCard label="Total Interns" value={allUsers.filter(u => u && u.role === 'Intern').length} icon="fa-users" color="bg-indigo-600" />
                  <StatsCard label="Pending Today" value={pendingInterns.length} icon="fa-clock" color="bg-orange-500" />
                  <StatsCard label="Total Logs" value={entries.filter(e => e).length} icon="fa-file-alt" color="bg-blue-600" />
                  <StatsCard label="Approved" value={entries.filter(e => e && e.isApproved).length} icon="fa-check-circle" color="bg-emerald-600" />
                </>
              )}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <CalendarView entries={displayEntries} onDayClick={(date) => { setSearchQuery(date); setView('history'); }} />
                
                {currentUser.role === 'Intern' ? (
                  <LogForm 
                    onSave={handleSaveLog} 
                    isProcessing={false} 
                    editingEntry={editingEntry}
                    onCancelEdit={() => setEditingEntry(null)}
                    currentUser={currentUser}
                    onConnectGithub={handleConnectGithub}
                  />
                ) : searchedStudent ? (
                  <div className="bg-white p-8 rounded-2xl border border-indigo-200 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-black text-slate-800 flex items-center">
                        <i className="fas fa-user-graduate mr-3 text-indigo-600"></i>
                        Student Overview: {searchedStudent.name}
                      </h3>
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="text-xs font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest"
                      >
                        Clear Search
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Roll Number</p>
                        <p className="font-bold text-slate-800">{searchedStudent.rollNo}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">University</p>
                        <p className="font-bold text-slate-800">{searchedStudent.university}</p>
                      </div>
                    </div>
                    <div className="mt-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Mentor Note</p>
                      <p className="text-sm text-indigo-700 font-medium italic">
                        "{searchedStudent.bio || "No professional statement provided by student."}"
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                      <h3 className="text-xl font-black text-slate-800 mb-4 flex items-center">
                        <i className="fas fa-user-tie mr-3 text-indigo-600"></i>
                        Mentor Dashboard
                      </h3>
                      <p className="text-slate-500 font-medium leading-relaxed">
                        Welcome, Mentor! You are currently viewing logs from all interns. You can review their daily activities, provide feedback, and digitally sign their logs to approve them.
                      </p>
                    </div>

                    {pendingInterns.length > 0 && (
                      <div className="bg-orange-50 p-8 rounded-2xl border border-orange-100 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                          <div>
                            <h3 className="text-lg font-black text-orange-800 flex items-center">
                              <i className="fas fa-clock mr-3"></i>
                              Pending Submissions Today
                            </h3>
                            <p className="text-orange-600 text-sm font-medium">These interns haven't submitted their daily logs yet.</p>
                          </div>
                          <button 
                            onClick={sendAllReminders}
                            className="px-4 py-2 bg-orange-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-orange-700 transition-all shadow-lg flex items-center gap-2"
                          >
                            <i className="fas fa-paper-plane"></i> Remind All
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {pendingInterns.map(intern => (
                            <div key={intern.id} className="bg-white p-4 rounded-xl border border-orange-200 flex justify-between items-center">
                              <div>
                                <p className="font-bold text-slate-800">{intern.name}</p>
                                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">{intern.rollNo}</p>
                              </div>
                              <button 
                                onClick={() => sendReminder(intern.id, intern.name)}
                                className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                                title="Send Reminder"
                              >
                                <i className="fas fa-bell"></i>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="space-y-8">
                <ActivityHeatmap entries={displayEntries} />
                <PerformanceGraph data={displayEntries.slice(0, 7).reverse().map(e => ({
                  day: new Date(e.date).toLocaleDateString('en-US', { weekday: 'short' }),
                  count: 1,
                  quality: 100,
                  hours: e.workingHours
                }))} />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-800 mb-6">
                {currentUser.role === 'Mentor' ? 'Recent Intern Activity' : 'Activity History'}
              </h3>
              <HistoryList 
                entries={filteredEntries.slice(0, 5)} 
                onEdit={currentUser.role === 'Intern' ? (entry) => { setEditingEntry(entry); window.scrollTo({ top: 0, behavior: 'smooth' }); } : undefined} 
                onApprove={currentUser.role === 'Mentor' ? handleApproveEntry : undefined}
                isMentorMode={currentUser.role === 'Mentor'}
              />
            </div>
          </div>
        )}

        {view === 'history' && (
          <HistoryList 
            entries={filteredEntries} 
            onEdit={currentUser.role === 'Intern' ? (entry) => { setView('dashboard'); setEditingEntry(entry); } : undefined} 
            onApprove={currentUser.role === 'Mentor' ? handleApproveEntry : undefined}
            isMentorMode={currentUser.role === 'Mentor'}
          />
        )}

        {view === 'profile' && (
          <ProfileView 
            user={currentUser} 
            onUpdate={handleUpdateProfile} 
            performanceScore={performanceScore} 
            entries={entries} 
            currentStreak={currentStreak} 
            onConnectGithub={handleConnectGithub}
          />
        )}

        {view === 'vault' && (
          <ProofOfWorkVault 
            entries={filteredEntries} 
            isMentor={currentUser.role === 'Mentor'}
            onUpdatePoW={handleUpdatePoW}
          />
        )}

        {view === 'reports' && currentUser.role === 'Intern' && (
          <ReportGenerator entries={displayEntries} currentUser={currentUser} onAddNotification={addNotification} />
        )}
      </main>
    </div>
  );
};

export default App;
