import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, ChevronDown, Smartphone, X } from 'lucide-react';
import { SafeBrandLogo } from './BrandLogos';
import { categoryConfigs, type Category } from '../lib/constants';
import { translations } from '../lib/translations';
import { brands, getCategoryCode } from '../data';
import type { Brand, PhoneModel } from '../data';

export function CompatibilityFlowScreen({ 
  category, 
  brand, 
  model, 
  allPhoneModels = [],
  onSelectBrand, 
  onSelectModel, 
  onSelectModelDirect,
  onShowResults, 
  onBack 
}: any) {
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';
  const t = translations[language];
  const config = categoryConfigs[category as Category] || categoryConfigs.LCD;
  const isAr = language === 'ar';

  const [directQuery, setDirectQuery] = useState('');

  const matchingDirectModels = directQuery.trim().length >= 2
    ? allPhoneModels.filter((m: PhoneModel) => {
        const q = directQuery.toLowerCase().trim();
        const mName = (m.modelName || '').toLowerCase();
        const alt = (m.alternativeNames || '').toLowerCase();
        const brandObj = brands.find((b: Brand) => b.id === m.brandId);
        const bName = brandObj ? brandObj.name.toLowerCase() : '';
        const code = getCategoryCode(m, category).toLowerCase();
        return mName.includes(q) || alt.includes(q) || (bName + ' ' + mName).includes(q) || code.includes(q);
      }).slice(0, 8)
    : [];

  const currentCategoryDesc = () => {
    switch(category) {
      case 'LCD': return language === 'ar' ? 'شاشات الـ LCD' : 'LCD screens';
      case 'IC': return language === 'ar' ? 'قطع الـ IC وأي سيهات الباور' : 'IC power chips';
      case 'SCREEN_PROTECTOR': return language === 'ar' ? 'واقيات شاشة وعناوين زجاجية' : 'glass screen covers';
      case 'BATTERY': return language === 'ar' ? 'البطاريات البديلة القابلة للاستبدال' : 'interchangeable batteries';
      default: return language === 'ar' ? 'الأجزاء المتطابقة' : 'hardware parts';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4 font-sans"
    >
      <div className="flex items-center gap-4 text-white">
        <button onClick={onBack} className="p-2 hover:bg-slate-teal/60 rounded-full transition-colors border border-midnight-teal shrink-0 cursor-pointer">
          <ArrowLeft size={20} className="rtl:rotate-180" />
        </button>
        <div className="flex-1 text-center pr-8 pl-8">
          <h2 className="text-lg font-bold text-cyber-cyan">{language === 'ar' ? (category === 'LCD' ? t.lcdTitle : category === 'IC' ? t.icTitle : category === 'SCREEN_PROTECTOR' ? t.spTitle : t.batteryTitle) : config.title}</h2>
          <p className="text-[10px] text-gray-green">{language === 'ar' ? (category === 'LCD' ? t.lcdDesc : category === 'IC' ? t.icDesc : category === 'SCREEN_PROTECTOR' ? t.spDesc : t.batteryDesc) : config.subtitle}</p>
        </div>
      </div>

      <div className="bg-slate-teal rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.25)] space-y-5 mt-4 border border-midnight-teal">
        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-slate-100">{t.selectModelTitle}</h3>
          <p className="text-xs text-gray-green font-medium">
            {language === 'ar' ? `البحث والمطابقة لـ ${currentCategoryDesc()}` : `Find matching ${currentCategoryDesc()}`}
          </p>
        </div>

        {/* Quick Direct Model Search Box */}
        <div className="bg-obsidian/70 p-3.5 rounded-2xl border border-midnight-teal space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-cyber-cyan uppercase tracking-wider flex items-center gap-1">
              <Search size={12} />
              {isAr ? 'بحث سريع عن الموديل مباشرة (بدون اختيار الشركة)' : 'Quick direct model search (any brand)'}
            </span>
          </div>
          <div className="relative">
            <input 
              type="search"
              inputMode="search"
              aria-label={isAr ? 'بحث سريع عن الموديل' : 'Quick model search'}
              placeholder={isAr ? 'اكتب اسم الموديل (مثال: A12, Note 10, Redmi, Y20)...' : 'Type model name (e.g. A12, Note 10, Redmi)...'}
              value={directQuery}
              onChange={(e) => setDirectQuery(e.target.value)}
              className={`w-full bg-slate-teal/80 border border-midnight-teal rounded-xl py-3 min-h-[48px] ${isAr ? 'pr-10 pl-12 text-right' : 'pl-10 pr-12 text-left'} text-slate-100 placeholder-gray-green text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-cyber-cyan/60 focus:border-cyber-cyan/60`}
            />
            <Search size={16} aria-hidden="true" className={`absolute ${isAr ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-green pointer-events-none`} />
            {directQuery && (
              <button 
                type="button"
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                onClick={() => setDirectQuery('')}
                className={`absolute ${isAr ? 'left-1.5' : 'right-1.5'} top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-400 hover:text-white rounded-full hover:bg-white/5 cursor-pointer active:scale-95 transition-all`}
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Direct Matching Results Dropdown */}
          {matchingDirectModels.length > 0 && (
            <div className="mt-2 divide-y divide-midnight-teal/40 bg-obsidian rounded-xl border border-midnight-teal/80 max-h-48 overflow-y-auto custom-scrollbar">
              {matchingDirectModels.map((m: PhoneModel) => {
                const mBrand = brands.find((b: Brand) => b.id === m.brandId);
                const partCode = getCategoryCode(m, category);
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      if (onSelectModelDirect && mBrand) {
                        onSelectModelDirect(m, mBrand);
                      } else {
                        onSelectBrand && onSelectBrand();
                      }
                    }}
                    className="w-full p-2.5 hover:bg-slate-teal flex items-center justify-between text-right rtl:text-right ltr:text-left transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SafeBrandLogo brand={mBrand} className="w-5 h-5 rounded object-contain shrink-0" textClassName="text-[8px] font-black" />
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-slate-100 group-hover:text-cyber-cyan truncate">
                          {m.modelName}
                        </span>
                        <span className="text-[9px] text-gray-green font-mono">
                          {mBrand?.name}
                        </span>
                      </div>
                    </div>
                    {partCode && (
                      <span className="font-mono text-[9.5px] bg-cyber-cyan/15 border border-cyber-cyan/25 text-cyber-cyan px-2 py-0.5 rounded-lg shrink-0">
                        {partCode}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-midnight-teal/50"></div>
          <span className="flex-shrink mx-3 text-[10px] text-gray-green font-bold uppercase tracking-wider">
            {isAr ? 'أو اختر عبر القائمة التقليدية' : 'Or choose via classic selectors'}
          </span>
          <div className="flex-grow border-t border-midnight-teal/50"></div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1 rtl:text-right ltr:text-left">
            <span className="text-xs font-bold text-gray-green">{t.brandRef}</span>
            <button 
              onClick={onSelectBrand}
              className="w-full flex items-center justify-between p-3.5 bg-obsidian border border-midnight-teal rounded-xl hover:bg-midnight-teal/40 transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <SafeBrandLogo brand={brand} className="w-5 h-5 rounded-md object-contain shrink-0" textClassName="text-[8px] font-black text-cyber-cyan" />
                <span className={brand ? 'font-bold text-slate-100' : 'text-gray-green italic text-sm'}>
                  {brand?.name || t.selectBrandPlaceholder}
                </span>
              </div>
              <ChevronDown size={18} className="text-gray-green group-hover:text-cyber-cyan transition-colors shrink-0" />
            </button>
          </div>

          <div className="space-y-1 rtl:text-right ltr:text-left">
            <span className="text-xs font-bold text-gray-green">{t.modelRef}</span>
            <button 
              onClick={brand ? onSelectModel : undefined}
              className={`w-full flex items-center justify-between p-3.5 bg-obsidian border border-midnight-teal rounded-xl hover:bg-midnight-teal/40 transition-colors group cursor-pointer ${!brand ? 'opacity-40 pointer-events-none' : ''}`}
            >
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-cyber-cyan" />
                <span className={model ? 'font-bold text-slate-100' : 'text-gray-green italic text-sm'}>
                  {model?.modelName || t.selectModelPlaceholder}
                </span>
              </div>
              <ChevronDown size={18} className="text-gray-green group-hover:text-cyber-cyan transition-colors shrink-0" />
            </button>
          </div>
        </div>

        {model && (
          <motion.button
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={onShowResults}
            className="w-full py-4 bg-gradient-to-r from-cyber-cyan to-cyan-500 text-obsidian font-black rounded-xl shadow-lg active:scale-95 hover:brightness-110 transition-all text-sm tracking-wide uppercase cursor-pointer"
          >
            {t.executeCompatibilityCheck}
          </motion.button>
        )}
      </div>

      <div className="flex flex-col items-center justify-center p-6 text-center text-gray-green space-y-3">
        {!model ? (
          <>
            <div className="w-14 h-14 bg-slate-teal rounded-full shadow-md border border-midnight-teal flex items-center justify-center">
              <Smartphone size={24} className="text-cyber-cyan" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-200">{language === 'ar' ? 'حدد تفاصيل الهاتف' : 'Select a phone model'}</h4>
              <p className="text-xs text-gray-green leading-relaxed max-w-[250px] mx-auto text-center font-medium">
                {language === 'ar' 
                  ? `اختر الماركة أو ابحث بكتابة 3 أحرف من الموديل مباشرة لعرض القطع والأجزاء البديلة المتطابقة بالكامل.`
                  : `Choose brand or type 3 characters of any model to see compatible hardware components instantly.`}
              </p>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3 bg-cyber-cyan/10 border border-cyber-cyan/20 p-4 rounded-xl shadow-sm">
            <div className="w-8 h-8 bg-cyber-cyan text-obsidian rounded-lg flex items-center justify-center shrink-0">
              <Search size={18} />
            </div>
            <div className="rtl:text-right ltr:text-left">
              <h4 className="text-xs font-bold text-cyber-cyan uppercase font-sans">{t.analysisReady}</h4>
              <p className="text-[10px] text-slate-200 mt-0.5">{t.analysisReadyDesc} {model.modelName}</p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
