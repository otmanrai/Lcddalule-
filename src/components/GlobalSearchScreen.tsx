// Global model search with compatibility lookup and AI fallback.
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, Sparkles, Loader2, AlertTriangle, CheckCircle2, Copy, ChevronRight, Smartphone, ChevronDown, X } from 'lucide-react';
import Markdown from 'react-markdown';
import { modelImage } from '../lib/modelImage';
import { getCategoryCode, formatDisplayCode } from '../data';
import type { Category } from '../lib/constants';

export function GlobalSearchScreen({ allPhoneModels, brands, language, t, onViewCompatibility, onExpandModel, onBack, initialQuery, onClearInitialQuery, onOpenAiWithQuery }: any) {
  const [searchWord, setSearchWord] = useState(initialQuery || '');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [aiSearchedQuery, setAiSearchedQuery] = useState<string>('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedAi, setCopiedAi] = useState(false);

  const handleAskAiForMissingModel = async (queryText: string) => {
    if (!queryText || !queryText.trim()) return;
    setAiLoading(true);
    setAiError(null);
    setAiSearchedQuery(queryText.trim());
    try {
      const response = await fetch('/api/ai/search-compatibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText.trim(),
          language: language || 'ar'
        })
      });
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiResult(data.result);
    } catch (err: any) {
      console.error('Error fetching AI compatibility:', err);
      setAiError(
        language === 'ar'
          ? 'تعذر الاتصال بخادم الذكاء الاصطناعي حالياً. يرجى التحقق من الاتصال أو إدخال اسم الموديل بدقة.'
          : 'Could not connect to AI server. Please check connection or try a more specific model name.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setSearchWord(initialQuery);
      if (onClearInitialQuery) {
        onClearInitialQuery();
      }
    }
  }, [initialQuery, onClearInitialQuery]);
  const [activeBrandId, setActiveBrandId] = useState<string>('ALL');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [expandedModelId, setExpandedModelId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string>('');

  // Filter models based on user query + selected filters
  const filteredModels = allPhoneModels.filter((model: any) => {
    // 1. Brand filter
    if (activeBrandId !== 'ALL' && model.brandId !== activeBrandId) {
      return false;
    }

    // 2. Search query split by words, checking raw and formatted fields
    if (searchWord.trim() !== '') {
      const qs = searchWord.toLowerCase().split(/\s+/).filter(Boolean);
      
      const modelName = (model.modelName || '').toLowerCase();
      const brandObj = brands.find((b: any) => b.id === model.brandId);
      const brandName = brandObj ? brandObj.name.toLowerCase() : '';
      
      const lcdRaw = getCategoryCode(model, 'LCD').toLowerCase();
      const icRaw = getCategoryCode(model, 'IC').toLowerCase();
      const batRaw = getCategoryCode(model, 'BATTERY').toLowerCase();
      const spRaw = getCategoryCode(model, 'SCREEN_PROTECTOR').toLowerCase();
      
      const lcdFormatted = (formatDisplayCode(getCategoryCode(model, 'LCD'), 'en') + ' ' + formatDisplayCode(getCategoryCode(model, 'LCD'), 'ar')).toLowerCase();
      const icFormatted = (formatDisplayCode(getCategoryCode(model, 'IC'), 'en') + ' ' + formatDisplayCode(getCategoryCode(model, 'IC'), 'ar')).toLowerCase();
      const batFormatted = (formatDisplayCode(getCategoryCode(model, 'BATTERY'), 'en') + ' ' + formatDisplayCode(getCategoryCode(model, 'BATTERY'), 'ar')).toLowerCase();
      const spFormatted = (formatDisplayCode(getCategoryCode(model, 'SCREEN_PROTECTOR'), 'en') + ' ' + formatDisplayCode(getCategoryCode(model, 'SCREEN_PROTECTOR'), 'ar')).toLowerCase();

      const altNames = (model.alternativeNames || '').toLowerCase();

      // All search parts must match at least one of these fields
      const matchesAllParts = qs.every((part: string) => {
        return modelName.includes(part) || 
               brandName.includes(part) || 
               lcdRaw.includes(part) || 
               icRaw.includes(part) || 
               batRaw.includes(part) || 
               spRaw.includes(part) ||
               lcdFormatted.includes(part) ||
               icFormatted.includes(part) ||
               batFormatted.includes(part) ||
               spFormatted.includes(part) ||
               altNames.includes(part);
      });

      if (!matchesAllParts) return false;
    }

    // 3. Category spec filter (ensure the model actually has a registered code for the selected category)
    if (activeCategory !== 'ALL') {
      const code = getCategoryCode(model, activeCategory);
      if (!code) return false;
    }

    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-5 pb-32 text-right"
    >
      {/* Header */}
      <div className="flex items-center gap-3 text-white">
        <button type="button" aria-label={language === 'ar' ? 'رجوع' : 'Back'} onClick={onBack} className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-slate-teal border border-midnight-teal rounded-full transition-all shrink-0 cursor-pointer active:scale-95">
          <ArrowLeft size={24} className="rtl:rotate-180" aria-hidden="true" />
        </button>
        <div className="flex-1 text-center min-w-0">
          <h2 className="text-xl font-black font-display text-cyber-cyan px-2 truncate">{t.globalSearchTitle}</h2>
        </div>
      </div>

      {/* Modern Search bar */}
      <div className="relative shrink-0">
        <Search className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-green pointer-events-none`} size={20} aria-hidden="true" />
        <input
          type="search"
          inputMode="search"
          aria-label={t.globalSearchTitle}
          value={searchWord}
          onChange={(e) => setSearchWord(e.target.value)}
          placeholder={t.globalSearchPlaceholder}
          className={`w-full bg-slate-teal text-slate-100 rounded-[20px] ${language === 'ar' ? 'pr-12 pl-12' : 'pl-12 pr-12'} py-3.5 min-h-[52px] text-sm font-semibold border border-midnight-teal placeholder-gray-green focus:outline-none focus:ring-2 focus:ring-cyber-cyan/60 focus:border-cyber-cyan/40 transition-all rtl:text-right ltr:text-left`}
        />
        {searchWord && (
          <button 
            type="button"
            aria-label={language === 'ar' ? 'مسح البحث' : 'Clear search'}
            onClick={() => setSearchWord('')}
            className={`absolute ${language === 'ar' ? 'left-2' : 'right-2'} top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center bg-obsidian hover:bg-midnight-teal rounded-full border border-midnight-teal text-gray-green hover:text-white cursor-pointer active:scale-95 transition-all`}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Brand Horizontal Filter */}
      <div className="space-y-1.5 shrink-0">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-black tracking-wider text-gray-green uppercase">
            {language === 'ar' ? 'البحث حسب الماركة' : 'Search by Brand'}
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 pt-0.5 custom-scrollbar no-scrollbar scroll-smooth" style={{ WebkitOverflowScrolling: 'touch' }}>
          <button
            onClick={() => setActiveBrandId('ALL')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-all whitespace-nowrap border cursor-pointer ${
              activeBrandId === 'ALL'
                ? 'bg-cyber-cyan/15 text-cyber-cyan border-cyber-cyan/30 glow-cyan-sm font-black'
                : 'bg-slate-teal text-gray-green border-midnight-teal hover:border-cyber-cyan/25'
            }`}
          >
            {t.allBrands}
          </button>
          {brands.map((brand: any) => (
            <button
              key={brand.id}
              onClick={() => setActiveBrandId(brand.id)}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all whitespace-nowrap border cursor-pointer ${
                activeBrandId === brand.id
                  ? 'bg-cyber-cyan/15 text-cyber-cyan border-cyber-cyan/30 glow-cyan-sm font-black'
                  : 'bg-slate-teal text-gray-green border-midnight-teal hover:border-cyber-cyan/25'
              }`}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category specs Filter Tabs */}
      <div className="grid grid-cols-5 gap-1.5 bg-obsidian p-1 rounded-2xl border border-midnight-teal shadow-inner shrink-0 text-center">
        <button
          onClick={() => setActiveCategory('ALL')}
          className={`py-2 text-[10px] font-black rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeCategory === 'ALL' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/25' : 'text-gray-green hover:text-slate-200 border border-transparent'
          }`}
        >
          {t.allCategories}
        </button>
        <button
          onClick={() => setActiveCategory('LCD')}
          className={`py-2 text-[10px] font-black rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeCategory === 'LCD' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/25' : 'text-gray-green hover:text-slate-200 border border-transparent'
          }`}
        >
          {t.partLcd}
        </button>
        <button
          onClick={() => setActiveCategory('IC')}
          className={`py-2 text-[10px] font-black rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeCategory === 'IC' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/25' : 'text-gray-green hover:text-slate-200 border border-transparent'
          }`}
        >
          {t.partIc}
        </button>
        <button
          onClick={() => setActiveCategory('SCREEN_PROTECTOR')}
          className={`py-2 text-[10px] font-black rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeCategory === 'SCREEN_PROTECTOR' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/25' : 'text-gray-green hover:text-slate-200 border border-transparent'
          }`}
        >
          {t.partSp}
        </button>
        <button
          onClick={() => setActiveCategory('BATTERY')}
          className={`py-2 text-[10px] font-black rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeCategory === 'BATTERY' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/25' : 'text-gray-green hover:text-slate-200 border border-transparent'
          }`}
        >
          {t.partBattery}
        </button>
      </div>

      {/* Search results */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-2">
          <span className="text-[10px] font-bold text-gray-green">
            {filteredModels.length} {language === 'ar' ? 'جهاز تم العثور عليه' : 'devices found'}
          </span>
          <span className="text-[10px] font-black text-gray-green uppercase tracking-widest">{t.clickToReveal}</span>
        </div>

        {filteredModels.length === 0 ? (
          <div className="space-y-4">
            <div className="bg-slate-teal rounded-3xl p-6 border border-midnight-teal shadow-2xl text-center space-y-3">
              <div className="w-14 h-14 bg-obsidian border border-midnight-teal rounded-2xl mx-auto flex items-center justify-center text-cyber-cyan shadow-inner">
                <Sparkles size={28} className="animate-pulse" />
              </div>
              <p className="text-sm font-bold text-slate-100">{t.noMatchesFound} "{searchWord}"</p>
              <p className="text-xs text-gray-green leading-normal max-w-sm mx-auto">
                {language === 'ar' 
                  ? 'هذا الموديل غير مسجل في قاعدة البيانات المحلية بعد، أو قد يكون إصداراً نادراً/جديداً. يمكنك البحث عنه فوراً باستخدام الذكاء الاصطناعي لكشف الشاشات والقطع المتوافقة معه بدقة.' 
                  : 'This model is not currently in the local database. You can instantly run an AI hardware search to detect compatible LCDs, batteries, and IC chips.'}
              </p>

              {searchWord.trim() !== '' && (
                <div className="pt-2">
                  <button
                    onClick={() => handleAskAiForMissingModel(searchWord)}
                    disabled={aiLoading}
                    className="w-full bg-gradient-to-r from-cyber-cyan to-cyan-500 hover:from-cyan-400 hover:to-cyan-600 text-obsidian py-3.5 px-4 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all cursor-pointer"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>{language === 'ar' ? 'جاري البحث بالذكاء الاصطناعي وتدقيق التوافق...' : 'Searching AI hardware database...'}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        <span>
                          {language === 'ar' 
                            ? `بحث ذكي بالذكاء الاصطناعي عن "${searchWord}"` 
                            : `Smart AI Compatibility Search for "${searchWord}"`}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* AI Search Result display */}
            {aiLoading && (
              <div className="bg-obsidian/80 rounded-3xl p-6 border border-cyber-cyan/30 text-center space-y-3 animate-pulse">
                <div className="w-10 h-10 border-2 border-cyber-cyan/30 border-t-cyber-cyan rounded-full animate-spin mx-auto"></div>
                <div className="text-xs font-bold text-cyber-cyan">
                  {language === 'ar' ? 'جاري استخراج مواصفات الشاشة والـ IC والبطاريات المتوافقة...' : 'Extracting display, IC, and battery compatibility specifications...'}
                </div>
                <div className="text-[10px] text-gray-green font-medium">
                  {language === 'ar' ? 'يتم فحص الموديلات ومراجعة التوافق الهندسي' : 'Cross-referencing hardware engineering tables'}
                </div>
              </div>
            )}

            {aiError && (
              <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-4 text-xs text-rose-300 text-right space-y-1">
                <div className="font-black flex items-center justify-end gap-1.5 text-rose-400">
                  <span>{language === 'ar' ? 'تنبيه الاتصال' : 'Connection Alert'}</span>
                  <AlertTriangle size={14} />
                </div>
                <p>{aiError}</p>
              </div>
            )}

            {aiResult && !aiLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-teal/90 rounded-3xl p-5 border border-cyber-cyan/40 shadow-2xl text-right space-y-4"
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              >
                <div className="flex items-center justify-between border-b border-midnight-teal pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-cyber-cyan/20 text-cyber-cyan rounded-xl border border-cyber-cyan/30">
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white">
                        {language === 'ar' ? 'نتيجة التحليل والتوافق بالذكاء الاصطناعي' : 'AI Hardware Compatibility Report'}
                      </h4>
                      <span className="text-[10px] text-cyber-cyan font-mono font-bold">
                        {aiSearchedQuery}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(aiResult);
                      setCopiedAi(true);
                      setTimeout(() => setCopiedAi(false), 2000);
                    }}
                    className="p-2 bg-obsidian hover:bg-midnight-teal border border-midnight-teal rounded-xl text-gray-green hover:text-white transition-all text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAi ? (
                      <>
                        <CheckCircle2 size={13} className="text-emerald-400" />
                        <span className="text-emerald-400">{language === 'ar' ? 'تم النسخ' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>{language === 'ar' ? 'نسخ' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="text-xs leading-relaxed text-slate-200 space-y-2 max-h-[420px] overflow-y-auto custom-scrollbar p-1">
                  <div className="markdown-body">
                    <Markdown
                      components={{
                        ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-1.5 my-2 rtl:text-right ltr:text-left" style={{ paddingInlineStart: '0.5rem' }} {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal list-inside space-y-1.5 my-2 rtl:text-right ltr:text-left" style={{ paddingInlineStart: '0.5rem' }} {...props} />,
                        li: ({node, ...props}) => <li className="mb-1 leading-relaxed text-slate-200 font-semibold" {...props} />,
                        p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed text-slate-200 font-semibold" {...props} />,
                        strong: ({node, ...props}) => <strong className="text-cyber-cyan font-black text-[11px] bg-cyber-cyan/15 border border-cyber-cyan/35 px-1.5 py-0.5 rounded mx-0.5 inline-block shrink-0" style={{ direction: 'ltr', unicodeBidi: 'embed' }} {...props} />,
                      }}
                    >
                      {aiResult}
                    </Markdown>
                  </div>
                </div>

                {onOpenAiWithQuery && (
                  <div className="pt-2 border-t border-midnight-teal flex justify-end">
                    <button
                      onClick={() => onOpenAiWithQuery(`ما هي القطع والشاشات البديلة المتوافقة مع جهاز ${aiSearchedQuery} بالتفصيل؟`)}
                      className="text-[11px] font-bold text-cyber-cyan hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>{language === 'ar' ? 'متابعة النقاش مع المساعد الذكي' : 'Follow up in AI Assistant'}</span>
                      <ChevronRight size={14} className="rtl:rotate-180" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredModels.map((model: any) => {
              const brandObj = brands.find((b: any) => b.id === model.brandId);
              const isExpanded = expandedModelId === model.id;

              const renderRelatedCompatibles = (category: string, code: string) => {
                if (!code) return null;
                // find other devices that share the exact same code
                const otherDevices = allPhoneModels.filter((m: any) => m.id !== model.id && getCategoryCode(m, category) === code);
                if (otherDevices.length === 0) return null;

                return (
                  <div className="mt-1.5 px-3 py-2 bg-obsidian/45 border border-midnight-teal/40 rounded-xl space-y-1 text-[11px] rtl:text-right ltr:text-left">
                    <div className="font-extrabold text-cyber-cyan flex items-center gap-1">
                      <Smartphone size={11} className="shrink-0" />
                      <span>
                        {language === 'ar' 
                          ? `الأجهزة المطابقة المتاحة (${otherDevices.length}):` 
                          : `Compatible devices available (${otherDevices.length}):`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {otherDevices.slice(0, 8).map((od: any) => {
                        const odBrand = brands.find((b: any) => b.id === od.brandId);
                        return (
                          <span key={od.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-teal border border-midnight-teal rounded text-[9px] font-bold text-slate-200 hover:border-cyber-cyan/30 transition-all">
                            <span className="text-[7.5px] text-gray-green uppercase tracking-widest font-black shrink-0">{odBrand?.name || 'Device'}</span>
                            <span className="text-slate-100 font-extrabold">{od.modelName}</span>
                          </span>
                        );
                      })}
                      {otherDevices.length > 8 && (
                        <span className="text-[8px] text-gray-green font-extrabold italic px-1 self-center">
                          +{otherDevices.length - 8} {language === 'ar' ? 'أخرى' : 'more'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              };

              return (
                <div 
                  key={model.id}
                  className="bg-slate-teal rounded-3xl border border-midnight-teal shadow-md overflow-hidden transition-all duration-300 hover:border-midnight-teal"
                >
                  {/* Summary Card Header */}
                  <div 
                    onClick={() => {
                      if (isExpanded) {
                        setExpandedModelId(null);
                      } else {
                        const allowed = onExpandModel ? onExpandModel(model.id) : true;
                        if (allowed) {
                          setExpandedModelId(model.id);
                        }
                      }
                    }}
                    className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-obsidian/25 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Interactive Image or Fallback */}
                      <div 
                        onClick={(e) => {
                          if (modelImage(model)) {
                            e.stopPropagation();
                            setLightboxImage(model.imageUrl || null);
                            setLightboxTitle(model.modelName);
                          }
                        }}
                        className={`w-12 h-12 bg-obsidian rounded-2xl flex items-center justify-center overflow-hidden border border-midnight-teal flex-shrink-0 relative transition-all ${model.imageUrl ? 'cursor-pointer hover:border-cyber-cyan/60 active:scale-95 shadow-md' : ''}`}
                        title={language === 'ar' ? 'عرض الصورة بالحجم الكامل' : 'View full image'}
                      >
                        {model.imageUrl ? (
                          <img src={modelImage(model)} alt={model.modelName} loading="lazy" className="w-full h-full object-contain p-0.5" />
                        ) : (
                          <Smartphone size={22} className="text-gray-green" />
                        )}
                      </div>
                      
                      {/* Name Details */}
                      <div className="rtl:text-right ltr:text-left min-w-0">
                        <span className="text-[9px] font-extrabold text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/15 px-2.5 py-0.5 rounded-full inline-block mb-1">
                          {brandObj?.name || 'Device'}
                        </span>
                        <h4 className="font-extrabold text-slate-100 text-sm tracking-tight truncate">{model.modelName}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-gray-green">
                        {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} className="rtl:rotate-180" />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded compatibility codes detail list */}
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="border-t border-midnight-teal/50 bg-obsidian/45 p-4 space-y-3"
                    >
                      {/* LCD Row */}
                      {getCategoryCode(model, 'LCD') && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between py-2 px-3 bg-slate-teal rounded-2xl border border-midnight-teal text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-slate-200 truncate">{t.partLcd}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono bg-cyan-950/40 border border-cyan-500/20 text-cyan-300 px-3 py-1 rounded-xl text-[11px] font-black">
                                {getCategoryCode(model, 'LCD')}
                              </span>
                              <button
                                onClick={() => onViewCompatibility(model, 'LCD')}
                                className="text-[10px] font-black text-cyber-cyan bg-cyber-cyan/15 hover:bg-cyber-cyan/25 px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer border border-cyber-cyan/10"
                              >
                                {t.findCompatibles}
                              </button>
                            </div>
                          </div>
                          {renderRelatedCompatibles('LCD', getCategoryCode(model, 'LCD'))}
                        </div>
                      )}

                      {/* IC Row */}
                      {getCategoryCode(model, 'IC') && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between py-2 px-3 bg-slate-teal rounded-2xl border border-midnight-teal text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-slate-200 truncate">{t.partIc}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono bg-amber-950/40 border border-amber-500/20 text-amber-300 px-3 py-1 rounded-xl text-[11px] font-black">
                                {getCategoryCode(model, 'IC')}
                              </span>
                              <button
                                onClick={() => onViewCompatibility(model, 'IC')}
                                className="text-[10px] font-black text-cyber-cyan bg-cyber-cyan/15 hover:bg-cyber-cyan/25 px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer border border-cyber-cyan/10"
                              >
                                {t.findCompatibles}
                              </button>
                            </div>
                          </div>
                          {renderRelatedCompatibles('IC', getCategoryCode(model, 'IC'))}
                        </div>
                      )}

                      {/* Cover Glass Row */}
                      {getCategoryCode(model, 'SCREEN_PROTECTOR') && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between py-2 px-3 bg-slate-teal rounded-2xl border border-midnight-teal text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-slate-200 truncate">{t.partSp}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 px-3 py-1 rounded-xl text-[11px] font-black">
                                {getCategoryCode(model, 'SCREEN_PROTECTOR')}
                              </span>
                              <button
                                onClick={() => onViewCompatibility(model, 'SCREEN_PROTECTOR')}
                                className="text-[10px] font-black text-cyber-cyan bg-cyber-cyan/15 hover:bg-cyber-cyan/25 px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer border border-cyber-cyan/10"
                              >
                                {t.findCompatibles}
                              </button>
                            </div>
                          </div>
                          {renderRelatedCompatibles('SCREEN_PROTECTOR', getCategoryCode(model, 'SCREEN_PROTECTOR'))}
                        </div>
                      )}

                      {/* Battery Row */}
                      {getCategoryCode(model, 'BATTERY') && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between py-2 px-3 bg-slate-teal rounded-2xl border border-midnight-teal text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-slate-200 truncate">{t.partBattery}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono bg-rose-950/40 border border-rose-500/20 text-rose-300 px-3 py-1 rounded-xl text-[11px] font-black">
                                {getCategoryCode(model, 'BATTERY')}
                              </span>
                              <button
                                onClick={() => onViewCompatibility(model, 'BATTERY')}
                                className="text-[10px] font-black text-cyber-cyan bg-cyber-cyan/15 hover:bg-cyber-cyan/25 px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer border border-cyber-cyan/10"
                              >
                                {t.findCompatibles}
                              </button>
                            </div>
                          </div>
                          {renderRelatedCompatibles('BATTERY', getCategoryCode(model, 'BATTERY'))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              );
            })}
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

