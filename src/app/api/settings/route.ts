import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';

// Public settings keys (safe to expose to frontend)
const PUBLIC_SETTINGS_KEYS = [
  'siteName',
  'siteDescription',
  'logoUrl',
  'faviconUrl',
  'defaultTheme',
  'showNsfwContent',
  'wallpapersPerPage',
  'enableRatings',
  'enableDownloads',
  'maintenanceMode',
  'footerText',
  'socialLinks',
  'contactEmail',
];

// GET /api/settings - Get public settings
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const keys = searchParams.get('keys')?.split(',').filter(Boolean) || PUBLIC_SETTINGS_KEYS;
    const admin = searchParams.get('admin') === 'true';

    // If admin mode, verify admin session
    let isAdmin = false;
    if (admin) {
      const authHeader = request.headers.get('authorization');
      const token = authHeader?.replace('Bearer ', '');
      if (token) {
        const adminUser = await validateAdminSession(token);
        isAdmin = !!adminUser;
      }
    }

    // Filter keys based on admin access
    const settingsToFetch = isAdmin ? keys : keys.filter((k) => PUBLIC_SETTINGS_KEYS.includes(k));

    const settings = await db.setting.findMany({
      where: {
        key: { in: settingsToFetch },
      },
    });

    // Transform to object
    const settingsMap: Record<string, unknown> = {};
    for (const setting of settings) {
      try {
        settingsMap[setting.key] = JSON.parse(setting.value);
      } catch {
        settingsMap[setting.key] = setting.value;
      }
    }

    return NextResponse.json(settingsMap);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// PUT /api/settings - Update settings (admin only)
export async function PUT(request: NextRequest) {
  try {
    // Verify admin session
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized - No token provided' },
        { status: 401 }
      );
    }

    const admin = await validateAdminSession(token);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized - Invalid or expired session' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const settings = body.settings;

    if (!settings || typeof settings !== 'object') {
      return NextResponse.json(
        { error: 'Settings object is required' },
        { status: 400 }
      );
    }

    // Update each setting
    const updatePromises = Object.entries(settings).map(([key, value]) => {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      
      return db.setting.upsert({
        where: { key },
        update: { value: stringValue },
        create: { key, value: stringValue },
      });
    });

    await Promise.all(updatePromises);

    // Fetch updated settings
    const updatedSettings = await db.setting.findMany({
      where: {
        key: { in: Object.keys(settings) },
      },
    });

    const settingsMap: Record<string, unknown> = {};
    for (const setting of updatedSettings) {
      try {
        settingsMap[setting.key] = JSON.parse(setting.value);
      } catch {
        settingsMap[setting.key] = setting.value;
      }
    }

    return NextResponse.json({
      message: 'Settings updated successfully',
      settings: settingsMap,
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
