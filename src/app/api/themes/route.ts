import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/themes - List themes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const where: Record<string, unknown> = {};
    
    if (!includeInactive) {
      where.isActive = true;
    }

    const themes = await db.theme.findMany({
      where,
      orderBy: [
        { isDefault: 'desc' },
        { name: 'asc' },
      ],
    });

    // Parse CSS variables
    const themesWithVars = themes.map((theme) => ({
      id: theme.id,
      name: theme.name,
      slug: theme.slug,
      isDefault: theme.isDefault,
      isActive: theme.isActive,
      cssVars: (() => {
        try {
          return JSON.parse(theme.cssVars);
        } catch {
          return {};
        }
      })(),
      createdAt: theme.createdAt,
      updatedAt: theme.updatedAt,
    }));

    return NextResponse.json(themesWithVars);
  } catch (error) {
    console.error('Error fetching themes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch themes' },
      { status: 500 }
    );
  }
}
