// Compatibility results screen for a selected model (photos, share, admin upload).
import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft, Smartphone, Camera, Image as ImageIcon, Loader2, Upload, Cpu,
  Share2, CheckCircle2, Copy, ShieldAlert, Search, Info, X, ChevronLeft,
} from 'lucide-react';
import { SafeBrandLogo } from './BrandLogos';
import { GoogleAdBanner } from './GoogleAdBanner';
import { modelImage } from '../lib/modelImage';
import { translations } from '../lib/translations';
import { brands, getCategoryCode, formatDisplayCode } from '../data';
import { categoryConfigs, type Category } from '../lib/constants';

function compatibleCountLabel(count: number, isAr: boolean): string {
  if (isAr) {
    if (count === 0) return 'لا بدائل مسجلة';
    if (count === 1) return 'بديل واحد متوافق';
    if (count === 2) return 'بديلان متوافقان';
    if (count >= 3 && count <= 10) return `${count} بدائل متوافقة`;
    return `${count} بديلًا متوافقًا`;
  }
  return count === 1 ? '1 compatible model' : `${count} compatible models`;
}

export function ResultsScreen({ selectedModel, compatibleModels, category, onBack, onChangeCategory, onOpenModel, onAddImage, isAdmin, googleAds, isPremium }: any) {
  const language = localStorage.getItem('app_language') === 'en' ? 'en' : 'ar';
  const t = translations[language];
  const isAr = language === 'ar';
  const [showImageInput, setShowImageInput] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedFb, setCopiedFb] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const config = categoryConfigs[category as Category] || categoryConfigs.LCD;
  const brand = brands.find((b: any) => b.id === selectedModel?.brandId);

  const shareUrl = `https://dalule.app/?model=${selectedModel?.id}&category=${category}`;

  const getShareMessage = () => {
    const partType = isAr
      ? (category === 'LCD' ? 'شاشة LCD' : category === 'IC' ? 'آي سي' : category === 'SCREEN_PROTECTOR' ? 'حامي شاشة' : 'بطارية')
      : (category === 'LCD' ? 'LCD Screen' : category === 'IC' ? 'IC Chip' : category === 'SCREEN_PROTECTOR' ? 'Screen Protector' : 'Battery');

    if (isAr) {
      const compatibilityText = compatibleModels && compatibleModels.length > 0
        ? `متطابق ومتوافق مع الأجهزة البديلة: ${compatibleModels.map((m: any) => m.modelName).join(' ، ')}`
        : 'تمت المراجعة والتحقق من التوافق الفني في دليل المطابقات';
      return `دليل شاشات ومطابقات الهواتف - LCD DALULE 📲\n\nالجهاز: *${selectedModel?.modelName}*\nالقطعة المصنفة: *${partType}*\n\nالنتيجة:\n${compatibilityText}\n\nلمعاينة كافة البدائل الفنية وجدول التوافق بالكامل:\n${shareUrl}`;
    }
    const compatibilityText = compatibleModels && compatibleModels.length > 0
      ? `Compatible with interchangeable alternatives: ${compatibleModels.map((m: any) => m.modelName).join(', ')}`
      : 'Parameters checked and verified in matching database';
    return `LCD DALULE - Smartphone Parts Compatibility Guide 📲\n\nDevice: *${selectedModel?.modelName}*\nCategory: *${partType}*\n\nResult:\n${compatibilityText}\n\nFor full specs & compatibility, check live here:\n${shareUrl}`;
  };

  const handleCopy = async () => {
    const text = getShareMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setShowShareToast(true);
      setTimeout(() => {
        setCopied(false);
        setShowShareToast(false);
      }, 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFacebookShareClick = async () => {
    const text = getShareMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFb(true);
      setTimeout(() => {
        setCopiedFb(false);
      }, 8000);
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      window.open(url, '_blank', 'width=600,height=450');
    } catch (e) {
      console.error(e);
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      window.open(url, '_blank');
    }
  };

  const handleNativeShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `دليل ومطابقات - ${selectedModel?.modelName}`,
          text: getShareMessage(),
          url: shareUrl,
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTopShare = async () => {
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      await handleNativeShare();
    } else {
      await handleCopy();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);

  const compressFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 500;
          const MAX_HEIGHT = 500;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          } else {
            resolve(event.target?.result as string);
          }
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Only images are allowed / يسمح بالصور فقط');
      return;
    }
    setIsCompressing(true);
    setUploadError('');
    try {
      setNewImageUrl(await compressFile(file));
    } catch (err) {
      console.error(err);
      setUploadError('Failed to process image / فشل في معالجة الصورة');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const handleAddImage = () => {
    if (newImageUrl.trim()) {
      onAddImage(selectedModel.id, newImageUrl.trim());
      setShowImageInput(false);
      setNewImageUrl('');
    }
  };

  const openLightbox = () => {
    if (selectedModel?.imageUrl) {
      setLightboxImage(modelImage(selectedModel));
      setLightboxTitle(selectedModel.modelName);
    }
  };

  const compatCount = compatibleModels?.length || 0;

  const tabs = [
    { id: 'LCD', label: isAr ? 'الشاشة' : 'Screen' },
    { id: 'BATTERY', label: isAr ? 'البطارية' : 'Battery' },
    { id: 'IC', label: 'IC' },
    { id: 'SCREEN_PROTECTOR', label: isAr ? 'الحماية' : 'Glass' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
      className="pb-28 font-sans"
    >
      {/* Header */}
      <header className="flex items-center justify-between pb-1 pt-[max(0.85rem,env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={onBack}
          aria-label={isAr ? 'رجوع' : 'Back'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border border-[var(--app-hairline)] bg-white/5 text-[var(--app-ink)] transition active:scale-95"
        >
          <ArrowLeft size={20} className={isAr ? 'rotate-180' : ''} />
        </button>
        <div className="min-w-0 flex-1 px-2 text-center">
          <h1 className="truncate text-[14px] font-extrabold text-[var(--app-ink)]">
            {isAr ? 'نتائج التوافق' : 'Compatibility results'}
          </h1>
          <p className="mt-0.5 truncate text-[9px] font-semibold text-[var(--app-muted)]">
            {isAr ? 'شاشة مطابقة وموديلات بديلة' : 'Matched part & alternative models'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleTopShare}
          aria-label={isAr ? 'مشاركة التقرير' : 'Share report'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border border-[var(--app-hairline)] bg-white/5 text-[var(--app-ink)] transition active:scale-95"
        >
          <Share2 size={17} />
        </button>
      </header>

      {/* Hero model card */}
      <div
        className="relative mt-2 overflow-hidden rounded-[26px] border p-3.5 shadow-[0_18px_44px_rgba(0,0,0,.35)]"
        style={{
          background: 'linear-gradient(155deg, rgba(45,226,196,.13), rgba(255,255,255,.035) 55%, rgba(87,230,255,.06))',
          borderColor: 'rgba(45,226,196,.2)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            onClick={openLightbox}
            className={`relative flex h-[94px] w-[94px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border border-white/10 ${selectedModel?.imageUrl ? 'cursor-pointer active:scale-95' : ''}`}
            style={{
              background: 'radial-gradient(circle at 50% 35%, #FAFDFC, #D9E8E5)',
              boxShadow: '0 10px 22px rgba(0,0,0,.25)',
            }}
          >
            {selectedModel?.imageUrl ? (
              <img src={modelImage(selectedModel)} alt={selectedModel.modelName} className="h-[82px] w-[82px] object-contain" />
            ) : (
              <Smartphone size={40} className="text-[#0B7C7B]" />
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowImageInput((v) => !v); }}
                className="absolute left-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-[10px] bg-black/55 text-white"
                aria-label={isAr ? 'تعديل صورة الهاتف' : 'Edit phone image'}
              >
                <Camera size={13} />
              </button>
            )}
          </div>

          <div className="min-w-0 flex-1 text-right">
            <div className="flex items-center justify-start gap-1.5 text-[9px] font-bold text-[var(--app-muted)]">
              {brand && <SafeBrandLogo brand={brand} className="h-4 w-4 object-contain rounded" textClassName="text-[7px] font-black" />}
              <span>{brand?.name || ''}</span>
            </div>
            <h2 className="mt-0.5 truncate text-[15.5px] font-extrabold leading-tight text-[var(--app-ink)]" style={{ direction: 'ltr', textAlign: 'right' }}>
              {selectedModel?.modelName}
            </h2>
            <div className="mt-1.5 inline-flex max-w-full items-center truncate rounded-[8px] border border-[rgba(45,226,196,.22)] bg-[rgba(45,226,196,.09)] px-1.5 py-1 font-mono text-[8.5px] font-semibold text-[var(--app-accent)]" style={{ direction: 'ltr' }}>
              {getCategoryCode(selectedModel, category)}
            </div>
            {(selectedModel?.screenSize || selectedModel?.displayType) && (
              <div className="mt-1.5 truncate text-[9px] font-semibold text-[var(--app-muted)]" style={{ direction: 'ltr', textAlign: 'right' }}>
                {[selectedModel?.displayType, selectedModel?.screenSize].filter(Boolean).join(' · ')}
              </div>
            )}
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-extrabold text-[var(--app-on-accent)]" style={{ background: 'linear-gradient(135deg,var(--app-accent),var(--app-accent-2))' }}>
              <CheckCircle2 size={10} />
              {compatibleCountLabel(compatCount, isAr)}
            </span>
          </div>
        </div>

        {/* Admin image upload */}
        {isAdmin && showImageInput && (
          <div className="mt-3 border-t border-[var(--app-hairline)] pt-3">
            <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} className="hidden" />
            {!newImageUrl ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center transition-all ${
                  isDragging ? 'border-[var(--app-accent)] bg-[rgba(45,226,196,.08)]' : 'border-[var(--app-hairline)] hover:border-[var(--app-accent)]'
                }`}
              >
                {isCompressing ? <Loader2 size={28} className="animate-spin text-[var(--app-accent)]" /> : <Upload size={28} className="text-[var(--app-muted)]" />}
                <p className="text-[11px] font-bold text-[var(--app-ink)]">
                  {isCompressing ? (isAr ? 'جاري معالجة الصورة...' : 'Processing image...') : (isAr ? 'ارفع صورة للهاتف مباشرة' : 'Upload phone image')}
                </p>
                <p className="text-[9px] font-semibold text-[var(--app-muted)]">
                  {isAr ? 'اسحب الصورة وأفلتها هنا أو اضغط للاختيار' : 'Drag & drop or click to browse'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5 rounded-xl border border-[var(--app-hairline)] bg-[rgba(0,0,0,.2)] p-3">
                <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-[var(--app-hairline)] bg-white">
                  <img src={newImageUrl} className="h-full w-full object-contain p-1" alt="Preview" />
                  <button
                    type="button"
                    onClick={() => setNewImageUrl('')}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white"
                    aria-label="Remove image"
                  >
                    <X size={11} />
                  </button>
                </div>
                <div className="flex w-full gap-2">
                  <button type="button" onClick={() => setNewImageUrl('')} className="flex-1 rounded-lg border border-[var(--app-hairline)] bg-[var(--app-surface)] py-2 text-[10px] font-bold text-[var(--app-ink)]">
                    {isAr ? 'تغيير' : 'Change'}
                  </button>
                  <button type="button" onClick={handleAddImage} className="flex-1 rounded-lg bg-[var(--app-accent)] py-2 text-[10px] font-extrabold text-[var(--app-on-accent)]">
                    {isAr ? 'حفظ الصورة' : 'Save photo'}
                  </button>
                </div>
              </div>
            )}
            {uploadError && <p className="mt-1 text-center text-[9px] font-semibold text-rose-400">{uploadError}</p>}
          </div>
        )}

        {isAdmin && !showImageInput && (
          <button
            type="button"
            onClick={() => setShowImageInput(true)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--app-hairline)] py-2 text-[9px] font-bold text-[var(--app-accent)]"
          >
            <ImageIcon size={12} />
            {selectedModel?.imageUrl ? (isAr ? 'تعديل صورة الهاتف' : 'Edit phone image') : (isAr ? 'إضافة صورة للهاتف' : 'Add phone image')}
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div className="mt-3.5 grid grid-cols-4 gap-1 rounded-[16px] border border-[var(--app-hairline)] bg-[rgba(255,255,255,.045)] p-1">
        {tabs.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeCategory?.(tab.id as Category)}
              className={`h-9 rounded-[12px] text-[10px] font-bold transition ${
                active ? 'text-[var(--app-on-accent)]' : 'text-[var(--app-muted)]'
              }`}
              style={active ? { background: 'linear-gradient(150deg,var(--app-accent),var(--app-accent-2))', boxShadow: '0 8px 18px rgba(45,226,196,.25)' } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Compatible models */}
      <div className="mb-2 mt-4 flex items-center justify-between px-0.5">
        <h3 className="flex items-center gap-1.5 text-[12px] font-extrabold text-[var(--app-ink)]">
          {isAr ? 'موديلات متوافقة' : 'Compatible models'}
          <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[7px] bg-[rgba(45,226,196,.12)] px-1.5 text-[9px] font-extrabold text-[var(--app-accent)]">{compatCount}</span>
        </h3>
        <span className="flex items-center gap-1 text-[9px] font-semibold text-[var(--app-muted)]">
          <ShieldAlert size={12} />
          {isAr ? 'كل البدائل' : 'All alternatives'}
        </span>
      </div>

      {compatCount > 0 ? (
        <div className="flex flex-col gap-[9px]">
          {compatibleModels.map((model: any) => {
            const modelBrand = brands.find((b: any) => b.id === model.brandId);
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => onOpenModel?.(model)}
                className="flex w-full items-center gap-2.5 rounded-[19px] border border-[var(--app-hairline)] p-2.5 text-right transition active:scale-[.99]"
                style={{ background: 'linear-gradient(145deg, rgba(255,255,255,.065), rgba(255,255,255,.025))' }}
              >
                <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-[15px] border border-white/10" style={{ background: 'radial-gradient(circle at 50% 35%, #FAFDFC, #DCE9E7)' }}>
                  {model.imageUrl ? (
                    <img src={modelImage(model)} alt={model.modelName} loading="lazy" className="h-[50px] w-[50px] object-contain" />
                  ) : (
                    <Smartphone size={22} className="text-[#0B7C7B]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {modelBrand && <SafeBrandLogo brand={modelBrand} className="h-3.5 w-3.5 object-contain rounded" textClassName="text-[6px] font-black" />}
                    <span className="truncate text-[11.5px] font-extrabold text-[var(--app-ink)]" style={{ direction: 'ltr' }}>{model.modelName}</span>
                  </div>
                  <div className="mt-1 inline-flex max-w-full items-center truncate rounded-[7px] border border-[rgba(45,226,196,.22)] bg-[rgba(45,226,196,.09)] px-1.5 py-0.5 font-mono text-[7.5px] font-semibold text-[var(--app-accent)]" style={{ direction: 'ltr' }}>
                    {getCategoryCode(model, category)}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[8px] font-extrabold text-[var(--app-good)]">
                    <CheckCircle2 size={10} />
                    {isAr ? t.approvedScreens : config.badgeLabel}
                  </div>
                </div>
                <ChevronLeft size={15} className="shrink-0 text-[var(--app-muted)]" />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[19px] border border-dashed border-[var(--app-hairline)] p-6 text-center">
          <Search size={28} className="mx-auto mb-2 text-[var(--app-muted)]" />
          <p className="text-[10px] font-semibold leading-relaxed text-[var(--app-muted)]">
            {isAr ? 'لا توجد مطابقات بديلة معتمدة لهذا الرمز حتى الآن في قاعدتنا.' : 'No shared hardware IDs detected for this specific configuration yet.'}
          </p>
        </div>
      )}

      {/* Advisory */}
      <div className="mt-3.5 flex gap-2.5 rounded-[17px] border border-amber-500/20 bg-[rgba(242,192,98,.06)] p-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-[rgba(242,192,98,.12)] text-[var(--app-amber)]">
          <Info size={15} />
        </span>
        <div className="min-w-0">
          <h4 className="text-[9.5px] font-extrabold text-[#F6D79B]">{isAr ? 'قبل الطلب' : 'Before ordering'}</h4>
          <p className="mt-0.5 text-[8.5px] font-semibold leading-relaxed text-[#B9A57D]">
            {t.technicianAdvisory}
          </p>
        </div>
      </div>

      <GoogleAdBanner googleAds={googleAds} isPremium={isPremium} language={language} />

      {/* Technical details */}
      {(selectedModel?.displayType || selectedModel?.screenSize || selectedModel?.fpcPins || selectedModel?.touchIcModel || selectedModel?.alternativeNames || selectedModel?.repairDifficulty) && (
        <section className="mt-3.5 rounded-[20px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-3.5">
          <div className="mb-2 flex items-center gap-1.5 border-b border-[var(--app-hairline)] pb-2">
            <Cpu size={15} className="text-[var(--app-accent)]" />
            <h4 className="text-[11px] font-extrabold text-[var(--app-ink)]">
              {isAr ? 'التفاصيل الفنية' : 'Technical details'}
            </h4>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: isAr ? 'نوع الشاشة' : 'Display type', value: selectedModel?.displayType },
              { label: isAr ? 'مقاس الشاشة' : 'Screen size', value: selectedModel?.screenSize },
              { label: isAr ? 'دبابيس FPC' : 'FPC pins', value: selectedModel?.fpcPins, mono: true },
              { label: isAr ? 'شريحة اللمس' : 'Touch IC', value: selectedModel?.touchIcModel, mono: true },
              { label: isAr ? 'صعوبة الصيانة' : 'Repair difficulty', value: selectedModel?.repairDifficulty },
              { label: isAr ? 'أسماء بديلة' : 'Alternative names', value: selectedModel?.alternativeNames, mono: true, full: true },
            ].filter((s) => s.value).map((s) => (
              <div key={s.label} className={`rounded-[14px] border border-[var(--app-hairline)] bg-[var(--app-surface-2)] p-2.5 text-right ${s.full ? 'col-span-2' : ''}`}>
                <span className="block text-[8px] font-extrabold uppercase tracking-wide text-[var(--app-muted)]">{s.label}</span>
                <span className={`mt-1 block break-words text-[10px] font-bold text-[var(--app-ink)] ${s.mono ? 'font-mono' : ''}`}>{s.value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Share report */}
      <section className="mt-3.5 rounded-[20px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-[var(--app-hairline)] pb-2">
          <div className="flex items-center gap-1.5">
            <Share2 size={14} className="text-[var(--app-accent)]" />
            <h4 className="text-[10.5px] font-extrabold text-[var(--app-ink)]">{isAr ? 'شارك تقرير التوافق' : 'Share the compatibility report'}</h4>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold transition ${
              copied ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300' : 'border-[var(--app-hairline)] bg-[var(--app-surface-2)] text-[var(--app-ink-2)]'
            }`}
          >
            {copied ? <CheckCircle2 size={11} /> : <Copy size={11} />}
            {copied ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ التقرير' : 'Copy report')}
          </button>
        </div>
        <p className="mb-2.5 text-[9px] font-semibold leading-relaxed text-[var(--app-muted)]">
          {isAr ? 'شارك النتيجة مع زملاء الصيانة عبر منصات التواصل.' : 'Share the result with fellow technicians across social platforms.'}
        </p>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(getShareMessage())}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/25 bg-[#25D366]/10 px-2.5 py-2 text-[10px] font-extrabold text-emerald-400 transition hover:bg-[#25D366]/25"
          >
            واتساب WhatsApp
          </a>
          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(getShareMessage().replace(shareUrl, ''))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#0088cc]/25 bg-[#0088cc]/10 px-2.5 py-2 text-[10px] font-extrabold text-sky-400 transition hover:bg-[#0088cc]/25"
          >
            تيليجرام Telegram
          </a>
          <button
            type="button"
            onClick={handleFacebookShareClick}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#1877F2]/25 bg-[#1877F2]/10 px-2.5 py-2 text-[10px] font-extrabold text-blue-400 transition hover:bg-[#1877F2]/25"
          >
            فيسبوك Facebook
          </button>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareMessage().replace(shareUrl, ''))}&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--app-hairline)] bg-[var(--app-surface-2)] px-2.5 py-2 text-[10px] font-extrabold text-[var(--app-ink)] transition"
          >
            تويتر / X
          </a>
        </div>
        {copiedFb && (
          <div className="mt-2 rounded-xl border border-[var(--app-hairline)] bg-[var(--app-surface-2)] p-2.5 text-right">
            <p className="text-[9.5px] font-bold text-[var(--app-accent)]">{isAr ? 'تم نسخ التقرير الفني — الصقه داخل نافذة فيسبوك.' : 'Report copied — paste it into the Facebook window.'}</p>
          </div>
        )}
        {typeof navigator !== 'undefined' && !!(navigator as any).share && (
          <div className="mt-2.5 flex justify-center border-t border-[var(--app-hairline)] pt-2.5">
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center gap-1.5 rounded-full border border-[var(--app-hairline)] px-4 py-2 text-[9px] font-bold text-[var(--app-accent)]"
            >
              <Share2 size={12} />
              {isAr ? 'مشاركة النظام السريعة' : 'Quick system share'}
            </button>
          </div>
        )}
      </section>

      {/* Floating action dock */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex w-full max-w-[450px] -translate-x-1/2 items-center gap-2.5 px-4">
        <div className="flex w-full max-w-[390px] items-center gap-2.5 rounded-[24px] border p-2 backdrop-blur-xl" style={{ background: 'var(--app-nav-bg)', borderColor: 'var(--app-nav-border)', boxShadow: 'var(--app-nav-shadow)' }}>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={isAr ? 'نسخ التقرير' : 'Copy report'}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-[var(--app-hairline)] bg-[var(--app-surface)] text-[var(--app-ink)] transition active:scale-95"
          >
            <Copy size={18} />
          </button>
          <button
            type="button"
            onClick={handleTopShare}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[16px] text-[11px] font-extrabold text-[var(--app-on-accent)] transition active:scale-[.98]"
            style={{ background: 'linear-gradient(145deg,var(--app-accent),var(--app-accent-2))', boxShadow: '0 12px 26px rgba(45,226,196,.28)' }}
          >
            <Share2 size={17} />
            {isAr ? 'مشاركة التقرير' : 'Share report'}
          </button>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
          className="fixed inset-0 z-[200] flex select-none flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => { setLightboxImage(null); setLightboxTitle(''); }}
            className="absolute right-4 top-4 z-[210] rounded-full border border-[var(--app-hairline)] bg-black/60 p-3 text-white"
            aria-label="Close"
          >
            <X size={22} />
          </button>
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[85vh] max-w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-[var(--app-hairline)] bg-[var(--app-surface)] p-3 shadow-2xl"
          >
            <img src={lightboxImage} alt={lightboxTitle} className="max-h-[70vh] max-w-[90vw] select-none rounded-2xl object-contain" referrerPolicy="no-referrer" />
            <div className="mb-1 mt-3 px-4 text-center">
              <h3 className="text-base font-extrabold text-[var(--app-accent)]">{lightboxTitle}</h3>
              <div className="mt-2 inline-block rounded-lg border border-[rgba(45,226,196,.25)] bg-[rgba(45,226,196,.15)] px-2.5 py-1 font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--app-accent)]">
                {getCategoryCode(selectedModel, category)}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
