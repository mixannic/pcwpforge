import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ key: string }>;
}

// Helper to verify admin auth
async function getAdminFromRequest(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '');
  if (!token) return null;
  return validateAdminSession(token);
}

// GET /api/footer-pages/[key] - Get footer page by key (public)
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { key } = await params;

    const page = await db.footerPage.findUnique({
      where: { key },
    });

    if (!page || !page.isActive) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    console.error('Error fetching footer page:', error);
    return NextResponse.json({ error: 'Failed to fetch footer page' }, { status: 500 });
  }
}

// PUT /api/footer-pages/[key] - Update footer page (admin only)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { key } = await params;
    const body = await request.json();
    const { title, titleRu, content, contentRu, isActive, order } = body;

    const existing = await db.footerPage.findUnique({ where: { key } });
    if (!existing) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    const page = await db.footerPage.update({
      where: { key },
      data: {
        title: title ?? existing.title,
        titleRu: titleRu !== undefined ? titleRu : existing.titleRu,
        content: content ?? existing.content,
        contentRu: contentRu !== undefined ? contentRu : existing.contentRu,
        isActive: isActive ?? existing.isActive,
        order: order ?? existing.order,
      },
    });

    return NextResponse.json(page);
  } catch (error) {
    console.error('Error updating footer page:', error);
    return NextResponse.json({ error: 'Failed to update footer page' }, { status: 500 });
  }
}

// DELETE /api/footer-pages/[key] - Delete footer page (admin only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { key } = await params;

    const existing = await db.footerPage.findUnique({ where: { key } });
    if (!existing) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    await db.footerPage.delete({ where: { key } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting footer page:', error);
    return NextResponse.json({ error: 'Failed to delete footer page' }, { status: 500 });
  }
}
