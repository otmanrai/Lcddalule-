import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Smartphone, Cpu, ShieldAlert, Battery, Sparkles, Search, Download,
  ChevronLeft, ArrowLeft, Info, Mail, Shield, FileText, ExternalLink,
  CheckCircle2, Zap, Heart,
} from 'lucide-react';
import { GoogleAdBanner } from './GoogleAdBanner';
import { phoneModels, brands } from '../data';
import { modelImage } from '../lib/modelImage';
import { PAYPAL_DONATE_URL } from '../lib/support';

const POPULAR_IDS = ['sam_a50', 'ap_14', 'op2', 'inf_smart8'];

const TRENDING = [
  { label: 'lcd compatible itel a70', query: 'itel a70' },
  { label: 'lcd compatible spark go 1', query: 'tecno spark go 1' },
  { label: 'lcd compatible redmi 9t', query: 'redmi 9t' },
  { label: 'lcd compatible oppo a15', query: 'oppo a15' },
  { label: 'lcd compatible oppo a18', query: 'oppo a18' },
  { label: 'lcd compatible redmi a3', query: 'redmi a3' },
  { label: 'lcd compatible itel s23', query: 'itel s23' },
  { label: 'lcd compatible x665', query: 'x665' },
  { label: 'lcd compatible oppo a55', query: 'oppo a55' },
];

function compatibilityLabel(count: number, isAr: boolean): string {
  if (isAr) {
    if (count === 0) return 'لا بدائل مسجلة';
    if (count === 1) return 'بديل واحد متوافق';
    if (count === 2) return 'بديلان متوافقان';
    if (count >= 3 && count <= 10) return `${count} بدائل متوافقة`;
    return `${count} بديلًا متوافقًا`;
  }
  return count === 1 ? '1 compatible model' : `${count} compatible models`;
}

export function HomeScreen({
  onSelectCategory, onNavigateComparator, onNavigateLegal, onSearchQueryClick,
  onPrintPdfClick, onOpenModel, t, profile, user, searchUsageList = [],
  onLoginClick, googleAds, appBranding, onInstallApp,
}: any) {
  const isAr = !t.appName.includes('Compatibility');
  const [query, setQuery] = useState('');

  const dailyLimit = 5;
  const remaining = Math.max(0, dailyLimit - searchUsageList.length);

  const popularModels = useMemo(() => {
    const all = phoneModels as any[];
    const byId = new Map(all.map((m) => [m.id, m]));
    return POPULAR_IDS
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((model: any) => {
        const brand = brands.find((b: any) => b.id === model.brandId);
        const groupSize = all.filter((m) => m.lcdScreenCode && m.lcdScreenCode === model.lcdScreenCode).length;
        return { model, brand, compatibilityCount: Math.max(0, groupSize - 1) };
      });
  }, []);

  const categories = [
    {
      id: 'LCD',
      title: isAr ? 'شاشات LCD' : 'LCD Screens',
      subtitle: isAr ? 'توافق اللوحات' : 'Panel matches',
      icon: <Smartphone size={19} />,
      color: 'var(--app-accent-2)',
      soft: 'var(--app-mint-soft)',
      onClick: () => onSelectCategory('LCD'),
    },
    {
      id: 'BATTERY',
      title: isAr ? 'البطاريات' : 'Batteries',
      subtitle: isAr ? 'توافق السعة' : 'Capacity match',
      icon: <Battery size={19} />,
      color: 'var(--app-amber)',
      soft: 'var(--app-amber-soft)',
      onClick: () => onSelectCategory('BATTERY'),
    },
    {
      id: 'IC',
      title: isAr ? 'الشرائح IC' : 'Chips / IC',
      subtitle: isAr ? 'الشحن واللمس' : 'Power & touch',
      icon: <Cpu size={19} />,
      color: 'var(--app-violet)',
      soft: 'var(--app-violet-soft)',
      onClick: () => onSelectCategory('IC'),
    },
    {
      id: 'SCREEN_PROTECTOR',
      title: isAr ? 'واقي الزجاج' : 'Cover glass',
      subtitle: isAr ? 'أبعاد متطابقة' : 'Dimension match',
      icon: <ShieldAlert size={19} />,
      color: 'var(--app-blue)',
      soft: 'var(--app-blue-soft)',
      onClick: () => onSelectCategory('SCREEN_PROTECTOR'),
    },
  ];

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchQueryClick?.(query.trim());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
      className="px-[18px] pt-[max(0.9rem,env(safe-area-inset-top))] pb-4 font-sans"
    >
      {/* Header */}
      <header className="flex h-[46px] items-center justify-between">
        <div className="flex items-center gap-2.5">
          {appBranding?.appIconUrl ? (
            <img src={appBranding.appIconUrl} alt="App Icon" className="h-10 w-10 rounded-[14px] object-contain bg-white p-1 shadow-[0_8px_20px_rgba(14,165,164,.22)]" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#0F766E] via-[#0EA5A4] to-[#5EEAD4] shadow-[0_8px_20px_rgba(14,165,164,.28)]">
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
                <rect x="5" y="4" width="7" height="15" rx="2.2" stroke="#fff" strokeWidth="1.7" transform="rotate(14 8.5 11.5)" />
                <rect x="12" y="5" width="7" height="15" rx="2.2" stroke="#D8FFFB" strokeWidth="1.7" transform="rotate(-14 15.5 12.5)" />
              </svg>
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[13.5px] font-extrabold leading-tight tracking-[.6px] text-[var(--app-ink)]" style={{ direction: 'ltr' }}>LCD DALULE</div>
            <div className="mt-0.5 text-[9.5px] font-semibold text-[var(--app-muted)]">
              {isAr ? 'دليل الشاشات والتوافق' : 'Screen compatibility guide'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={PAYPAL_DONATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-7 items-center gap-1 rounded-full border border-[rgba(231,165,63,.32)] bg-[var(--app-amber-soft)] px-2.5 text-[9.5px] font-extrabold tracking-[.7px] text-[var(--app-amber)] transition active:scale-95"
            aria-label={isAr ? 'دعم التطبيق عبر PayPal' : 'Support the app via PayPal'}
            title={isAr ? 'التطبيق مجاني — يمكنك المساهمة عبر PayPal' : 'The app is free — you can support it via PayPal'}
          >
            <Heart size={10} />
            {isAr ? 'دعم' : 'Support'}
          </a>
          <button
            type="button"
            onClick={() => onInstallApp?.()}
            className="flex h-9 w-9 items-center justify-center rounded-[12px] border border-[var(--app-hairline)] bg-[var(--app-surface)] text-[var(--app-ink-2)] shadow-[var(--app-card-shadow)] transition active:scale-95"
            aria-label={isAr ? 'تثبيت التطبيق على الهاتف' : 'Install the app'}
          >
            <Download size={16} />
          </button>
        </div>
      </header>

      {/* Editorial intro */}
      <section className="pt-1.5">
        <h1 className="m-0 text-[25px] font-extrabold leading-[1.42] tracking-[-0.2px] text-[var(--app-ink)]">
          {isAr ? (
            <>ابحث عن التوافق<br /><span className="relative text-[var(--app-accent)]">{isAr ? 'في ثانية.' : 'in a second.'}</span></>
          ) : (
            <>Find the match<br /><span className="text-[var(--app-accent)]">in a second.</span></>
          )}
        </h1>
        <p className="mt-1.5 text-[11.5px] font-semibold leading-relaxed text-[var(--app-muted)]">
          {isAr ? 'أكواد الشاشات والبطاريات والشرائح — بدقة الفنيين.' : 'Screen, battery and IC codes — technician-grade precision.'}
        </p>
      </section>

      {/* Search */}
      <form onSubmit={submitSearch} className="mt-3.5 flex h-[54px] items-center gap-2.5 rounded-[19px] border border-[var(--app-field-border)] bg-[var(--app-field-bg)] px-2 pl-3 shadow-[var(--app-card-shadow)]">
        <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[11px] bg-[var(--app-mint-soft)] text-[var(--app-accent-2)]">
          <Search size={17} />
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isAr ? 'اسم الهاتف أو كود القطعة…' : 'Phone name or part code…'}
          aria-label={isAr ? 'البحث في دليل التوافق' : 'Search compatibility guide'}
          className="min-w-0 flex-1 bg-transparent text-[12px] font-semibold text-[var(--app-ink)] outline-none placeholder:text-[var(--app-muted)]"
        />
        <button
          type="submit"
          className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[13px] text-[var(--app-on-accent)] shadow-[0_8px_18px_rgba(14,165,164,.26)] transition active:scale-95"
          style={{ background: 'linear-gradient(145deg, var(--app-accent-2), var(--app-accent))' }}
          aria-label={isAr ? 'ابدأ البحث' : 'Start search'}
        >
          <ArrowLeft size={17} />
        </button>
      </form>

      {/* Daily usage line */}
      <div className="mt-2 flex min-h-[20px] items-center justify-between px-1 text-[10px] font-semibold text-[var(--app-muted)]">
        <span>{
          user
            ? (isAr ? 'بحث غير محدود — الحساب مجاني' : 'Unlimited searches — free account')
            : (isAr ? `المحاولات المجانية المتبقية: ${remaining}/${dailyLimit}` : `Free attempts left: ${remaining}/${dailyLimit}`)
        }</span>
        {!user && (
          <button
            type="button"
            onClick={() => onLoginClick?.()}
            className="font-bold text-[var(--app-accent)] underline decoration-[rgba(14,165,164,.35)] underline-offset-2"
          >
            {isAr ? 'تسجيل الدخول' : 'Sign in'}
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="mb-2.5 mt-[18px] flex items-center justify-between px-0.5">
        <h2 className="m-0 text-[13px] font-extrabold tracking-[-0.1px] text-[var(--app-ink)]">{isAr ? 'التصنيفات' : 'Categories'}</h2>
        <button
          type="button"
          onClick={() => onNavigateComparator?.()}
          className="flex items-center gap-0.5 text-[10px] font-bold text-[var(--app-accent)]"
        >
          <Zap size={11} />
          {isAr ? 'المقارن' : 'Comparator'}
          <ChevronLeft size={11} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-[11px]">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={cat.onClick}
            className="flex h-[82px] items-center gap-2.5 rounded-[20px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-3 text-right shadow-[var(--app-card-shadow)] transition active:scale-[.98]"
          >
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[13px]" style={{ background: cat.soft, color: cat.color }}>
              {cat.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-extrabold leading-tight text-[var(--app-ink)]">{cat.title}</span>
              <span className="mt-0.5 block truncate text-[9px] font-semibold text-[var(--app-muted)]">{cat.subtitle}</span>
            </span>
            <ChevronLeft size={14} className="shrink-0 text-[var(--app-muted)]" />
          </button>
        ))}
      </div>

      {/* Popular models */}
      <div className="mb-2.5 mt-[18px] flex items-center justify-between px-0.5">
        <h2 className="m-0 text-[13px] font-extrabold tracking-[-0.1px] text-[var(--app-ink)]">{isAr ? 'الموديلات الشائعة' : 'Popular models'}</h2>
        <button
          type="button"
          onClick={() => onSearchQueryClick?.('')}
          className="flex items-center gap-0.5 text-[10px] font-bold text-[var(--app-accent)]"
        >
          {isAr ? 'كل الموديلات' : 'All models'}
          <ChevronLeft size={11} />
        </button>
      </div>

      <div className="no-scrollbar -mx-[18px] flex gap-[11px] overflow-x-auto px-[18px] pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
        {popularModels.map(({ model, compatibilityCount }: any) => (
          <button
            key={model.id}
            type="button"
            onClick={() => onOpenModel?.(model)}
            className="w-[164px] shrink-0 rounded-[21px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-[9px] text-right shadow-[var(--app-card-shadow)] transition active:scale-[.98]"
          >
            <div className="flex h-[94px] items-center justify-center overflow-hidden rounded-[15px]" style={{ background: 'linear-gradient(160deg,#F7FBFA,#ECF5F3)' }}>
              <img
                src={modelImage(model)}
                alt={model.modelName}
                loading="lazy"
                className="h-[88px] w-[88px] object-contain"
                style={{ filter: 'drop-shadow(0 6px 10px rgba(12,43,49,.12))' }}
              />
            </div>
            <div className="mt-2 truncate px-0.5 text-[11px] font-extrabold leading-tight text-[var(--app-ink)]">{model.modelName}</div>
            <div className="mt-1.5 inline-flex max-w-full items-center truncate rounded-[7px] border border-[var(--app-chip-border)] bg-[var(--app-chip-bg)] px-1.5 py-1 font-mono text-[8px] font-semibold text-[var(--app-muted)]">
              {model.lcdScreenCode}
            </div>
            <div className="mt-1.5 flex items-center gap-1 text-[8.5px] font-bold text-[var(--app-accent)]">
              <CheckCircle2 size={10} className="shrink-0" />
              <span className="truncate">{compatibilityLabel(compatibilityCount, isAr)}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Comparator callout */}
      <button
        type="button"
        onClick={() => onNavigateComparator?.()}
        className="mt-4 flex w-full items-center gap-2.5 rounded-[19px] p-3 text-right text-[#EAF9F7] shadow-[0_14px_30px_rgba(11,91,90,.2)] transition active:scale-[.98]"
        style={{ background: 'linear-gradient(120deg,#0D3B40,#0B5B5A 65%,#0E8C87)' }}
      >
        <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[12px] bg-white/10 text-[#9BF2E8]">
          <Zap size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[10.5px] font-extrabold">{isAr ? 'مقارن المطابقات الاحترافي' : 'Professional match comparator'}</span>
          <span className="mt-0.5 block truncate text-[8.5px] font-semibold text-[#A9D8D4]">
            {isAr ? 'قارن بين موديلين جنبًا إلى جنب.' : 'Compare two models side by side.'}
          </span>
        </span>
        <ChevronLeft size={16} className="shrink-0 text-[#CFFBF5]" />
      </button>

      {/* Install app */}
      <button
        type="button"
        onClick={() => onInstallApp?.()}
        className="mt-3 flex w-full items-center gap-2.5 rounded-[19px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-3 text-right shadow-[var(--app-card-shadow)] transition active:scale-[.98]"
      >
        <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[12px] bg-[var(--app-mint-soft)] text-[var(--app-accent-2)]">
          <Download size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10.5px] font-extrabold text-[var(--app-ink)]">{isAr ? 'ثبّت التطبيق على هاتفك' : 'Install on your phone'}</span>
          <span className="mt-0.5 block text-[8.5px] font-semibold text-[var(--app-muted)]">
            {isAr ? 'وصول أسرع بلمسة واحدة من الشاشة الرئيسية.' : 'Faster access in one tap from your home screen.'}
          </span>
        </span>
        <ChevronLeft size={15} className="shrink-0 text-[var(--app-muted)]" />
      </button>

      {/* Trending searches */}
      <section className="mt-4 rounded-[22px] border border-[var(--app-hairline)] bg-[var(--app-card-grad)] p-4 shadow-[var(--app-card-shadow)]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="m-0 flex items-center gap-1.5 text-[12px] font-extrabold text-[var(--app-ink)]">
            <Sparkles size={14} className="text-[var(--app-accent)]" />
            {isAr ? 'الأكثر بحثًا' : 'Trending searches'}
          </h3>
          <button
            type="button"
            onClick={onPrintPdfClick}
            className="shrink-0 rounded-full border border-[var(--app-hairline)] bg-[var(--app-surface)] px-2.5 py-1.5 text-[9px] font-bold text-[var(--app-accent)] transition active:scale-95"
          >
            {isAr ? 'تصدير PDF' : 'Export PDF'}
          </button>
        </div>
        <p className="mb-3 text-[10px] font-semibold leading-relaxed text-[var(--app-muted)]">
          {isAr
            ? 'اضغط على أي كلمة لعرض بدائل الشاشات والمطابقة فورًا، أو صدّر دليل المطابقة الكامل.'
            : 'Tap any term to view screen alternatives instantly, or export the full matching guide.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {TRENDING.map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => onSearchQueryClick?.(item.query)}
              className="min-h-[36px] rounded-[12px] border border-[var(--app-chip-border)] bg-[var(--app-chip-bg)] px-3 py-2 text-[10px] font-semibold text-[var(--app-ink-2)] transition active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Sponsored banner */}
      <GoogleAdBanner googleAds={googleAds} language={isAr ? 'ar' : 'en'} />

      {/* Footer */}
      <footer className="mt-4 rounded-[22px] border border-[var(--app-hairline)] bg-[var(--app-card-grad)] p-4 text-center shadow-[var(--app-card-shadow)]">
        <p className="mb-3 text-[10px] font-semibold leading-relaxed text-[var(--app-muted)]">{t.techSupport}</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: isAr ? 'من نحن' : 'About Us', icon: <Info size={12} />, screen: 'ABOUT_US' },
            { label: isAr ? 'اتصل بنا' : 'Contact Us', icon: <Mail size={12} />, screen: 'CONTACT_US' },
            { label: isAr ? 'سياسة الخصوصية' : 'Privacy Policy', icon: <Shield size={12} />, screen: 'PRIVACY_POLICY' },
            { label: isAr ? 'شروط الخدمة' : 'Terms of Service', icon: <FileText size={12} />, screen: 'TERMS_OF_SERVICE' },
          ].map((item) => (
            <button
              key={item.screen}
              type="button"
              onClick={() => onNavigateLegal?.(item.screen)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--app-hairline)] bg-[var(--app-surface)] px-3 py-2 text-[10px] font-bold text-[var(--app-accent)] transition active:scale-95"
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-[var(--app-hairline)] pt-3">
          {[
            { href: '/guides/', label: isAr ? 'كل الأدلة' : 'All guides' },
            { href: '/guides/how-to-use', label: isAr ? 'كيف تستخدم التطبيق؟' : 'How to use' },
            { href: '/guides/faq', label: isAr ? 'الأسئلة الشائعة' : 'FAQ' },
            { href: '/guides/screen-codes-explained', label: isAr ? 'شرح أكواد الشاشات' : 'Screen codes' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-[36px] items-center rounded-[10px] border border-[var(--app-hairline)] bg-[var(--app-surface)] px-3 py-1.5 text-[9.5px] font-bold text-[var(--app-muted)] transition hover:text-[var(--app-accent)]"
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-[9px] font-bold text-[var(--app-muted)]">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1"><ExternalLink size={10} /> Sitemap</a>
          <a href="/amp.html" className="inline-flex items-center gap-1"><Sparkles size={10} /> AMP</a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1"><FileText size={10} /> robots.txt</a>
        </div>
        <div className="mt-3 font-mono text-[8.5px] font-extrabold uppercase tracking-[.8px] text-[var(--app-muted)]/70">
          © {new Date().getFullYear()} LCD DALULE • ALL RIGHTS RESERVED
        </div>
      </footer>
    </motion.div>
  );
}
