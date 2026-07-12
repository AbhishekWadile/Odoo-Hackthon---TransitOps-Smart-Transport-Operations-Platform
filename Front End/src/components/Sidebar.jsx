import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  Route, 
  Wrench, 
  Banknote, 
  BarChart3, 
  LogOut,
  Sun,
  Moon
} from 'lucide-react';

export const Sidebar = ({ currentTab, setTab, theme, toggleTheme }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'vehicles', label: 'Vehicles', icon: Truck },
    { id: 'drivers', label: 'Drivers', icon: Users },
    { id: 'trips', label: 'Trips', icon: Route },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    { id: 'expenses', label: 'Expenses', icon: Banknote },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  ];

  const handleLogout = () => {
    logout();
  };

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '?';
  };

  return (
    <aside className={`w-64 border-r flex flex-col h-screen sticky top-0 shrink-0 transition-colors duration-200 ${
      theme === 'dark' ? 'bg-[#131b2e] border-white/5' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      
      {/* Brand Logo & Theme Toggle Header */}
      <div className="p-6 flex items-center justify-between border-b border-inherit">
        <div className="flex items-center gap-3 text-lg font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
          <i className="fa-solid fa-truck-fast text-blue-500 logo-icon"></i>
          <span>TransitOps™</span>
        </div>
        
        {/* Sun/Moon Toggle Switch */}
        <button
          onClick={toggleTheme}
          className={`p-2 rounded-xl border transition-all cursor-pointer ${
            theme === 'dark' 
              ? 'bg-slate-800/40 border-white/10 hover:border-amber-400 text-amber-400' 
              : 'bg-slate-100 border-slate-200 hover:border-purple-600 text-purple-600'
          }`}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Menu Links */}
      <ul className="flex-grow p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/10' 
                    : theme === 'dark'
                      ? 'text-slate-400 hover:bg-slate-800/30 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-inherit'}`} />
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Footer Profile Info */}
      <div className="p-4 border-t border-inherit flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-md text-sm">
            {getInitials(user?.name)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className={`text-sm font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{user?.name}</span>
            <span className="text-[10px] font-semibold text-cyan-500 truncate">{user?.role}</span>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 border border-red-500/20 hover:border-transparent transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>

    </aside>
  );
};
export default Sidebar;
