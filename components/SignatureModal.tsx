
import React, { useRef, useState, useEffect } from 'react';

interface SignatureModalProps {
  onSave: (signatureDataUrl: string, comment: string) => void;
  onClose: () => void;
  mentorName: string;
}

const SignatureModal: React.FC<SignatureModalProps> = ({ onSave, onClose, mentorName }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#1e293b'; // slate-800
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const ctx = canvasRef.current?.getContext('2d');
    const pos = getPos(e);
    ctx?.beginPath();
    ctx?.moveTo(pos.x, pos.y);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    const pos = getPos(e);
    ctx?.lineTo(pos.x, pos.y);
    ctx?.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 md:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 my-auto">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-lg font-black text-slate-800">Mentor Verification</h3>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Digital Signature Required</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <i className="fas fa-times-circle text-xl"></i>
          </button>
        </div>
        
        <div className="p-8">
          <div className="mb-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-2 relative">
            <canvas
              ref={canvasRef}
              width={400}
              height={200}
              className="w-full bg-white rounded-xl cursor-crosshair touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseOut={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button 
                onClick={handleClear}
                className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase hover:bg-slate-300 transition-all"
              >
                Clear
              </button>
            </div>
            {!hasSignature && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                <p className="text-slate-400 font-black uppercase tracking-tighter text-2xl rotate-[-5deg]">Sign Here</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Mentor Feedback (Optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-700 font-medium placeholder-slate-400"
                placeholder="Add a comment or feedback for the intern..."
                rows={2}
              />
            </div>

            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
               <p className="text-xs text-indigo-700 font-medium leading-relaxed">
                 I, <span className="font-bold underline">{mentorName}</span>, hereby verify that the tasks and learning outcomes described in this log entry are accurate and completed to a satisfactory professional standard.
               </p>
            </div>
            
            <button
              onClick={() => onSave(canvasRef.current?.toDataURL() || '', comment)}
              disabled={!hasSignature}
              className={`w-full py-4 rounded-xl font-black text-white shadow-lg transition-all flex items-center justify-center gap-3 ${
                hasSignature ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-200' : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              <i className="fas fa-file-signature"></i>
              <span>APPROVE & LOCK ENTRY</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignatureModal;
