import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const Login = ({ onSwitchToRegister }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Dispatcher');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const result = await login(email, password, role);
    if (!result.success) {
      setError(result.message);
    }
  };

  const handleDemoLogin = async (demoEmail, selectedRole) => {
    setEmail(demoEmail);
    setPassword('password');
    setRole(selectedRole);
    setError('');

    const result = await login(demoEmail, 'password', selectedRole);
    if (!result.success) {
      setError(result.message);
    }
  };

  return (
    <div className="fixed inset-0 flex w-screen h-screen overflow-hidden bg-[#0c0f17] select-none z-50">
      
      {/* LEFT COLUMN: Video Background + Branding */}
      <div className="w-1/3 min-h-screen relative flex flex-col justify-between p-12 shrink-0 border-r border-white/10 z-10 overflow-hidden">

        {/* Background video — looping, muted, no controls */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0"
        >
          <source src="/TransitOps.mp4" type="video/mp4" />
        </video>

        {/* Dark gradient overlay so text stays readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70 z-10 pointer-events-none" />

        {/* Logo and Header — above the overlay */}
        <div className="relative z-20 space-y-6 flex-grow flex flex-col justify-center">
          <div className="w-14 h-14 bg-[#92400e]/20 border-2 border-[#f59e0b] rounded-xl flex flex-wrap p-2.5 gap-1.5 shadow-inner backdrop-blur-sm">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 bg-[#f59e0b] rounded-sm opacity-90"></div>
            ))}
          </div>

          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-lg">TransitOps</h1>
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider drop-shadow">Smart Transport Operations Platform</p>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-20 text-[10px] text-slate-400 font-semibold tracking-wider shrink-0">
          TRANSITOPS v2.4.0 • SECURE ACCESS ONLY
        </div>

      </div>

      {/* RIGHT COLUMN: Sign In Form & Error State Container */}
      <div className="flex-grow min-h-screen bg-[#0e111a] flex items-center justify-center p-12 relative overflow-hidden">
        
        {/* Subtle grid lines background overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

        <div className="relative w-full max-w-md space-y-8 z-10">
          
          {/* Form Header */}
          <div className="text-left space-y-1">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Sign in to your account</h2>
            <p className="text-slate-400 text-sm font-medium">Enter your credentials to continue</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            
            {/* Email field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email</label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. manager@transitops.com"
                className="w-full px-4.5 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all font-medium placeholder-slate-600"
              />
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Password</label>
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4.5 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all placeholder-slate-600"
              />
            </div>

            {/* Role select select field */}
            <div className="space-y-1.5 relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Role (RBAC)</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4.5 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all cursor-pointer font-medium appearance-none"
              >
                <option value="Fleet Manager">Fleet Manager</option>
                <option value="Dispatcher">Dispatcher</option>
                <option value="Safety Officer">Safety Officer</option>
                <option value="Financial Analyst">Financial Analyst</option>
              </select>
              <div className="absolute right-4.5 top-9.5 pointer-events-none text-slate-500">
                <i className="fa-solid fa-chevron-down text-xs"></i>
              </div>
            </div>

            {/* Remember Me and Forgot Password links */}
            <div className="flex items-center justify-between text-xs font-semibold py-1">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-emerald-600 focus:ring-emerald-500 bg-[#141824]" 
                />
                Remember me
              </label>
              <a href="#forgot" className="text-cyan-500 hover:text-cyan-400 transition-colors">Forgot password?</a>
            </div>

            {/* Submit Sign In button */}
            <button 
              type="submit" 
              className="w-full py-4 mt-2 bg-[#92400e] hover:bg-[#78350f] text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-900/10 active:scale-[0.98] cursor-pointer"
            >
              Sign In
            </button>

          </form>

          {/* Switch to register */}
          <p className="text-center text-xs text-slate-500 font-medium pt-1">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-[#f59e0b] hover:text-[#fbbf24] font-bold transition-colors cursor-pointer"
            >
              Sign up
            </button>
          </p>



        </div>

        {/* Dynamic Crimson Dashed Error State Overlay */}
        {error && (
          <div className="absolute right-8 top-32 w-72 bg-[#1b0a0a]/90 backdrop-blur-md border-2 border-dashed border-red-600 rounded-2xl p-5 text-left text-red-200 z-20 shadow-2xl animate-fade-in-left">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Error State</span>
            <div className="flex items-start gap-2.5 text-xs font-bold leading-relaxed">
              <span className="text-red-500 text-sm mt-0.5">❌</span>
              <div>
                <p className="text-red-400 font-extrabold">{error}</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Login;
