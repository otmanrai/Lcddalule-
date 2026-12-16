import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Smartphone, Cpu, ShieldAlert, Battery, Sparkles, Info, Search, Download, ChevronRight, Mail, Shield, FileText, ExternalLink, AlertTriangle } from 'lucide-react';
import { CategoryCard } from './CategoryCard';
import { GoogleAdBanner } from './GoogleAdBanner';
import { signInWithGoogle } from '../lib/firebase';

export function HomeScreen({ onSelectCategory, onNavigateComparator, onNavigateLegal, onSearchQueryClick, onPrintPdfClick, t, profile, user, searchUsageList = [], onUpgradeClick, onLoginClick, googleAds, isPremium, appBranding, onInstallApp }: any) {
  const isAr = !t.appName.includes("Compatibility");
  const [activeTab, setActiveTab] = useState<'LCD' | 'IC' | 'SCREEN_PROTECTOR' | 'BATTERY' | 'COMPARATOR'>('LCD');

  const shortcuts = [
    {
      id: 'LCD' as const,
      title: isAr ? 'شاشات LCD' : 'LCD Screens',
      subtitle: isAr ? 'مطابقات شاشات' : 'Screen Matches',
      themeColor: '#00D2D2',
      icon: <Smartphone size={18} />,
      action: () => onSelectCategory('LCD')
    },
    {
      id: 'IC' as const,
      title: isAr ? 'قطع IC' : 'Chips / IC',
      subtitle: isAr ? 'بدائل الدوائر' : 'Power & Charge',
      themeColor: '#FB8C00',
      icon: <Cpu size={18} />,
      action: () => onSelectCategory('IC')
    },
    {
      id: 'SCREEN_PROTECTOR' as const,
      title: isAr ? 'واقي زجاج' : 'Cover Glass',
      subtitle: isAr ? 'أبعاد متوافقة' : 'Dimension Match',
      themeColor: '#4CAF50',
      icon: <ShieldAlert size={18} />,
      action: () => onSelectCategory('SCREEN_PROTECTOR')
    },
    {
      id: 'BATTERY' as const,
      title: isAr ? 'البطارية' : 'Batteries',
      subtitle: isAr ? 'توافق السعة' : 'Capacity Match',
      themeColor: '#F44336',
      icon: <Battery size={18} />,
      action: () => onSelectCategory('BATTERY')
    },
    {
      id: 'COMPARATOR' as const,
      title: isAr ? 'المقارن' : 'Comparator',
      subtitle: isAr ? 'مقارن الدبابيس' : 'Pin-to-Pin Check',
      themeColor: '#9C27B0',
      icon: <Sparkles size={18} />,
      action: onNavigateComparator
    }
  ];

  const handleShortcutClick = (shortcut: any) => {
    setActiveTab(shortcut.id);
    setTimeout(() => {
      shortcut.action();
    }, 180);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6 font-sans"
    >
      <div className="flex justify-between items-center text-white">
        <div className="p-2 bg-slate-teal/60 rounded-full border border-midnight-teal backdrop-blur-md">
          <Info size={20} className="text-cyber-cyan" />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-cyber-cyan font-sans">{t.appName}</span>
          {appBranding?.appIconUrl ? (
            <img src={appBranding.appIconUrl} alt="App Icon" className="w-5 h-5 object-contain rounded bg-white p-0.5" />
          ) : (
            <Smartphone size={20} className="text-cyber-cyan" />
          )}
        </div>
      </div>

      {/* Daily Search Limits Tracker card */}
      <div className="bg-slate-teal rounded-3xl p-4 shadow-sm border border-midnight-teal flex items-center justify-between gap-3 text-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-obsidian text-cyber-cyan rounded-2xl border border-midnight-teal/65">
            <Search size={18} />
          </div>
          <div className="text-right">
            <span className="text-[10px] font-extrabold text-gray-green block tracking-wide uppercase">{t.searchRemaining}</span>
            <span className="font-extrabold text-sm text-slate-150">
              {isPremium ? (
                <span className="text-cyber-cyan flex items-center gap-1">
                  <Sparkles size={14} className="inline animate-pulse text-cyber-cyan" /> {t.unlimitedSearch}
                </span>
              ) : (
                <span>
                  {user ? (20 - searchUsageList.length) : (5 - searchUsageList.length)} / {user ? 20 : 5}
                </span>
              )}
            </span>
          </div>
        </div>
        {!isPremium && (
          <button 
            onClick={() => {
              if (user) {
                onUpgradeClick?.();
              } else {
                onLoginClick?.();
              }
            }}
            className="text-[10px] font-black bg-gradient-to-r from-cyber-cyan to-cyan-500 text-obsidian px-3.5 py-2 rounded-full hover:scale-105 hover:brightness-110 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            {user ? t.proNeeded : t.signInWithGoogle}
          </button>
        )}
      </div>

      {/* PWA Promo Install Card */}
      <div className="bg-gradient-to-l from-cyber-cyan/15 to-transparent border border-cyber-cyan/25 rounded-3xl p-4 flex items-center justify-between gap-4 text-slate-100 relative overflow-hidden backdrop-blur-sm shadow-md">
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-cyber-cyan/10 to-transparent pointer-events-none blur-sm" />
        <div className="flex items-center gap-3 relative z-10 text-right">
          <div className="p-3 bg-obsidian text-cyber-cyan rounded-2xl border border-cyber-cyan/35 shadow-inner">
            <Download size={18} className="animate-bounce" />
          </div>
          <div className="text-right">
            <span className="text-[11px] font-black text-slate-100 block">تنزيل أيقونة التطبيق على سطح الهاتف</span>
            <span className="text-[9px] font-extrabold text-[#00D2D2] block mt-0.5">وصول سريع وفوري لدليل DALULE بلمسة واحدة</span>
          </div>
        </div>
        <button 
          onClick={onInstallApp}
          className="relative z-10 text-[10px] font-black bg-gradient-to-r from-[#00D2D2] to-cyan-400 text-obsidian px-4 py-2.5 rounded-full hover:scale-105 hover:brightness-110 transition-all shadow-[0_4px_12px_rgba(0,210,210,0.25)] active:scale-95 cursor-pointer shrink-0"
        >
          تثبيت الآن
        </button>
      </div>

      {/* Quick Access Menu & Navigation Tab Layout */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-black tracking-wider text-gray-green uppercase">
            {isAr ? 'الوصول السريع للأقسام والأدوات' : 'Quick Access Shortcuts'}
          </span>
          <span className="text-[8px] font-bold text-cyber-cyan tracking-widest uppercase">
            {isAr ? 'توافق فوري' : 'Instant Match'}
          </span>
        </div>
        
        <div className="flex space-x-4 space-x-reverse overflow-x-auto no-scrollbar scroll-smooth pb-1 pt-0.5" style={{ WebkitOverflowScrolling: 'touch' }}>
          {shortcuts.map((shortcut) => {
            const isActive = activeTab === shortcut.id;
            return (
              <button
                key={shortcut.id}
                id={`shortcut-tab-${shortcut.id}`}
                style={{ backgroundColor: isActive ? '#00D2D2' : '#0A262D' }}
                onClick={() => handleShortcutClick(shortcut)}
                className={`flex-shrink-0 rounded-3xl p-4 w-[114px] text-center space-y-3 flex flex-col items-center transition-all border duration-300 transform active:scale-95 cursor-pointer ${
                  isActive
                    ? 'bg-[#00D2D2] border-[#00D2D2] text-[#021419] shadow-[0_4px_20px_rgba(0,210,210,0.3)] font-black'
                    : 'bg-[#0A262D] border-[#143B45] text-slate-100 hover:border-[#00D2D2] hover:shadow-[0_0_15px_rgba(0,210,210,0.3)]'
                }`}
              >
                {/* Center Icon Container */}
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center border transition-colors"
                  style={{ 
                    backgroundColor: `${shortcut.themeColor}1A`, 
                    borderColor: `${shortcut.themeColor}33` 
                  }}
                >
                  <div style={{ color: isActive ? '#021419' : shortcut.themeColor }} className="transition-all scale-105">
                    {shortcut.icon}
                  </div>
                </div>

                {/* Text Labels */}
                <div className="space-y-1 w-full">
                  <h4 
                    className="text-[11px] font-black leading-tight truncate w-full text-center tracking-tight font-display"
                    style={{ color: isActive ? '#021419' : '#FFFFFF' }}
                  >
                    {shortcut.title}
                  </h4>
                  <p 
                    className="text-[8px] font-bold truncate w-full text-center"
                    style={{ color: isActive ? '#021419' : '#7C989E' }}
                  >
                    {shortcut.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 pt-1">
        <CategoryCard 
          icon={<Smartphone size={24} className="text-[#00D2D2]" />}
          title={t.lcdTitle}
          desc={t.lcdDesc}
          iconBg="bg-cyber-cyan/10 border border-cyber-cyan/25"
          onClick={() => onSelectCategory('LCD')}
        />
        
        <CategoryCard 
          icon={<Cpu size={24} className="text-[#FB8C00]" />}
          title={t.icTitle}
          desc={t.icDesc}
          iconBg="bg-orange-950/20 border border-orange-500/20"
          onClick={() => onSelectCategory('IC')}
        />

        <CategoryCard 
          icon={<ShieldAlert size={24} className="text-[#4CAF50]" />}
          title={t.spTitle}
          desc={t.spDesc}
          iconBg="bg-emerald-950/20 border border-emerald-500/20"
          onClick={() => onSelectCategory('SCREEN_PROTECTOR')}
        />

        <CategoryCard 
          icon={<Battery size={24} className="text-[#F44336]" />}
          title={t.batteryTitle}
          desc={t.batteryDesc}
          iconBg="bg-rose-950/20 border border-rose-500/20"
          onClick={() => onSelectCategory('BATTERY')}
        />

        {/* Advanced Spec Comparison Dual Tool */}
        <motion.button 
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNavigateComparator}
          className="w-full flex items-center gap-4 p-4 rounded-[20px] shadow-[0_4px_18px_rgba(0,210,210,0.06)] border-2 border-dashed border-cyber-cyan/30 bg-gradient-to-r from-slate-teal to-obsidian hover:border-cyber-cyan transition-all cursor-pointer group text-right justify-between"
          dir="rtl"
        >
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <div className="p-3 bg-obsidian text-cyber-cyan rounded-[15px] border border-midnight-teal shrink-0">
              <Sparkles size={24} className="animate-pulse text-cyber-cyan" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-extrabold text-[#00D2D2] text-base tracking-tight truncate">
                {isAr ? 'مقارن المطابقات والبدائل الاحترافي 🔍' : 'Professional Match Comparator Tool 🔍'}
              </h3>
              <p className="text-xs text-gray-green leading-tight truncate">
                {isAr ? 'مقارنة فنية لشاشتين ودبابيس الفلاتة وجهاً لوجه' : 'Compare pins, sizing, and compatibility of 2 models'}
              </p>
            </div>
          </div>
          <ChevronRight size={20} className="text-cyber-cyan group-hover:translate-x-[-4px] transition-transform shrink-0" />
        </motion.button>
      </div>

      {/* Trending Search Keywords Section to optimize Google SEO and aid phone technicians */}
      <div className="bg-gradient-to-l from-slate-teal to-[#0A262D] border border-cyber-cyan/15 rounded-3xl p-5 text-slate-200 shadow-md">
        <h3 className="text-xs font-black text-[#00D2D2] tracking-wider uppercase mb-3 flex items-center gap-1.5 justify-start">
          <Sparkles size={14} className="text-cyber-cyan animate-pulse shrink-0" />
          <span>{isAr ? 'الكلمات الأكثر بحثاً ومطابقة شاشات LCD 🚀' : 'Trending LCD Compatibility Searches 🚀'}</span>
        </h3>
        <p className="text-[11px] text-gray-green mb-4 leading-relaxed">
          {isAr 
            ? 'انقر على أي من الكلمات الأكثر طلباً في محركات البحث لعرض بدائل الشاشات والمطابقة فوراً، أو حمل دليل المطابقة الكامل:' 
            : 'Click on any of the trending Google search terms below to view screen compatibilities instantly or export the full guide:'}
        </p>

        <div className="flex flex-wrap gap-2 justify-start mb-4">
          {[
            { label: 'lcd compatible itel a70', query: 'itel a70' },
            { label: 'lcd compatible spark go 1', query: 'tecno spark go 1' },
            { label: 'lcd compatible redmi 9t', query: 'redmi 9t' },
            { label: 'lcd compatible oppo a15', query: 'oppo a15' },
            { label: 'lcd compatible oppo a18', query: 'oppo a18' },
            { label: 'lcd compatible redmi a3', query: 'redmi a3' },
            { label: 'lcd compatible itel s23', query: 'itel s23' },
            { label: 'lcd compatible x665', query: 'x665' },
            { label: 'lcd compatible oppo a55', query: 'oppo a55' }
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => onSearchQueryClick?.(item.query)}
              className="text-[11px] font-bold bg-[#0A2E35] hover:bg-cyber-cyan hover:text-obsidian text-slate-200 px-3.5 py-2 min-h-[36px] rounded-xl border border-[#14444F] transition-all active:scale-95 cursor-pointer"
            >
              🔍 {item.label}
            </button>
          ))}

          {/* PDF Guide Export Button */}
          <button
            onClick={onPrintPdfClick}
            className="text-[10px] font-black bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-slate-100 px-3.5 py-1.5 rounded-xl border border-emerald-600 transition-all active:scale-95 cursor-pointer flex items-center gap-1 shrink-0 shadow-sm"
          >
            📄 lcd compatible list pdf
          </button>
        </div>
      </div>

      {/* Google Sponsored Ads Insertion */}
      <GoogleAdBanner googleAds={googleAds} isPremium={isPremium} language={isAr ? 'ar' : 'en'} />

      <div className="bg-slate-teal border border-midnight-teal rounded-3xl p-5 text-slate-200 shadow-md relative mt-4">
        <p className="text-xs font-semibold leading-relaxed text-center text-gray-green mb-4">
          {t.techSupport}
        </p>
        <div className="border-t border-midnight-teal/30 pt-4 mt-2">
          <div className="grid grid-cols-2 gap-3 text-center">
            <button 
              onClick={() => onNavigateLegal('ABOUT_US')}
              className="text-[11px] font-black text-cyber-cyan hover:underline hover:text-white transition-colors bg-obsidian/30 min-h-[44px] py-2 px-3 rounded-xl border border-midnight-teal/40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Info size={12} />
              <span>{isAr ? 'من نحن' : 'About Us'}</span>
            </button>
            <button 
              onClick={() => onNavigateLegal('CONTACT_US')}
              className="text-[11px] font-black text-[#00D2D2] hover:underline hover:text-white transition-colors bg-obsidian/30 min-h-[44px] py-2 px-3 rounded-xl border border-midnight-teal/40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Mail size={12} />
              <span>{isAr ? 'اتصل بنا' : 'Contact Us'}</span>
            </button>
            <button 
              onClick={() => onNavigateLegal('PRIVACY_POLICY')}
              className="text-[11px] font-black text-cyber-cyan hover:underline hover:text-white transition-colors bg-obsidian/30 min-h-[44px] py-2 px-3 rounded-xl border border-midnight-teal/40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Shield size={12} />
              <span>{isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}</span>
            </button>
            <button 
              onClick={() => onNavigateLegal('TERMS_OF_SERVICE')}
              className="text-[11px] font-black text-cyber-cyan hover:underline hover:text-white transition-colors bg-obsidian/30 min-h-[44px] py-2 px-3 rounded-xl border border-midnight-teal/40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <FileText size={12} />
              <span>{isAr ? 'شروط الخدمة' : 'Terms of Service'}</span>
            </button>
          </div>

          {/* Crawlable SEO & Indexing Links for Bots and Users */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 pt-3 border-t border-midnight-teal/20 text-[10px] text-gray-green font-bold">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-3 py-1.5 bg-obsidian/40 hover:bg-slate-teal border border-midnight-teal/40 rounded-lg text-cyber-cyan hover:text-white transition-all flex items-center gap-1"
            >
              <ExternalLink size={10} />
              <span>{isAr ? 'خريطة الفهرسة (Sitemap.xml)' : 'Sitemap.xml'}</span>
            </a>
            <a
              href="/amp.html"
              className="min-h-[36px] px-3 py-1.5 bg-obsidian/40 hover:bg-slate-teal border border-midnight-teal/40 rounded-lg text-amber-400 hover:text-white transition-all flex items-center gap-1"
            >
              <Sparkles size={10} />
              <span>{isAr ? 'نسخة AMP السريعة' : 'AMP Fast View'}</span>
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-3 py-1.5 bg-obsidian/40 hover:bg-slate-teal border border-midnight-teal/40 rounded-lg text-gray-green hover:text-white transition-all flex items-center gap-1"
            >
              <FileText size={10} />
              <span>robots.txt</span>
            </a>
          </div>

          {/* Editorial guides (static, crawlable content pages) */}
          <div className="mt-3 pt-3 border-t border-midnight-teal/20">
            <p className="text-[10px] font-black text-slate-200 mb-2 text-center">
              {isAr ? '📚 أدلة ومقالات مفيدة لفنيي الصيانة' : '📚 Useful guides for repair technicians'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href="/guides/"
                className="min-h-[36px] px-3 py-1.5 bg-obsidian/40 hover:bg-slate-teal border border-midnight-teal/40 rounded-lg text-cyber-cyan hover:text-white transition-all inline-flex items-center"
              >
                {isAr ? 'كل الأدلة' : 'All guides'}
              </a>
              <a
                href="/guides/how-to-use"
                className="min-h-[36px] px-3 py-1.5 bg-obsidian/40 hover:bg-slate-teal border border-midnight-teal/40 rounded-lg text-gray-green hover:text-white transition-all inline-flex items-center"
              >
                {isAr ? 'كيف تستخدم التطبيق؟' : 'How to use'}
              </a>
              <a
                href="/guides/faq"
                className="min-h-[36px] px-3 py-1.5 bg-obsidian/40 hover:bg-slate-teal border border-midnight-teal/40 rounded-lg text-gray-green hover:text-white transition-all inline-flex items-center"
              >
                {isAr ? 'الأسئلة الشائعة' : 'FAQ'}
              </a>
              <a
                href="/guides/screen-codes-explained"
                className="min-h-[36px] px-3 py-1.5 bg-obsidian/40 hover:bg-slate-teal border border-midnight-teal/40 rounded-lg text-gray-green hover:text-white transition-all inline-flex items-center"
              >
                {isAr ? 'شرح أكواد الشاشات' : 'Screen codes explained'}
              </a>
            </div>
          </div>

          <div className="text-center mt-3 text-[9px] text-gray-green/60 font-mono tracking-wider font-extrabold uppercase">
            © {new Date().getFullYear()} LCD DALULE • ALL RIGHTS RESERVED
          </div>
        </div>
      </div>
    </motion.div>
  );
}
