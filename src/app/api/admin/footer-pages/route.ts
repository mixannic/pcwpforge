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

// GET /api/admin/footer-pages - Get all footer pages
export async function GET(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const pages = await db.footerPage.findMany({
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ pages });
  } catch (error) {
    console.error('Error fetching footer pages:', error);
    return NextResponse.json({ error: 'Failed to fetch footer pages' }, { status: 500 });
  }
}

// POST /api/admin/footer-pages - Create default footer pages if not exist
export async function POST(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { key, title, titleRu, content, contentRu, order } = body;

    if (!key || !title) {
      return NextResponse.json({ error: 'Key and title are required' }, { status: 400 });
    }

    // Check if page already exists
    const existing = await db.footerPage.findUnique({
      where: { key },
    });

    if (existing) {
      return NextResponse.json({ error: 'Page with this key already exists' }, { status: 400 });
    }

    const page = await db.footerPage.create({
      data: {
        key,
        title,
        titleRu: titleRu || null,
        content: content || '',
        contentRu: contentRu || null,
        order: order || 0,
        isActive: true,
      },
    });

    return NextResponse.json(page);
  } catch (error) {
    console.error('Error creating footer page:', error);
    return NextResponse.json({ error: 'Failed to create footer page' }, { status: 500 });
  }
}
