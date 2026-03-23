import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';

// Helper to verify admin auth
async function getAdminFromRequest(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '');
  if (!token) return null;
  return validateAdminSession(token);
}

// Default settings
const DEFAULT_SETTINGS: Record<string, unknown> = {
  siteName: 'PC Wallpaper Forge',
  siteDescription: 'A curated collection of high-quality wallpapers',
  siteKeywords: 'wallpaper, desktop, mobile, background, HD, 4K',
  logoUrl: '',
  faviconUrl: '',
  primaryColor: '#10b981',
  secondaryColor: '#6366f1',
  itemsPerPage: 24,
  enableNsfw: true,
  enableRatings: true,
  enableDownloads: true,
  enableViews: true,
  maintenanceMode: false,
  footerText: '© 2024 PC Wallpaper Forge. All rights reserved.',
  socialLinks: {},
  customCss: '',
  customJs: '',
};

// GET - Get all settings
export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const settings = await db.setting.findMany();
    
    // Convert to object
    const settingsMap: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    
    for (const setting of settings) {
      try {
        settingsMap[setting.key] = JSON.parse(setting.value);
      } catch {
        settingsMap[setting.key] = setting.value;
      }
    }

    return NextResponse.json(settingsMap);
  } catch (error) {
    console.error('Get settings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update settings
export async function PUT(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Update each setting
    const updatePromises = Object.entries(body).map(async ([key, value]) => {
      const valueStr = typeof value === 'string' ? value : JSON.stringify(value);
      
      return db.setting.upsert({
        where: { key },
        update: { value: valueStr },
        create: { key, value: valueStr },
      });
    });

    await Promise.all(updatePromises);

    // Fetch updated settings
    const settings = await db.setting.findMany();
    const settingsMap: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    
    for (const setting of settings) {
      try {
        settingsMap[setting.key] = JSON.parse(setting.value);
      } catch {
        settingsMap[setting.key] = setting.value;
      }
    }

    return NextResponse.json(settingsMap);
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
