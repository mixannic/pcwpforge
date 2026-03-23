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

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get single tag
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const tag = await db.tag.findUnique({
      where: { id },
      include: {
        _count: {
          select: { wallpapers: true },
        },
      },
    });

    if (!tag) {
      return NextResponse.json(
        { error: 'Tag not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(tag);
  } catch (error) {
    console.error('Get tag error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update tag
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    // Check if tag exists
    const existing = await db.tag.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Tag not found' },
        { status: 404 }
      );
    }

    const { name, slug, isNsfw } = body;

    // Check slug uniqueness if changing
    if (slug && slug !== existing.slug) {
      const slugExists = await db.tag.findUnique({
        where: { slug },
      });
      if (slugExists) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 400 }
        );
      }
    }

    // Check name uniqueness if changing
    if (name && name !== existing.name) {
      const nameExists = await db.tag.findUnique({
        where: { name },
      });
      if (nameExists) {
        return NextResponse.json(
          { error: 'Tag name already exists' },
          { status: 400 }
        );
      }
    }

    const tag = await db.tag.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        slug: slug ?? existing.slug,
        isNsfw: isNsfw ?? existing.isNsfw,
      },
    });

    return NextResponse.json(tag);
  } catch (error) {
    console.error('Update tag error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete tag
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Check if tag exists
    const existing = await db.tag.findUnique({
      where: { id },
      include: {
        _count: {
          select: { wallpapers: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Tag not found' },
        { status: 404 }
      );
    }

    // Delete tag (cascade will remove wallpaper associations)
    await db.tag.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete tag error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
