import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Track if user just successfully signed out
  const [isLoggedOut, setIsLoggedOut] = useState(
    localStorage.getItem('transitops_just_logged_out') === 'true'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.success) {
      setError(result.message);
    }
  };

  const handleDemoLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    login(demoEmail, 'password123');
  };

  const handleLogInAgain = () => {
    localStorage.removeItem('transitops_just_logged_out');
    setIsLoggedOut(false);
  };

  const demoRoles = [
    { email: 'manager@transitops.com', role: 'Fleet Manager', desc: 'Sarah Connor (Full Access)' },
    { email: 'driver@transitops.com', role: 'Driver', desc: 'Alex Mercer (Log Trips & Fuel)' },
    { email: 'safety@transitops.com', role: 'Safety Officer', desc: 'John Doe (Compliance/Scores)' },
    { email: 'finance@transitops.com', role: 'Financial Analyst', desc: 'Marcus (Expenses/Reports)' }
  ];

  // Render Logged Out confirmation layout
  if (isLoggedOut) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0b0f19] z-50 p-4 overflow-hidden">
        
        {/* Background Live Logistics Video Loop */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover opacity-25 z-0 pointer-events-none"
        >
          <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4" type="video/mp4" />
        </video>

        {/* Card Overlay container */}
        <div className="relative z-10 w-full max-w-md bg-[#131b2e]/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8 text-center animate-fade-in-scale">
          
          {/* Animated Driving Truck logo */}
          <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center bg-blue-500/10 rounded-full border border-blue-500/20 shadow-inner overflow-hidden">
            <i className="fa-solid fa-truck-fast text-blue-500 text-4xl animate-drive-away absolute"></i>
          </div>

          <h2 className="text-2xl font-bold mb-2 text-white">Logged Out Successfully</h2>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            Thank you for using TransitOps Pro. Your operations dashboard session has been securely closed.
          </p>

          <button
            onClick={handleLogInAgain}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-sm rounded-xl transition-all shadow-lg hover:shadow-purple-500/20 cursor-pointer"
          >
            Log In Again
          </button>

        </div>
      </div>
    );
  }

  // Render regular Login form layout
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#0b0f19] z-50 p-4 overflow-hidden">
      
      {/* Background Live Logistics Video Loop */}
      <video 
        autoPlay 
        loop 
        muted 
        playsInline 
        className="absolute inset-0 w-full h-full object-cover opacity-25 z-0 pointer-events-none"
      >
        <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4" type="video/mp4" />
      </video>

      {/* Card Overlay container */}
      <div className="relative z-10 w-full max-w-md bg-[#131b2e]/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8 text-center animate-fade-in-scale">
        
        <div className="flex items-center justify-center gap-3 text-3xl font-bold mb-2 bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 bg-clip-text text-transparent">
          <i className="fa-solid fa-truck-fast text-blue-500 logo-icon"></i>
          TransitOps
        </div>
        <p className="text-slate-400 text-sm mb-6">Smart Transport Operations Platform</p>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3 mb-4 text-left">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="text-left space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. manager@transitops.com"
              className="w-full px-4 py-3 bg-slate-900/50 border border-white/5 rounded-xl text-white text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-900/50 border border-white/5 rounded-xl text-white text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
            />
          </div>
          <button 
            type="submit" 
            className="w-full py-3 mt-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-sm rounded-xl transition-all shadow-lg hover:shadow-purple-500/20 cursor-pointer"
          >
            Secure Login
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-dashed border-white/10 text-left">
          <h4 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">Quick Demo Login</h4>
          <div className="grid grid-cols-2 gap-2">
            {demoRoles.map((role, idx) => (
              <button 
                key={idx}
                onClick={() => handleDemoLogin(role.email)}
                className="p-2 text-left bg-slate-800/30 hover:bg-slate-800/70 border border-white/5 hover:border-cyan-500/50 rounded-lg text-[10px] text-slate-400 transition-all cursor-pointer"
              >
                <strong className="block text-white text-xs font-semibold mb-0.5">{role.role}</strong>
                {role.desc}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
export default Login;
