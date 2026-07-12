import React, { useState } from 'react';
import db from '../services/store';

export const Register = ({ onSwitchToLogin }) => {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [role, setRole]         = useState('Dispatcher');
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const result = await db.register(name.trim(), email.trim(), password, role);
    setLoading(false);

    if (result.success) {
      setSuccess('Account created! You can now sign in.');
      setName(''); setEmail(''); setPassword(''); setConfirm('');
    } else {
      setError(result.message || 'Registration failed. Please try again.');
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

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70 z-10 pointer-events-none" />

        {/* Logo and Header — above overlay */}
        <div className="relative z-20 space-y-6 flex-grow flex flex-col justify-center">
          <div className="w-14 h-14 bg-[#92400e]/20 border-2 border-[#f59e0b] rounded-xl flex flex-wrap p-2.5 gap-1.5 shadow-inner backdrop-blur-sm">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 bg-[#f59e0b] rounded-sm opacity-90" />
            ))}
          </div>

          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-lg">TransitOps</h1>
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider drop-shadow">Smart Transport Operations Platform</p>
          </div>

          {/* Feature highlights */}
          <div className="space-y-3 pt-4">
            {[
              'Role-based access control',
              'Live fleet & trip tracking',
              'Financial analytics & reporting',
              'Driver compliance monitoring',
            ].map(f => (
              <div key={f} className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] shrink-0" />
                <span className="text-xs text-slate-300 font-medium">{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-20 text-[10px] text-slate-400 font-semibold tracking-wider shrink-0">
          TRANSITOPS v2.4.0 • SECURE ACCESS ONLY
        </div>
      </div>

      {/* RIGHT COLUMN: Register Form */}
      <div className="flex-grow min-h-screen bg-[#0e111a] flex items-center justify-center p-12 relative overflow-hidden">

        {/* Subtle grid bg */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        <div className="relative w-full max-w-md space-y-7 z-10">

          {/* Header */}
          <div className="text-left space-y-1">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Create your account</h2>
            <p className="text-slate-400 text-sm font-medium">Join TransitOps — fill in your details below</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-left">

            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Alex Kumar"
                className="w-full px-4 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all font-medium placeholder-slate-600"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. alex@transitops.com"
                className="w-full px-4 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all font-medium placeholder-slate-600"
              />
            </div>

            {/* Role */}
            <div className="space-y-1.5 relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Role (RBAC)</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-4 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all cursor-pointer font-medium appearance-none"
              >
                <option value="Fleet Manager">Fleet Manager</option>
                <option value="Dispatcher">Dispatcher</option>
                <option value="Safety Officer">Safety Officer</option>
                <option value="Financial Analyst">Financial Analyst</option>
              </select>
              <div className="absolute right-4 top-9 pointer-events-none text-slate-500">
                <i className="fa-solid fa-chevron-down text-xs" />
              </div>
            </div>

            {/* Password + Confirm row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all placeholder-slate-600"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Confirm</label>
                <input
                  type="password"
                  required
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3.5 bg-[#141824] border border-slate-800 rounded-xl text-white text-sm focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/50 outline-none transition-all placeholder-slate-600"
                />
              </div>
            </div>

            {/* Success message */}
            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl p-3 font-bold flex items-center gap-2">
                <span>✓</span> {success}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-1 bg-[#92400e] hover:bg-[#78350f] disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-900/10 active:scale-[0.98] cursor-pointer"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            {/* Switch to login */}
            <p className="text-center text-xs text-slate-500 font-medium pt-1">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-[#f59e0b] hover:text-[#fbbf24] font-bold transition-colors cursor-pointer"
              >
                Sign in
              </button>
            </p>

          </form>
        </div>

        {/* Error overlay — same style as login */}
        {error && (
          <div className="absolute right-8 top-32 w-72 bg-[#1b0a0a]/90 backdrop-blur-md border-2 border-dashed border-red-600 rounded-2xl p-5 text-left text-red-200 z-20 shadow-2xl">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Error State</span>
            <div className="flex items-start gap-2.5 text-xs font-bold leading-relaxed">
              <span className="text-red-500 text-sm mt-0.5">❌</span>
              <p className="text-red-400 font-extrabold">{error}</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Register;
