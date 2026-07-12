import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar, { ROLE_PERMISSIONS, ROLE_DEFAULT_TAB } from './components/Sidebar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './views/Dashboard';
import Vehicles from './views/Vehicles';
import Drivers from './views/Drivers';
import Trips from './views/Trips';
import Maintenance from './views/Maintenance';
import Expenses from './views/Expenses';
import Reports from './views/Reports';
import Settings from './views/Settings';

// ─── Page titles & subtitles ──────────────────────────────────────────────────
const TITLES = {
  dashboard:   'Dashboard',
  vehicles:    'Vehicle Registry',
  drivers:     'Driver Profiles',
  trips:       'Trip Management',
  maintenance: 'Workshop Maintenance',
  expenses:    'Fuel & Expenses',
  reports:     'Reports & Analytics',
  settings:    'Settings'
};

const SUBTITLES = {
  dashboard:   'Fleet operational overview and live performance KPIs.',
  vehicles:    'Manage vehicle inventory, configuration, and lifecycles.',
  drivers:     'Oversee operator profiles, compliance, and safety records.',
  trips:       'Dispatch shipments, track routes, and review trip workflows.',
  maintenance: 'Schedule vehicle repairs, track maintenance shop and logs.',
  expenses:    'Monitor fuel logs, toll costs, and other operations expenses.',
  reports:     'Deep financial analysis, fuel efficiency, and ROI metrics.',
  settings:    'Configure application settings, thresholds, and role permissions.'
};

const AppContent = ({ theme, toggleTheme }) => {
  const { user } = useAuth();
  const [currentTab, setTab] = useState('dashboard');
  const [isRegistering, setIsRegistering] = useState(false);

  // When user logs in, jump to their role's default landing tab
  useEffect(() => {
    if (!user) return;
    const allowedTabs = ROLE_PERMISSIONS[user.role] || ['dashboard'];
    // If current tab is not allowed for this role, redirect to role default
    if (!allowedTabs.includes(currentTab)) {
      setTab(ROLE_DEFAULT_TAB[user.role] || 'dashboard');
    }
  }, [user]); // intentionally only triggers on user change, not currentTab

  // Guard: intercept any tab change that is not permitted for the current role
  const handleSetTab = (tab) => {
    const allowedTabs = ROLE_PERMISSIONS[user?.role] || ['dashboard'];
    if (allowedTabs.includes(tab)) {
      setTab(tab);
    }
  };

  if (!user) {
    if (isRegistering) {
      return <Register onSwitchToLogin={() => setIsRegistering(false)} />;
    }
    return <Login onSwitchToRegister={() => setIsRegistering(true)} />;
  }


  const getInitials = (name) =>
    name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '?';

  const renderView = () => {
    switch (currentTab) {
      case 'dashboard':   return <Dashboard />;
      case 'vehicles':    return <Vehicles />;
      case 'drivers':     return <Drivers />;
      case 'trips':       return <Trips />;
      case 'maintenance': return <Maintenance />;
      case 'expenses':    return <Expenses />;
      case 'reports':     return <Reports />;
      case 'settings':    return <Settings />;
      default:            return <Dashboard />;
    }
  };

  const roleAccentColors = {
    'Fleet Manager':     'text-[#f59e0b] bg-[#92400e]/20 border-[#92400e]/40',
    'Dispatcher':        'text-blue-400 bg-blue-950/30 border-blue-500/30',
    'Safety Officer':    'text-emerald-400 bg-emerald-950/30 border-emerald-500/30',
    'Financial Analyst': 'text-purple-400 bg-purple-950/30 border-purple-500/30',
  };
  const roleColor = roleAccentColors[user.role] || 'text-slate-400 bg-slate-900 border-slate-700';

  return (
    <div className="flex w-full min-h-screen theme-bg-main text-[var(--text-main)]">

      {/* Sidebar */}
      <Sidebar currentTab={currentTab} setTab={handleSetTab} theme={theme} toggleTheme={toggleTheme} />

      {/* Main content */}
      <main className="flex-grow flex flex-col min-h-screen overflow-y-auto">

        {/* Header */}
        <header className="px-10 py-5 theme-bg-main border-b theme-border sticky top-0 backdrop-blur-md z-40 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-wide theme-text-main">{TITLES[currentTab]}</h1>
            <p className="text-[10px] theme-text-muted font-medium mt-0.5">{SUBTITLES[currentTab]}</p>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="w-56 px-4 py-2 theme-bg-input border theme-border-input rounded-xl text-xs theme-text-main placeholder-slate-500 focus:outline-none focus:border-[#92400e] focus:ring-1 focus:ring-[#92400e]/30 transition-all font-medium"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-extrabold theme-text-main leading-tight">{user.name}</div>
                <span className={`inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${roleColor}`}>
                  {user.role}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#92400e]/80 flex items-center justify-center font-bold text-white text-xs select-none shadow">
                {getInitials(user.name)}
              </div>
            </div>
          </div>
        </header>

        {/* View */}
        <div className="p-10 flex-grow">
          {renderView()}
        </div>

      </main>
    </div>
  );
};

export const App = () => {
  const [theme, setTheme] = useState('dark');

  // Load theme preference from localStorage on init
  useEffect(() => {
    const savedTheme = localStorage.getItem('transitops_theme');
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('transitops_theme', nextTheme);
  };

  return (
    <AuthProvider>
      <div className={theme}>
        <AppContent theme={theme} toggleTheme={toggleTheme} />
      </div>
    </AuthProvider>
  );
};

export default App;
