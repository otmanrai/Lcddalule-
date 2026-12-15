// Shared app constants: screen/category types and category configuration.

export type Screen = 'HOME' | 'COMPATIBILITY_FLOW' | 'BRAND_SELECT' | 'MODEL_SELECT' | 'RESULTS' | 'COMMUNITY' | 'SETTINGS' | 'AI_ASSISTANT' | 'GLOBAL_SEARCH' | 'COMPARATOR' | 'PRIVACY_POLICY' | 'TERMS_OF_SERVICE' | 'ABOUT_US' | 'CONTACT_US' | 'NOT_FOUND';
export type Category = 'LCD' | 'IC' | 'SCREEN_PROTECTOR' | 'BATTERY';

interface CategoryConfig {
  title: string;
  subtitle: string;
  codeLabel: string;
  badgeLabel: string;
}

export const categoryConfigs: Record<Category, CategoryConfig> = {
  LCD: {
    title: 'LCD Compatibility',
    subtitle: 'Find compatible LCD screens',
    codeLabel: 'LCD Screen Code',
    badgeLabel: 'Verified LCD'
  },
  IC: {
    title: 'IC Chip Compatibility',
    subtitle: 'Find compatible power/display ICs',
    codeLabel: 'IC Chip Code',
    badgeLabel: 'Verified IC'
  },
  SCREEN_PROTECTOR: {
    title: 'Screen Cover Compatibility',
    subtitle: 'Find matching glass screen protectors',
    codeLabel: 'Glass Cover Code',
    badgeLabel: 'Verified Glass'
  },
  BATTERY: {
    title: 'Battery Compatibility',
    subtitle: 'Find interchangeable phone batteries',
    codeLabel: 'Battery Model Code',
    badgeLabel: 'Verified Battery'
  }
};
