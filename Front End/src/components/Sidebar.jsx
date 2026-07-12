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
  Settings
} from 'lucide-react';

// ─── STRICT ROLE → TAB MAPPING ────────────────────────────────────────────────
// Fleet Manager   : fleet assets, maintenance, vehicle lifecycle, efficiency
// Dispatcher      : creates trips, assigns vehicles & drivers, monitors deliveries
// Safety Officer  : driver compliance, license validity, safety scores
// Financial Analyst: expenses, fuel consumption, maintenance costs, profitability
// ──────────────────────────────────────────────────────────────────────────────
export const ROLE_PERMISSIONS = {
  'Fleet Manager':      ['dashboard', 'vehicles', 'reports'],
  'Dispatcher':         ['dashboard', 'trips'],
  'Safety Officer':     ['dashboard', 'drivers'],
  'Financial Analyst':  ['dashboard', 'expenses', 'maintenance', 'reports'],
};

export const ROLE_DEFAULT_TAB = {
  'Fleet Manager':      'vehicles',
  'Dispatcher':         'trips',
  'Safety Officer':     'drivers',
  'Financial Analyst':  'expenses',
};

const ALL_MENU_ITEMS = [
  { id: 'dashboard',   label: 'Dashboard',       icon: LayoutDashboard },
  { id: 'vehicles',    label: 'Fleet',            icon: Truck },
  { id: 'drivers',     label: 'Drivers',          icon: Users },
  { id: 'trips',       label: 'Trips',            icon: Route },
  { id: 'maintenance', label: 'Maintenance',      icon: Wrench },
  { id: 'expenses',    label: 'Fuel & Expenses',  icon: Banknote },
  { id: 'reports',     label: 'Analytics',        icon: BarChart3 },
];

export const Sidebar = ({ currentTab, setTab }) => {
  const { user, logout } = useAuth();

  const allowedTabs = ROLE_PERMISSIONS[user?.role] || ['dashboard'];
  const menuItems   = ALL_MENU_ITEMS.filter(item => allowedTabs.includes(item.id));

  // Role accent colors for the badge
  const ROLE_COLORS = {
    'Fleet Manager':     'bg-[#92400e]/20 text-[#f59e0b] border-[#92400e]/40',
    'Dispatcher':        'bg-blue-950/30 text-blue-400 border-blue-500/30',
    'Safety Officer':    'bg-emerald-950/30 text-emerald-400 border-emerald-500/30',
    'Financial Analyst': 'bg-purple-950/30 text-purple-400 border-purple-500/30',
  };

  const roleColor  = ROLE_COLORS[user?.role] || 'bg-slate-900 text-slate-400 border-slate-700';
  const initials   = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : '?';

  return (
    <aside className="w-64 border-r border-slate-800 bg-[#0e111a] flex flex-col h-screen sticky top-0 shrink-0 z-20">
      
      {/* Brand Header */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-800/50">
        <i className="fa-solid fa-truck-fast text-[#92400e] text-lg" />
        <span className="text-lg font-bold text-white">TransitOps</span>
      </div>

      {/* User badge */}
      <div className="px-4 py-4 border-b border-slate-800/30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#92400e]/80 flex items-center justify-center font-extrabold text-white text-xs select-none shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-white truncate">{user?.name}</div>
            <span className={`inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border mt-0.5 ${roleColor}`}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Menu Links */}
      <ul className="flex-grow p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                  isActive
                    ? 'border border-[#92400e]/50 bg-[#92400e]/5 text-[#f59e0b]'
                    : 'text-slate-400 hover:bg-slate-800/20 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Role access info label */}
      <div className="px-4 pb-2">
        <div className="text-[9px] font-bold text-slate-600 uppercase tracking-widest text-center px-2">
          Access scoped to role
        </div>
      </div>

      {/* Logout */}
      <div className="p-4 border-t border-slate-800/50">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold bg-red-950/20 hover:bg-red-900/40 text-red-400 border border-red-900/30 hover:border-red-800/50 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;
