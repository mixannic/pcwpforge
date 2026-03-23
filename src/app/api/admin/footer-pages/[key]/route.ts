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

// GET /api/admin/footer-pages/[key] - Get a specific footer page
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { key } = await params;

    const page = await db.footerPage.findUnique({
      where: { key },
    });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    console.error('Error fetching footer page:', error);
    return NextResponse.json({ error: 'Failed to fetch footer page' }, { status: 500 });
  }
}

// PUT /api/admin/footer-pages/[key] - Update a specific footer page
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { key } = await params;
    const body = await request.json();

    const { title, titleRu, content, contentRu, isActive, order } = body;

    // Check if page exists
    const existing = await db.footerPage.findUnique({
      where: { key },
    });

    if (!existing) {
      // Create new page if doesn't exist
      const newPage = await db.footerPage.create({
        data: {
          key,
          title: title || key,
          titleRu: titleRu || null,
          content: content || '',
          contentRu: contentRu || null,
          isActive: isActive ?? true,
          order: order || 0,
        },
      });
      return NextResponse.json(newPage);
    }

    // Update existing page
    const updatedPage = await db.footerPage.update({
      where: { key },
      data: {
        title,
        titleRu: titleRu || null,
        content,
        contentRu: contentRu || null,
        isActive: isActive ?? existing.isActive,
        order: order ?? existing.order,
      },
    });

    return NextResponse.json(updatedPage);
  } catch (error) {
    console.error('Error updating footer page:', error);
    return NextResponse.json({ error: 'Failed to update footer page' }, { status: 500 });
  }
}

// DELETE /api/admin/footer-pages/[key] - Delete a footer page
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { key } = await params;

    await db.footerPage.delete({
      where: { key },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting footer page:', error);
    return NextResponse.json({ error: 'Failed to delete footer page' }, { status: 500 });
  }
}
