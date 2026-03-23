// Site Settings Management
import { db } from './db';

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  footerText: string;
  showNsfwByDefault: boolean;
  defaultTheme: string;
  wallpapersPerPage: number;
  enableRatings: boolean;
  enableDownloads: boolean;
  maintenanceMode: boolean;
  customCss: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'PC Wallpaper Forge',
  siteDescription: 'A modern wallpaper catalog for PC and mobile devices',
  footerText: '© 2026. Все права защищены.',
  showNsfwByDefault: false,
  defaultTheme: 'cyber-purple',
  wallpapersPerPage: 24,
  enableRatings: true,
  enableDownloads: true,
  maintenanceMode: false,
  customCss: '',
};

// Get all settings
export async function getSettings(): Promise<SiteSettings> {
  const settings = await db.setting.findMany();
  const result: Record<string, string> = {};
  
  for (const setting of settings) {
    result[setting.key] = setting.value;
  }
  
  return {
    siteName: result.siteName || DEFAULT_SETTINGS.siteName,
    siteDescription: result.siteDescription || DEFAULT_SETTINGS.siteDescription,
    footerText: result.footerText || DEFAULT_SETTINGS.footerText,
    showNsfwByDefault: result.showNsfwByDefault === 'true',
    defaultTheme: result.defaultTheme || DEFAULT_SETTINGS.defaultTheme,
    wallpapersPerPage: parseInt(result.wallpapersPerPage || String(DEFAULT_SETTINGS.wallpapersPerPage)),
    enableRatings: result.enableRatings !== 'false',
    enableDownloads: result.enableDownloads !== 'false',
    maintenanceMode: result.maintenanceMode === 'true',
    customCss: result.customCss || DEFAULT_SETTINGS.customCss,
  };
}

// Get single setting
export async function getSetting(key: string): Promise<string | null> {
  const setting = await db.setting.findUnique({ where: { key } });
  return setting?.value || null;
}

// Update setting
export async function updateSetting(key: string, value: string): Promise<void> {
  await db.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

// Update multiple settings
export async function updateSettings(settings: Partial<SiteSettings>): Promise<void> {
  const updates = Object.entries(settings).map(([key, value]) =>
    db.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    })
  );
  
  await Promise.all(updates);
}

// Initialize default settings
export async function initializeSettings(): Promise<void> {
  const existingSettings = await db.setting.findFirst();
  
  if (!existingSettings) {
    const defaults = Object.entries(DEFAULT_SETTINGS).map(([key, value]) =>
      db.setting.create({
        data: { key, value: String(value) },
      })
    );
    
    await Promise.all(defaults);
    console.log('Default settings initialized');
  }
}

// Theme definitions
export interface ThemeDefinition {
  slug: string;
  name: string;
  description: string;
  preview: string;
}

export const THEME_DEFINITIONS: ThemeDefinition[] = [
  { slug: 'cyber-purple', name: 'Cyber Purple', description: 'Default purple gaming theme', preview: '#9333ea' },
  { slug: 'neon-green', name: 'Neon Green', description: 'Bright neon green on dark', preview: '#22c55e' },
  { slug: 'ocean-blue', name: 'Ocean Blue', description: 'Deep ocean blue tones', preview: '#3b82f6' },
  { slug: 'sunset-orange', name: 'Sunset Orange', description: 'Warm sunset colors', preview: '#f97316' },
  { slug: 'crimson-red', name: 'Crimson Red', description: 'Deep red gaming theme', preview: '#ef4444' },
  { slug: 'midnight-black', name: 'Midnight Black', description: 'Pure dark theme', preview: '#333333' },
  { slug: 'arctic-white', name: 'Arctic White', description: 'Light clean theme', preview: '#f0f9ff' },
  { slug: 'pink-dream', name: 'Pink Dream', description: 'Soft pink aesthetics', preview: '#ec4899' },
  { slug: 'gold-luxury', name: 'Gold Luxury', description: 'Premium gold accents', preview: '#eab308' },
  { slug: 'mint-fresh', name: 'Mint Fresh', description: 'Fresh mint colors', preview: '#34d399' },
  { slug: 'dark-neon', name: 'Dark Neon', description: 'Vibrant neon on black', preview: '#a855f7' },
  { slug: 'retro-wave', name: 'Retro Wave', description: 'Synthwave aesthetics', preview: '#f472b6' },
  { slug: 'forest-night', name: 'Forest Night', description: 'Dark green forest', preview: '#22c55e' },
  { slug: 'lavender-dreams', name: 'Lavender Dreams', description: 'Soft lavender theme', preview: '#a78bfa' },
  { slug: 'steel-gray', name: 'Steel Gray', description: 'Industrial gray theme', preview: '#6b7280' },
];

// Initialize themes in database
export async function initializeThemes(): Promise<void> {
  const existingThemes = await db.theme.findFirst();
  
  if (!existingThemes) {
    for (const theme of THEME_DEFINITIONS) {
      await db.theme.create({
        data: {
          name: theme.name,
          slug: theme.slug,
          cssVars: JSON.stringify({}),
          isDefault: theme.slug === 'cyber-purple',
          isActive: true,
        },
      });
    }
    console.log('Default themes initialized');
  }
}

// Get all active themes
export async function getActiveThemes(): Promise<ThemeDefinition[]> {
  return THEME_DEFINITIONS;
}
