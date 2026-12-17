import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, Smartphone, X, Expand, Battery } from 'lucide-react';
import { SafeBrandLogo } from './BrandLogos';
import { modelCategoryImage } from '../lib/modelImage';
import { getCategoryCode } from '../data';
import type { Brand, PhoneModel } from '../data';
import type { Category } from '../lib/constants';

export function ModelSelectScreen({ brand, allPhoneModels, searchQuery, setSearchQuery, category, onSelect, onBack }: { brand: Brand | null, allPhoneModels: PhoneModel[], searchQuery: string, setSearchQuery: (q: string) => void, category: Category, onSelect: (model: PhoneModel) => void, onBack: () => void }) {
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';
  const isAr = language === 'ar';
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string>('');

  const filteredModels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allPhoneModels
      .filter((m) => m.brandId === brand?.id)
      .filter((m) => {
        if (!query) return true;
        return (
          (m.modelName || '').toLowerCase().includes(query) ||
          (m.alternativeNames || '').toLowerCase().includes(query) ||
          getCategoryCode(m, category).toLowerCase().includes(query)
        );
      });
  }, [allPhoneModels, brand?.id, searchQuery, category]);

  const searchPlaceholder = isAr
    ? `ابحث في موديلات ${brand?.name || ''}...`
    : `Search ${brand?.name || ''} models...`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
      className="min-h-full px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(0.85rem,env(safe-area-inset-top))] font-sans"
    >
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
          <h1 className="truncate text-[18px] font-extrabold tracking-tight text-[var(--app-ink)]">
            {isAr ? `موديلات ${brand?.name || ''}` : `${brand?.name || ''} models`}
          </h1>
          <p className="mt-0.5 truncate text-[9.5px] font-semibold text-[var(--app-muted)]">
            {isAr ? 'اختر الموديل المطلوب' : 'Choose the model'}
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-1.5 shadow-[var(--app-card-shadow)]">
          <SafeBrandLogo brand={brand || undefined} className="h-8 w-8 rounded-[10px]" textClassName="text-[10px] font-black" />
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
          aria-label={isAr ? `ابحث في موديلات ${brand?.name || ''}` : `Search ${brand?.name || ''} models`}
          placeholder={searchPlaceholder}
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

      {/* Result count */}
      <div className="mb-2 mt-4 flex items-center justify-between px-0.5">
        <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--app-muted)]">
          {isAr ? 'الموديلات' : 'Models'}
        </span>
        <span className="rounded-[8px] bg-[var(--app-mint-soft)] px-2 py-0.5 text-[9px] font-extrabold text-[var(--app-accent)]">
          {filteredModels.length}
        </span>
      </div>

      {filteredModels.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5">
          {filteredModels.map((model) => {
            const modelPhoto = modelCategoryImage(model, category);
            return (
            <div key={model.id} className="relative">
              <button
                type="button"
                onClick={() => onSelect(model)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-2.5 shadow-[var(--app-card-shadow)] transition active:scale-[.98]"
              >
                <span
                  className="relative flex h-[100px] w-full items-center justify-center overflow-hidden rounded-[16px] border border-[var(--app-hairline)]"
                  style={{ background: 'radial-gradient(circle at 50% 35%, #FAFDFD, #E5F0EE)' }}
                >
                  {modelPhoto ? (
                    <img
                      src={modelPhoto}
                      alt={model.modelName}
                      loading="lazy"
                      className="h-[88px] w-[88px] object-contain transition duration-200 group-hover:scale-105"
                    />
                  ) : category === 'BATTERY' ? (
                    <Battery size={34} className="text-[var(--app-accent)]" />
                  ) : (
                    <Smartphone size={34} className="text-[var(--app-accent)]" />
                  )}
                </span>
                <span className="mt-2.5 block min-h-[2.4em] line-clamp-2 text-center text-[11.5px] font-extrabold leading-tight text-[var(--app-ink)]">
                  {model.modelName}
                </span>
                <span
                  className="mt-1.5 inline-block max-w-full self-center truncate rounded-[7px] border border-[var(--app-chip-border)] bg-[var(--app-chip-bg)] px-1.5 py-0.5 text-center font-mono text-[7.5px] font-semibold text-[var(--app-accent)]"
                  style={{ direction: 'ltr' }}
                >
                  {getCategoryCode(model, category)}
                </span>
              </button>
              {modelPhoto && (
                <button
                  type="button"
                  aria-label={isAr ? 'عرض الصورة بالحجم الكامل' : 'View full image'}
                  onClick={() => {
                    setLightboxImage(modelPhoto);
                    setLightboxTitle(model.modelName);
                  }}
                  className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[11px] border border-white/50 bg-white/75 text-[#0B7C7B] shadow-sm backdrop-blur-sm transition active:scale-95"
                >
                  <Expand size={13} aria-hidden="true" />
                </button>
              )}
            </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 rounded-[24px] border border-dashed border-[var(--app-hairline)] bg-[var(--app-surface)] p-8 text-center shadow-[var(--app-card-shadow)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-[16px] bg-[var(--app-mint-soft)] text-[var(--app-accent)]">
            <Smartphone size={21} aria-hidden="true" />
          </div>
          <p className="text-[12px] font-extrabold text-[var(--app-ink)]">
            {isAr ? 'لم نجد موديلات مطابقة لهذه الماركة حالياً.' : 'No matching models for this brand yet.'}
          </p>
          <p className="mt-1.5 text-[10px] font-semibold text-[var(--app-muted)]">
            {isAr ? 'جرّب كتابة جزء من اسم الموديل أو الرمز.' : 'Try part of the model name or code.'}
          </p>
        </div>
      )}

      {/* Lightbox / full-screen image preview */}
      {lightboxImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
          className="fixed inset-0 z-[200] flex select-none flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
            className="absolute right-4 top-4 z-[210] rounded-full border border-white/20 bg-black/60 p-3 text-white"
          >
            <X size={22} />
          </button>
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[85vh] max-w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-[var(--app-surface)] p-3 shadow-2xl"
          >
            <img
              src={lightboxImage}
              alt={lightboxTitle}
              className="max-h-[70vh] max-w-[90vw] select-none rounded-2xl object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="mb-2 mt-4 px-4 text-center">
              <h3 className="text-base font-extrabold text-[var(--app-accent)]">{lightboxTitle}</h3>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
