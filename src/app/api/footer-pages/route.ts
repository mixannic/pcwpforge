import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/footer-pages - Get all active footer pages (public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    const locale = searchParams.get('locale') || 'ru';

    if (key) {
      // Get specific page
      const page = await db.footerPage.findUnique({
        where: { key },
      });

      if (!page || !page.isActive) {
        return NextResponse.json({ error: 'Page not found' }, { status: 404 });
      }

      // Return localized content
      return NextResponse.json({
        key: page.key,
        title: locale === 'ru' && page.titleRu ? page.titleRu : page.title,
        content: locale === 'ru' && page.contentRu ? page.contentRu : page.content,
        isActive: page.isActive,
      });
    }

    // Get all active pages
    const pages = await db.footerPage.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });

    // Return localized titles
    const localizedPages = pages.map(page => ({
      key: page.key,
      title: locale === 'ru' && page.titleRu ? page.titleRu : page.title,
      isActive: page.isActive,
      order: page.order,
    }));

    return NextResponse.json({ pages: localizedPages });
  } catch (error) {
    console.error('Error fetching footer pages:', error);
    return NextResponse.json({ error: 'Failed to fetch footer pages' }, { status: 500 });
  }
}
