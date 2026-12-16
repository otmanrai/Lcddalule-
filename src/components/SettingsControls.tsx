// Settings row controls: switch toggle (RTL-aware) and navigation item.
import React from 'react';
import { ChevronRight } from 'lucide-react';

export function SettingsToggle({ icon, title, desc, value, onChange }: any) {
  return (
    <div className="flex items-center gap-4 p-5">
      <div className="w-10 h-10 bg-obsidian border border-midnight-teal text-cyber-cyan rounded-xl flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 rtl:text-right ltr:text-left min-w-0">
        <h4 className="text-sm font-bold text-[var(--app-ink)] truncate">{title}</h4>
        {desc && <p className="text-[10px] text-gray-green leading-tight block truncate">{desc}</p>}
      </div>
      <button 
        onClick={() => onChange(!value)}
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={title}
        className={`w-12 h-7 min-w-[48px] min-h-[28px] rounded-full relative transition-colors shrink-0 cursor-pointer active:scale-95 ${value ? 'bg-cyber-cyan glow-cyan-sm' : 'bg-midnight-teal'}`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -translate-y-1/2 start-[3px] w-5 h-5 bg-white rounded-full shadow-sm pointer-events-none transition-transform duration-200 ease-out ${value ? 'translate-x-[22px] rtl:-translate-x-[22px]' : 'translate-x-0'}`}
        />
      </button>
    </div>
  );
}

export function SettingsItem({ icon, title, desc, onClick }: any) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-4 p-5 hover:bg-obsidian/45 transition-colors border-b border-midnight-teal/20 text-right">
      <div className="w-10 h-10 bg-obsidian border border-midnight-teal text-cyber-cyan rounded-xl flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 text-right min-w-0">
        <h4 className="text-sm font-bold text-[var(--app-ink)] truncate">{title}</h4>
        <p className="text-[10px] text-gray-green tracking-tight truncate">{desc}</p>
      </div>
      <ChevronRight size={16} className="text-gray-green shrink-0" />
    </button>
  );
}
