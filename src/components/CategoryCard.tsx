// Home-screen category shortcut card (icon + title + description + chevron).
import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';

export function CategoryCard({ icon, title, desc, onClick, iconBg }: any) {
  return (
    <motion.button 
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 bg-slate-teal rounded-[20px] shadow-[0_4px_15px_rgba(0,0,0,0.2)] border border-midnight-teal hover:border-cyber-cyan/40 rtl:text-right ltr:text-left group transition-all cursor-pointer font-sans"
    >
      <div className={`p-3 ${iconBg} rounded-[15px] shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 flex items-center justify-between min-w-0">
        <div className="min-w-0 flex-1 pr-2 pl-2">
          <h3 className="font-bold text-slate-100 group-hover:text-cyber-cyan transition-colors text-base tracking-tight truncate">{title}</h3>
          <p className="text-xs text-gray-green leading-tight truncate">{desc}</p>
        </div>
        <ChevronRight size={20} className="text-gray-green group-hover:text-cyber-cyan transition-colors shrink-0 rtl:rotate-180" />
      </div>
    </motion.button>
  );
}
