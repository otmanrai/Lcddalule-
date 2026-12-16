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
    <div className="my-4 overflow-hidden rounded-[22px] border border-[var(--app-hairline)] bg-[var(--app-card-grad)] p-3 text-right text-[var(--app-ink)] shadow-[var(--app-card-shadow)]">
      <div className="mb-1.5 flex items-center justify-between border-b border-[var(--app-hairline)] pb-1.5">
        <span className="rounded-full border border-[rgba(231,165,63,.28)] bg-[var(--app-amber-soft)] px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-[var(--app-amber)]">
          {googleAds.adTitle || (language === 'ar' ? 'إعلان ممول من جوجل' : 'Google Sponsored')}
        </span>
        {isAdminView && (
          <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-widest text-red-400">
            {language === 'ar' ? 'معاينة مسؤول' : 'Admin Preview'}
          </span>
        )}
      </div>

      {googleAds.adFormat === 'adsense' && googleAds.adSenseClient ? (
        <div className="flex w-full justify-center overflow-hidden py-2" key={`${googleAds.adSenseClient}-${googleAds.adSenseSlot}`}>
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
          className="ad-embed-container flex flex-col justify-center text-center text-xs"
          dangerouslySetInnerHTML={{ __html: googleAds.bannerUrlOrHtml }} 
        />
      ) : (
        <a 
          href={googleAds.linkUrl || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="group block"
        >
          {googleAds.bannerImageUrl ? (
            <div className="h-24 w-full overflow-hidden rounded-xl border border-[var(--app-hairline)]">
              <img src={googleAds.bannerImageUrl} alt="Google Ad Banner" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--app-hairline)] bg-[var(--app-surface-2)] p-3 text-right text-xs font-semibold leading-relaxed text-[var(--app-ink-2)] transition-colors group-hover:border-[var(--app-accent)]">
              {googleAds.bannerUrlOrHtml}
            </div>
          )}
        </a>
      )}

      {!isPremium && !isAdminView && (
        <div className="mt-1.5 flex justify-end">
          <span className="text-[8px] font-bold text-[var(--app-muted)]">
            {language === 'ar' ? 'الترقية تمنحك تجربة خالية تماماً من الإعلانات 🚀' : 'Upgrade to remove Ads 🚀'}
          </span>
        </div>
      )}
    </div>
  );
}

// Sub-components

