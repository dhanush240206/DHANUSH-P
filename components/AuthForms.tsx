
import React, { useState } from 'react';
import { User } from '../types';

interface AuthProps {
  onAuth: (user: User) => void;
}

export const LoginForm: React.FC<AuthProps & { onToggle: () => void }> = ({ onAuth, onToggle }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users: User[] = JSON.parse(localStorage.getItem('internlog_users') || '[]');
    const user = users.find(u => u.email === email);

    if (user) {
      // In a real app, we'd check password hash. For this demo, we'll just match.
      onAuth(user);
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-md p-8 glass-card rounded-3xl shadow-2xl border border-white/20 animate-in fade-in zoom-in duration-300">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black tracking-tighter text-indigo-600 mb-2">
          <i className="fas fa-book-open mr-2"></i> INTERN<span className="text-slate-800">LOG</span>
        </h1>
        <p className="text-slate-500 font-medium">Welcome back, intern!</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl flex items-center gap-2 animate-pulse">
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Email Address</label>
          <div className="relative">
            <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
              placeholder="name@company.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Password</label>
          <div className="relative">
            <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all mt-2"
        >
          Sign In
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-100 text-center">
        <p className="text-sm text-slate-500">
          Don't have an account?{' '}
          <button onClick={onToggle} className="text-indigo-600 font-bold hover:underline">
            Register now
          </button>
        </p>
      </div>
    </div>
  );
};

export const RegisterForm: React.FC<AuthProps & { onToggle: () => void }> = ({ onAuth, onToggle }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Intern');
  const [rollNo, setRollNo] = useState('');
  const [university, setUniversity] = useState('');
  const [mentor, setMentor] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users: User[] = JSON.parse(localStorage.getItem('internlog_users') || '[]');
    
    if (users.some(u => u.email === email)) {
      setError('Email already registered. Please login.');
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      name,
      email,
      role: (role as 'Intern' | 'Mentor') || 'Intern',
      rollNo: role === 'Intern' ? rollNo : undefined,
      university,
      mentor: role === 'Intern' ? mentor : undefined,
      joinedDate: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem('internlog_users', JSON.stringify(updatedUsers));
    onAuth(newUser);
  };

  return (
    <div className="w-full max-w-md p-8 glass-card rounded-3xl shadow-2xl border border-white/20 animate-in fade-in zoom-in duration-300 overflow-y-auto max-h-[90vh] custom-scrollbar">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black tracking-tighter text-indigo-600 mb-2">
          <i className="fas fa-book-open mr-2"></i> INTERN<span className="text-slate-800">LOG</span>
        </h1>
        <p className="text-slate-500 font-medium">Create your intern profile</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl flex items-center gap-2">
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Full Name *</label>
          <div className="relative">
            <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
              placeholder="John Smith"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">University *</label>
            <input
              type="text"
              required
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black text-sm"
              placeholder="e.g. Stanford"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Role *</label>
            <select
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black text-sm appearance-none"
            >
              <option value="Intern">Intern</option>
              <option value="Mentor">Mentor</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Email *</label>
          <div className="relative">
            <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
              placeholder="john@company.com"
            />
          </div>
        </div>

        {role === 'Intern' && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Roll No *</label>
              <div className="relative">
                <i className="fas fa-id-card absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type="text"
                  required
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
                  placeholder="e.g. 23IT001"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Mentor Name</label>
              <div className="relative">
                <i className="fas fa-user-tie absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input
                  type="text"
                  value={mentor}
                  onChange={(e) => setMentor(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
                  placeholder="Supervisor Name"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Password *</label>
          <div className="relative">
            <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-black"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all mt-4"
        >
          Complete Registration
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-slate-100 text-center">
        <p className="text-sm text-slate-500">
          Already have an account?{' '}
          <button onClick={onToggle} className="text-indigo-600 font-bold hover:underline">
            Login here
          </button>
        </p>
      </div>
    </div>
  );
};
