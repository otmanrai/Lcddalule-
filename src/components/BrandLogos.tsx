// Brand logo components with graceful letter fallback when an icon fails to load.
import React, { useState, useEffect } from 'react';
import { Smartphone } from 'lucide-react';
import type { Brand } from '../data';

export function BrandLogo({ brand, textClassName = "font-black text-sm" }: { brand: Brand; textClassName?: string }) {
  const [logoFailed, setLogoFailed] = useState(false);
  
  const getBrandColorStyles = (brandName: string) => {
    const name = brandName.toLowerCase();
    if (name.includes('samsung')) return 'bg-blue-950/20 text-blue-300 border-blue-500/20';
    if (name.includes('apple')) return 'bg-slate-900 border-midnight-teal text-slate-100';
    if (name.includes('huawei')) return 'bg-rose-950/20 text-rose-300 border-rose-500/20';
    if (name.includes('xiaomi')) return 'bg-orange-950/20 text-orange-300 border-orange-500/20';
    if (name.includes('oppo')) return 'bg-emerald-950/20 text-emerald-300 border-emerald-500/20';
    if (name.includes('vivo')) return 'bg-sky-950/20 text-sky-300 border-sky-500/20';
    if (name.includes('realme')) return 'bg-amber-950/20 text-amber-300 border-amber-500/20';
    if (name.includes('honor')) return 'bg-purple-950/20 text-purple-300 border-purple-500/20';
    return 'bg-slate-950/20 text-slate-300 border-midnight-teal';
  };

  const initial = brand.name.charAt(0).toUpperCase();

  return (
    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border shadow-sm transition-all overflow-hidden p-1.5 shrink-0 group-hover:scale-105 group-hover:shadow-md ${getBrandColorStyles(brand.name)}`}>
      {brand.logoUrl && !logoFailed ? (
        <img 
          src={brand.logoUrl} 
          className="w-full h-full object-contain" 
          alt="" 
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)} 
        />
      ) : (
        <span className={textClassName}>{initial}</span>
      )}
    </div>
  );
}

export function SafeBrandLogo({ brand, className = "w-5 h-5 rounded object-contain grayscale opacity-50 shrink-0", textClassName = "text-[9px] font-black" }: { brand: Brand | undefined; className?: string; textClassName?: string }) {
  const [logoFailed, setLogoFailed] = useState(false);
  
  useEffect(() => {
    setLogoFailed(false);
  }, [brand?.id]);

  if (!brand) {
    return <Smartphone className={className.split(' ').filter(c => c.startsWith('w-') || c.startsWith('h-') || c.includes('shrink')).join(' ') + " text-sky-500"} />;
  }

  const getBrandColorStyles = (brandName: string) => {
    const name = brandName.toLowerCase();
    if (name.includes('samsung')) return 'bg-blue-50 text-blue-600 border-blue-100';
    if (name.includes('apple')) return 'bg-slate-50 text-slate-800 border-slate-200';
    if (name.includes('huawei')) return 'bg-rose-50 text-rose-600 border-rose-100';
    if (name.includes('xiaomi')) return 'bg-orange-50 text-orange-600 border-orange-100';
    if (name.includes('oppo')) return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    if (name.includes('vivo')) return 'bg-sky-50 text-sky-600 border-sky-100';
    if (name.includes('realme')) return 'bg-amber-50 text-amber-600 border-amber-200';
    if (name.includes('honor')) return 'bg-purple-50 text-purple-600 border-purple-100';
    return 'bg-slate-50 text-slate-600 border-slate-100';
  };

  const initial = brand.name.charAt(0).toUpperCase();

  return (
    <div className={`flex items-center justify-center border rounded font-black shrink-0 ${className} ${getBrandColorStyles(brand.name)}`}>
      {brand.logoUrl && !logoFailed ? (
        <img 
          src={brand.logoUrl} 
          className="w-[90%] h-[90%] object-contain rounded-sm" 
          alt={brand.name} 
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)} 
        />
      ) : (
        <span className={textClassName}>{initial}</span>
      )}
    </div>
  );
}
