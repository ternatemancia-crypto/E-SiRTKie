
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { NavItemType, UserRole } from '../types';
import { ChartBarIcon, LogoutIcon } from './icons';
import { NAV_ITEMS, LOGO_URL } from '../constants';

interface SidebarProps {
  activeItem: string;
  setActiveItem: (item: string) => void;
  isSidebarOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeItem, setActiveItem, isSidebarOpen }) => {
  const { user, logout } = useAuth();
  const [imgError, setImgError] = useState(false);

  const visibleNavItems = user?.role === UserRole.RT 
    ? NAV_ITEMS 
    : NAV_ITEMS.filter(item => item.name !== 'Pengaturan');

  return (
    <aside className={`fixed top-0 left-0 z-40 w-72 h-screen transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 bg-[#0f172a] flex flex-col shadow-2xl`}>
      <div className="flex items-center px-8 h-24 mb-2">
        <div className="flex items-center space-x-3">
            {/* Logo Area - Clean Background */}
            <div className="w-12 h-12 flex items-center justify-center overflow-hidden">
                {LOGO_URL && !imgError ? (
                  <img 
                    src={LOGO_URL} 
                    alt="Logo SiRTKie" 
                    className="w-full h-full object-contain" 
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <ChartBarIcon className="w-7 h-7 text-orange-600" />
                )}
            </div>
            <div>
                <span className="text-xl font-black text-white tracking-tighter leading-none">SiRTKie</span>
                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-0.5">Smart Admin</p>
            </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-0.5 overflow-y-auto no-scrollbar">
        <p className="px-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.25em] mb-3 mt-2">Main Dashboard</p>
        {visibleNavItems.map((item) => (
          <a
            key={item.name}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setActiveItem(item.name);
            }}
            className={`flex items-center px-4 py-2.5 text-[11px] font-black rounded-2xl transition-all duration-300 group ${
              activeItem === item.name
                ? 'bg-orange-600 text-white shadow-xl shadow-orange-900/40 translate-x-1'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <item.icon className={`w-5 h-5 mr-3 transition-transform duration-300 group-hover:scale-110 ${activeItem === item.name ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="tracking-widest uppercase">{item.name}</span>
          </a>
        ))}
      </nav>

      <div className="p-4 m-4 rounded-[2rem] bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm">
        <div className="flex items-center">
          <div className="relative">
              <img
                className="w-10 h-10 rounded-2xl border-2 border-slate-700 object-cover shadow-lg"
                src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${user?.name}&background=ea580c&color=fff&bold=true`}
                alt="User Avatar"
              />
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-[#0f172a] rounded-full shadow-sm"></div>
          </div>
          <div className="ml-3 min-w-0 flex-1">
            <p className="text-xs font-black text-white truncate uppercase tracking-tighter">{user?.name}</p>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{user?.role}</p>
          </div>
          <button 
            onClick={logout} 
            className="p-2.5 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all active:scale-90"
            title="Keluar Aplikasi"
          >
            <LogoutIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
