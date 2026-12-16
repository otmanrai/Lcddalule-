import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, ChevronDown, Smartphone, X, Cpu, ShieldAlert, Battery, CheckCircle2 } from 'lucide-react';
import { SafeBrandLogo } from './BrandLogos';
import { translations } from '../lib/translations';
import { brands, getCategoryCode } from '../data';
import type { Brand, PhoneModel } from '../data';

function categoryTitle(category: string, isAr: boolean): string {
  if (isAr) {
    if (category === 'LCD') return 'تطابق الشاشات';
    if (category === 'IC') return 'تطابق الشرائح';
    if (category === 'SCREEN_PROTECTOR') return 'تطابق الحماية';
    return 'تطابق البطاريات';
  }
  if (category === 'LCD') return 'Screen matching';
  if (category === 'IC') return 'IC matching';
  if (category === 'SCREEN_PROTECTOR') return 'Glass matching';
  return 'Battery matching';
}

function categoryDescription(category: string, isAr: boolean): string {
  if (isAr) {
    if (category === 'LCD') return 'شاشات الـ LCD';
    if (category === 'IC') return 'قطع الـ IC وأي سيهات الباور';
    if (category === 'SCREEN_PROTECTOR') return 'واقيات شاشة وعناوين زجاجية';
    return 'البطاريات البديلة القابلة للاستبدال';
  }
  if (category === 'LCD') return 'LCD screens';
  if (category === 'IC') return 'IC power chips';
  if (category === 'SCREEN_PROTECTOR') return 'glass screen covers';
  return 'interchangeable batteries';
}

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

  const CategoryIcon = category === 'IC' ? Cpu : category === 'SCREEN_PROTECTOR' ? ShieldAlert : category === 'BATTERY' ? Battery : Smartphone;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
      className="pb-2 font-sans"
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-3 pb-1">
        <button
          type="button"
          aria-label={isAr ? 'رجوع' : 'Back'}
          onClick={onBack}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-surface)] text-[var(--app-ink)] shadow-[var(--app-card-shadow)] transition active:scale-95"
        >
          <ArrowLeft size={20} className={isAr ? 'rotate-180' : ''} aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-[18px] font-extrabold tracking-tight text-[var(--app-ink)]">{categoryTitle(category, isAr)}</h1>
          <p className="mt-0.5 truncate text-[9.5px] font-semibold text-[var(--app-muted)]">
            {isAr ? `البحث والمطابقة لـ ${categoryDescription(category, isAr)}` : `Find matching ${categoryDescription(category, isAr)}`}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-violet-soft)] text-[var(--app-violet)]"
        >
          <CategoryIcon size={18} />
        </div>
      </header>

      {/* Quick direct model search */}
      <section className="mt-4 rounded-[24px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-4 shadow-[var(--app-card-shadow)]">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-[10px] bg-[var(--app-mint-soft)] text-[var(--app-accent)]">
            <Search size={14} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[11px] font-extrabold text-[var(--app-ink)]">
              {isAr ? 'بحث سريع عن الموديل' : 'Quick model search'}
            </h2>
            <p className="text-[8.5px] font-semibold text-[var(--app-muted)]">
              {isAr ? 'بدون الحاجة لاختيار الماركة أولاً' : 'No need to pick the brand first'}
            </p>
          </div>
        </div>

        <div className="relative mt-3">
          <Search
            size={16}
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--app-muted)] ${isAr ? 'right-3.5' : 'left-3.5'}`}
          />
          <input
            type="search"
            inputMode="search"
            aria-label={isAr ? 'بحث سريع عن الموديل' : 'Quick model search'}
            placeholder={isAr ? 'اكتب اسم الموديل (مثال: A12, Redmi)...' : 'Type a model name (e.g. A12, Redmi)...'}
            value={directQuery}
            onChange={(e) => setDirectQuery(e.target.value)}
            className={`h-[48px] w-full rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-surface-2)] text-[12px] font-semibold text-[var(--app-ink)] outline-none transition placeholder:text-[var(--app-muted)] focus:border-[var(--app-accent)] focus:ring-2 focus:ring-[var(--app-accent)]/20 ${isAr ? 'pr-10 pl-11 text-right' : 'pl-10 pr-11 text-left'}`}
          />
          {directQuery && (
            <button
              type="button"
              aria-label={isAr ? 'مسح البحث' : 'Clear search'}
              onClick={() => setDirectQuery('')}
              className={`absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[var(--app-muted)] transition hover:text-[var(--app-ink)] active:scale-95 ${isAr ? 'left-1' : 'right-1'}`}
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>

        {matchingDirectModels.length > 0 && (
          <div className="mt-2.5 overflow-hidden rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-surface-2)]">
            {matchingDirectModels.map((m: PhoneModel) => {
              const mBrand = brands.find((b: Brand) => b.id === m.brandId);
              const partCode = getCategoryCode(m, category);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (onSelectModelDirect && mBrand) {
                      onSelectModelDirect(m, mBrand);
                    } else if (onSelectBrand) {
                      onSelectBrand();
                    }
                  }}
                  className="flex w-full items-center gap-2.5 border-b border-[var(--app-hairline)] px-3 py-2.5 text-start transition last:border-b-0 hover:bg-[var(--app-surface)]"
                >
                  <SafeBrandLogo brand={mBrand} className="h-8 w-8 shrink-0 rounded-[10px]" textClassName="text-[8px] font-black" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[8px] font-extrabold uppercase tracking-wider text-[var(--app-muted)]">{mBrand?.name}</span>
                    <span className="mt-0.5 block truncate text-[11px] font-extrabold text-[var(--app-ink)]">{m.modelName}</span>
                  </div>
                  {partCode && (
                    <span
                      className="max-w-[84px] shrink-0 truncate rounded-[7px] border border-[var(--app-chip-border)] bg-[var(--app-chip-bg)] px-1.5 py-0.5 font-mono text-[7.5px] font-semibold text-[var(--app-accent)]"
                      style={{ direction: 'ltr' }}
                    >
                      {partCode}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Divider */}
      <div className="my-4 flex items-center gap-3 px-1">
        <span className="h-px flex-1 bg-[var(--app-hairline)]" />
        <span className="text-[9px] font-bold text-[var(--app-muted)]">{isAr ? 'أو اختر يدوياً' : 'Or choose manually'}</span>
        <span className="h-px flex-1 bg-[var(--app-hairline)]" />
      </div>

      {/* Manual selectors */}
      <section className="rounded-[24px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-4 shadow-[var(--app-card-shadow)]">
        <div className="space-y-1">
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-[var(--app-muted)]">{t.brandRef}</span>
          <button
            type="button"
            onClick={onSelectBrand}
            className="flex w-full items-center justify-between gap-3 rounded-[18px] border border-[var(--app-hairline)] bg-[var(--app-surface-2)] p-3.5 text-start transition hover:border-[var(--app-accent)] active:scale-[.99]"
          >
            <span className="flex min-w-0 items-center gap-3">
              <SafeBrandLogo brand={brand} className="h-9 w-9 shrink-0 rounded-[12px]" textClassName="text-[10px] font-black" />
              <span className={`truncate text-[12.5px] ${brand ? 'font-extrabold text-[var(--app-ink)]' : 'font-semibold italic text-[var(--app-muted)]'}`}>
                {brand?.name || t.selectBrandPlaceholder}
              </span>
            </span>
            <ChevronDown size={17} className="shrink-0 text-[var(--app-muted)]" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 space-y-1">
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-[var(--app-muted)]">{t.modelRef}</span>
          <button
            type="button"
            onClick={brand ? onSelectModel : undefined}
            disabled={!brand}
            className={`flex w-full items-center justify-between gap-3 rounded-[18px] border border-[var(--app-hairline)] bg-[var(--app-surface-2)] p-3.5 text-start transition ${brand ? 'hover:border-[var(--app-accent)] active:scale-[.99]' : 'cursor-not-allowed opacity-50'}`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-[var(--app-hairline)] bg-[var(--app-surface)] text-[var(--app-accent)]">
                <Smartphone size={17} aria-hidden="true" />
              </span>
              <span className={`truncate text-[12.5px] ${model ? 'font-extrabold text-[var(--app-ink)]' : 'font-semibold italic text-[var(--app-muted)]'}`}>
                {model?.modelName || t.selectModelPlaceholder}
              </span>
            </span>
            <ChevronDown size={17} className="shrink-0 text-[var(--app-muted)]" aria-hidden="true" />
          </button>
        </div>

        {model && (
          <motion.button
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            type="button"
            onClick={onShowResults}
            className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-[18px] text-[12px] font-extrabold text-[var(--app-on-accent)] shadow-[0_14px_28px_rgba(11,124,123,.24)] transition active:scale-[.98]"
            style={{ background: 'linear-gradient(140deg,var(--app-accent),var(--app-accent-2))' }}
          >
            <CheckCircle2 size={17} aria-hidden="true" />
            {t.executeCompatibilityCheck}
          </motion.button>
        )}
      </section>

      {/* Helper */}
      {!model && (
        <div className="mt-4 flex items-start gap-3 rounded-[20px] border border-[var(--app-hairline)] bg-[var(--app-mint-soft)] p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[var(--app-surface)] text-[var(--app-accent)] shadow-sm">
            <Smartphone size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[10.5px] font-extrabold text-[var(--app-ink)]">
              {isAr ? 'حدد تفاصيل الهاتف' : 'Select a phone model'}
            </h3>
            <p className="mt-1 text-[9px] font-semibold leading-relaxed text-[var(--app-muted)]">
              {isAr
                ? 'اكتب حرفين من اسم الموديل للبحث السريع، أو اختر الماركة ثم الموديل لعرض القطع البديلة المتطابقة.'
                : 'Type two characters for a quick model search, or choose your brand and model to see matching parts.'}
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
