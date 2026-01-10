
import React from 'react';
import { MenuIcon } from './icons';

interface HeaderProps {
    pageTitle: string;
    onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ pageTitle, onMenuClick }) => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
    const dateStr = today.toLocaleDateString('id-ID', options);

    return (
        <header className="sticky top-0 z-30 px-4 py-4 md:px-8 md:py-6 glass-card border-b border-slate-200/50 flex items-center justify-between">
            <div className="flex items-center">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden text-slate-600 hover:text-slate-900 mr-4 p-2 rounded-xl hover:bg-slate-100 transition-all"
                    aria-label="Open sidebar"
                >
                    <MenuIcon className="h-6 w-6" />
                </button>
                <div>
                    <p className="text-[10px] font-bold text-orange-600 uppercase tracking-[0.2em] mb-0.5">{dateStr}</p>
                    <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">{pageTitle}</h1>
                </div>
            </div>
            
            <div className="hidden sm:flex items-center space-x-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sistem Aktif</span>
            </div>
        </header>
    );
};

export default Header;
