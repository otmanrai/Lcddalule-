import React from 'react';
import { motion } from 'motion/react';
import { Search, Smartphone, ChevronRight, X } from 'lucide-react';
import { BrandLogo, SafeBrandLogo } from './BrandLogos';
import { translations } from '../lib/translations';
import { brands, getCategoryCode } from '../data';
import type { Brand, PhoneModel } from '../data';
import type { Category } from '../lib/constants';

export function BrandSelectScreen({ 
  searchQuery, 
  setSearchQuery, 
  allPhoneModels = [], 
  category = 'LCD',
  onSelect, 
  onSelectModelDirect,
  onBack 
}: { 
  searchQuery: string; 
  setSearchQuery: (q: string) => void; 
  allPhoneModels?: PhoneModel[];
  category?: Category;
  onSelect: (brand: Brand) => void; 
  onSelectModelDirect?: (model: PhoneModel, brand: Brand) => void;
  onBack: () => void; 
}) {
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';
  const t = translations[language];
  const isAr = language === 'ar';

  const cleanQuery = searchQuery.trim().toLowerCase();

  const filteredBrands = brands.filter(b => 
    b.name.toLowerCase().includes(cleanQuery)
  );

  // Search models across ALL brands (e.g. typing 3 letters like A12, Redmi, Note, Pro, etc.)
  const matchingModels = cleanQuery.length >= 1
    ? allPhoneModels.filter((m: PhoneModel) => {
        const modelName = (m.modelName || '').toLowerCase();
        const altNames = (m.alternativeNames || '').toLowerCase();
        const brandObj = brands.find((b: Brand) => b.id === m.brandId);
        const brandName = brandObj ? brandObj.name.toLowerCase() : '';
        const code = getCategoryCode(m, category).toLowerCase();

        return modelName.includes(cleanQuery) || 
               altNames.includes(cleanQuery) || 
               (brandName + ' ' + modelName).includes(cleanQuery) ||
               code.includes(cleanQuery);
      })
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="bg-slate-teal border border-midnight-teal border-b-none rounded-t-[40px] shadow-2xl h-[85dvh] flex flex-col overflow-hidden pb-10 font-sans"
    >
      {/* Drag handle */}
      <div className="flex justify-center py-4 shrink-0">
        <div className="w-10 h-1.5 bg-midnight-teal/60 rounded-full" />
      </div>

      <div className="px-6 flex flex-col space-y-4 flex-1 overflow-hidden">
        {/* Title Aligned */}
        <div className="flex justify-between items-center shrink-0">
          <button type="button" aria-label={isAr ? 'إغلاق' : 'Close'} onClick={onBack} className="-ms-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-gray-green hover:text-white hover:bg-white/5 shrink-0 cursor-pointer active:scale-95 transition-all">
            <X size={24} aria-hidden="true" />
          </button>
          <div className="text-center flex-1">
            <h2 className="text-xl font-extrabold text-slate-100 font-display">{t.selectBrandTitle}</h2>
            <p className="text-[10.5px] text-cyber-cyan font-bold">
              {isAr ? 'أو اكتب 3 أحرف من الموديل للبحث المباشر بدون اختيار الشركة' : 'Or type 3 letters to search model directly across all brands'}
            </p>
          </div>
          <div className="w-8 shrink-0" />
        </div>

        {/* Search Bar */}
        <div className="relative shrink-0">
          <input 
            type="search"
            inputMode="search"
            aria-label={isAr ? 'ابحث عن الماركة أو الموديل' : 'Search brand or model'}
            placeholder={isAr ? 'ابحث عن الماركة أو موديل الهاتف مباشرة (مثال: A12, Note, Redmi)...' : 'Search brand or phone model directly (e.g. A12, Note, Redmi)...'}
            className={`w-full bg-obsidian border border-midnight-teal text-slate-100 placeholder-gray-green rounded-full py-4 min-h-[52px] ${isAr ? 'pr-12 pl-12' : 'pl-12 pr-12'} outline-none focus:ring-2 focus:ring-cyber-cyan/60 focus:border-cyber-cyan/65 text-sm font-semibold transition-all font-sans`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          <div className={`absolute ${isAr ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-cyber-cyan pointer-events-none`} aria-hidden="true">
            <Search size={19} />
          </div>
          {searchQuery && (
            <button 
              type="button"
              aria-label={isAr ? 'مسح البحث' : 'Clear search'}
              onClick={() => setSearchQuery('')}
              className={`absolute ${isAr ? 'left-2' : 'right-2'} top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-teal rounded-full text-gray-300 hover:text-white cursor-pointer active:scale-95 transition-all`}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Informational helper banner when query is empty */}
        {!cleanQuery && (
          <div className="bg-obsidian/60 border border-midnight-teal/80 rounded-2xl p-3 flex items-center gap-3 shrink-0 text-right rtl:text-right ltr:text-left">
            <div className="w-8 h-8 rounded-xl bg-cyber-cyan/15 text-cyber-cyan flex items-center justify-center shrink-0">
              <Smartphone size={16} />
            </div>
            <p className="text-[11px] text-gray-300 leading-snug">
              {isAr 
                ? '💡 ميزة البحث المباشر: يمكنك كتابة أي 3 أحرف من موديل هاتفك في خانة البحث أعلاه لعرض الموديلات فوراً بدون اختيار الشركة المصنعة.' 
                : '💡 Direct Search: Type 3 letters of your phone model above to view matching models instantly without selecting brand first.'}
            </p>
          </div>
        )}

        {/* Content List: Direct Models & Brands */}
        <div className="flex-1 overflow-y-auto custom-scrollbar -mx-2 px-2 pb-10 space-y-5">
          
          {/* Section 1: DIRECT MATCHING MODELS (Shown when user types query) */}
          {matchingModels.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-black text-cyber-cyan flex items-center gap-1.5">
                  <Smartphone size={14} />
                  {isAr ? 'موديلات الهواتف المتطابقة (اختيار مباشر)' : 'Matching Phone Models (Direct Selection)'}
                </span>
                <span className="text-[10px] font-mono font-bold bg-cyber-cyan/20 text-cyber-cyan px-2 py-0.5 rounded-full border border-cyber-cyan/30">
                  {matchingModels.length} {isAr ? 'موديل' : 'models'}
                </span>
              </div>

              <div className="divide-y divide-midnight-teal/40 bg-obsidian/80 rounded-2xl border border-midnight-teal overflow-hidden" dir={isAr ? 'rtl' : 'ltr'}>
                {matchingModels.map((model) => {
                  const brandObj = brands.find((b: Brand) => b.id === model.brandId);
                  const partCode = getCategoryCode(model, category);
                  return (
                    <button
                      key={model.id}
                      onClick={() => {
                        if (onSelectModelDirect && brandObj) {
                          onSelectModelDirect(model, brandObj);
                        } else if (brandObj) {
                          onSelect(brandObj);
                        }
                      }}
                      className="w-full flex items-center justify-between p-3.5 hover:bg-slate-teal/80 transition-colors text-right rtl:text-right ltr:text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Brand Badge */}
                        <div className="shrink-0 flex items-center justify-center">
                          <SafeBrandLogo brand={brandObj} className="w-8 h-8 rounded-xl object-contain shrink-0 border border-midnight-teal" textClassName="text-[9px] font-black" />
                        </div>
                        
                        <div className="flex flex-col min-w-0 text-right rtl:text-right ltr:text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-tight">
                              {brandObj?.name}
                            </span>
                          </div>
                          <span className="font-extrabold text-slate-100 group-hover:text-cyber-cyan text-sm tracking-tight truncate">
                            {model.modelName}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {partCode && (
                          <span className="font-mono text-[10px] bg-cyber-cyan/15 border border-cyber-cyan/25 text-cyber-cyan px-2.5 py-1 rounded-lg font-black">
                            {partCode}
                          </span>
                        )}
                        <div className="w-7 h-7 rounded-full bg-slate-teal border border-midnight-teal flex items-center justify-center text-gray-green group-hover:bg-cyber-cyan group-hover:text-obsidian transition-all">
                          <ChevronRight size={14} className={isAr ? 'rotate-180' : ''} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 2: BRANDS LIST */}
          <div className="space-y-2">
            {matchingModels.length > 0 && (
              <div className="px-2 pt-2">
                <span className="text-xs font-black text-gray-300">
                  {isAr ? 'الشركات المصنعة (الماركات)' : 'Phone Brands'}
                </span>
              </div>
            )}

            <div className="divide-y divide-midnight-teal/30" dir={isAr ? 'rtl' : 'ltr'}>
              {filteredBrands.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => onSelect(brand)}
                  className="w-full flex items-center justify-between py-3.5 group hover:bg-midnight-teal/35 rounded-2xl px-3 transition-colors text-right ltr:text-left cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    {/* Beautiful Brand Logo Badge */}
                    <BrandLogo brand={brand} />
                    
                    {/* Brand name */}
                    <div className="flex flex-col text-right ltr:text-left">
                      <span className="font-extrabold text-slate-100 tracking-wider uppercase text-sm group-hover:text-cyber-cyan transition-colors">
                        {brand.name}
                      </span>
                      <span className="text-[10px] text-gray-green font-semibold uppercase tracking-tight">
                        {isAr ? 'استعراض كل موديلات هذه الماركة' : 'Explore all models from this brand'}
                      </span>
                    </div>
                  </div>

                  {/* Arrow indicator */}
                  <div className="w-8 h-8 rounded-full bg-obsidian border border-midnight-teal flex items-center justify-center text-gray-green group-hover:bg-cyber-cyan/10 group-hover:text-cyber-cyan transition-all">
                    <ChevronRight size={16} className={isAr ? 'rotate-180' : ''} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {filteredBrands.length === 0 && matchingModels.length === 0 && (
            <div className="py-16 text-center text-gray-green text-sm font-sans space-y-2">
              <div className="w-12 h-12 rounded-full bg-obsidian border border-midnight-teal mx-auto flex items-center justify-center text-gray-green">
                <Search size={22} />
              </div>
              <p className="font-bold text-slate-200">
                {isAr ? `لم نجد ماركة أو موديلاً مطابقاً لـ "${cleanQuery}"` : `No matching brand or model found for "${cleanQuery}"`}
              </p>
              <p className="text-xs text-gray-400">
                {isAr ? 'تأكد من كتابة اسم الموديل أو جرب البحث الشامل' : 'Check spelling or try using global search'}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
