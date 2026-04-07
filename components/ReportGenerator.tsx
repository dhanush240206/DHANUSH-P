
import React, { useState, useRef } from 'react';
import Markdown from 'react-markdown';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { generateAIReport, generateResume } from '../services/geminiService';
import { LogEntry, User } from '../types';

interface ReportGeneratorProps {
  entries: LogEntry[];
  currentUser: User;
  onAddNotification: (title: string, message: string, type: 'info' | 'success' | 'ai') => void;
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({ entries, currentUser, onAddNotification }) => {
  const [projectTitle, setProjectTitle] = useState('');
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'overall' | 'resume'>('daily');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (reportType !== 'resume' && !projectTitle.trim()) {
      onAddNotification('Input Required', 'Please enter a project title.', 'info');
      return;
    }

    if (entries.length === 0) {
      onAddNotification('No Logs', 'Submit some logs first to generate a report.', 'info');
      return;
    }

    setIsGenerating(true);
    setGeneratedReport(null);

    try {
      const logsString = entries
        .map(e => `[${e.date}] Tasks: ${e.tasks}\nLearning: ${e.learning}\nChallenges: ${e.challenges}`)
        .join('\n\n');

      let report = "";
      if (reportType === 'resume') {
        report = await generateResume(currentUser, logsString);
      } else {
        // Filter logs based on type
        let logsToProcess = [...entries];
        if (reportType === 'daily') {
          logsToProcess = entries.slice(0, 1);
        } else if (reportType === 'weekly') {
          logsToProcess = entries.slice(0, 7);
        }

        const filteredLogsString = logsToProcess
          .map(e => `[${e.date}] Project: ${e.projectDetails}\nTasks: ${e.tasks}\nLearning: ${e.learning}\nChallenges: ${e.challenges}`)
          .join('\n\n');

        report = await generateAIReport(reportType, projectTitle, filteredLogsString, currentUser.name);
      }
      
      if (report && !report.includes("Failed to generate")) {
        setGeneratedReport(report);
        onAddNotification('Report Ready', `Your ${reportType} for "${projectTitle || 'Resume'}" is ready.`, 'success');
      } else {
        onAddNotification('Generation Failed', report || 'AI failed to generate report.', 'info');
      }
    } catch (error) {
      onAddNotification('Error', 'An unexpected error occurred.', 'info');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedReport) {
      navigator.clipboard.writeText(generatedReport);
      onAddNotification('Copied', 'Report copied to clipboard.', 'success');
    }
  };

  const downloadPDF = async () => {
    if (!reportRef.current || !generatedReport) return;
    
    onAddNotification('Preparing PDF', 'Generating your document...', 'info');
    
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`InternLog_${reportType}_${projectTitle.replace(/\s+/g, '_') || 'Report'}.pdf`);
      
      onAddNotification('Success', 'PDF downloaded successfully!', 'success');
    } catch (error) {
      console.error('PDF generation error:', error);
      onAddNotification('Error', 'Failed to generate PDF.', 'info');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Input Column */}
      <div className="space-y-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center">
            <i className="fas fa-magic mr-3 text-indigo-600"></i>
            AI Report Generator
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Project Title</label>
              <input 
                type="text" 
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="e.g., E-commerce Frontend Development"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Report Frequency</label>
              <div className="grid grid-cols-2 gap-3">
                {(['daily', 'weekly', 'overall', 'resume'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setReportType(type)}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      reportType === type 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' 
                        : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isGenerating ? (
                <>
                  <i className="fas fa-circle-notch animate-spin"></i>
                  Drafting Report...
                </>
              ) : (
                <>
                  <i className="fas fa-sparkles text-indigo-400"></i>
                  Generate {reportType} Report
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
          <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-3 flex items-center">
            <i className="fas fa-info-circle mr-2"></i>
            How it works
          </h4>
          <p className="text-[11px] text-indigo-700 font-medium leading-relaxed">
            Our AI analyzes your daily log history, learning outcomes, and challenges to draft a professional report. 
            <strong> Daily</strong> uses your latest log, <strong>Weekly</strong> uses the last 7 logs, and <strong>Overall</strong> analyzes your entire history for this project.
          </p>
        </div>
      </div>

      {/* Output Column */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col min-h-[500px] overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Generated Report</h3>
          {generatedReport && (
            <div className="flex items-center gap-4">
              <button 
                onClick={downloadPDF}
                className="text-indigo-600 hover:text-indigo-700 text-xs font-black uppercase tracking-widest flex items-center gap-2"
              >
                <i className="fas fa-file-pdf"></i> PDF
              </button>
              <button 
                onClick={copyToClipboard}
                className="text-slate-500 hover:text-slate-700 text-xs font-black uppercase tracking-widest flex items-center gap-2"
              >
                <i className="fas fa-copy"></i> Copy
              </button>
            </div>
          )}
        </div>
        
        <div className="flex-1 p-8 overflow-y-auto" ref={reportRef}>
          {generatedReport ? (
            <div className="prose prose-slate max-w-none font-sans text-slate-700 leading-relaxed text-sm bg-white p-4 rounded-xl">
              <div className="mb-8 pb-4 border-b border-slate-100">
                <h2 className="text-2xl font-black text-slate-900 mb-1">{projectTitle || 'Internship Report'}</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Generated on {new Date().toLocaleDateString()} • {reportType} Report
                </p>
              </div>
              <Markdown>{generatedReport}</Markdown>
              <div className="mt-12 pt-8 border-t border-slate-100 text-center">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Generated via InternLog AI</p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
              <i className="fas fa-file-invoice text-5xl text-slate-300"></i>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {isGenerating ? 'AI is working...' : 'Your report will appear here'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportGenerator;
