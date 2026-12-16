import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// The icons are decorative for these behaviour tests and lucide's context
// needs a browser renderer; stubbing them keeps the test environment simple.
vi.mock('lucide-react', () => ({
  Home: () => null,
  Search: () => null,
  Users: () => null,
  Settings: () => null,
  Sparkles: () => null,
}));

import { BottomNav } from './BottomNav';

const labels = {
  home: 'الرئيسية',
  search: 'البحث',
  community: 'المجتمع',
  settings: 'الإعدادات',
  aiAssistant: 'المساعد',
  mainNavigation: 'التنقل الرئيسي',
};

function renderNav(overrides: any = {}) {
  const handlers = {
    onHome: vi.fn(),
    onSearch: vi.fn(),
    onCommunity: vi.fn(),
    onSettings: vi.fn(),
    onAi: vi.fn(),
  };
  render(
    <BottomNav
      currentScreen="HOME"
      isSubscribed={false}
      t={labels}
      {...handlers}
      {...overrides}
    />,
  );
  return handlers;
}

describe('BottomNav', () => {
  it('renders the four core destinations', () => {
    renderNav();
    expect(screen.getByText('الرئيسية')).toBeInTheDocument();
    expect(screen.getByText('البحث')).toBeInTheDocument();
    expect(screen.getByText('المجتمع')).toBeInTheDocument();
    expect(screen.getByText('الإعدادات')).toBeInTheDocument();
    expect(screen.queryByText('المساعد')).not.toBeInTheDocument();
  });

  it('marks the active destination with aria-current', () => {
    renderNav({ currentScreen: 'GLOBAL_SEARCH' });
    expect(screen.getByText('البحث').closest('button')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('الرئيسية').closest('button')).not.toHaveAttribute('aria-current');
  });

  it('navigates when a destination is tapped', () => {
    const handlers = renderNav();
    fireEvent.click(screen.getByText('الإعدادات'));
    expect(handlers.onSettings).toHaveBeenCalledTimes(1);
  });

  it('shows the AI destination for subscribers', () => {
    renderNav({ isSubscribed: true });
    expect(screen.getByText('المساعد')).toBeInTheDocument();
  });
});
