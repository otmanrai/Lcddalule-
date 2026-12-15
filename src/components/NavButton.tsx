// Bottom-navigation button (accessible: aria-label + aria-current, 48px tap target).
import React from 'react';

export function NavButton({ icon, active, label, onClick }: { icon: React.ReactNode, active: boolean, label: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`relative flex flex-col items-center justify-center px-2 py-2.5 min-h-[48px] min-w-[56px] rounded-2xl transition-all duration-200 cursor-pointer active:scale-95 ${
        active 
          ? 'bg-cyber-cyan/15 text-cyber-cyan glow-cyan-sm font-bold' 
          : 'text-gray-green hover:text-slate-100 hover:bg-white/5'
      }`}
    >
      {active && (
        <span aria-hidden="true" className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-cyber-cyan" />
      )}
      <div className={`transition-transform duration-200 ${active ? 'scale-110' : ''}`} aria-hidden="true">
        {icon}
      </div>
      <span className="text-[10px] font-black mt-1 tracking-tight leading-none whitespace-nowrap" aria-hidden="true">{label}</span>
    </button>
  );
}
