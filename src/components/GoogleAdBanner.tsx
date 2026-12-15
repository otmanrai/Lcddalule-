// Google Ads / AdSense banner block (hidden for premium users).
import React, { useEffect } from 'react';
import { translations } from '../lib/translations';

export function GoogleAdBanner({ googleAds, isPremium, language, isAdminView = false }: any) {
  if (!googleAds || !googleAds.isEnabled) return null;
  if (isPremium && !isAdminView) return null;

  const t = translations[language === 'ar' ? 'ar' : 'en'] || translations['ar'];
  const isHtml = googleAds.bannerUrlOrHtml && (
    googleAds.bannerUrlOrHtml.includes('<script') || 
    googleAds.bannerUrlOrHtml.includes('<iframe') || 
    googleAds.bannerUrlOrHtml.includes('</div>') ||
    googleAds.bannerUrlOrHtml.includes('</a>')
  );

  useEffect(() => {
    if (googleAds.adFormat === 'adsense' && googleAds.adSenseClient) {
      try {
        let script = document.querySelector('script[src*="pagead2.googlesyndication.com"]') as HTMLScriptElement | null;
        if (!script) {
          const newScript = document.createElement('script');
          newScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAds.adSenseClient}`;
          newScript.async = true;
          newScript.crossOrigin = "anonymous";
          document.head.appendChild(newScript);
        }
        
        const timer = setTimeout(() => {
          try {
            // @ts-ignore
            (window.adsbygoogle = window.adsbygoogle || []).push({});
          } catch (_) {}
        }, 200);
        return () => clearTimeout(timer);
      } catch (err) {
        console.error("AdSense integration error:", err);
      }
    }
  }, [googleAds.adSenseClient, googleAds.adSenseSlot, googleAds.adFormat]);

  return (
    <div className="my-4 bg-amber-50/60 border border-amber-200/60 rounded-2xl p-3 shadow-[0_2px_12px_rgba(245,158,11,0.05)] text-slate-800 text-right overflow-hidden relative">
      <div className="flex justify-between items-center mb-1.5 border-b border-amber-100 pb-1">
        <span className="text-[8px] uppercase tracking-wider text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full font-black">
          {googleAds.adTitle || (language === 'ar' ? 'إعلان ممول من جوجل' : 'Google Sponsored')}
        </span>
        {isAdminView && (
          <span className="text-[8px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-widest">
            {language === 'ar' ? 'معاينة مسؤول' : 'Admin Preview'}
          </span>
        )}
      </div>

      {googleAds.adFormat === 'adsense' && googleAds.adSenseClient ? (
        <div className="w-full flex justify-center py-2 overflow-hidden" key={`${googleAds.adSenseClient}-${googleAds.adSenseSlot}`}>
          <ins 
            className="adsbygoogle"
            style={{ display: 'block', minWidth: '250px', width: '100%', minHeight: '90px' }}
            data-ad-client={googleAds.adSenseClient}
            data-ad-slot={googleAds.adSenseSlot || ''}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      ) : isHtml ? (
        <div 
          className="text-xs text-center justify-center flex flex-col ad-embed-container"
          dangerouslySetInnerHTML={{ __html: googleAds.bannerUrlOrHtml }} 
        />
      ) : (
        <a 
          href={googleAds.linkUrl || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="block group anim-pulse-once"
        >
          {googleAds.bannerImageUrl ? (
            <div className="w-full h-24 rounded-lg overflow-hidden border border-slate-200">
              <img src={googleAds.bannerImageUrl} alt="Google Ad Banner" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            </div>
          ) : (
            <div className="p-3 bg-white rounded-xl border border-amber-100 group-hover:border-amber-400 transition-colors text-xs font-semibold text-slate-800 leading-relaxed text-right rtl:text-right ltr:text-left shadow-sm">
              {googleAds.bannerUrlOrHtml}
            </div>
          )}
        </a>
      )}

      {!isPremium && !isAdminView && (
        <div className="mt-1.5 flex justify-end">
          <span className="text-[8px] text-slate-400 font-bold block">
            {language === 'ar' ? 'الترقية تمنحك تجربة خالية تماماً من الإعلانات 🚀' : 'Upgrade to remove Ads 🚀'}
          </span>
         </div>
      )}
    </div>
  );
}

// Sub-components

