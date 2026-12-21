// Settings screen: profile, free account, support, Google Ads admin, branding, accessibility switches.
import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft, LogIn, LogOut, User, Sparkles, Shield, Save, Image as ImageIcon, Activity,
  Compass, Globe, Smartphone, TrendingUp, Link, Clock, CheckCircle2, Moon,
  Bell, CloudOff, HelpCircle, PlusCircle, FileText, Info, Mail, X, Heart
} from 'lucide-react';
import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db, logout } from '../lib/firebase';
import { translations } from '../lib/translations';
import { APP_VERSION } from '../lib/version';
import { OperationType, handleFirestoreError } from '../lib/firestoreError';
import { SettingsToggle, SettingsItem } from './SettingsControls';
import { SUPPORT_EMAIL, PAYPAL_DONATE_URL } from '../lib/support';

const DeepSeekDevStudio = lazy(() => import('./DeepSeekDevStudio'));

export function SettingsPage({ profile, language, onChangeLanguage, onBack, onNavigate, isAdmin, allPhoneModels, brands, googleAds, onSaveGoogleAds, appBranding, onSaveAppBranding, onInstallApp }: any) {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem('app_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncTheme = () => {
      try {
        setIsDarkMode(localStorage.getItem('app_theme') === 'dark');
      } catch {
        setIsDarkMode(false);
      }
    };
    window.addEventListener('lcd-theme-change', syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      window.removeEventListener('lcd-theme-change', syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);
  const [notifications, setNotifications] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const [localAdSettings, setLocalAdSettings] = useState(() => {
    return googleAds || {
      isEnabled: true,
      bannerUrlOrHtml: '',
      linkUrl: '',
      adFormat: 'text',
      adTitle: '',
      bannerImageUrl: '',
      adSenseClient: '',
      adSenseSlot: ''
    };
  });
  const [isSavingAds, setIsSavingAds] = useState(false);

  const [localBrandingSettings, setLocalBrandingSettings] = useState(() => {
    return appBranding || {
      appIconUrl: '',
      faviconUrl: ''
    };
  });
  const [isSavingBranding, setIsSavingBranding] = useState(false);

  useEffect(() => {
    if (googleAds) {
      setLocalAdSettings(googleAds);
    }
  }, [googleAds]);

  useEffect(() => {
    if (appBranding) {
      setLocalBrandingSettings(appBranding);
    }
  }, [appBranding]);

  const handleSaveAds = async () => {
    setIsSavingAds(true);
    try {
      await onSaveGoogleAds(localAdSettings);
      alert(language === 'ar' ? "تم حفظ إعدادات إعلان Google وتحديثها لجميع الأجهزة النشطة والزوار بنجاح! 🎉" : "Google Ad Settings saved and active for all visitors and members! 🎉");
    } catch (e: any) {
      console.error(e);
      alert(language === 'ar' ? "فشلت عملية الحفظ: " + e.message : "Failed to save: " + e.message);
    } finally {
      setIsSavingAds(false);
    }
  };

  const handleSaveBranding = async () => {
    setIsSavingBranding(true);
    try {
      await onSaveAppBranding(localBrandingSettings);
      alert(language === 'ar' ? "تم حفظ وتطبيق إعدادات أيقونة التطبيق والـ Favicon بنجاح! 🎉" : "App branding & Favicon settings saved and applied successfully! 🎉");
    } catch (e: any) {
      console.error(e);
      alert(language === 'ar' ? "فشلت عملية حفظ الأيقونات: " + e.message : "Failed to save branding: " + e.message);
    } finally {
      setIsSavingBranding(false);
    }
  };

  const t = translations[language as 'ar' | 'en'] || translations['ar'];

  const stats = {
    suggested: 24,
    approved: 18
  };

  const VISITS_PAGE_SIZE = 20;
  const [visitsData, setVisitsData] = useState<any[]>([]);
  const [visitsCursor, setVisitsCursor] = useState<QueryDocumentSnapshot | null>(null);
  const [visitsHasMore, setVisitsHasMore] = useState(false);
  const [isLoadingMoreVisits, setIsLoadingMoreVisits] = useState(false);
  const [totalVisitsCount, setTotalVisitsCount] = useState<number | null>(null);
  const visitsCursorInitialized = useRef(false);
  const [filterReferrer, setFilterReferrer] = useState<string>('all');
  const [filterDevice, setFilterDevice] = useState<string>('all');

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    visitsCursorInitialized.current = false;

    // Live updates are limited to the newest 20 visits (one extra sentinel doc
    // tells us whether more exist). Older visits are loaded on demand.
    const q = query(
      collection(db, 'visits'),
      orderBy('lastActive', 'desc'),
      limit(VISITS_PAGE_SIZE + 1),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (cancelled) return;
      const newestDocs = snapshot.docs.slice(0, VISITS_PAGE_SIZE);
      const newest = newestDocs.map((d) => ({ id: d.id, ...d.data() }));
      const newestIds = new Set(newest.map((v: any) => v.id));
      setVisitsData((prev) => [
        ...newest,
        ...prev.filter((v) => !newestIds.has(v.id)),
      ]);
      if (!visitsCursorInitialized.current) {
        visitsCursorInitialized.current = true;
        setVisitsCursor(newestDocs.length ? newestDocs[newestDocs.length - 1] : null);
        setVisitsHasMore(snapshot.docs.length > VISITS_PAGE_SIZE);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'visits');
    });

    // Exact total count without downloading every visits document.
    getCountFromServer(collection(db, 'visits')).then((aggregate) => {
      if (!cancelled) setTotalVisitsCount(aggregate.data().count);
    }).catch(() => {});

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isAdmin]);

  const loadMoreVisits = async () => {
    if (!visitsCursor || isLoadingMoreVisits) return;
    setIsLoadingMoreVisits(true);
    try {
      const snap = await getDocs(query(
        collection(db, 'visits'),
        orderBy('lastActive', 'desc'),
        startAfter(visitsCursor),
        limit(VISITS_PAGE_SIZE + 1),
      ));
      const pageDocs = snap.docs.slice(0, VISITS_PAGE_SIZE);
      setVisitsData((prev) => {
        const seen = new Set(prev.map((v) => v.id));
        return [
          ...prev,
          ...pageDocs.map((d) => ({ id: d.id, ...d.data() })).filter((v) => !seen.has(v.id)),
        ];
      });
      setVisitsCursor(pageDocs.length ? pageDocs[pageDocs.length - 1] : null);
      setVisitsHasMore(snap.docs.length > VISITS_PAGE_SIZE);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'visits');
    } finally {
      setIsLoadingMoreVisits(false);
    }
  };

  const openWhatsApp = () => {
    window.open("https://wa.me/212677421903", "_blank");
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="space-y-6 pb-40 text-right font-sans"
    >
      <div className="flex items-center gap-4 text-[var(--app-ink)]">
        <button type="button" aria-label={language === 'ar' ? 'رجوع' : 'Back'} onClick={onBack} className="p-2 hover:bg-slate-teal/60 rounded-full transition-colors border border-midnight-teal shrink-0 cursor-pointer">
          <ArrowLeft size={24} className={language === 'ar' ? 'rotate-180' : ''} />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-center pr-8 font-display text-cyber-cyan">{t.settings}</h2>
        </div>
      </div>

      <div className="space-y-6">
        {/* Profile Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-2">
            {!profile ? (
              <button 
                onClick={() => {
                  localStorage.setItem('guest_mode', 'false');
                  window.location.reload();
                }} 
                className="text-[10px] font-bold text-[var(--app-good)] uppercase bg-[var(--app-good-soft)] border border-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-1 cursor-pointer"
              >
                <LogIn size={12} />
                {t.loginNow}
              </button>
            ) : (
              <button 
                onClick={() => {
                  logout();
                  localStorage.setItem('guest_mode', 'false');
                }} 
                className="text-[10px] font-bold text-[var(--app-danger)] uppercase bg-[var(--app-danger-soft)] border border-rose-500/20 px-3 py-1 rounded-full flex items-center gap-1 cursor-pointer"
              >
                <LogOut size={12} />
                {t.logout}
              </button>
            )}
            <h3 className="text-[10px] font-bold text-cyber-cyan uppercase tracking-widest text-right">{t.profile}</h3>
          </div>
          <div className="bg-slate-teal rounded-[25px] p-5 border border-midnight-teal flex items-center gap-4 shadow-md">
            <div className="w-14 h-14 bg-obsidian rounded-full flex items-center justify-center text-[var(--app-ink)] shadow-lg overflow-hidden border-2 border-midnight-teal">
              {profile?.photoURL ? (
                <img src={profile.photoURL} className="w-full h-full object-cover" alt={profile.displayName || ''} loading="lazy" />
              ) : (
                <User size={28} className="text-gray-green" />
              )}
            </div>
            <div className="flex-1 text-right">
              <h4 className="font-bold text-[var(--app-ink)]">{profile?.displayName || t.guestBadge}</h4>
              <p className="text-xs text-gray-green">{profile?.email || (language === 'ar' ? 'تصفح كزائر (5 محاولات مجانية)' : 'Browsing as Guest (5 free attempts)')}</p>
              {profile && (
                <div className="mt-1 bg-[var(--app-good-soft)] border border-emerald-500/25 text-[var(--app-good)] text-[9px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 leading-none shadow-none">
                  <Sparkles size={10} />
                  {language === 'ar' ? 'حساب مجاني' : 'FREE ACCOUNT'}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* DeepSeek In-App Development & Security Studio */}
        <section className="space-y-3">
          <Suspense fallback={null}>
          <DeepSeekDevStudio
            language={language}
            isAdmin={isAdmin}
            allPhoneModels={allPhoneModels || []}
            brands={brands || []}
            profile={profile}
          />
          </Suspense>
        </section>

        {/* Google Ads Admin Section */}
        {isAdmin && (
          <section className="space-y-3">
            <h3 className="text-[10px] font-bold text-rose-450 uppercase tracking-widest px-2 text-right">لوحة التحكم الفني والمدير المسؤول 🛠️</h3>
            <div className="bg-slate-teal rounded-[25px] p-6 border border-midnight-teal shadow-[0_4px_20px_rgba(0,0,0,0.15)] space-y-4 text-right" dir="rtl">
              <div className="flex items-center justify-start gap-2 border-b border-midnight-teal pb-3">
                <Shield className="text-rose-450" size={18} />
                <span className="font-black text-[var(--app-ink)] text-sm">إدارة إعلانات جوجل المروّجة</span>
              </div>
              
              <div className="space-y-4">
                {/* Is Enabled */}
                <div className="flex justify-between items-center p-3 bg-obsidian rounded-xl border border-midnight-teal">
                  <label className="text-xs font-bold text-[var(--app-ink)]">تفعيل ظهور الإعلان للأعضاء والزوار</label>
                  <button 
                    onClick={() => {
                      const updated = { ...localAdSettings, isEnabled: !localAdSettings.isEnabled };
                      setLocalAdSettings(updated);
                    }}
                    className={`w-12 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer ${localAdSettings.isEnabled ? 'bg-emerald-500 glow-emerald-sm' : 'bg-midnight-teal'}`}
                  >
                    <div 
                      className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${localAdSettings.isEnabled ? 'right-7' : 'right-1'}`}
                    />
                  </button>
                </div>

                {/* Ad Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-green block text-right">عنوان الإعلان (ملاحظة صغيرة بالرأس)</label>
                  <input
                    type="text"
                    dir="rtl"
                    className="w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 text-xs font-bold text-[var(--app-ink)] placeholder-gray-green text-right"
                    placeholder="مثال: إعلان ممول من جوجل"
                    value={localAdSettings.adTitle || ''}
                    onChange={(e) => setLocalAdSettings({ ...localAdSettings, adTitle: e.target.value })}
                  />
                </div>

                {/* Ad Format Selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-green block text-right">نوع الإعلان المعروض</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setLocalAdSettings({ ...localAdSettings, adFormat: 'text' })}
                      className={`p-2 rounded-xl text-[10px] font-extrabold border transition-all cursor-pointer ${localAdSettings.adFormat === 'text' ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan font-black' : 'bg-obsidian border-midnight-teal text-gray-green hover:text-[var(--app-ink)] hover:border-cyber-cyan/35'}`}
                    >
                      نص ورابط
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocalAdSettings({ ...localAdSettings, adFormat: 'image' })}
                      className={`p-2 rounded-xl text-[10px] font-extrabold border transition-all cursor-pointer ${localAdSettings.adFormat === 'image' ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan font-black' : 'bg-obsidian border-midnight-teal text-gray-green hover:text-[var(--app-ink)] hover:border-cyber-cyan/35'}`}
                    >
                      بانر (صورة)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocalAdSettings({ ...localAdSettings, adFormat: 'html' })}
                      className={`p-2 rounded-xl text-[10px] font-extrabold border transition-all cursor-pointer ${localAdSettings.adFormat === 'html' ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan font-black' : 'bg-obsidian border-midnight-teal text-gray-green hover:text-[var(--app-ink)] hover:border-cyber-cyan/35'}`}
                    >
                      كود HTML مخصص
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocalAdSettings({ ...localAdSettings, adFormat: 'adsense' })}
                      className={`p-2 rounded-xl text-[10px] font-extrabold border transition-all cursor-pointer ${localAdSettings.adFormat === 'adsense' ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan font-black animate-pulse' : 'bg-obsidian border-midnight-teal text-gray-green hover:text-[var(--app-ink)] hover:border-cyber-cyan/35'}`}
                    >
                      ربط كود AdSense 🔑
                    </button>
                  </div>
                </div>

                {/* AdSense inputs */}
                {localAdSettings.adFormat === 'adsense' && (
                  <div className="space-y-4 p-4 bg-[var(--app-good-soft)] rounded-2xl border border-emerald-500/25 flex flex-col gap-3">
                    <div className="flex items-center gap-1.5 border-b border-emerald-500/10 pb-2">
                      <Sparkles size={14} className="text-[var(--app-good)] animate-pulse" />
                      <span className="text-xs font-black text-[var(--app-good)]">إعدادات حساب Google AdSense</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-green block text-right">رقم الناشر (Publisher Client ID - ca-pub)</label>
                      <input
                        type="text"
                        dir="ltr"
                        className="w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-emerald-500/30 text-xs font-mono text-[var(--app-good)] text-left font-bold"
                        placeholder="مثال: ca-pub-1234567890123456"
                        value={localAdSettings.adSenseClient || ''}
                        onChange={(e) => setLocalAdSettings({ ...localAdSettings, adSenseClient: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-green block text-right">معرف الوحدة الإعلانية (Ad Slot ID - اختياري)</label>
                      <input
                        type="text"
                        dir="ltr"
                        className="w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-emerald-500/30 text-xs font-mono text-[var(--app-good)] text-left font-bold"
                        placeholder="مثال: 9876543210"
                        value={localAdSettings.adSenseSlot || ''}
                        onChange={(e) => setLocalAdSettings({ ...localAdSettings, adSenseSlot: e.target.value })}
                      />
                    </div>
                    <p className="text-[9px] text-[var(--app-good)] font-bold leading-normal text-right">
                      * عند الحفظ والتفعيل، سيتم تحميل وعرض إعلانات Google AdSense الرسمية بشكل متجاوب تلقائياً في الشاشات الرئيسية وشاشات النتائج.
                    </p>
                  </div>
                )}

                {/* Banner Text / HTML code  */}
                {localAdSettings.adFormat !== 'adsense' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-green block text-right">
                      {localAdSettings.adFormat === 'html' ? 'كود الـ HTML البرمجي للإعلان (AdSense / iFrame)' : 'نص الإعلان والرسالة الدعائية المكتوبة'}
                    </label>
                    <textarea
                      rows={3}
                      dir={localAdSettings.adFormat === 'html' ? 'ltr' : 'rtl'}
                      className={`w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 text-xs font-semibold text-[var(--app-ink)] placeholder-gray-green leading-relaxed ${localAdSettings.adFormat === 'html' ? 'text-left font-mono' : 'text-right font-sans'}`}
                      placeholder={localAdSettings.adFormat === 'html' ? '<div>... AdSense Script ...</div>' : 'اكتب نص الإعلان الذي سيظهر للمستخدمين والزوار'}
                      value={localAdSettings.bannerUrlOrHtml || ''}
                      onChange={(e) => setLocalAdSettings({ ...localAdSettings, bannerUrlOrHtml: e.target.value })}
                    />
                  </div>
                )}

                {/* Target Link URL */}
                {localAdSettings.adFormat !== 'html' && localAdSettings.adFormat !== 'adsense' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-green block text-right">رابط التوجيه عند الضغط (Link URL)</label>
                    <input
                      type="text"
                      dir="ltr"
                      className="w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 text-xs font-mono text-[var(--app-ink)] text-left placeholder-gray-green"
                      placeholder="https://wa.me/... or https://..."
                      value={localAdSettings.linkUrl || ''}
                      onChange={(e) => setLocalAdSettings({ ...localAdSettings, linkUrl: e.target.value })}
                    />
                  </div>
                )}

                {/* Banner Image URL */}
                {localAdSettings.adFormat === 'image' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-green block text-right">رابط صورة البانر (Banner Image URL)</label>
                    <input
                      type="text"
                      dir="ltr"
                      className="w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 text-xs font-mono text-[var(--app-ink)] text-left placeholder-gray-green"
                      placeholder="https://example.com/ad-banner.jpg"
                      value={localAdSettings.bannerImageUrl || ''}
                      onChange={(e) => setLocalAdSettings({ ...localAdSettings, bannerImageUrl: e.target.value })}
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSaveAds}
                  disabled={isSavingAds}
                  className="w-full py-4 bg-gradient-to-r from-cyber-cyan to-cyan-500 text-[var(--app-on-accent)] font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSavingAds ? (
                    <div className="w-4 h-4 border-2 border-obsidian/20 border-t-obsidian rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save size={14} />
                      حفظ وتحديث الإعلان مباشرة للجميع 🚀
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* App Branding Customization Card */}
            <div className="bg-slate-teal rounded-[25px] p-6 border border-midnight-teal shadow-[0_4px_20px_rgba(0,0,0,0.15)] space-y-4 text-right mt-4" dir="rtl">
              <div className="flex items-center justify-start gap-2 border-b border-midnight-teal pb-3">
                <ImageIcon className="text-cyber-cyan" size={18} />
                <span className="font-black text-[var(--app-ink)] text-sm">تخصيص أيقونات التطبيق (Branding)</span>
              </div>
              
              <div className="space-y-4">
                {/* App Icon Input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-green block text-right">رابط أيقونة التطبيق (App Icon URL)</label>
                  <input
                    type="text"
                    dir="ltr"
                    className="w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 text-xs font-mono text-[var(--app-ink)] placeholder-gray-green text-left"
                    placeholder="https://example.com/logo.png"
                    value={localBrandingSettings.appIconUrl || ''}
                    onChange={(e) => setLocalBrandingSettings({ ...localBrandingSettings, appIconUrl: e.target.value })}
                  />
                  <p className="text-[9px] text-gray-green font-bold">
                    * يفضل استخدام رابط لصورة شفافة (PNG / SVG) لتظهر بشكل منسق في الشاشة الرئيسية وشاشة تسجيل الدخول.
                  </p>
                </div>

                {/* Favicon Input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-green block text-right">رابط أيقونة المتصفح (Favicon URL)</label>
                  <input
                    type="text"
                    dir="ltr"
                    className="w-full p-3 bg-obsidian border border-midnight-teal rounded-xl outline-none focus:ring-1 focus:ring-cyber-cyan/30 text-xs font-mono text-[var(--app-ink)] placeholder-gray-green text-left"
                    placeholder="https://example.com/favicon.ico"
                    value={localBrandingSettings.faviconUrl || ''}
                    onChange={(e) => setLocalBrandingSettings({ ...localBrandingSettings, faviconUrl: e.target.value })}
                  />
                  <p className="text-[9px] text-gray-green font-bold">
                    * أيقونة الـ favicon تظهر في شريط عناوين المتصفح وعلامات التبويب.
                  </p>
                </div>

                {/* Preview Icons */}
                {(localBrandingSettings.appIconUrl || localBrandingSettings.faviconUrl) && (
                  <div className="p-3 bg-obsidian rounded-xl border border-midnight-teal flex items-center justify-around">
                    {localBrandingSettings.appIconUrl && (
                      <div className="text-center space-y-1">
                        <span className="text-[9px] font-bold text-gray-green block">معاينة الأيقونة</span>
                        <div className="w-12 h-12 flex items-center justify-center bg-slate-teal rounded border border-midnight-teal p-1 shadow-sm mx-auto overflow-hidden">
                          <img src={localBrandingSettings.appIconUrl} alt="App Icon Preview" className="max-w-full max-h-full object-contain" />
                        </div>
                      </div>
                    )}
                    {localBrandingSettings.faviconUrl && (
                      <div className="text-center space-y-1">
                        <span className="text-[9px] font-bold text-gray-green block">معاينة الـ Favicon</span>
                        <div className="w-8 h-8 flex items-center justify-center bg-slate-teal rounded border border-midnight-teal p-0.5 shadow-sm mx-auto overflow-hidden">
                          <img src={localBrandingSettings.faviconUrl} alt="Favicon Preview" className="max-w-full max-h-full object-contain" />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSaveBranding}
                  disabled={isSavingBranding}
                  className="w-full py-4 bg-gradient-to-r from-cyber-cyan to-cyan-500 text-[var(--app-on-accent)] font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSavingBranding ? (
                    <div className="w-4 h-4 border-2 border-obsidian/20 border-t-obsidian rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save size={14} />
                      حفظ وتطبيق شعارات التطبيق فوراً 🎨
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* لوحة تحليلات وإحصائيات حركة مرور زوار الموقع */}
            <div className="bg-slate-teal rounded-[25px] p-6 border border-midnight-teal shadow-[0_4px_20px_rgba(0,0,0,0.15)] space-y-6 text-right mt-4" dir="rtl">
              <div className="flex items-center justify-between border-b border-midnight-teal pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="text-cyber-cyan animate-pulse" size={18} />
                  <span className="font-black text-[var(--app-ink)] text-sm">إحصائيات المنصة ومصادر الزيارة 📈</span>
                </div>
                {(() => {
                  const FIVE_MIN = 5 * 60 * 1000;
                  const activeNow = visitsData.filter(v => (v.lastActive || v.timestamp || 0) > (Date.now() - FIVE_MIN)).length;
                  if (activeNow > 0) {
                    return (
                      <span className="px-3 py-1 text-[9px] font-bold bg-[var(--app-good-soft)] text-[var(--app-good)] border border-emerald-500/25 rounded-full flex items-center gap-1.5 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {activeNow} {language === 'ar' ? 'فنيي صيانة نشطين الآن' : 'Active techs now'}
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>

              {/* KPI Counters Grid */}
              {(() => {
                const totalVisits = visitsData.length;
                const FIVE_MIN = 5 * 60 * 1000;
                const activeNow = visitsData.filter(v => (v.lastActive || v.timestamp || 0) > (Date.now() - FIVE_MIN)).length;
                
                const devices = { Mobile: 0, Tablet: 0, Desktop: 0 };
                const referrals: Record<string, number> = {};
                const osBreakdown: Record<string, number> = {};
                const browsers: Record<string, number> = {};
                const campaigns: Record<string, number> = {};

                visitsData.forEach(v => {
                  // Device
                  const d = (v.device || 'Desktop') as 'Mobile' | 'Tablet' | 'Desktop';
                  if (devices[d] !== undefined) devices[d] += 1;

                  // Referrer domain parsing
                  let ref = v.referrer || 'Direct (No Referrer)';
                  if (ref.includes('google.com')) ref = 'Google Search 🔍';
                  else if (ref.includes('facebook.com')) ref = 'Facebook 👥';
                  else if (ref.includes('wa.me') || ref.includes('whatsapp.com')) ref = 'WhatsApp 🟢';
                  else if (ref.includes('t.co') || ref.includes('twitter.com')) ref = 'Twitter / X 🐦';
                  else if (ref.includes('instagram.com')) ref = 'Instagram 📷';
                  else if (ref.includes('youtube.com')) ref = 'YouTube 🔴';
                  else if (ref.includes('localhost') || ref.includes('127.0.0.1')) ref = 'Local Development 🛠️';
                  else if (ref.includes('europe-west')) ref = 'Google Cloud Run ⚡';
                  else {
                    try {
                      if (ref.startsWith('http')) {
                        const url = new URL(ref);
                        ref = url.hostname;
                      }
                    } catch (_) {}
                  }
                  referrals[ref] = (referrals[ref] || 0) + 1;

                  // OS
                  const os = v.os || 'Unknown';
                  osBreakdown[os] = (osBreakdown[os] || 0) + 1;

                  // Browser
                  const br = v.browser || 'Unknown';
                  browsers[br] = (browsers[br] || 0) + 1;

                  // Campaigns
                  if (v.utmSource) {
                    const campKey = `${v.utmSource}${v.utmMedium ? ' / ' + v.utmMedium : ''}`;
                    campaigns[campKey] = (campaigns[campKey] || 0) + 1;
                  }
                });

                const formatTimeAgo = (ts: number) => {
                  if (!ts) return '';
                  const diff = Date.now() - ts;
                  const secs = Math.floor(diff / 1000);
                  const mins = Math.floor(secs / 60);
                  const hours = Math.floor(mins / 60);
                  const days = Math.floor(hours / 24);

                  if (secs < 60) return 'الآن';
                  if (mins < 60 && mins === 1) return 'منذ دقيقة';
                  if (mins < 60 && mins === 2) return 'منذ دقيقتين';
                  if (mins < 60 && mins < 11) return `منذ ${mins} دقائق`;
                  if (mins < 60) return `منذ ${mins} دقيقة`;
                  if (hours < 24 && hours === 1) return 'منذ ساعة';
                  if (hours < 24 && hours === 2) return 'منذ ساعتين';
                  if (hours < 24 && hours < 11) return `منذ ${hours} ساعات`;
                  if (hours < 24) return `منذ ${hours} ساعة`;
                  if (days === 1) return 'منذ يوم';
                  if (days === 2) return 'منذ يومين';
                  if (days < 11) return `منذ ${days} أيام`;
                  return `منذ ${days} يوم`;
                };

                return (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 text-right">
                      <div className="bg-obsidian border border-midnight-teal/60 rounded-2xl p-4 text-center">
                        <div className="text-2xl font-black text-cyber-cyan">{totalVisitsCount ?? totalVisits}</div>
                        <div className="text-[9px] font-bold text-gray-green uppercase mt-1 leading-none">إجمالي زيارات الأعضاء</div>
                      </div>
                      <div className="bg-obsidian border border-midnight-teal/60 rounded-2xl p-4 text-center">
                        <div className="text-2xl font-black text-[var(--app-good)]">{activeNow}</div>
                        <div className="text-[9px] font-bold text-gray-green uppercase mt-1 leading-none">فنيين يطابقون الآن</div>
                      </div>
                      <div className="bg-obsidian border border-midnight-teal/60 rounded-2xl p-4 text-center col-span-2 lg:col-span-1">
                        <div className="text-xl font-black text-[var(--app-amber)]">
                          {Math.round(((Object.values(devices).reduce((sum, current) => sum + current, 0) || 1) / (totalVisits || 1)) * 100)}%
                        </div>
                        <div className="text-[9px] font-bold text-gray-green uppercase mt-1 leading-none">جلسات تتبع نشطة دقيقة</div>
                      </div>
                    </div>

                    {/* Referrals Section */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 justify-start">
                        <Compass size={14} className="text-cyber-cyan" />
                        <h4 className="text-[11px] font-bold text-[var(--app-ink)] uppercase tracking-wide">مصادر حركة المرور والزيارات (من أين تأتي الزيارات لتطبيق؟)</h4>
                      </div>
                      <div className="bg-obsidian rounded-2xl border border-midnight-teal/50 p-4 space-y-3.5">
                        {Object.keys(referrals).length === 0 ? (
                          <div className="text-center py-6 text-gray-green text-[11px]">بإنتظار تسجيل تتبع حركة زوار ومطابات الأعضاء...</div>
                        ) : (
                          Object.entries(referrals)
                            .sort((a,b) => b[1] - a[1])
                            .slice(0, 5)
                            .map(([ref, count]) => {
                              const pct = Math.round((count / (totalVisits || 1)) * 100);
                              return (
                                <div key={ref} className="space-y-1.5">
                                  <div className="flex justify-between items-center text-[10px] font-bold leading-none">
                                    <span className="text-[var(--app-ink)] flex items-center gap-1 text-right">
                                      <Globe size={11} className="text-cyber-cyan shrink-0" />
                                      {ref}
                                    </span>
                                    <span className="text-cyber-cyan font-mono font-black">{count} زيارة ({pct}%)</span>
                                  </div>
                                  <div className="w-full bg-slate-teal/40 h-1.5 rounded-full overflow-hidden border border-midnight-teal/20">
                                    <div 
                                      className="bg-gradient-to-r from-cyan-600 to-cyber-cyan h-full rounded-full transition-all duration-500"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>
                      {visitsHasMore && (
                        <button
                          type="button"
                          onClick={loadMoreVisits}
                          disabled={isLoadingMoreVisits}
                          className="w-full py-2.5 rounded-xl border border-midnight-teal text-cyber-cyan text-[10px] font-extrabold hover:bg-slate-teal/20 disabled:opacity-50 cursor-pointer"
                        >
                          {isLoadingMoreVisits ? 'جاري تحميل المزيد...' : 'تحميل المزيد من الزيارات (20)'}
                        </button>
                      )}
                    </div>

                    {/* Devices and Parameters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Device breakdown */}
                      <div className="space-y-2">
                        <h5 className="text-[10px] font-bold text-gray-green uppercase tracking-wide flex items-center gap-1 justify-start">
                          <Smartphone size={12} className="text-cyber-cyan" /> أنواع الأجهزة المستخدمة
                        </h5>
                        <div className="bg-obsidian/75 rounded-2xl border border-midnight-teal/30 p-4 space-y-3">
                          {['Mobile', 'Desktop', 'Tablet'].map((item) => {
                            const count = devices[item as 'Mobile' | 'Tablet' | 'Desktop'] || 0;
                            const pct = Math.round((count / (totalVisits || 1)) * 100);
                            return (
                              <div key={item} className="space-y-1">
                                <div className="flex justify-between items-center text-[9px] font-bold text-[var(--app-ink)]">
                                  <span>{item === 'Mobile' ? '📱 الهواتف (Mobile)' : item === 'Desktop' ? '💻 الحواسيب (Desktop)' : '📟 الأجهزة المحمولة الأخرى'}</span>
                                  <span className="font-mono text-cyber-cyan">{count} ({pct}%)</span>
                                </div>
                                <div className="w-full bg-slate-teal/20 h-1 rounded-full overflow-hidden">
                                  <div 
                                    className="bg-cyber-cyan h-full transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Systems and Browsers */}
                      <div className="space-y-2">
                        <h5 className="text-[10px] font-bold text-gray-green uppercase tracking-wide flex items-center gap-1 justify-start">
                          <TrendingUp size={12} className="text-cyber-cyan" /> أنظمة التشغيل والمتصفحات
                        </h5>
                        <div className="bg-obsidian/75 rounded-2xl border border-midnight-teal/30 p-4 space-y-2.5 max-h-[140px] overflow-y-auto custom-scrollbar text-[10px] font-medium text-slate-350">
                          <div className="border-b border-midnight-teal/35 pb-1 flex justify-between font-bold text-gray-green text-[9px]">
                            <span>النظام / المتصفح</span>
                            <span>النشاط</span>
                          </div>
                          {Object.entries(osBreakdown).sort((a,b) => b[1] - a[1]).slice(0, 3).map(([os, count]) => (
                            <div key={os} className="flex justify-between items-center py-0.5">
                              <span>⚙️ {os}</span>
                              <span className="font-mono text-[var(--app-muted)] font-bold">{count}</span>
                            </div>
                          ))}
                          {Object.entries(browsers).sort((a,b) => b[1] - a[1]).slice(0, 3).map(([br, count]) => (
                            <div key={br} className="flex justify-between items-center py-0.5 border-t border-midnight-teal/15 pt-1">
                              <span>🌐 {br}</span>
                              <span className="font-mono text-[var(--app-muted)] font-bold">{count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Campaigns UTM */}
                    {Object.keys(campaigns).length > 0 && (
                      <div className="space-y-2">
                        <h5 className="text-[10px] font-bold text-gray-green uppercase tracking-wide flex items-center gap-1 justify-start">
                          <Link size={12} className="text-cyber-cyan" /> حملات ومعرفات التسويق والشركاء (UTM)
                        </h5>
                        <div className="bg-obsidian/75 rounded-2xl border border-midnight-teal/30 p-4 text-[9px] font-bold">
                          <div className="grid grid-cols-2 text-gray-green border-b border-midnight-teal/30 pb-2 mb-2">
                            <div>تفاصيل حملة التسويق (UTM Source)</div>
                            <div className="text-left">عدد الدخول</div>
                          </div>
                          <div className="space-y-2 max-h-[150px] overflow-y-auto">
                            {Object.entries(campaigns).map(([camp, count]) => (
                              <div key={camp} className="flex justify-between items-center text-[var(--app-ink)]">
                                <div>📢 {camp}</div>
                                <div className="text-cyber-cyan font-mono">{count}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Log block */}
                    <div className="space-y-3 pt-2">
                      <div className="flex justify-between items-center flex-row-reverse">
                        <h4 className="text-[11px] font-bold text-cyber-cyan uppercase tracking-wide">سجل تتبع نشاطات وحركة الفنيين الأعضاء المباشر 🔴</h4>
                        <span className="text-[9px] font-bold text-gray-green">العدد الكلي للزوار المتتبعين: {totalVisitsCount ?? totalVisits}</span>
                      </div>

                      {/* Filter selection controls */}
                      <div className="flex gap-1.5 p-1.5 bg-obsidian/50 rounded-xl border border-midnight-teal/40 overflow-x-auto text-[10px]" dir="rtl">
                        <button 
                          type="button"
                          onClick={() => { setFilterReferrer('all'); setFilterDevice('all'); }}
                          className={`px-3 py-1 rounded-lg font-bold shrink-0 cursor-pointer ${filterReferrer === 'all' && filterDevice === 'all' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/20' : 'text-gray-green'}`}
                        >
                          الكل
                        </button>
                        <button 
                          type="button"
                          onClick={() => { setFilterReferrer('Google Search 🔍'); setFilterDevice('all'); }}
                          className={`px-3 py-1 rounded-lg font-bold shrink-0 cursor-pointer ${filterReferrer === 'Google Search 🔍' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/20' : 'text-gray-green'}`}
                        >
                          جوجل 🔍
                        </button>
                        <button 
                          type="button"
                          onClick={() => { setFilterReferrer('WhatsApp 🟢'); setFilterDevice('all'); }}
                          className={`px-3 py-1 rounded-lg font-bold shrink-0 cursor-pointer ${filterReferrer === 'WhatsApp 🟢' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/20' : 'text-gray-green'}`}
                        >
                          واتساب 🟢
                        </button>
                        <button 
                          type="button"
                          onClick={() => { setFilterReferrer('Direct (No Referrer)'); setFilterDevice('all'); }}
                          className={`px-3 py-1 rounded-lg font-bold shrink-0 cursor-pointer ${filterReferrer === 'Direct (No Referrer)' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/20' : 'text-gray-green'}`}
                        >
                          رابط مباشر 🔗
                        </button>
                        <button 
                          type="button"
                          onClick={() => { setFilterDevice('Mobile'); setFilterReferrer('all'); }}
                          className={`px-3 py-1 rounded-lg font-bold shrink-0 cursor-pointer ${filterDevice === 'Mobile' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/20' : 'text-gray-green'}`}
                        >
                          موبايل 📱
                        </button>
                      </div>

                      <div className="bg-obsidian border border-midnight-teal/50 rounded-2xl overflow-hidden shadow-inner max-h-[380px] overflow-y-auto custom-scrollbar divide-y divide-midnight-teal/20">
                        {totalVisits === 0 ? (
                          <div className="p-8 text-center text-gray-green text-xs font-semibold">بانتظار حركة الأعضاء المسجلين حالياً...</div>
                        ) : (
                          visitsData
                            .filter(v => {
                              if (filterDevice !== 'all') return v.device === filterDevice;
                              if (filterReferrer !== 'all') {
                                let refString = v.referrer || '';
                                if (filterReferrer === 'Google Search 🔍') return refString.includes('google.com') || refString.includes('Google Search');
                                if (filterReferrer === 'WhatsApp 🟢') return refString.includes('wa.me') || refString.includes('whatsapp.com') || refString.includes('WhatsApp');
                                if (filterReferrer === 'Direct (No Referrer)') return !refString || refString.includes('Direct') || refString.includes('No Referrer');
                                return refString === filterReferrer;
                              }
                              return true;
                            })
                            .map((visit) => {
                              const isNowActive = (visit.lastActive || visit.timestamp || 0) > (Date.now() - FIVE_MIN);
                              return (
                                <div key={visit.id} className="p-4 flex gap-3 text-right hover:bg-slate-teal/15 transition-all text-xs">
                                  {/* User Avatar */}
                                  <div className="w-9 h-9 rounded-full bg-slate-teal border border-midnight-teal shrink-0 flex items-center justify-center relative">
                                    {visit.userEmail ? (
                                      <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(visit.userEmail)}`} className="w-full h-full rounded-full object-cover" />
                                    ) : (
                                      <User size={16} className="text-gray-green" />
                                    )}
                                    {isNowActive && (
                                      <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400 rounded-full border border-obsidian" />
                                    )}
                                  </div>

                                  <div className="flex-1 space-y-1 overflow-hidden">
                                    <div className="flex flex-wrap justify-between items-center gap-1 items-baseline">
                                      <span className="font-extrabold text-[var(--app-ink)] text-[11px] truncate" title={visit.userName}>
                                        {visit.userName || 'فني دليل دالول'}
                                      </span>
                                      <span className="text-[9px] font-mono text-gray-green select-all truncate">
                                        {visit.userEmail}
                                      </span>
                                    </div>

                                    <div className="text-[10px] text-[var(--app-ink)]">
                                      📍 يتصفح: <span className="text-cyber-cyan font-bold">{visit.lastScreen || 'الصفحة الرئيسية'}</span>
                                    </div>

                                    <div className="flex flex-wrap gap-1 pt-1 justify-start">
                                      <span className="text-[8px] font-semibold px-1.5 py-0.5 rounded bg-slate-teal/60 text-[var(--app-ink)] border border-midnight-teal/30">
                                        ⚙️ {visit.os || 'OS'} - {visit.browser || 'Browser'}
                                      </span>
                                      <span className="text-[8px] font-semibold px-1.5 py-0.5 rounded bg-slate-teal/60 text-[var(--app-ink)] border border-midnight-teal/30">
                                        📱 {visit.device === 'Mobile' ? 'موبايل' : visit.device === 'Tablet' ? 'تابلت' : 'مكتبي ورئيسي'}
                                      </span>
                                      {visit.referrer && (
                                        <span className="text-[8px] font-semibold px-1.5 py-0.5 rounded bg-[var(--app-good-soft)] text-[var(--app-good)] border border-emerald-500/10 truncate max-w-[150px]" title={visit.referrer}>
                                          🔗 مصدر: {visit.referrer}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Active / Idle Timing */}
                                  <div className="flex flex-col items-end justify-between shrink-0 pl-1 text-[9px] font-bold min-w-[70px]">
                                    {isNowActive ? (
                                      <span className="text-[8px] bg-[var(--app-good-soft)] text-[var(--app-good)] border border-emerald-500/20 px-1.5 py-0.5 rounded uppercase font-black">نشط الآن</span>
                                    ) : (
                                      <span className="text-[8px] text-gray-green font-medium">خامل</span>
                                    )}
                                    <span className="text-[8px] text-gray-green flex items-center gap-0.5 mt-1 font-medium select-none">
                                      <Clock size={8} />
                                      {formatTimeAgo(visit.lastActive || visit.timestamp || 0)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </section>
        )}

        {/* Support Section */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-[var(--app-amber)] uppercase tracking-widest px-2 text-right">
            {language === 'ar' ? 'دعم التطبيق' : 'Support the app'}
          </h3>
          <div className="rounded-[25px] border border-[var(--app-hairline)] bg-[var(--app-surface)] p-5 text-[var(--app-ink)] shadow-[var(--app-card-shadow)]">
            <div className="flex items-start gap-3 text-right">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[var(--app-amber-soft)] text-[var(--app-amber)]">
                <Heart size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-extrabold text-[var(--app-ink)]">
                  {language === 'ar' ? 'التطبيق مجاني بالكامل' : 'The app is completely free'}
                </h4>
                <p className="mt-1 text-[10px] font-semibold leading-relaxed text-[var(--app-muted)]">
                  {language === 'ar'
                    ? 'لا توجد خطط مدفوعة. إذا رغبت في المساهمة في تطوير التطبيق واستمراره، يمكنك التبرع عبر PayPal على البريد التالي:'
                    : 'There are no paid plans. If you would like to support the app, you can donate via PayPal using the email below:'}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[var(--app-hairline)] bg-[var(--app-surface-2)] p-3 text-center">
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="break-all font-mono text-[11px] font-bold text-[var(--app-ink)] underline decoration-[var(--app-hairline)] underline-offset-2"
                dir="ltr"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>

            <a
              href={PAYPAL_DONATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--app-amber)] px-4 py-3 text-xs font-extrabold text-[var(--app-on-accent)] transition active:scale-[.98]"
            >
              <Heart size={15} />
              {language === 'ar' ? 'المساهمة عبر PayPal' : 'Donate via PayPal'}
            </a>
          </div>
        </section>

        {/* Stats Section */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-gray-green uppercase tracking-widest px-2 text-right">{t.myStats}</h3>
          <div className="bg-slate-teal rounded-[25px] p-6 border border-midnight-teal flex justify-around items-center shadow-md">
            <div className="text-center">
              <div className="text-2xl font-black text-cyber-cyan">{stats.suggested}</div>
              <div className="text-[10px] font-bold text-gray-green uppercase">{t.suggestedScreens}</div>
            </div>
            <div className="w-[1px] h-10 bg-midnight-teal" />
            <div className="text-center">
              <div className="text-2xl font-black text-[var(--app-good)] glow-emerald-sm">{stats.approved}</div>
              <div className="text-[10px] font-bold text-gray-green uppercase">{t.approvedScreens}</div>
            </div>
          </div>
        </section>

        {/* App Preferences */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-gray-green uppercase tracking-widest px-2 text-right">{t.appPreferences}</h3>
          <div className="bg-slate-teal rounded-[25px] border border-midnight-teal overflow-hidden shadow-md divide-y divide-midnight-teal/40">
            {/* Language toggle trigger inside options list */}
            <div className="flex items-center justify-between p-5">
              <div className="w-10 h-10 bg-obsidian border border-midnight-teal rounded-xl flex items-center justify-center">
                <Globe size={20} className="text-cyber-cyan" />
              </div>
              <div className="flex-1 text-right px-3">
                <h4 className="text-sm font-bold text-[var(--app-ink)]">{t.languageSetting}</h4>
                <p className="text-[10px] text-gray-green">
                  {language === 'ar' ? 'العربية أو الانجليزية' : 'Arabic or English'}
                </p>
              </div>
              <div className="flex gap-1 bg-obsidian rounded-xl p-1 border border-midnight-teal">
                <button 
                  onClick={() => onChangeLanguage('en')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${language === 'en' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/20 font-extrabold' : 'text-gray-green hover:text-[var(--app-ink)] border border-transparent'}`}
                >
                  English
                </button>
                <button 
                  onClick={() => onChangeLanguage('ar')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${language === 'ar' ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/20 font-extrabold' : 'text-gray-green hover:text-[var(--app-ink)] border border-transparent'}`}
                >
                  العربية
                </button>
              </div>
            </div>

            <SettingsToggle 
              icon={<Moon size={20} className="text-cyber-cyan" />}
              title={t.darkMode}
              desc={language === 'ar' ? 'تبديل بين الثيم الفاتح والداكن' : 'Switch between light and dark theme'}
              value={isDarkMode}
              onChange={(value: boolean) => {
                setIsDarkMode(value);
                try {
                  localStorage.setItem('app_theme', value ? 'dark' : 'light');
                } catch {
                  // Storage may be unavailable in private contexts.
                }
                window.dispatchEvent(new Event('lcd-theme-change'));
              }}
            />
            <SettingsToggle 
              icon={<Bell size={20} className="text-cyber-cyan" />}
              title={t.newMatchNotifications}
              value={notifications}
              onChange={setNotifications}
            />
            <SettingsToggle 
              icon={<CloudOff size={20} className="text-cyber-cyan" />}
              title={t.offlineMode}
              value={offlineMode}
              onChange={setOfflineMode}
            />
          </div>
        </section>

        {/* تثبيت التطبيق على الشاشة */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-cyber-cyan uppercase tracking-widest px-2 text-right">أيقونة التطبيق وتثبيت الشاشة</h3>
          <div className="bg-slate-teal rounded-[25px] overflow-hidden border border-midnight-teal shadow-md">
            <SettingsItem 
              icon={<Smartphone size={20} className="text-cyber-cyan animate-pulse" />}
              title="تثبيت أيقونة التطبيق على شاشة الهاتف"
              desc="أضف أيقونة تطبيق دليل الشاشات والمطابقات مباشرة على شاشة الهاتف للوصول السريع بضغطة زر واحدة"
              onClick={onInstallApp}
            />
          </div>
        </section>

        {/* Support & Community */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-gray-green uppercase tracking-widest px-2 text-right">الدعم والمجتمع</h3>
          <div className="bg-slate-teal rounded-[25px] overflow-hidden border border-midnight-teal shadow-md">
            <SettingsItem 
              icon={<HelpCircle size={20} className="text-[var(--app-amber)]" />}
              title="مركز المساعدة وقواعد الاستخدام"
              desc="كيفية التصويت واحتساب التوافق التلقائي (قاعدة الـ 50 إعجاب)"
              onClick={() => setShowHelp(true)}
            />
          </div>
        </section>

        {/* About Section */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-gray-green uppercase tracking-widest px-2 text-right">حول تطبيق LCD DALULE</h3>
          <div className="bg-obsidian/80 rounded-[25px] overflow-hidden border border-midnight-teal divide-y divide-midnight-teal/50">
            <div className="p-4 flex justify-between items-center">
              <span className="text-xs font-bold text-[var(--app-ink)]">LCD DALULE v{APP_VERSION}</span>
              <span className="text-[10px] font-bold text-gray-green">اسم التطبيق</span>
            </div>
            <div className="p-4 flex justify-between items-center">
              <span className="text-xs font-bold text-[var(--app-ink)] font-sans">عثمان الرايس</span>
              <span className="text-[10px] font-bold text-gray-green">المطور</span>
            </div>
            <button 
              onClick={openWhatsApp}
              className="w-full p-4 flex justify-between items-center hover:bg-[var(--app-good-soft)] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 text-[var(--app-good)]">
                <PlusCircle size={14} />
                <span className="text-xs font-bold font-sans">+212 682-862591</span>
              </div>
              <span className="text-[10px] font-bold text-[var(--app-good)]">تواصل عبر الواتساب</span>
            </button>
          </div>
        </section>

        {/* Legal Policies Section */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-bold text-[var(--app-accent)] uppercase tracking-widest px-2 text-right">
            {language === 'ar' ? 'السياسات والخصوصية المعتمدة لـ Google AdSense' : 'AdSense Required Policies & Legal Info'}
          </h3>
          <div className="bg-slate-teal rounded-[25px] overflow-hidden border border-midnight-teal divide-y divide-midnight-teal/40 shadow-md">
            <SettingsItem 
              icon={<Shield size={20} className="text-cyber-cyan" />}
              title={language === 'ar' ? 'سياسة الخصوصية وملفات تعريف الارتباط' : 'Privacy & Cookie Policy'}
              desc={language === 'ar' ? 'كيف نحمي بياناتك واستخدام ملفات ارتباط الإعلانات لطرف ثالث' : 'GDPR/CCPA user safety and third-party advertising cookies'}
              onClick={() => onNavigate('PRIVACY_POLICY')}
            />
            <SettingsItem 
              icon={<FileText size={20} className="text-cyber-cyan" />}
              title={language === 'ar' ? 'شروط الخدمة والاتفاقية الفنية' : 'Terms of Service'}
              desc={language === 'ar' ? 'شروط استخدام مطابقة شاشات الهاتف وإخلاء المسؤولية الفنية' : 'Phone hardware mapping and usage disclaimer rules'}
              onClick={() => onNavigate('TERMS_OF_SERVICE')}
            />
            <SettingsItem 
              icon={<Info size={20} className="text-[var(--app-accent)]" />}
              title={language === 'ar' ? 'من نحن ورسالة التطبيق الفنية' : 'About Us'}
              desc={language === 'ar' ? 'دليل الشاشات والمطابقات وأهدافه لدعم مهندسي صيانة الموبايل' : 'Learn about our interactive directory aims and builders'}
              onClick={() => onNavigate('ABOUT_US')}
            />
            <SettingsItem 
              icon={<Mail size={20} className="text-[var(--app-accent)]" />}
              title={language === 'ar' ? 'اتصل بنا والدعم الإداري والتقني' : 'Contact Us'}
              desc={language === 'ar' ? 'أرسل لنا رسالة فورية أو استفسار تجاري أو فكرة توافق جديدة' : 'Send an interactive message or suggest compatible spare parts'}
              onClick={() => onNavigate('CONTACT_US')}
            />
          </div>
        </section>
      </div>

      {showHelp && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-obsidian/75 backdrop-blur-md"
            onClick={() => setShowHelp(false)}
          />
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="bg-slate-teal border border-midnight-teal w-full max-w-md rounded-[35px] p-8 relative z-[101] shadow-2xl space-y-4"
          >
            <div className="text-right space-y-4">
              <h3 className="text-xl font-bold text-[var(--app-ink)] flex items-center justify-end gap-2">
                شروط احتساب التوافق التلقائي 🛠️
              </h3>
              <div className="space-y-3 text-xs text-[var(--app-ink)] leading-relaxed font-semibold">
                <p>1. ميزة التوافق معتمدة كلياً على تصويت مجتمع الفنيين المحترفين داخل التطبيق.</p>
                <p>2. عندما يقوم أي عضو باقتراح بديل شاشة لموديل معين، يتاح الاقتراح فوراً للتصويت العلني.</p>
                <p>3. يُدرج الموديل تلقائياً في قائمة الهواتف والمطابقات الرسمية بمجرد حصوله على أكثر من 50 إعجاباً (👍)، شريطة أن تكون الأصوات المتوافقة أكبر من الأصوات غير المتطابقة (👎).</p>
              </div>
              <button 
                onClick={() => setShowHelp(false)}
                className="w-full py-4 bg-gradient-to-r from-cyber-cyan to-cyan-500 text-[var(--app-on-accent)] rounded-2xl font-black mt-4 cursor-pointer"
              >
                فهمت ذلك
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </motion.div>
  );
}
