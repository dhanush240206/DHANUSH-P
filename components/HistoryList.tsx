
import React from 'react';
import { LogEntry } from '../types';

interface HistoryListProps {
  entries: LogEntry[];
  onEdit?: (entry: LogEntry) => void;
  onApprove?: (entry: LogEntry) => void;
  isMentorMode?: boolean;
}

const HistoryList: React.FC<HistoryListProps> = ({ entries, onEdit, onApprove, isMentorMode = true }) => {
  if (entries.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
        <i className="fas fa-folder-open text-slate-300 dark:text-slate-700 text-5xl mb-4"></i>
        <p className="text-slate-500 dark:text-slate-400 font-medium">No logs match your current search.</p>
      </div>
    );
  }

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getFullDisplayDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <div className="space-y-6">
      {entries.map((entry) => (
        <div key={entry.id} className={`glass-card p-6 rounded-2xl border shadow-sm transition-all group relative overflow-hidden ${entry.isApproved ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/10' : 'border-slate-200 dark:border-slate-800 hover:shadow-md'}`}>
          {entry.isApproved && (
            <div className="absolute top-0 right-0 p-2 bg-emerald-500 text-white rounded-bl-xl shadow-lg z-10 flex items-center gap-2 px-3">
              <i className="fas fa-check-circle text-xs"></i>
              <span className="text-[9px] font-black uppercase tracking-widest">Approved & Locked</span>
            </div>
          )}

          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={`text-[11px] font-black uppercase tracking-widest px-4 py-1.5 rounded-lg border ${entry.isApproved ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-indigo-100 text-indigo-700 border-indigo-200'}`}>
                  <i className={`fas ${entry.isApproved ? 'fa-shield-check' : 'fa-calendar-day'} mr-2`}></i>
                  {getFullDisplayDate(entry.date)}
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-100 px-3 py-1 rounded-full">
                  <i className="far fa-clock mr-1"></i> {formatDateTime(entry.createdAt)}
                </span>
                <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  <i className="fas fa-stopwatch mr-1"></i> {entry.workingHours} hrs
                </span>
                {isMentorMode && (
                  <>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                      <i className="fas fa-user mr-1"></i> {entry.internName}
                    </span>
                    {entry.rollNo && (
                      <span className="text-[10px] font-bold text-slate-700 uppercase bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                        <i className="fas fa-id-card mr-1"></i> {entry.rollNo}
                      </span>
                    )}
                  </>
                )}
              </div>
              <h4 className="text-lg font-black text-slate-900 mt-2">{entry.projectDetails || 'Project Entry'}</h4>
            </div>
            <div className="flex items-center gap-2">
              {!entry.isApproved && onEdit && (
                <button 
                  onClick={() => onEdit(entry)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                  title="Edit Log"
                >
                  <i className="fas fa-edit"></i>
                </button>
              )}
              {!entry.isApproved && onApprove && (
                <button 
                  onClick={() => onApprove(entry)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md flex items-center gap-2"
                >
                  <i className="fas fa-signature"></i>
                  Sign & Approve
                </button>
              )}
            </div>
          </div>

          {entry.projectProgress !== undefined && (
            <div className="mb-4">
               <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Completion Progress</span>
                  <span className="text-[11px] font-black text-indigo-600">{entry.projectProgress}%</span>
               </div>
               <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div className={`h-full transition-all duration-1000 shadow-sm ${entry.isApproved ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${entry.projectProgress}%` }}></div>
               </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Daily Tasks & Outcomes</h5>
                <div className="text-sm text-slate-700 space-y-3">
                  <p><strong className="text-slate-900">Tasks:</strong> {entry.tasks}</p>
                  <p><strong className="text-slate-900">Learning:</strong> {entry.learning}</p>
                </div>
              </div>

              {entry.linkedCommits && entry.linkedCommits.length > 0 && (
                <div className="bg-slate-900/5 p-4 rounded-xl border border-slate-200/50">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                    <i className="fab fa-github mr-2 text-slate-800"></i>
                    Linked GitHub Commits
                  </h5>
                  <div className="space-y-2">
                    {entry.linkedCommits.map((commit) => (
                      <a 
                        key={commit.sha} 
                        href={commit.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2 hover:border-indigo-300 hover:shadow-sm transition-all group/commit"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <i className="fas fa-code-branch text-[10px] text-emerald-500"></i>
                          <div className="overflow-hidden">
                            <p className="text-[10px] font-bold text-slate-700 truncate">{commit.message}</p>
                            <p className="text-[8px] text-slate-400 font-medium truncate">{commit.repository} • {commit.sha.substring(0, 7)}</p>
                          </div>
                        </div>
                        <i className="fas fa-external-link-alt text-[8px] text-slate-300 group-hover/commit:text-indigo-400"></i>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {entry.proofOfWork && entry.proofOfWork.length > 0 && (
                <div className="bg-slate-800/5 p-4 rounded-xl border border-slate-200/50">
                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                    <i className="fas fa-vault mr-2 text-indigo-500"></i>
                    Proof-of-Work Vault
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {entry.proofOfWork.map((pow) => (
                      <div key={pow.id} className="flex flex-col gap-1">
                        <a 
                          href={pow.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 bg-white border rounded-lg px-3 py-1.5 hover:shadow-sm transition-all group/pow ${
                            pow.status === 'approved' ? 'border-emerald-200' : 
                            pow.status === 'rejected' ? 'border-red-200' : 'border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          <i className={`fas ${
                            pow.type === 'github' ? 'fa-code-branch text-emerald-500' : 
                            pow.type === 'figma' ? 'fa-figma text-purple-500' : 
                            pow.type === 'video' ? 'fa-video text-red-500' : 'fa-link text-blue-500'
                          } text-xs`}></i>
                          <span className="text-[10px] font-bold text-slate-600 group-hover/pow:text-indigo-600 transition-colors">{pow.title}</span>
                          <i className="fas fa-external-link-alt text-[8px] text-slate-300 group-hover/pow:text-indigo-400"></i>
                          {pow.status && (
                            <i className={`fas ${pow.status === 'approved' ? 'fa-check-circle text-emerald-500' : 'fa-times-circle text-red-500'} text-[10px] ml-auto`}></i>
                          )}
                        </a>
                        {pow.feedback && (
                          <p className="text-[9px] text-slate-400 italic px-2">
                            <i className="fas fa-reply mr-1 text-slate-300"></i> {pow.feedback}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {entry.professionalVersion && (
                <div className="bg-indigo-50/40 dark:bg-indigo-900/20 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-800 relative overflow-hidden group/ai">
                  <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover/ai:opacity-10 transition-opacity">
                    <i className="fas fa-robot text-6xl text-indigo-600"></i>
                  </div>
                  <h5 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3 flex items-center">
                    <i className="fas fa-sparkles mr-2"></i> Professional Summary (AI)
                  </h5>
                  <p className="text-sm text-slate-700 italic leading-relaxed relative z-10 border-l-2 border-indigo-200 pl-3">
                    "{entry.professionalVersion}"
                  </p>
                </div>
              )}

              {entry.isApproved && entry.mentorSignature && (
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Digitally Signed By Mentor</span>
                    <img src={entry.mentorSignature} alt="Mentor Signature" className="h-12 w-auto object-contain bg-white rounded p-1 border border-slate-100 shadow-sm" />
                    {entry.mentorComment && (
                      <p className="text-[10px] text-slate-500 italic mt-2 max-w-[200px]">
                        <i className="fas fa-comment-dots mr-1"></i> {entry.mentorComment}
                      </p>
                    )}
                    <span className="text-[8px] font-bold text-slate-300 mt-1 uppercase">Approved on {new Date(entry.approvedAt || '').toLocaleDateString()}</span>
                  </div>
                  <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 border border-emerald-100">
                    <i className="fas fa-certificate text-xl"></i>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HistoryList;
