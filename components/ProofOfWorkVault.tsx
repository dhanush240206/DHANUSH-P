
import React, { useMemo, useState } from 'react';
import { LogEntry, ProofOfWork } from '../types';

interface ProofOfWorkVaultProps {
  entries: LogEntry[];
  isMentor?: boolean;
  onUpdatePoW?: (entryId: string, powId: string, status: 'approved' | 'rejected', feedback: string) => void;
}

const ProofOfWorkVault: React.FC<ProofOfWorkVaultProps> = ({ entries = [], isMentor, onUpdatePoW }) => {
  const [feedback, setFeedback] = useState<{ [key: string]: string }>({});
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const allPow = useMemo(() => {
    const pows: (ProofOfWork & { date: string; internName: string; entryId: string })[] = [];
    if (!Array.isArray(entries)) return pows;
    
    entries.forEach(entry => {
      if (entry && entry.proofOfWork) {
        entry.proofOfWork.forEach(pow => {
          if (pow) {
            pows.push({ ...pow, date: entry.date, internName: entry.internName, entryId: entry.id });
          }
        });
      }
    });
    return pows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [entries]);

  const handleAction = (entryId: string, powId: string, status: 'approved' | 'rejected') => {
    if (onUpdatePoW) {
      onUpdatePoW(entryId, powId, status, feedback[powId] || '');
      setActiveAction(null);
    }
  };

  const stats = useMemo(() => {
    return {
      github: allPow.filter(p => p.type === 'github').length,
      figma: allPow.filter(p => p.type === 'figma').length,
      video: allPow.filter(p => p.type === 'video').length,
      link: allPow.filter(p => p.type === 'link').length,
    };
  }, [allPow]);

  if (allPow.length === 0) {
    return (
      <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fas fa-vault text-slate-300 text-4xl"></i>
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-2">Your Vault is Empty</h3>
        <p className="text-slate-500 font-medium max-w-xs mx-auto">Start adding GitHub commits, Figma designs, or recordings to your daily logs to see them here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
              <i className="fab fa-github"></i>
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Commits</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{stats.github}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
              <i className="fab fa-figma"></i>
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Designs</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{stats.figma}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center text-red-600">
              <i className="fas fa-video"></i>
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recordings</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{stats.video}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
              <i className="fas fa-link"></i>
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Resources</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{stats.link}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="text-lg font-black text-slate-800 flex items-center">
            <i className="fas fa-layer-group mr-3 text-indigo-600"></i>
            All Proof-of-Work Assets
          </h3>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-200">
            {allPow.length} Total Items
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Intern</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allPow.map((pow) => (
                <React.Fragment key={pow.id}>
                  <tr className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-800 group-hover:text-indigo-600 transition-colors">{pow.title}</span>
                        <span className="text-[10px] text-slate-400 truncate max-w-[200px]">{pow.url}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                        pow.type === 'github' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                        pow.type === 'figma' ? 'bg-purple-50 text-purple-700 border-purple-100' : 
                        pow.type === 'video' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                      }`}>
                        <i className={`fas ${
                          pow.type === 'github' ? 'fa-code-branch' : 
                          pow.type === 'figma' ? 'fa-figma' : 
                          pow.type === 'video' ? 'fa-video' : 'fa-link'
                        }`}></i>
                        {pow.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={`text-[10px] font-black uppercase tracking-widest ${
                          pow.status === 'approved' ? 'text-emerald-600' : 
                          pow.status === 'rejected' ? 'text-red-600' : 'text-slate-400'
                        }`}>
                          {pow.status || 'pending'}
                        </span>
                        {pow.feedback && (
                          <span className="text-[10px] text-slate-400 italic truncate max-w-[150px]" title={pow.feedback}>
                            "{pow.feedback}"
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-600">{pow.internName}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(pow.date).toLocaleDateString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <a 
                          href={pow.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:shadow-sm transition-all"
                          title="View Asset"
                        >
                          <i className="fas fa-external-link-alt text-xs"></i>
                        </a>
                        {isMentor && (
                          <button 
                            onClick={() => setActiveAction(activeAction === pow.id ? null : pow.id)}
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-all ${
                              activeAction === pow.id ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-400 hover:text-indigo-600'
                            }`}
                            title="Review Asset"
                          >
                            <i className="fas fa-comment-medical text-xs"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {activeAction === pow.id && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={5} className="px-6 py-4">
                        <div className="flex flex-col md:flex-row gap-4 items-end animate-in slide-in-from-top-2 duration-300">
                          <div className="flex-1 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Mentor Feedback</label>
                            <textarea 
                              value={feedback[pow.id] || ''}
                              onChange={(e) => setFeedback({ ...feedback, [pow.id]: e.target.value })}
                              placeholder="Add feedback for this asset..."
                              className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 h-20 resize-none"
                            />
                          </div>
                          <div className="flex gap-2 pb-1">
                            <button 
                              onClick={() => handleAction(pow.entryId, pow.id, 'rejected')}
                              className="px-4 py-2 bg-red-50 text-red-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-all"
                            >
                              Reject
                            </button>
                            <button 
                              onClick={() => handleAction(pow.entryId, pow.id, 'approved')}
                              className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-md shadow-emerald-100"
                            >
                              Approve
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProofOfWorkVault;
