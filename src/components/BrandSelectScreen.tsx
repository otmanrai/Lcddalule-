import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, Smartphone, X, ChevronLeft } from 'lucide-react';
import { SafeBrandLogo } from './BrandLogos';
import { brands, getCategoryCode } from '../data';
import type { Brand, PhoneModel } from '../data';
import type { Category } from '../lib/constants';
import { getBrandTheme } from '../lib/brandTheme';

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
  const isAr = language === 'ar';

  const cleanQuery = searchQuery.trim().toLowerCase();

  const flowTitle = isAr
    ? (category === 'LCD' ? 'تطابق الشاشات' : category === 'IC' ? 'تطابق الشرائح' : category === 'SCREEN_PROTECTOR' ? 'تطابق الحماية' : 'تطابق البطاريات')
    : (category === 'LCD' ? 'Screen matching' : category === 'IC' ? 'IC matching' : category === 'SCREEN_PROTECTOR' ? 'Glass matching' : 'Battery matching');

  const filteredBrands = brands.filter((b) => b.name.toLowerCase().includes(cleanQuery));

  // Search models across ALL brands (e.g. typing 3 letters like A12, Redmi, Note, Pro, etc.)
  const matchingModels = useMemo(() => {
    if (cleanQuery.length < 2) return [];
    return allPhoneModels.filter((m: PhoneModel) => {
      const modelName = (m.modelName || '').toLowerCase();
      const altNames = (m.alternativeNames || '').toLowerCase();
      const brandObj = brands.find((b: Brand) => b.id === m.brandId);
      const brandName = brandObj ? brandObj.name.toLowerCase() : '';
      const code = getCategoryCode(m, category).toLowerCase();
      return modelName.includes(cleanQuery) ||
        altNames.includes(cleanQuery) ||
        (brandName + ' ' + modelName).includes(cleanQuery) ||
        code.includes(cleanQuery);
    });
  }, [cleanQuery, allPhoneModels, category]);

  const brandCounts = useMemo(() => {
    const map = new Map<string, number>();
    allPhoneModels.forEach((m) => {
      map.set(m.brandId, (map.get(m.brandId) || 0) + 1);
    });
    return map;
  }, [allPhoneModels]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
      className="min-h-full px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(0.85rem,env(safe-area-inset-top))] font-sans"
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label={isAr ? 'رجوع' : 'Back'}
          onClick={onBack}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-surface)] text-[var(--app-ink)] shadow-[var(--app-card-shadow)] transition active:scale-95"
        >
          <ArrowLeft size={20} className={isAr ? 'rotate-180' : ''} aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-[19px] font-extrabold tracking-tight text-[var(--app-ink)]">{flowTitle}</h1>
          <p className="mt-0.5 truncate text-[9.5px] font-semibold text-[var(--app-muted)]">
            {isAr ? 'اختر الماركة ثم الموديل' : 'Choose a brand, then a model'}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-mint-soft)] text-[var(--app-accent)]"
        >
          <Smartphone size={18} />
        </div>
      </header>

      {/* Search */}
      <div className="relative mt-4">
        <Search
          size={18}
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--app-accent)] ${isAr ? 'right-4' : 'left-4'}`}
        />
        <input
          type="search"
          inputMode="search"
          aria-label={isAr ? 'ابحث عن الماركة أو الموديل' : 'Search brand or model'}
          placeholder={isAr ? 'ابحث عن ماركة أو موديل...' : 'Search brand or model...'}
          className={`h-[54px] w-full rounded-[20px] border border-[var(--app-hairline)] bg-[var(--app-surface)] text-[13px] font-semibold text-[var(--app-ink)] shadow-[var(--app-card-shadow)] outline-none transition placeholder:text-[var(--app-muted)] focus:border-[var(--app-accent)] focus:ring-2 focus:ring-[var(--app-accent)]/20 ${isAr ? 'pr-12 pl-12 text-right' : 'pl-12 pr-12 text-left'}`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            aria-label={isAr ? 'مسح البحث' : 'Clear search'}
            onClick={() => setSearchQuery('')}
            className={`absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[var(--app-muted)] transition hover:text-[var(--app-ink)] active:scale-95 ${isAr ? 'left-1.5' : 'right-1.5'}`}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Direct model results */}
      {matchingModels.length > 0 && (
        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between px-0.5">
            <h2 className="flex items-center gap-1.5 text-[11px] font-extrabold text-[var(--app-ink)]">
              <Smartphone size={13} className="text-[var(--app-accent)]" aria-hidden="true" />
              {isAr ? 'موديلات مطابقة' : 'Matching models'}
            </h2>
            <span className="rounded-[8px] bg-[var(--app-mint-soft)] px-2 py-0.5 text-[9px] font-extrabold text-[var(--app-accent)]">
              {matchingModels.length}
            </span>
          </div>
          <div className="overflow-hidden rounded-[22px] border border-[var(--app-hairline)] bg-[var(--app-surface)] shadow-[var(--app-card-shadow)]">
            {matchingModels.map((model) => {
              const brandObj = brands.find((b: Brand) => b.id === model.brandId);
              const partCode = getCategoryCode(model, category);
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => {
                    if (onSelectModelDirect && brandObj) {
                      onSelectModelDirect(model, brandObj);
                    } else if (brandObj) {
                      onSelect(brandObj);
                    }
                  }}
                  className="flex w-full items-center gap-3 border-b border-[var(--app-hairline)] px-3.5 py-3 text-start transition last:border-b-0 hover:bg-[var(--app-surface-2)] active:bg-[var(--app-surface-2)]"
                >
                  <SafeBrandLogo brand={brandObj} className="h-10 w-10 shrink-0 rounded-[13px]" textClassName="text-[10px] font-black" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[8.5px] font-extrabold uppercase tracking-wider text-[var(--app-muted)]">{brandObj?.name}</span>
                    <span className="mt-0.5 block truncate text-[12.5px] font-extrabold text-[var(--app-ink)]">{model.modelName}</span>
                  </div>
                  {partCode && (
                    <span
                      className="max-w-[92px] shrink-0 truncate rounded-[8px] border border-[var(--app-chip-border)] bg-[var(--app-chip-bg)] px-2 py-1 font-mono text-[8px] font-semibold text-[var(--app-accent)]"
                      style={{ direction: 'ltr' }}
                    >
                      {partCode}
                    </span>
                  )}
                  <ChevronLeft size={15} className="shrink-0 text-[var(--app-muted)]" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Brand tiles */}
      {filteredBrands.length > 0 && (
        <section className="mt-5">
          {(cleanQuery || matchingModels.length > 0) && (
            <div className="mb-2 flex items-center justify-between px-0.5">
              <h2 className="text-[11px] font-extrabold text-[var(--app-ink)]">
                {isAr ? 'الماركات' : 'Brands'}
              </h2>
              <span className="text-[9px] font-semibold text-[var(--app-muted)]">
                {filteredBrands.length} {isAr ? 'ماركة' : 'brands'}
              </span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            {filteredBrands.map((brand) => {
              const theme = getBrandTheme(brand.id);
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => onSelect(brand)}
                  className="relative flex h-[102px] flex-col items-center justify-center overflow-hidden rounded-[24px] px-3 text-center shadow-[0_10px_24px_rgba(12,43,49,.12)] transition duration-200 active:scale-[.98]"
                  style={{ backgroundColor: theme.color, color: theme.ink }}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: theme.gradient }} />
                  <span aria-hidden="true" className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
                  <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center overflow-hidden rounded-[11px] bg-white/90 p-1 shadow-sm">
                    <img src={brand.logoUrl} alt="" className="h-full w-full object-contain" loading="lazy" />
                  </span>
                  <span className="relative mt-4 block max-w-full truncate text-[15.5px] font-extrabold leading-tight tracking-wide">{brand.name}</span>
                  <span className="relative mt-1 block text-[8.5px] font-bold opacity-80">
                    {brandCounts.get(brand.id) || 0} {isAr ? 'موديل' : 'models'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty state */}
      {filteredBrands.length === 0 && matchingModels.length === 0 && (
        <div className="mt-10 rounded-[24px] border border-dashed border-[var(--app-hairline)] bg-[var(--app-surface)] p-8 text-center shadow-[var(--app-card-shadow)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-[16px] bg-[var(--app-mint-soft)] text-[var(--app-accent)]">
            <Search size={21} aria-hidden="true" />
          </div>
          <p className="text-[12px] font-extrabold text-[var(--app-ink)]">
            {isAr ? `لم نجد ماركة أو موديلاً مطابقاً لـ "${cleanQuery}"` : `No matching brand or model found for "${cleanQuery}"`}
          </p>
          <p className="mt-1.5 text-[10px] font-semibold leading-relaxed text-[var(--app-muted)]">
            {isAr ? 'تأكد من كتابة اسم الموديل أو جرّب البحث الشامل' : 'Check spelling or try the global search'}
          </p>
        </div>
      )}
    </motion.div>
  );
}
