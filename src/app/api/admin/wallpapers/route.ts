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

// GET - List all wallpapers (including inactive)
export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const categoryId = searchParams.get('categoryId');
    const isActive = searchParams.get('isActive');
    const isNsfw = searchParams.get('isNsfw');
    const type = searchParams.get('type');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};
    
    if (categoryId) where.categoryId = categoryId;
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    if (isNsfw !== null && isNsfw !== undefined) {
      where.isNsfw = isNsfw === 'true';
    }
    if (type) {
      where.type = type;
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const [wallpapers, total] = await Promise.all([
      db.wallpaper.findMany({
        where,
        include: {
          category: true,
          tags: {
            include: {
              tag: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.wallpaper.count({ where }),
    ]);

    return NextResponse.json({
      wallpapers: wallpapers.map((w) => ({
        ...w,
        tags: w.tags.map((wt) => wt.tag),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('List wallpapers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new wallpaper
export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      title,
      slug,
      description,
      filename,
      filePath,
      thumbnail,
      width,
      height,
      fileSize,
      type,
      categoryId,
      isNsfw,
      author,
      source,
      colorPalette,
      tagIds,
    } = body;

    // Validate required fields
    if (!title || !filePath || !width || !height || !fileSize || !type || !categoryId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Generate slug if not provided
    const wallpaperSlug = slug || title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Check if slug already exists
    const existingSlug = await db.wallpaper.findUnique({
      where: { slug: wallpaperSlug },
    });

    if (existingSlug) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    // Create wallpaper
    const wallpaper = await db.wallpaper.create({
      data: {
        title,
        slug: wallpaperSlug,
        description,
        filename: filename || title,
        filePath,
        thumbnail,
        width,
        height,
        fileSize,
        type,
        categoryId,
        isNsfw: isNsfw || false,
        author,
        source,
        colorPalette: colorPalette ? JSON.stringify(colorPalette) : null,
        tags: tagIds
          ? {
              create: tagIds.map((tagId: string) => ({
                tag: { connect: { id: tagId } },
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // Update tag usage counts
    if (tagIds && tagIds.length > 0) {
      await db.tag.updateMany({
        where: { id: { in: tagIds } },
        data: { usageCount: { increment: 1 } },
      });
    }

    return NextResponse.json({
      ...wallpaper,
      tags: wallpaper.tags.map((wt) => wt.tag),
    }, { status: 201 });
  } catch (error) {
    console.error('Create wallpaper error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
