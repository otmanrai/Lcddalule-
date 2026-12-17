import React from 'react';
import { Home, Search, Users, Settings, Sparkles } from 'lucide-react';

/**
 * Floating glass navigation bar used across the app.
 * Colours come from the theme tokens, so it matches both "Porcelain" and "Obsidian".
 */
export function BottomNav({
  currentScreen, isSubscribed, t, onHome, onSearch, onCommunity, onSettings, onAi,
}: any) {
  const items = [
    { key: 'HOME', label: t.home, icon: <Home size={19} />, onClick: onHome },
    { key: 'GLOBAL_SEARCH', label: t.search, icon: <Search size={19} />, onClick: onSearch },
    { key: 'COMMUNITY', label: t.community, icon: <Users size={19} />, onClick: onCommunity },
  ];
  if (isSubscribed) {
    items.push({ key: 'AI_ASSISTANT', label: t.aiAssistant, icon: <Sparkles size={19} />, onClick: onAi });
  }
  items.push({ key: 'SETTINGS', label: t.settings, icon: <Settings size={19} />, onClick: onSettings });

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex w-full max-w-[450px] -translate-x-1/2 justify-center px-4">
      <nav
        aria-label={t.mainNavigation || 'Main navigation'}
        className="flex h-16 w-full max-w-[390px] items-center justify-between rounded-[24px] border px-2 backdrop-blur-xl"
        style={{
          background: 'var(--app-nav-bg)',
          borderColor: 'var(--app-nav-border)',
          boxShadow: 'var(--app-nav-shadow)',
        }}
      >
        {items.map((item) => {
          const active = item.key === 'HOME'
            ? ['HOME', 'COMPATIBILITY_FLOW', 'RESULTS'].includes(currentScreen)
            : currentScreen === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={item.onClick}
              className={`flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[16px] text-[8.5px] font-bold transition-colors ${
                active ? 'text-[var(--app-nav-label-active)]' : 'text-[var(--app-muted)]'
              }`}
            >
              <span
                className="flex h-8 min-w-[46px] items-center justify-center rounded-[12px] transition-colors"
                style={active
                  ? { background: 'var(--app-nav-pill-bg)', color: 'var(--app-nav-pill-ink)', boxShadow: '0 8px 18px rgba(14,165,164,.28)' }
                  : undefined}
              >
                {item.icon}
              </span>
              <span className="max-w-full truncate px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
