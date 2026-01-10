
import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  details?: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, details, icon: Icon }) => {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-[2rem] shadow-xl shadow-blue-900/30 border border-white/50 transition-all hover:-translate-y-2 hover:shadow-2xl active:scale-[0.97] group">
      <div className="flex justify-between items-start mb-4 sm:mb-6">
        <div className="p-3 sm:p-4 rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
          <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
        {details && (
            <span className="text-[9px] sm:text-[10px] font-black text-blue-700 bg-blue-50/50 px-2.5 py-1 rounded-full uppercase tracking-tighter border border-blue-100">
                {details}
            </span>
        )}
      </div>
      <div className="px-1">
        <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 sm:mb-2">{title}</p>
        <p className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tighter leading-none">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
