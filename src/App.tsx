/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { 
  Smartphone, 
  Cpu, 
  ShieldAlert, 
  Battery, 
  Search, 
  ChevronRight, 
  ChevronDown,
  Home, 
  Info, 
  ArrowLeft,
  X,
  Users,
  ThumbsUp,
  ThumbsDown,
  PlusCircle,
  CheckCircle2,
  Settings,
  Moon,
  Bell,
  CloudOff,
  User,
  LogIn,
  Edit2,
  Lock,
  LogOut,
  HelpCircle,
  BarChart2,
  Sparkles,
  CreditCard,
  AlertTriangle,
  Image as ImageIcon,
  Camera,
  Upload,
  Loader2,
  Download,
  Globe,
  Shield,
  Save,
  Share2,
  Copy,
  Mail,
  FileText,
  Activity,
  TrendingUp,
  Compass,
  ExternalLink,
  Eye,
  Link,
  Clock
} from 'lucide-react';
import { brands, phoneModels, Brand, PhoneModel, CommunitySuggestion, getCategoryCode, formatDisplayCode } from './data';
import { APP_VERSION } from './lib/version';
// Heavy screens are loaded lazily to keep the initial bundle small and fast on mobile networks.
const ComparatorScreen = lazy(() => import('./components/ComparatorScreen'));
const LegalPage = lazy(() => import('./components/LegalPages'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));
import { FirebaseProvider, useAuth } from './components/FirebaseProvider';
import { signInWithGoogle, logout, subscribeUser, db, addImageToModel, signInWithEmail, signUpWithEmail, auth } from './lib/firebase';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  doc, 
  runTransaction, 
  setDoc, 
  serverTimestamp, 
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import { OperationType, handleFirestoreError } from './lib/firestoreError';

import type { Screen, Category } from './lib/constants';
import { categoryConfigs } from './lib/constants';
import { translations } from './lib/translations';
import { NavButton } from './components/NavButton';
import { modelImage } from './lib/modelImage';
import { getCompatibleModels } from './lib/compatibility';
import { HomeScreen } from './components/HomeScreen';
import { PrintCheatSheetView } from './components/PrintCheatSheetView';

// Code-split screens: loaded only when first opened, keeping the initial bundle small.
const SettingsPage = lazy(() => import('./components/SettingsPage').then(m => ({ default: m.SettingsPage })));
const ResultsScreen = lazy(() => import('./components/ResultsScreen').then(m => ({ default: m.ResultsScreen })));
const GlobalSearchScreen = lazy(() => import('./components/GlobalSearchScreen').then(m => ({ default: m.GlobalSearchScreen })));
const AIAssistantScreen = lazy(() => import('./components/AIAssistantScreen').then(m => ({ default: m.AIAssistantScreen })));
const AddSuggestionModal = lazy(() => import('./components/AddSuggestionModal').then(m => ({ default: m.AddSuggestionModal })));
const BrandSelectScreen = lazy(() => import('./components/BrandSelectScreen').then(m => ({ default: m.BrandSelectScreen })));
const CommunityPage = lazy(() => import('./components/CommunityPage').then(m => ({ default: m.CommunityPage })));
const CompatibilityFlowScreen = lazy(() => import('./components/CompatibilityFlowScreen').then(m => ({ default: m.CompatibilityFlowScreen })));
const LoginScreen = lazy(() => import('./components/LoginScreen').then(m => ({ default: m.LoginScreen })));
const ModelSelectScreen = lazy(() => import('./components/ModelSelectScreen').then(m => ({ default: m.ModelSelectScreen })));


export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </MotionConfig>
  );
}

/** Lightweight fallback shown while a lazily-loaded screen downloads. */
function ScreenFallback({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4" role="status" aria-live="polite">
      <div className="w-10 h-10 border-2 border-cyber-cyan/20 border-t-cyber-cyan rounded-full animate-spin" aria-hidden="true" />
      <p className="text-xs font-bold text-gray-green">{label || 'جاري التحميل...'}</p>
    </div>
  );
}



const updateFaviconAndTouchIcon = (faviconUrl?: string, appIconUrl?: string) => {
  if (typeof window === 'undefined') return;
  if (faviconUrl) {
    let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.getElementsByTagName('head')[0].appendChild(link);
    }
    link.href = faviconUrl;
  }
  if (appIconUrl) {
    let appleLink: HTMLLinkElement | null = document.querySelector("link[rel='apple-touch-icon']");
    if (!appleLink) {
      appleLink = document.createElement('link');
      appleLink.rel = 'apple-touch-icon';
      document.getElementsByTagName('head')[0].appendChild(appleLink);
    }
    appleLink.href = appIconUrl;
  }
};


function AppContent() {
  const { user, profile } = useAuth();
  const [guestIsSubscribed, setGuestIsSubscribed] = useState(() => {
    return localStorage.getItem('guest_is_subscribed') === 'true';
  });

  const isSubscribedComputed = profile?.isSubscribed || guestIsSubscribed;

  const [language, setLanguage] = useState<'ar' | 'en'>(() => {
    const saved = localStorage.getItem('app_language');
    return saved === 'en' ? 'en' : 'ar';
  });

  const handleSetLanguage = (lang: 'ar' | 'en') => {
    setLanguage(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = translations[language];

  // PWA App Installation States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallInstructions, setShowInstallInstructions] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to install outcome: ${outcome}`);
      setDeferredPrompt(null);
    } else {
      setShowInstallInstructions(true);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.title = language === 'ar' 
        ? 'دليل الشاشات والمطابقات - LCD DALULE | أكبر تجمع لفنيي صيانة الهواتف الذكية' 
        : 'LCD & Parts Compatibility Guide - LCD DALULE | Smartphone Technician Network';
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
      
      // Update meta description dynamically for search bots
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', language === 'ar' 
          ? 'أكبر دليل وتجمع تفاعلي لفنيي صيانة الهواتف الذكية. ابحث ووفر وقتك ومطابقة الشاشات، البطاريات، الدوائر (IC) وبدائل قطع الغيار المتوافقة لجميع الموديلات.'
          : 'Ultimate compatibility guide for smartphone repair technicians. Search and discover matching LCD screens, battery replacements, ICs, and compatible hardware.'
        );
      }
    }
  }, [language]);

  const isAdmin = user?.email === 'dracola.33@gmail.com' || profile?.role === 'admin' || profile?.isAdmin || profile?.email === 'dracola.33@gmail.com';

  const [appBranding, setAppBranding] = useState(() => {
    const saved = localStorage.getItem('app_branding_offline_fallback');
    try {
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return {
      appIconUrl: '',
      faviconUrl: ''
    };
  });

  // Firestore collections/settings are loaded once the visitor leaves the home
  // screen. No Firestore request is made on first paint, keeping load metrics clean.
  const [cloudCollectionsLoaded, setCloudCollectionsLoaded] = useState(false);

  // One-shot read (a long-lived onSnapshot listener here kept a connection open
  // for the whole session and delayed page-load completion metrics).
  useEffect(() => {
    if (!cloudCollectionsLoaded) return;
    let active = true;
    getDoc(doc(db, 'settings', 'app_branding'))
      .then((docSnap) => {
        if (!active || !docSnap.exists()) return;
        const data = docSnap.data();
        setAppBranding({
          appIconUrl: data.appIconUrl || '',
          faviconUrl: data.faviconUrl || ''
        });
        localStorage.setItem('app_branding_offline_fallback', JSON.stringify(data));
        updateFaviconAndTouchIcon(data.faviconUrl, data.appIconUrl);
      })
      .catch((error) => console.warn("Error loading app_branding settings:", error));
    return () => { active = false; };
  }, [cloudCollectionsLoaded]);

  const handleSaveAppBranding = async (newBranding: any) => {
    try {
      const docRef = doc(db, 'settings', 'app_branding');
      const next = {
        ...newBranding,
        updatedAt: Date.now(),
        updatedBy: user?.email || 'admin'
      };
      await setDoc(docRef, next);
      // Reflect the change immediately since the settings screen no longer
      // relies on a live Firestore listener.
      setAppBranding({
        appIconUrl: next.appIconUrl || '',
        faviconUrl: next.faviconUrl || ''
      });
      localStorage.setItem('app_branding_offline_fallback', JSON.stringify(next));
      updateFaviconAndTouchIcon(next.faviconUrl, next.appIconUrl);
      return true;
    } catch (e: any) {
      console.error("Failed to save App Branding", e);
      throw e;
    }
  };

  const [googleAds, setGoogleAds] = useState(() => {
    const saved = localStorage.getItem('google_ads_offline_fallback');
    try {
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return {
      isEnabled: true,
      bannerUrlOrHtml: 'إعلان ممول: احصل على شاشات متميزة وإكسسوارات صيانة بأعلى جودة بخصم للفنيين الأعضاء لدليل شاشات DALULE',
      linkUrl: 'https://wa.me/212677421903',
      adFormat: 'text',
      adTitle: 'إعلان ممول / Google Sponsored AD',
      bannerImageUrl: '',
      adSenseClient: '',
      adSenseSlot: ''
    };
  });

  // One-shot read (no long-lived listener on first page view).
  useEffect(() => {
    if (!cloudCollectionsLoaded) return;
    let active = true;
    getDoc(doc(db, 'settings', 'google_ads'))
      .then((docSnap) => {
        if (!active || !docSnap.exists()) return;
        const data = docSnap.data();
        setGoogleAds(data);
        localStorage.setItem('google_ads_offline_fallback', JSON.stringify(data));
      })
      .catch((error) => console.warn("Error loading google_ads settings:", error));
    return () => { active = false; };
  }, [cloudCollectionsLoaded]);

  // Set up dynamic routing & deep-linking for Search Engine Robots & Users
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pathname = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const screenParam = (params.get('screen') || '').toLowerCase();
    const modelId = params.get('model');
    const brandParam = (params.get('brand') || '').toLowerCase();
    const catParam = (params.get('category') || '').toUpperCase();
    const searchParam = params.get('search') || params.get('q');

    // 1. Check for Category parameter
    if (catParam && ['LCD', 'IC', 'SCREEN_PROTECTOR', 'BATTERY'].includes(catParam)) {
      setSelectedCategory(catParam as Category);
    }

    // 2. Check for explicit 404 route
    if (pathname === '/404' || pathname === '/404.html' || pathname === '/not-found' || screenParam === '404') {
      setCurrentScreen('NOT_FOUND');
      return;
    }

    // 3. Check for Model deep-link
    if (modelId) {
      const model = phoneModels.find(m => m.id.toLowerCase() === modelId.toLowerCase());
      if (model) {
        const brand = brands.find(b => b.id === model.brandId) || null;
        setSelectedBrand(brand);
        setSelectedModel(model);
        setCurrentScreen('RESULTS');
        return;
      }
    }

    // 4. Check for Brand deep-link
    if (brandParam) {
      const brand = brands.find(b => b.id.toLowerCase() === brandParam || b.name.toLowerCase() === brandParam);
      if (brand) {
        setSelectedBrand(brand);
        setCurrentScreen('MODEL_SELECT');
        return;
      }
    }

    // 5. Check for Search parameter
    if (searchParam) {
      setInitialSearchQuery(searchParam);
      setCurrentScreen('GLOBAL_SEARCH');
      return;
    }

    // 6. Check for App Pages
    if (screenParam === 'comparator' || pathname === '/comparator') {
      setCurrentScreen('COMPARATOR');
      return;
    }
    if (screenParam === 'community' || pathname === '/community') {
      setCurrentScreen('COMMUNITY');
      return;
    }
    if (screenParam === 'search' || pathname === '/search') {
      setCurrentScreen('GLOBAL_SEARCH');
      return;
    }
    if (screenParam === 'ai' || pathname === '/ai') {
      setCurrentScreen('AI_ASSISTANT');
      return;
    }
    if (screenParam === 'brands' || pathname === '/brands') {
      setCurrentScreen('BRAND_SELECT');
      return;
    }
    if (screenParam === 'about' || pathname === '/about' || pathname === '/about-us') {
      setCurrentScreen('ABOUT_US');
      return;
    }
    if (screenParam === 'privacy' || pathname === '/privacy' || pathname === '/privacy-policy') {
      setCurrentScreen('PRIVACY_POLICY');
      return;
    }
    if (screenParam === 'terms' || pathname === '/terms' || pathname === '/terms-of-service') {
      setCurrentScreen('TERMS_OF_SERVICE');
      return;
    }
    if (screenParam === 'contact' || pathname === '/contact' || pathname === '/contact-us') {
      setCurrentScreen('CONTACT_US');
      return;
    }

    // 7. If model was requested but does not exist in our catalog -> Show 404
    if (modelId) {
      setCurrentScreen('NOT_FOUND');
      return;
    }

    // 8. If an unknown clean path was entered (not root or known asset/amp) -> Show 404
    if (pathname !== '/' && pathname !== '/index.html' && pathname !== '/amp.html' && !pathname.startsWith('/@') && !pathname.startsWith('/src')) {
      setCurrentScreen('NOT_FOUND');
      return;
    }
  }, []);

  // Listen to popstate for browser Back/Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const screenParam = (params.get('screen') || '').toUpperCase();
      if (screenParam === '404') {
        setCurrentScreen('NOT_FOUND');
      } else if (screenParam && ['HOME', 'COMMUNITY', 'SETTINGS', 'AI_ASSISTANT', 'GLOBAL_SEARCH', 'COMPARATOR', 'PRIVACY_POLICY', 'TERMS_OF_SERVICE', 'ABOUT_US', 'CONTACT_US', 'BRAND_SELECT'].includes(screenParam)) {
        setCurrentScreen(screenParam as Screen);
      } else if (!window.location.search && window.location.pathname === '/') {
        setCurrentScreen('HOME');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSaveGoogleAds = async (newAds: any) => {
    try {
      const docRef = doc(db, 'settings', 'google_ads');
      const next = {
        ...newAds,
        updatedAt: Date.now(),
        updatedBy: user?.email || 'admin'
      };
      await setDoc(docRef, next);
      setGoogleAds(next);
      localStorage.setItem('google_ads_offline_fallback', JSON.stringify(next));
      return true;
    } catch (e: any) {
      console.error("Failed to save Ads", e);
      throw e;
    }
  };

  const [currentScreen, setCurrentScreen] = useState<Screen>('HOME');
  const [selectedCategory, setSelectedCategory] = useState<Category>('LCD');
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [selectedModel, setSelectedModel] = useState<PhoneModel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [initialSearchQuery, setInitialSearchQuery] = useState('');
  const [aiAssistantInitialPrompt, setAiAssistantInitialPrompt] = useState('');
  const [isPrinting, setIsPrinting] = useState(false);
  const [suggestions, setSuggestions] = useState<CommunitySuggestion[]>([]);
  const [modelMetadata, setModelMetadata] = useState<Record<string, { imageUrl: string }>>({});
  const [userVotes, setUserVotes] = useState<Record<string, boolean>>({}); // suggestionId -> isLike
  const [showAddModal, setShowAddModal] = useState(false);
  // Public browsing by default (important for SEO/AdSense reviewers and visitors).
  // Only an explicit login request ('false') shows the login screen.
  const [guestMode, setGuestMode] = useState<boolean>(() => {
    return localStorage.getItem('guest_mode') !== 'false';
  });
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [limitExceededType, setLimitExceededType] = useState<'GUEST' | 'MEMBER'>('GUEST');

  const [searchUsageList, setSearchUsageList] = useState<string[]>(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('lcd_dalule_search_tracker');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.date === today && Array.isArray(parsed.viewedModelIds)) {
          return parsed.viewedModelIds;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  // Dynamically update document title and canonical tag in client DOM for Search Engine Crawlers
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    
    // Set canonical link to current full URL without hash
    const cleanUrl = window.location.href.split('#')[0];
    canonicalLink.href = cleanUrl;

    // Also update document title for SEO
    if (selectedModel && currentScreen === 'RESULTS') {
      document.title = `${selectedModel.modelName} - شاشة وبدائل القطع | LCD DALULE`;
    } else if (selectedBrand && currentScreen === 'MODEL_SELECT') {
      document.title = `موديلات ${selectedBrand.name} - قطع الغيار والمطابقات | LCD DALULE`;
    } else if (currentScreen === 'COMPARATOR') {
      document.title = `مقارن الشاشات التفاعلي - LCD DALULE`;
    } else if (currentScreen === 'COMMUNITY') {
      document.title = `مجتمع فنيي الصيانة - LCD DALULE`;
    } else if (currentScreen === 'NOT_FOUND') {
      document.title = `404 الصفحة غير موجودة - LCD DALULE`;
    } else {
      document.title = `LCD DALULE - دليل الشاشات والمطابقات الفنية`;
    }
  }, [currentScreen, selectedModel, selectedBrand, selectedCategory]);

  // Register traffic tracking for registered users
  useEffect(() => {
    if (!user) return; // Only track registered users as requested

    const getSessionMeta = () => {
      if (typeof window === 'undefined') return {
        referrer: 'Direct', utmSource: '', utmMedium: '', utmCampaign: '',
        userAgent: '', device: 'Desktop', os: 'Unknown', browser: 'Unknown',
        language: 'ar', countryCode: 'Unknown', screenResolution: '1920x1080'
      };

      const referrer = document.referrer || 'Direct (No Referrer)';
      const userAgent = navigator.userAgent;
      const language = navigator.language || 'ar';

      const params = new URLSearchParams(window.location.search);
      const utmSource = params.get('utm_source') || '';
      const utmMedium = params.get('utm_medium') || '';
      const utmCampaign = params.get('utm_campaign') || '';

      // Device categorization
      let device = 'Desktop';
      if (/Mobi|Android|iPhone|iPad|Phone/i.test(userAgent)) {
        device = 'Mobile';
      } else if (/Tablet|iPad|PlayBook|Silk/i.test(userAgent)) {
        device = 'Tablet';
      }

      // OS categorization
      let os = 'Unknown';
      if (/Windows/i.test(userAgent)) os = 'Windows';
      else if (/Android/i.test(userAgent)) os = 'Android';
      else if (/iPhone|iPad|iPod/i.test(userAgent)) os = 'iOS';
      else if (/Macintosh|Mac OS X/i.test(userAgent)) os = 'macOS';
      else if (/Linux/i.test(userAgent)) os = 'Linux';

      // Browser categorization
      let browser = 'Unknown';
      if (/Chrome|CriOS/i.test(userAgent)) browser = 'Chrome';
      else if (/Safari/i.test(userAgent) && !/Chrome|CriOS/i.test(userAgent)) browser = 'Safari';
      else if (/Firefox|FxiOS/i.test(userAgent)) browser = 'Firefox';
      else if (/Edg/i.test(userAgent)) browser = 'Edge';

      let countryCode = language.split('-')[1] || language.toUpperCase();
      if (countryCode === 'AR') countryCode = 'Arabic (Global)';

      return {
        referrer, utmSource, utmMedium, utmCampaign, userAgent,
        device, os, browser, language, countryCode,
        screenResolution: `${window.innerWidth}x${window.innerHeight}`
      };
    };

    const getScreenInfoString = (screen: Screen, cat: Category, brand: Brand | null, model: PhoneModel | null) => {
      switch (screen) {
        case 'HOME':
          return `الصفحة الرئيسية - قسم ${cat}`;
        case 'RESULTS':
          return `مقارنة ومطابقة: ${brand?.name || ''} ${model?.modelName || ''} (قسم ${cat})`;
        case 'BRAND_SELECT':
          return `اختيار البراند لقسم: ${cat}`;
        case 'MODEL_SELECT':
          return `اختيار الموديل لبراند: ${brand?.name || ''} (قسم ${cat})`;
        case 'COMMUNITY':
          return 'المجتمع والطلبات';
        case 'SETTINGS':
          return 'الإعدادات والملف الشخصي';
        case 'AI_ASSISTANT':
          return 'الذكاء الاصطناعي والمساعد';
        case 'GLOBAL_SEARCH':
          return 'البحث الشامل';
        case 'COMPARATOR':
          return 'مقارن الشاشات المباشر';
        default:
          return screen;
      }
    };

    const recordVisit = async () => {
      const activeVisitId = sessionStorage.getItem('active_visit_id');
      const screenInfo = getScreenInfoString(currentScreen, selectedCategory, selectedBrand, selectedModel);
      
      if (activeVisitId) {
        // Session exists, update the last active screen and heartbeat
        try {
          await updateDoc(doc(db, 'visits', activeVisitId), {
            lastScreen: screenInfo,
            lastActive: Date.now(),
            userName: profile?.displayName || user.displayName || 'عضو مسجل'
          });
        } catch (e) {
          console.warn("Retrying session tracking creation...");
          sessionStorage.removeItem('active_visit_id');
          handleFirestoreError(e, OperationType.UPDATE, `visits/${activeVisitId}`);
        }
      } else {
        // Create a new visit session doc in firestore
        try {
          const sessionMeta = getSessionMeta();
          const visitRef = doc(collection(db, 'visits'));
          await setDoc(visitRef, {
            id: visitRef.id,
            userId: user.uid,
            userEmail: user.email || '',
            userName: profile?.displayName || user.displayName || 'عضو مسجل',
            referrer: sessionMeta.referrer,
            utmSource: sessionMeta.utmSource,
            utmMedium: sessionMeta.utmMedium,
            utmCampaign: sessionMeta.utmCampaign,
            userAgent: sessionMeta.userAgent,
            device: sessionMeta.device,
            os: sessionMeta.os,
            browser: sessionMeta.browser,
            lastScreen: screenInfo,
            screenResolution: sessionMeta.screenResolution,
            language: sessionMeta.language,
            countryCode: sessionMeta.countryCode,
            timestamp: Date.now(),
            lastActive: Date.now()
          });
          sessionStorage.setItem('active_visit_id', visitRef.id);
        } catch (e) {
          handleFirestoreError(e, OperationType.CREATE, 'visits');
        }
      }
    };

    recordVisit();
  }, [user, profile, currentScreen, selectedCategory, selectedBrand, selectedModel]);

  const checkAndRecordSearch = (modelId: string): boolean => {
    if (!modelId) return true;

    // If subscribed, unlimited search!
    if (isSubscribedComputed) {
      return true;
    }

    const today = new Date().toISOString().split('T')[0];
    // If already view/search registered today, allow instantly
    if (searchUsageList.includes(modelId)) {
      return true;
    }

    const limit = user ? 20 : 5;
    if (searchUsageList.length >= limit) {
      return false; // Limit exceeded!
    }

    // Record it
    const newList = [...searchUsageList, modelId];
    setSearchUsageList(newList);
    localStorage.setItem('lcd_dalule_search_tracker', JSON.stringify({
      date: today,
      viewedModelIds: newList
    }));
    return true;
  };

  const handleSetGuestMode = (val: boolean) => {
    setGuestMode(val);
    localStorage.setItem('guest_mode', val ? 'true' : 'false');
  };

  // Load cloud collections on first navigation or first user interaction.
  // Keeps first paint free of Firestore work while preserving the features.
  useEffect(() => {
    if (cloudCollectionsLoaded) return;
    if (currentScreen !== 'HOME') {
      setCloudCollectionsLoaded(true);
      return;
    }
    const enable = () => setCloudCollectionsLoaded(true);
    window.addEventListener('pointerdown', enable, { once: true });
    window.addEventListener('keydown', enable, { once: true });
    window.addEventListener('scroll', enable, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', enable);
      window.removeEventListener('keydown', enable);
      window.removeEventListener('scroll', enable);
    };
  }, [currentScreen, cloudCollectionsLoaded]);

  // One-shot load of community suggestions; a live listener is attached only
  // while the Community screen is open (below).
  useEffect(() => {
    if (!cloudCollectionsLoaded) return;
    let active = true;
    getDocs(query(collection(db, 'suggestions'), orderBy('createdAt', 'desc')))
      .then((snapshot) => {
        if (!active) return;
        setSuggestions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CommunitySuggestion)));
      })
      .catch((error) => console.warn("Error loading suggestions:", error));
    return () => { active = false; };
  }, [cloudCollectionsLoaded]);

  // Live updates only while the user is actually on the Community screen.
  useEffect(() => {
    if (!cloudCollectionsLoaded || currentScreen !== 'COMMUNITY') return;
    const q = query(collection(db, 'suggestions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSuggestions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CommunitySuggestion)));
    }, (error) => console.warn("Error subscribing to suggestions:", error));
    return unsubscribe;
  }, [cloudCollectionsLoaded, currentScreen]);

  // One-shot load of model metadata (uploaded photos).
  useEffect(() => {
    if (!cloudCollectionsLoaded) return;
    let active = true;
    getDocs(collection(db, 'model_metadata'))
      .then((snapshot) => {
        if (!active) return;
        const data: Record<string, { imageUrl: string }> = {};
        snapshot.docs.forEach(doc => { data[doc.id] = { imageUrl: doc.data().imageUrl }; });
        setModelMetadata(data);
      })
      .catch((error) => console.warn("Error loading model metadata:", error));
    return () => { active = false; };
  }, [cloudCollectionsLoaded]);

  // One-shot load of AI-generated hardware models from Firestore 'ai_models' (DeepSeek Studio)
  const [cloudAiModels, setCloudAiModels] = useState<PhoneModel[]>([]);
  useEffect(() => {
    if (!cloudCollectionsLoaded) return;
    let active = true;
    getDocs(collection(db, 'ai_models'))
      .then((snapshot) => {
        if (!active) return;
        setCloudAiModels(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as PhoneModel)));
      })
      .catch((error) => console.warn("Error loading ai_models:", error));
    return () => { active = false; };
  }, [cloudCollectionsLoaded]);

  // Fetch user votes (perform one-shot getDoc calls to avoid N continuous onSnapshot listeners that cause rate limit errors)
  useEffect(() => {
    if (!user || suggestions.length === 0) {
      setUserVotes({});
      return;
    }

    let isMounted = true;

    const fetchVotes = async () => {
      const votesMap: Record<string, boolean> = {};
      try {
        // Fetch matching suggestions' votes in parallel using getDoc
        await Promise.all(
          suggestions.map(async (s) => {
            const voteRef = doc(db, 'suggestions', s.id, 'votes', user.uid);
            const docSnap = await getDoc(voteRef);
            if (isMounted && docSnap.exists()) {
              votesMap[s.id] = docSnap.data().isLike;
            }
          })
        );
        if (isMounted) {
          setUserVotes(votesMap);
        }
      } catch (err) {
        console.error("Error fetching user votes:", err);
      }
    };

    fetchVotes();

    return () => {
      isMounted = false;
    };
  }, [user, suggestions.map(s => s.id).join(',')]);

  const isLimitExceeded = () => {
    if (isSubscribedComputed) return false;
    const limit = user ? 20 : 5;
    return searchUsageList.length >= limit;
  };

  const navigateTo = (screen: Screen) => {
    if (screen === 'AI_ASSISTANT' && !isSubscribedComputed) {
      // Logic handled in Nav or Modal
      return;
    }

    // Completely block navigation to search & compatibility flows if limit is exceeded!
    if (['GLOBAL_SEARCH', 'BRAND_SELECT', 'MODEL_SELECT', 'RESULTS'].includes(screen) && isLimitExceeded()) {
      setLimitExceededType(user ? 'MEMBER' : 'GUEST');
      setShowLimitModal(true);
      return;
    }

    setCurrentScreen(screen);

    // Sync clean URL for browser history and indexing
    if (typeof window !== 'undefined' && window.history) {
      try {
        const screenParamMap: Partial<Record<Screen, string>> = {
          HOME: '/',
          COMPARATOR: '/?screen=comparator',
          COMMUNITY: '/?screen=community',
          GLOBAL_SEARCH: '/?screen=search',
          AI_ASSISTANT: '/?screen=ai',
          SETTINGS: '/?screen=settings',
          BRAND_SELECT: '/?screen=brands',
          ABOUT_US: '/?screen=about',
          PRIVACY_POLICY: '/?screen=privacy',
          TERMS_OF_SERVICE: '/?screen=terms',
          CONTACT_US: '/?screen=contact',
          NOT_FOUND: '/404'
        };
        const targetUrl = screenParamMap[screen];
        if (targetUrl) {
          window.history.pushState({ screen }, '', targetUrl);
        }
      } catch (e) {
        // ignore pushState errors
      }
    }
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    resetFlow();
    navigateTo('BRAND_SELECT');
  };

  const resetFlow = () => {
    setSelectedBrand(null);
    setSelectedModel(null);
    setSearchQuery('');
  };

  const handleViewCompatibility = (model: PhoneModel, category: Category) => {
    const allowed = checkAndRecordSearch(model.id);
    if (!allowed) {
      setLimitExceededType(user ? 'MEMBER' : 'GUEST');
      setShowLimitModal(true);
      return;
    }
    const mBrand = brands.find(b => b.id === model.brandId) || null;
    setSelectedBrand(mBrand);
    setSelectedModel(model);
    setSelectedCategory(category);
    navigateTo('RESULTS');

    if (typeof window !== 'undefined' && window.history) {
      try {
        window.history.pushState(
          { modelId: model.id, category },
          '',
          `/?model=${encodeURIComponent(model.id)}&category=${encodeURIComponent(category)}`
        );
      } catch (e) {
        // ignore pushState errors
      }
    }
  };

  const voteForSuggestion = async (suggestionId: string, isLike: boolean) => {
    if (!user) return;

    const voteRef = doc(db, 'suggestions', suggestionId, 'votes', user.uid);
    const suggestionRef = doc(db, 'suggestions', suggestionId);

    try {
      await runTransaction(db, async (transaction) => {
        const voteSnap = await transaction.get(voteRef);
        const suggestionSnap = await transaction.get(suggestionRef);

        if (!suggestionSnap.exists()) return;

        const data = suggestionSnap.data();
        let newLikes = data.likesCount || 0;
        let newDislikes = data.dislikesCount || 0;

        if (voteSnap.exists()) {
          const prevIsLike = voteSnap.data().isLike;
          if (prevIsLike === isLike) {
            // User clicked the identical option again.
            // Under existing security rules, we don't allow delete operations.
            // So we gracefully do nothing and exit without throwing an error!
            return;
          } else {
            // Flipping the vote (changing choice)
            if (isLike) {
              // Changed from Dislike to Like
              newLikes += 1;
              newDislikes = Math.max(0, newDislikes - 1);
            } else {
              // Changed from Like to Dislike
              newDislikes += 1;
              newLikes = Math.max(0, newLikes - 1);
            }
          }
        } else {
          // New vote
          if (isLike) {
            newLikes += 1;
          } else {
            newDislikes += 1;
          }
        }

        // Threshold: 50 likes AND likes > dislikes
        const approved = newLikes > 50 && newLikes > newDislikes;

        transaction.set(voteRef, {
          userId: user.uid,
          suggestionId,
          isLike,
          createdAt: Date.now()
        });

        transaction.update(suggestionRef, {
          likesCount: newLikes,
          dislikesCount: newDislikes,
          isApproved: approved || data.isApproved
        });
      });

      // Update local state after successful transaction
      setUserVotes((prev) => ({
        ...prev,
        [suggestionId]: isLike,
      }));
    } catch (e: any) {
      console.error("Vote failed:", e.message);
      alert("Vote failed: " + e.message);
    }
  };

  const deleteSuggestion = async (suggestionId: string) => {
    if (!isAdmin) return;
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا الاقتراح نهائياً؟' : 'Are you sure you want to delete this suggestion?')) return;
    try {
      await deleteDoc(doc(db, 'suggestions', suggestionId));
      alert(language === 'ar' ? 'تم الحذف بنجاح.' : 'Deleted successfully.');
    } catch (e: any) {
      console.error("Delete failed:", e);
      alert("Delete failed: " + e.message);
    }
  };

  const toggleApproveSuggestion = async (suggestionId: string, currentStatus: boolean) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'suggestions', suggestionId), {
        isApproved: !currentStatus
      });
      alert(language === 'ar' ? 'تم تحديث حالة الموافقة.' : 'Approval status updated.');
    } catch (e: any) {
      console.error("Toggle approval failed:", e);
      alert("Verification failed: " + e.message);
    }
  };

  const addSuggestion = async (brand: string, model: string, code: string, imageUrl?: string) => {
    if (!user) return;

    const newSuggestionRef = doc(collection(db, 'suggestions'));
    const newSuggestion = {
      id: newSuggestionRef.id,
      brand,
      model,
      suggestedCompatibleCode: code,
      likesCount: 0,
      dislikesCount: 0,
      isApproved: false,
      createdBy: user.uid,
      createdByEmail: user.email,
      createdAt: Date.now(),
      imageUrl: imageUrl || ''
    };

    try {
      await setDoc(newSuggestionRef, newSuggestion);
      setShowAddModal(false);
    } catch (e) {
      console.error("Failed to add suggestion:", e);
    }
  };

  // Inject approved models into the current view
  const approvedModelsAsPhoneModels: PhoneModel[] = suggestions
    .filter(s => s.isApproved)
    .map(s => ({
      id: `approved-${s.id}`,
      brandId: brands.find(b => b.name.toLowerCase() === s.brand.toLowerCase())?.id || 'other',
      modelName: s.model,
      lcdScreenCode: s.suggestedCompatibleCode
    }));

  const rawPhoneModelsObj = [...phoneModels, ...approvedModelsAsPhoneModels, ...cloudAiModels].map(m => ({
    ...m,
    imageUrl: modelMetadata[m.id]?.imageUrl || m.imageUrl
  }));

  const allPhoneModels = rawPhoneModelsObj.map(m => {
    if (m.imageUrl) return m;
    const matchingModelWithImage = rawPhoneModelsObj.find(
      other => other.lcdScreenCode && other.lcdScreenCode === m.lcdScreenCode && other.imageUrl
    );
    return {
      ...m,
      imageUrl: matchingModelWithImage ? matchingModelWithImage.imageUrl : undefined
    };
  });

  const currentSelectedModel = selectedModel ? allPhoneModels.find(m => m.id === selectedModel.id) || selectedModel : null;

  const compatibleModels = getCompatibleModels(allPhoneModels, currentSelectedModel, selectedCategory);


  if (!user && !guestMode) {
    return (
      <Suspense fallback={<div className="flex h-[100dvh] items-center justify-center bg-obsidian"><ScreenFallback /></div>}>
        <LoginScreen onGuestAccess={() => handleSetGuestMode(true)} language={language} t={t} appBranding={appBranding} />
      </Suspense>
    );
  }

  if (isPrinting) {
    const lcdGroups: Record<string, any[]> = {};
    allPhoneModels.forEach((model: any) => {
      const code = getCategoryCode(model, 'LCD');
      const brandObj = brands.find((b: any) => b.id === model.brandId);
      const brandName = brandObj ? brandObj.name : '';
      if (code) {
        if (!lcdGroups[code]) {
          lcdGroups[code] = [];
        }
        lcdGroups[code].push({ ...model, brandName });
      }
    });

    return (
      <PrintCheatSheetView
        lcdGroups={lcdGroups}
        language={language}
        onClose={() => setIsPrinting(false)}
      />
    );
  }

  return (
    <div 
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className={`flex flex-col h-[100dvh] bg-obsidian font-sans text-slate-100 overflow-hidden max-w-[450px] mx-auto shadow-[0_0_65px_rgba(0,210,210,0.15)] relative border-x border-midnight-teal ${language === 'ar' ? 'text-right' : 'text-left'}`}
    >
      {/* Ad Banner for non-subscribers */}
      {!isSubscribedComputed && (
        <div className="bg-slate-teal px-4 py-2 flex items-center justify-between text-[10px] font-bold text-cyber-cyan border-b border-midnight-teal relative z-50 font-sans">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-cyber-cyan" />
            <span>{t.proTip}</span>
          </div>
          <button onClick={() => navigateTo('SETTINGS')} className="underline hover:text-white transition-colors">{language === 'ar' ? 'ترقية' : 'UPGRADE'}</button>
        </div>
      )}
      <div className="absolute top-0 left-0 w-full h-[155px] bg-gradient-to-b from-slate-teal to-obsidian border-b border-midnight-teal/65 rounded-b-[40px] z-0 overflow-hidden shadow-lg shadow-cyber-cyan/5 flex flex-col items-center justify-center px-8">
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl wave"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-48 h-48 bg-black/5 rounded-full blur-2xl"></div>
      </div>

      {/* Main Content Area */}
      <main className={`flex-1 z-10 relative custom-scrollbar ${
        currentScreen === 'AI_ASSISTANT'
          ? 'overflow-hidden flex flex-col h-full min-h-0 pt-4 px-6 pb-[var(--spacing-nav-offset)]'
          : currentScreen === 'BRAND_SELECT'
          ? 'overflow-y-auto pt-0 px-0'
          : 'overflow-y-auto px-6 pt-4 pb-[var(--spacing-nav-offset)]'
      }`}>
        <AnimatePresence mode="wait">
          <Suspense fallback={<ScreenFallback />}>
          {currentScreen === 'HOME' && (
            <HomeScreen 
              key="home" 
              onSelectCategory={handleCategorySelect} 
              onNavigateComparator={() => navigateTo('COMPARATOR')}
              onNavigateLegal={(screen: Screen) => navigateTo(screen)}
              onSearchQueryClick={(query: string) => {
                setInitialSearchQuery(query);
                navigateTo('GLOBAL_SEARCH');
              }}
              onPrintPdfClick={() => setIsPrinting(true)}
              t={t} 
              profile={profile}
              user={user}
              searchUsageList={searchUsageList}
              onUpgradeClick={() => navigateTo('SETTINGS')}
              onLoginClick={() => {
                localStorage.setItem('guest_mode', 'false');
                window.location.reload();
              }}
              googleAds={googleAds}
              isPremium={isSubscribedComputed}
              appBranding={appBranding}
              onInstallApp={handleInstallApp}
            />
          )}

          {currentScreen === 'COMPATIBILITY_FLOW' && (
            <CompatibilityFlowScreen 
              key="flow"
              category={selectedCategory}
              brand={selectedBrand}
              model={selectedModel}
              allPhoneModels={allPhoneModels}
              onSelectBrand={() => navigateTo('BRAND_SELECT')}
              onSelectModel={() => navigateTo('MODEL_SELECT')}
              onSelectModelDirect={(model: PhoneModel, brand: Brand) => {
                const allowed = checkAndRecordSearch(model.id);
                if (!allowed) {
                  setLimitExceededType(user ? 'MEMBER' : 'GUEST');
                  setShowLimitModal(true);
                  return;
                }
                setSelectedBrand(brand);
                setSelectedModel(model);
                navigateTo('RESULTS');
              }}
              onShowResults={() => navigateTo('RESULTS')}
              onBack={() => {
                resetFlow();
                navigateTo('HOME');
              }}
            />
          )}

          {currentScreen === 'BRAND_SELECT' && (
            <BrandSelectScreen
              key="brand-select"
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              allPhoneModels={allPhoneModels}
              category={selectedCategory}
              onSelect={(brand) => {
                setSelectedBrand(brand);
                setSelectedModel(null);
                setSearchQuery('');
                navigateTo('MODEL_SELECT');
              }}
              onSelectModelDirect={(model, brand) => {
                const allowed = checkAndRecordSearch(model.id);
                if (!allowed) {
                  setLimitExceededType(user ? 'MEMBER' : 'GUEST');
                  setShowLimitModal(true);
                  return;
                }
                setSelectedBrand(brand);
                setSelectedModel(model);
                setSearchQuery('');
                navigateTo('RESULTS');
              }}
              onBack={() => {
                if (!selectedBrand) {
                  navigateTo('HOME');
                } else {
                  navigateTo('COMPATIBILITY_FLOW');
                }
              }}
            />
          )}

          {currentScreen === 'MODEL_SELECT' && (
            <ModelSelectScreen
              key="model-select"
              brand={selectedBrand}
              allPhoneModels={allPhoneModels}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              category={selectedCategory}
              onSelect={(model) => {
                const allowed = checkAndRecordSearch(model.id);
                if (!allowed) {
                  setLimitExceededType(user ? 'MEMBER' : 'GUEST');
                  setShowLimitModal(true);
                  return;
                }
                setSelectedModel(model);
                navigateTo('RESULTS');
              }}
              onBack={() => {
                navigateTo('COMPATIBILITY_FLOW');
              }}
            />
          )}

          {currentScreen === 'RESULTS' && (
            <ResultsScreen
              key="results"
              selectedModel={currentSelectedModel}
              compatibleModels={compatibleModels}
              category={selectedCategory}
              onBack={() => navigateTo('COMPATIBILITY_FLOW')}
              onAddImage={async (modelId: string, imageUrl: string) => {
                await addImageToModel(modelId, imageUrl);
                setModelMetadata(prev => ({ ...prev, [modelId]: { imageUrl } }));
              }}
              isAdmin={user?.email === 'dracola.33@gmail.com' || profile?.role === 'admin' || profile?.isAdmin || profile?.email === 'dracola.33@gmail.com'}
              googleAds={googleAds}
              isPremium={isSubscribedComputed}
            />
          )}

          {currentScreen === 'COMMUNITY' && (
            <CommunityPage
              key="community"
              suggestions={suggestions}
              userVotes={userVotes}
              onVote={voteForSuggestion}
              onAddClick={() => setShowAddModal(true)}
              onBack={() => navigateTo('HOME')}
              isAdmin={isAdmin}
              onDelete={deleteSuggestion}
              onToggleApprove={toggleApproveSuggestion}
            />
          )}

          {currentScreen === 'SETTINGS' && (
            <SettingsPage
              key="settings"
              profile={profile}
              language={language}
              onChangeLanguage={handleSetLanguage}
              onBack={() => navigateTo('HOME')}
              onNavigate={(screen: Screen) => navigateTo(screen)}
              isAdmin={isAdmin}
              allPhoneModels={allPhoneModels}
              brands={brands}
              googleAds={googleAds}
              onSaveGoogleAds={handleSaveGoogleAds}
              appBranding={appBranding}
              onSaveAppBranding={handleSaveAppBranding}
              isPremium={isSubscribedComputed}
              onSubscribe={() => setGuestIsSubscribed(true)}
              onInstallApp={handleInstallApp}
            />
          )}

          {currentScreen === 'AI_ASSISTANT' && (
            <AIAssistantScreen 
              key="ai"
              initialPrompt={aiAssistantInitialPrompt}
              onClearInitialPrompt={() => setAiAssistantInitialPrompt('')}
              onBack={() => navigateTo('HOME')}
            />
          )}

          {currentScreen === 'GLOBAL_SEARCH' && (
            <GlobalSearchScreen
              key="global-search"
              allPhoneModels={allPhoneModels}
              brands={brands}
              language={language}
              t={t}
              initialQuery={initialSearchQuery}
              onClearInitialQuery={() => setInitialSearchQuery('')}
              onOpenAiWithQuery={(promptText: string) => {
                setAiAssistantInitialPrompt(promptText);
                navigateTo('AI_ASSISTANT');
              }}
              onViewCompatibility={handleViewCompatibility}
              onExpandModel={(modelId: string) => {
                const allowed = checkAndRecordSearch(modelId);
                if (!allowed) {
                  setLimitExceededType(user ? 'MEMBER' : 'GUEST');
                  setShowLimitModal(true);
                  return false;
                }
                return true;
              }}
              onBack={() => navigateTo('HOME')}
            />
          )}

          {currentScreen === 'COMPARATOR' && (
            <ComparatorScreen
              key="comparator"
              allPhoneModels={allPhoneModels}
              brands={brands}
              language={language}
              onBack={() => navigateTo('HOME')}
              isPremium={isSubscribedComputed}
            />
          )}

          {currentScreen === 'PRIVACY_POLICY' && (
            <LegalPage
              key="privacy"
              pageType="PRIVACY"
              language={language}
              onBack={() => navigateTo('HOME')}
            />
          )}

          {currentScreen === 'TERMS_OF_SERVICE' && (
            <LegalPage
              key="terms"
              pageType="TERMS"
              language={language}
              onBack={() => navigateTo('HOME')}
            />
          )}

          {currentScreen === 'ABOUT_US' && (
            <LegalPage
              key="about"
              pageType="ABOUT"
              language={language}
              onBack={() => navigateTo('HOME')}
            />
          )}

          {currentScreen === 'CONTACT_US' && (
            <LegalPage
              key="contact"
              pageType="CONTACT"
              language={language}
              onBack={() => navigateTo('HOME')}
            />
          )}

          {currentScreen === 'NOT_FOUND' && (
            <NotFoundPage
              key="not-found"
              language={language}
              onNavigateHome={() => navigateTo('HOME')}
              onNavigateSearch={(query?: string) => {
                if (query) setInitialSearchQuery(query);
                navigateTo('GLOBAL_SEARCH');
              }}
              onSelectBrand={(brand) => {
                setSelectedBrand(brand);
                navigateTo('MODEL_SELECT');
              }}
              onSelectCategory={(cat) => handleCategorySelect(cat)}
              onNavigateScreen={(screen: Screen) => navigateTo(screen)}
            />
          )}
          </Suspense>
        </AnimatePresence>

        {showAddModal && (
          <Suspense fallback={null}>
            <AddSuggestionModal onClose={() => setShowAddModal(false)} onAdd={addSuggestion} />
          </Suspense>
        )}
      </main>

      {/* Floating Bottom Navigation */}
      <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-full max-w-[450px] flex justify-center px-4 z-50">
        <nav aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'} className="w-full max-w-[390px] bg-slate-teal/90 backdrop-blur-xl border-2 border-midnight-teal shadow-[0_15px_35px_rgba(0,0,0,0.45)] rounded-[30px] px-2.5 py-1.5 flex justify-around items-center gap-1 font-sans">
          <NavButton 
            icon={<Home size={20} />} 
            active={currentScreen === 'HOME'} 
            label={t.home}
            onClick={() => navigateTo('HOME')} 
          />
          <NavButton 
            icon={<Search size={20} />} 
            active={currentScreen === 'GLOBAL_SEARCH'} 
            label={t.search}
            onClick={() => {
              setSearchQuery('');
              navigateTo('GLOBAL_SEARCH');
            }} 
          />
          <NavButton 
            icon={<Users size={20} />} 
            active={currentScreen === 'COMMUNITY'} 
            label={t.community}
            onClick={() => navigateTo('COMMUNITY')} 
          />
          {isSubscribedComputed && (
            <NavButton 
              icon={<Sparkles size={20} />} 
              active={currentScreen === 'AI_ASSISTANT'} 
              label={t.aiAssistant}
              onClick={() => navigateTo('AI_ASSISTANT')} 
            />
          )}
          <NavButton 
            icon={<Settings size={20} />} 
            active={currentScreen === 'SETTINGS'} 
            label={t.settings}
            onClick={() => navigateTo('SETTINGS')} 
          />
        </nav>
      </div>

      {showLimitModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6 text-right" dir="rtl">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 shadow-2xl max-w-sm w-full space-y-4 border border-slate-100 text-center"
          >
            <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <ShieldAlert size={32} />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 text-center">
                {limitExceededType === 'GUEST' ? t.guestLimitTitle : t.memberLimitTitle}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed text-center">
                {limitExceededType === 'GUEST' ? t.guestLimitDesc : t.memberLimitDesc}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              {limitExceededType === 'GUEST' ? (
                <>
                  <button
                    onClick={() => {
                      setShowLimitModal(false);
                      localStorage.setItem('guest_mode', 'false');
                      window.location.reload();
                    }}
                    className="w-full py-3 bg-[#4A7BFF] hover:bg-blue-600 text-white font-black rounded-2xl text-xs tracking-wide shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <User size={14} />
                    {t.loginNow}
                  </button>
                  <button
                    onClick={() => {
                      setShowLimitModal(false);
                      setGuestMode(false);
                      localStorage.setItem('guest_mode', 'false');
                    }}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                  >
                    {language === 'ar' ? 'الرجوع لصفحة الدخول 🔑' : 'Back to Login 🔑'}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setShowLimitModal(false);
                      navigateTo('SETTINGS');
                    }}
                    className="w-full py-3 bg-[#4A7BFF] hover:bg-blue-600 text-white font-black rounded-2xl text-xs tracking-wide shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles size={14} className="animate-pulse" />
                    {t.proNeeded}
                  </button>
                  <button
                    onClick={() => setShowLimitModal(false)}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                  >
                    {t.understandClose}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {showInstallInstructions && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-4 text-right" dir="rtl">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-teal border-2 border-midnight-teal max-w-sm w-full rounded-[30px] p-6 text-right space-y-5 shadow-2xl relative font-sans"
          >
            {/* Header */}
            <div className="text-center space-y-1.5 pb-2 border-b border-midnight-teal/30">
              <div className="w-12 h-12 bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan rounded-full flex items-center justify-center mx-auto mb-2 relative">
                <Download size={22} className="animate-pulse" />
              </div>
              <h3 className="text-base font-black text-white">نزّل دليل الشاشات والمطابقات</h3>
              <p className="text-[10px] font-bold text-gray-green">خطوات تثبيت أيقونة التطبيق على شاشة هاتفك المحمول</p>
            </div>

            {/* Instruction Body */}
            <div className="space-y-4">
              {/* iOS / Safari Instructions */}
              <div className="space-y-2 p-3.5 bg-obsidian/60 border border-midnight-teal/60 rounded-2xl relative">
                <div className="flex items-center gap-2 text-cyber-cyan font-bold text-xs">
                  <span className="w-5 h-5 rounded-full bg-cyber-cyan/15 text-cyber-cyan flex items-center justify-center text-[10px] font-sans font-bold">1</span>
                  <span>هواتف آيفون (iPhone - Safari):</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-200 font-semibold pr-1">
                  1. اضغط على زر <strong className="text-cyber-cyan text-[10px] border border-cyber-cyan/30 px-1 py-0.5 rounded bg-cyber-cyan/10 font-bold">مشاركة (Share)</strong> في شريط سفلي متصفح Safari.<br/>
                  2. مرر للأسفل واختر <strong className="text-cyber-cyan text-[10px] border border-cyber-cyan/30 px-1 py-0.5 rounded bg-cyber-cyan/10 font-bold">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.<br/>
                  3. اضغط على <strong className="text-[#00D2D2] text-[10px] border border-cyber-cyan/30 px-1 py-0.5 rounded bg-cyber-cyan/10 font-bold">إضافة (Add)</strong> في الزاوية العلوية.
                </p>
              </div>

              {/* Android / Chrome Instructions */}
              <div className="space-y-2 p-3.5 bg-obsidian/60 border border-midnight-teal/60 rounded-2xl relative">
                <div className="flex items-center gap-2 text-cyber-cyan font-bold text-xs">
                  <span className="w-5 h-5 rounded-full bg-cyber-cyan/15 text-cyber-cyan flex items-center justify-center text-[10px] font-sans font-bold">2</span>
                  <span>هواتف أندرويد (Android - Chrome):</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-200 font-semibold pr-1">
                  1. اضغط على <strong className="text-cyber-cyan text-[10px] border border-cyber-cyan/30 px-1 py-0.5 rounded bg-cyber-cyan/10 font-bold">النقاط الثلاثة</strong> أعلى الزاوية في متصفح Chrome.<br/>
                  2. اختر خيار <strong className="text-cyber-cyan text-[10px] border border-cyber-cyan/30 px-1 py-0.5 rounded bg-cyber-cyan/10 font-bold">التثبيت / إضافة للشاشة الرئيسية (Install App / Add)</strong>.<br/>
                  3. أكد التثبيت لتظهر الأيقونة فوراً على سطح هاتفك.
                </p>
              </div>
            </div>

            {/* Close Button */}
            <button 
              onClick={() => setShowInstallInstructions(false)}
              className="w-full py-3 bg-gradient-to-r from-cyber-cyan to-cyan-500 text-obsidian rounded-2xl font-black text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer text-center"
            >
              فهمت (تمت إضافة الأيقونة)
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// Google Ads Banner Component












