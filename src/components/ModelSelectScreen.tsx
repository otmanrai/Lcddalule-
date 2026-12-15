import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, Smartphone, ChevronRight, X } from 'lucide-react';
import { modelImage } from '../lib/modelImage';
import { translations } from '../lib/translations';
import { getCategoryCode, formatDisplayCode } from '../data';
import type { Brand, PhoneModel } from '../data';
import type { Category } from '../lib/constants';

export function ModelSelectScreen({ brand, allPhoneModels, searchQuery, setSearchQuery, category, onSelect, onBack }: { brand: Brand | null, allPhoneModels: PhoneModel[], searchQuery: string, setSearchQuery: (q: string) => void, category: Category, onSelect: (model: PhoneModel) => void, onBack: () => void }) {
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';
  const t = translations[language];
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string>('');
  
  const filteredModels = allPhoneModels
    .filter((m) => m.brandId === brand?.id)
    .filter((m) => m.modelName.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6 font-sans"
    >
      <div className="flex items-center justify-between text-white pb-2 border-b border-midnight-teal/65">
        <button onClick={onBack} className="p-2 hover:bg-slate-teal/60 rounded-full transition-colors border border-midnight-teal shrink-0 cursor-pointer">
          <ArrowLeft size={24} className="rtl:rotate-180" />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-bold text-cyber-cyan font-display">{brand?.name} {language === 'ar' ? 'موديلات' : 'Models'}</h2>
          <p className="text-xs text-gray-green">{t.selectModelTitle}</p>
        </div>
        <div className="w-10 shrink-0" />
      </div>

      <div className="relative mt-4 shrink-0 font-sans">
        <Search className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-green pointer-events-none`} size={18} aria-hidden="true" />
        <input 
          type="search"
          inputMode="search"
          aria-label={language === 'ar' ? `ابحث في موديلات هاتف ${brand?.name || ''}` : `Search ${brand?.name || ''} models`}
          placeholder={language === 'ar' ? `ابحث في موديلات هاتف ${brand?.name}...` : `Search ${brand?.name} models...`}
          className={`w-full bg-obsidian border border-midnight-teal rounded-3xl py-4 min-h-[52px] ${language === 'ar' ? 'pr-12 pl-12' : 'pl-12 pr-12'} text-slate-100 placeholder-gray-green shadow-lg outline-none focus:ring-2 focus:ring-cyber-cyan/60 focus:border-cyber-cyan/65 transition-all text-sm font-sans`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoFocus
        />
        {searchQuery && (
          <button type="button" aria-label={language === 'ar' ? 'مسح البحث' : 'Clear search'} onClick={() => setSearchQuery('')} className={`absolute ${language === 'ar' ? 'left-2' : 'right-2'} top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-gray-green hover:text-white cursor-pointer active:scale-95 transition-all`}>
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="bg-slate-teal rounded-2xl overflow-hidden shadow-2xl border border-midnight-teal max-h-[400px] overflow-y-auto custom-scrollbar">
        <div className="divide-y divide-midnight-teal/30">
          {filteredModels.map((model) => (
            <button
              key={model.id}
              onClick={() => onSelect(model)}
              className="w-full flex items-center justify-between p-5 hover:bg-midnight-teal/40 transition-colors rtl:text-right ltr:text-left group cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                {model.imageUrl ? (
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxImage(modelImage(model));
                      setLightboxTitle(model.modelName);
                    }}
                    className="w-12 h-12 rounded-lg bg-obsidian shrink-0 border border-midnight-teal flex items-center justify-center overflow-hidden cursor-pointer hover:border-cyber-cyan/60 transition-all active:scale-95 shadow-md"
                    title={language === 'ar' ? 'عرض الصورة بالحجم الكامل' : 'View full image'}
                  >
                    <img src={modelImage(model)} className="w-full h-full object-contain p-0.5" alt={model.modelName} loading="lazy" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-obsidian flex items-center justify-center border border-midnight-teal text-gray-green shrink-0">
                    <Smartphone size={24} className="stroke-[1.5]" />
                  </div>
                )}
                <div className="flex flex-col min-w-0 text-right ltr:text-left">
                  <span className="font-bold text-slate-100 group-hover:text-cyber-cyan transition-colors text-sm tracking-tight truncate">{model.modelName}</span>
                  <span className="font-mono text-[9px] text-cyber-cyan bg-cyber-cyan/15 border border-cyber-cyan/25 px-1.5 py-0.5 rounded mt-1 self-start inline-block uppercase tracking-wider">
                    {formatDisplayCode(getCategoryCode(model, category), language)}
                  </span>
                </div>
              </div>
              <div className="p-1.5 bg-obsidian border border-midnight-teal rounded-lg group-hover:bg-cyber-cyan/15 group-hover:text-cyber-cyan transition-colors shrink-0">
                <ChevronRight size={16} className="text-gray-green rtl:rotate-180" />
              </div>
            </button>
          ))}
        </div>
        {filteredModels.length === 0 && (
          <div className="p-12 text-center text-gray-green text-xs italic font-sans">
            {language === 'ar' ? 'لم نجد موديلات مطابقة لهذا الماركة حالياً.' : 'No matching models for this brand.'}
          </div>
        )}
      </div>

      {/* Lightbox / Full Screen Image Preview Modal */}
      {lightboxImage && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
          className="fixed inset-0 bg-black/95 z-[200] flex flex-col items-center justify-center p-4 select-none backdrop-blur-md"
        >
          {/* Close button top right */}
          <div className="absolute top-4 right-4 z-[210]">
            <button 
              onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
              className="bg-obsidian/80 border border-midnight-teal text-white p-3 rounded-full hover:bg-rose-600 hover:border-rose-500 transition-colors cursor-pointer"
            >
              <X size={24} />
            </button>
          </div>

          <motion.div 
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-full max-h-[85vh] flex flex-col items-center justify-center bg-obsidian border border-midnight-teal/40 rounded-3xl p-3 shadow-2xl overflow-hidden"
          >
            <img 
              src={lightboxImage} 
              alt={lightboxTitle} 
              className="max-w-[90vw] max-h-[70vh] rounded-2xl object-contain select-none"
              referrerPolicy="no-referrer"
            />
            <div className="mt-4 text-center px-4 mb-2">
              <h3 className="text-base font-extrabold text-cyber-cyan">{lightboxTitle}</h3>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
