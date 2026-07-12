import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './components/Login';
import Dashboard from './views/Dashboard';
import Vehicles from './views/Vehicles';
import Drivers from './views/Drivers';
import Trips from './views/Trips';
import Maintenance from './views/Maintenance';
import Expenses from './views/Expenses';
import Reports from './views/Reports';

const SUBTITLES = {
  dashboard: 'Fleet operational overview and live performance KPIs.',
  vehicles: 'Manage vehicle inventory, configuration, and lifecycles.',
  drivers: 'Oversee operator profiles, compliance, and safety records.',
  trips: 'Dispatch shipments, track routes, and review trip workflows.',
  maintenance: 'Schedule vehicle repairs, track maintenance shop, and logs.',
  expenses: 'Monitor fuel logs, toll costs, and other operations expenses.',
  reports: 'Deep financial analysis, fuel efficiency, and ROI metrics.'
};

const TITLES = {
  dashboard: 'Dashboard',
  vehicles: 'Vehicle Registry',
  drivers: 'Driver Profiles',
  trips: 'Trip Management',
  maintenance: 'Workshop Maintenance',
  expenses: 'Expense Management',
  reports: 'Reports & Analytics'
};

const AppContent = ({ theme, toggleTheme }) => {
  const { user } = useAuth();
  const [currentTab, setTab] = useState('dashboard');

  if (!user) {
    return <Login />;
  }

  const renderView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'vehicles':
        return <Vehicles />;
      case 'drivers':
        return <Drivers />;
      case 'trips':
        return <Trips />;
      case 'maintenance':
        return <Maintenance />;
      case 'expenses':
        return <Expenses />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className={`flex w-full min-h-screen transition-colors duration-350 ${
      theme === 'dark' ? 'bg-[#0b0f19] text-white' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* Sidebar navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setTab={setTab} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />
      
      {/* Content wrapper */}
      <main className="flex-grow flex flex-col min-h-screen overflow-y-auto">
        
        {/* Header bar */}
        <header className={`px-10 py-6 border-b sticky top-0 backdrop-blur-md z-45 flex items-center justify-between transition-colors ${
          theme === 'dark' ? 'bg-[#0e1628]/85 border-white/5' : 'bg-white/90 border-slate-200'
        }`}>
          <div>
            <h1 className={`text-xl font-bold tracking-wide ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{TITLES[currentTab]}</h1>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">{SUBTITLES[currentTab]}</p>
          </div>
        </header>

        {/* View container */}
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
