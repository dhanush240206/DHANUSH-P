import React, { useState, useEffect } from 'react';
import { professionalizeLog } from '../services/geminiService';
import { LogEntry, User, ProofOfWork, GithubCommit } from '../types';

interface LogFormProps {
  onSave: (entry: Partial<LogEntry>) => void;
  isProcessing: boolean;
  editingEntry?: LogEntry | null;
  onCancelEdit?: () => void;
  currentUser: User;
  onConnectGithub?: () => void;
}

const LogForm: React.FC<LogFormProps> = ({ onSave, isProcessing: externalProcessing, editingEntry, onCancelEdit, currentUser, onConnectGithub }) => {
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [tasks, setTasks] = useState('');
  const [learning, setLearning] = useState('');
  const [challenges, setChallenges] = useState('');
  const [projectDetails, setProjectDetails] = useState('');
  const [projectProgress, setProjectProgress] = useState<number>(0);
  const [hours, setHours] = useState<string>('');
  const [rollNo, setRollNo] = useState<string>(currentUser.rollNo || '');
  const [proofOfWork, setProofOfWork] = useState<ProofOfWork[]>([]);
  const [linkedCommits, setLinkedCommits] = useState<GithubCommit[]>([]);
  const [availableCommits, setAvailableCommits] = useState<GithubCommit[]>([]);
  const [isFetchingCommits, setIsFetchingCommits] = useState(false);
  const [newPow, setNewPow] = useState<{ type: ProofOfWork['type']; url: string; title: string }>({ type: 'github', url: '', title: '' });
  const [localProcessing, setLocalProcessing] = useState(false);

  useEffect(() => {
    if (editingEntry) {
      setLogDate(editingEntry.date);
      setTasks(editingEntry.tasks);
      setLearning(editingEntry.learning);
      setChallenges(editingEntry.challenges);
      setProjectDetails(editingEntry.projectDetails || '');
      setProjectProgress(editingEntry.projectProgress || 0);
      setHours(editingEntry.workingHours.toString());
      setProofOfWork(editingEntry.proofOfWork || []);
      setLinkedCommits(editingEntry.linkedCommits || []);
    } else {
      resetForm();
    }
  }, [editingEntry]);

  // Fetch commits when GitHub is connected
  useEffect(() => {
    if (currentUser.githubToken) {
      fetchCommits();
    }
  }, [currentUser.githubToken]);

  const fetchCommits = async () => {
    setIsFetchingCommits(true);
    try {
      const response = await fetch('/api/github/commits', {
        headers: {
          'Authorization': `Bearer ${currentUser.githubToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableCommits(data);
      }
    } catch (error) {
      console.error('Fetch Commits Error:', error);
    } finally {
      setIsFetchingCommits(false);
    }
  };

  const resetForm = () => {
    setLogDate(new Date().toISOString().split('T')[0]);
    setTasks('');
    setLearning('');
    setChallenges('');
    setProjectDetails('');
    setProjectProgress(0);
    setHours('');
    setRollNo(currentUser.rollNo || '');
    setProofOfWork([]);
    setLinkedCommits([]);
  };

  const addPow = () => {
    if (!newPow.url.trim() || !newPow.title.trim()) return;
    const pow: ProofOfWork = {
      id: Math.random().toString(36).substr(2, 9),
      type: newPow.type,
      url: newPow.url,
      title: newPow.title,
      createdAt: new Date().toISOString()
    };
    setProofOfWork([...proofOfWork, pow]);
    setNewPow({ type: 'github', url: '', title: '' });
  };

  const removePow = (id: string) => {
    setProofOfWork(proofOfWork.filter(p => p.id !== id));
  };

  const toggleCommit = (commit: GithubCommit) => {
    if (linkedCommits.some(c => c.sha === commit.sha)) {
      setLinkedCommits(linkedCommits.filter(c => c.sha !== commit.sha));
    } else {
      setLinkedCommits([...linkedCommits, commit]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Strict validation: Date, Project, Tasks, Learning, Completion (>0), Hours
    if (!logDate || !projectDetails.trim() || !tasks.trim() || !learning.trim() || !hours || parseFloat(hours) <= 0 || projectProgress <= 0) {
      return;
    }

    setLocalProcessing(true);
    let profVersion = editingEntry?.professionalVersion;
    
    if (!editingEntry || tasks !== editingEntry.tasks) {
      const generated = await professionalizeLog(tasks, learning, challenges);
      if (generated) profVersion = generated;
    }
    
    onSave({
      id: editingEntry?.id,
      internId: currentUser.id,
      internName: currentUser.name,
      rollNo,
      date: logDate,
      tasks,
      learning,
      challenges,
      projectDetails,
      projectProgress,
      workingHours: parseFloat(hours),
      professionalVersion: profVersion,
      status: 'submitted',
      tags: ['Daily'],
      proofOfWork,
      linkedCommits,
    });

    if (!editingEntry) resetForm();
    setLocalProcessing(false);
  };

  const isLoading = externalProcessing || localProcessing;
  const isInvalid = !logDate || !projectDetails.trim() || !tasks.trim() || !learning.trim() || !hours || parseFloat(hours) <= 0 || projectProgress <= 0;
  // Validation checks for UI feedback
  return (
    <form onSubmit={handleSubmit} className={`p-8 pb-12 rounded-2xl shadow-2xl border transition-all duration-300 ${editingEntry ? 'bg-indigo-50 border-indigo-200 ring-4 ring-indigo-500/10' : 'bg-white border-slate-200'}`}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h3 className="text-xl font-black text-slate-900 flex items-center uppercase tracking-tight">
          <i className={`fas ${editingEntry ? 'fa-edit' : 'fa-plus-circle'} mr-3 text-indigo-600`}></i> 
          {editingEntry ? 'Edit Daily Log' : 'New Daily Log'}
        </h3>
        
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="flex flex-col">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 ml-1">
              Roll Number <span className="text-red-500">*</span>
            </label>
            <input 
              type="text"
              required
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              placeholder="Roll No"
              className="w-64 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 ml-1">
              Log Date <span className="text-red-500">*</span>
            </label>
            <input 
              type="date"
              required
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 ml-1">
              Working Hour <span className="text-red-500">*</span>
            </label>
            <input 
              type="number" 
              step="0.5" 
              min="0.5"
              max="24"
              required
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="0.0"
            />
          </div>

          {editingEntry && (
            <button 
              type="button" 
              onClick={onCancelEdit}
              className="mt-4 md:mt-0 text-xs font-bold text-slate-600 hover:text-slate-900 uppercase tracking-wider bg-slate-100 px-4 py-2 rounded-lg border border-slate-200 transition-all"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">
              Project Focus <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={projectDetails}
              onChange={(e) => setProjectDetails(e.target.value)}
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold placeholder-slate-400"
              placeholder="Project Title"
              disabled={isLoading}
            />
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-3 ml-1 tracking-wider">
              Completion <span className="text-indigo-600">({projectProgress}%)</span> <span className="text-red-500">*</span>
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              required
              value={projectProgress}
              onChange={(e) => setProjectProgress(parseInt(e.target.value))}
              className="w-full cursor-pointer accent-indigo-600"
              disabled={isLoading}
            />
            <div className="flex justify-between mt-2 text-[9px] font-black text-slate-400 uppercase tracking-tighter">
              <span>Start</span>
              <span>In-Progress</span>
              <span>Finalized</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">
            Core Tasks <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            value={tasks}
            onChange={(e) => setTasks(e.target.value)}
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px] text-slate-900 font-bold placeholder-slate-400"
            placeholder="List your core activities..."
            disabled={isLoading}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">
              Learning Outcomes <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              value={learning}
              onChange={(e) => setLearning(e.target.value)}
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px] text-slate-900 font-bold placeholder-slate-400"
              placeholder="What did you learn today?"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Challenges (Optional)</label>
            <textarea
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px] text-slate-900 font-bold placeholder-slate-400"
              placeholder="Obstacles encountered..."
              disabled={isLoading}
            />
          </div>
        </div>

        {/* GitHub Integration Section */}
        <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-black text-indigo-600 uppercase tracking-widest flex items-center">
              <i className="fab fa-github mr-2"></i>
              GitHub Activity
            </h4>
            {!currentUser.githubToken ? (
              <button
                type="button"
                onClick={onConnectGithub}
                className="text-[10px] font-black bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg border border-slate-800 transition-all uppercase tracking-widest"
              >
                Connect GitHub
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Connected as {currentUser.githubUsername}</span>
                <button
                  type="button"
                  onClick={fetchCommits}
                  disabled={isFetchingCommits}
                  className="text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <i className={`fas fa-sync-alt text-[10px] ${isFetchingCommits ? 'fa-spin' : ''}`}></i>
                </button>
              </div>
            )}
          </div>

          {currentUser.githubToken ? (
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Select commits to link with this log:</p>
              {isFetchingCommits ? (
                <div className="flex items-center justify-center py-4">
                  <i className="fas fa-circle-notch fa-spin text-indigo-500"></i>
                </div>
              ) : availableCommits.length > 0 ? (
                <div className="max-h-[150px] overflow-y-auto custom-scrollbar space-y-2 pr-2">
                  {availableCommits.map(commit => (
                    <div 
                      key={commit.sha}
                      onClick={() => toggleCommit(commit)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between group ${
                        linkedCommits.some(c => c.sha === commit.sha)
                          ? 'bg-indigo-600/10 border-indigo-500'
                          : 'bg-white border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className={`w-2 h-2 rounded-full ${linkedCommits.some(c => c.sha === commit.sha) ? 'bg-indigo-500' : 'bg-slate-300'}`}></div>
                        <div className="overflow-hidden">
                          <p className="text-[11px] font-bold text-slate-900 truncate">{commit.message}</p>
                          <p className="text-[9px] text-slate-500 font-medium truncate">{commit.repository} • {new Date(commit.date).toLocaleTimeString()}</p>
                        </div>
                      </div>
                      <i className={`fas fa-check-circle text-xs transition-all ${
                        linkedCommits.some(c => c.sha === commit.sha) ? 'text-indigo-600 opacity-100' : 'text-slate-300 opacity-0 group-hover:opacity-50'
                      }`}></i>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic text-center py-4">No recent activity found on GitHub.</p>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-slate-500 font-medium mb-3">Link your GitHub account to automatically fetch and link your commits to your daily logs.</p>
            </div>
          )}
        </div>

        {/* Proof of Work Vault Section */}
        <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center">
              <i className="fas fa-vault mr-2"></i>
              Proof-of-Work Vault
            </h4>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Attach commits, designs, or recordings</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
            <select
              value={newPow.type}
              onChange={(e) => setNewPow({ ...newPow, type: e.target.value as ProofOfWork['type'] })}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-white text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="github">GitHub Commit</option>
              <option value="figma">Figma Design</option>
              <option value="video">Screen Recording</option>
              <option value="link">Other Link</option>
            </select>
            <input
              type="text"
              placeholder="Title (e.g. Auth Module)"
              value={newPow.title}
              onChange={(e) => setNewPow({ ...newPow, title: e.target.value })}
              className="md:col-span-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="url"
              placeholder="URL (https://...)"
              value={newPow.url}
              onChange={(e) => setNewPow({ ...newPow, url: e.target.value })}
              className="md:col-span-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={addPow}
              disabled={!newPow.url.trim() || !newPow.title.trim() || !newPow.url.startsWith('http')}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:opacity-50 text-white rounded-xl px-4 py-3 text-xs font-black uppercase tracking-widest transition-all"
            >
              Add to Vault
            </button>
          </div>
          {!newPow.url.startsWith('http') && newPow.url.trim().length > 0 && (
            <p className="text-[9px] text-red-400 font-bold uppercase mb-3 ml-1">URL must start with http:// or https://</p>
          )}

          {proofOfWork.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {proofOfWork.map((pow) => (
                <div key={pow.id} className="flex items-center gap-2 bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 group">
                  <i className={`fas ${
                    pow.type === 'github' ? 'fa-code-branch text-emerald-400' : 
                    pow.type === 'figma' ? 'fa-figma text-purple-400' : 
                    pow.type === 'video' ? 'fa-video text-red-400' : 'fa-link text-blue-400'
                  } text-xs`}></i>
                  <span className="text-[10px] font-bold text-slate-200 truncate max-w-[120px]">{pow.title}</span>
                  <button
                    type="button"
                    onClick={() => removePow(pow.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <i className="fas fa-times text-[10px]"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || isInvalid}
        className={`w-full mt-10 py-5 rounded-2xl font-black text-white shadow-xl transition-all flex items-center justify-center gap-3 ${
          isLoading || isInvalid ? 'bg-slate-700 cursor-not-allowed opacity-50 grayscale' : 'bg-indigo-600 hover:bg-indigo-500 active:scale-[0.97] shadow-indigo-900/40'
        }`}
      >
        {isLoading ? (
          <>
            <i className="fas fa-circle-notch fa-spin text-xl"></i> 
            <span>SAVING LOG...</span>
          </>
        ) : (
          <>
            <i className={`fas ${editingEntry ? 'fa-save' : 'fa-wand-magic-sparkles'} text-xl`}></i> 
            <span className="tracking-widest uppercase">
              {editingEntry ? 'Confirm Update' : 'Submit Daily Log'}
            </span>
          </>
        )}
      </button>
      
      {isInvalid && !isLoading && (
        <div className="flex items-center justify-center gap-2 mt-5 text-[10px] text-red-400 font-black uppercase tracking-widest animate-pulse bg-red-500/10 py-2 rounded-lg border border-red-500/20">
          <i className="fas fa-exclamation-triangle"></i>
          <span>Missing Required Data: Date, Focus, Tasks, Learning, Progress (&gt;0%), and Hours</span>
        </div>
      )}
    </form>
  );
};

export default LogForm;