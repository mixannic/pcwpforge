import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';
import { WallpaperType } from '@prisma/client';

// Types for query parameters
interface WallpapersQueryParams {
  type?: string;
  category?: string;
  tags?: string;
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: string;
  nsfw?: string;
}

// GET /api/wallpapers - List wallpapers with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: WallpapersQueryParams = {
      type: searchParams.get('type') || undefined,
      category: searchParams.get('category') || undefined,
      tags: searchParams.get('tags') || undefined,
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '20',
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
      nsfw: searchParams.get('nsfw') || 'false',
    };

    const page = parseInt(params.page || '1', 10);
    const limit = Math.min(parseInt(params.limit || '20', 10), 100);
    const skip = (page - 1) * limit;

    // Build filter conditions
    const where: Record<string, unknown> = {
      isActive: true,
    };

    // Type filter
    if (params.type && ['DESKTOP', 'MOBILE', 'BOTH'].includes(params.type)) {
      where.type = params.type as WallpaperType;
    }

    // NSFW filter
    if (params.nsfw === 'false') {
      where.isNsfw = false;
    }

    // Category filter (by slug)
    if (params.category) {
      const category = await db.category.findUnique({
        where: { slug: params.category },
      });
      if (category) {
        where.categoryId = category.id;
      }
    }

    // Tags filter (by slug, comma-separated)
    if (params.tags) {
      const tagSlugs = params.tags.split(',').map((t) => t.trim()).filter(Boolean);
      if (tagSlugs.length > 0) {
        const tags = await db.tag.findMany({
          where: { slug: { in: tagSlugs } },
          select: { id: true },
        });
        const tagIds = tags.map((t) => t.id);
        if (tagIds.length > 0) {
          where.tags = {
            some: { tagId: { in: tagIds } },
          };
        }
      }
    }

    // Build sort order
    const sortField = params.sortBy || 'createdAt';
    const sortDirection = params.sortOrder?.toLowerCase() === 'asc' ? 'asc' : 'desc';
    
    const orderBy: Record<string, unknown> = {};
    orderBy[sortField] = sortDirection;

    // Get total count
    const total = await db.wallpaper.count({ where });

    // Get wallpapers
    const wallpapers = await db.wallpaper.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
        tags: {
          include: {
            tag: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
      },
    });

    // Transform the response
    const transformedWallpapers = wallpapers.map((wp) => ({
      ...wp,
      tags: wp.tags.map((t) => t.tag),
    }));

    return NextResponse.json({
      wallpapers: transformedWallpapers,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching wallpapers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wallpapers' },
      { status: 500 }
    );
  }
}

// POST /api/wallpapers - Create wallpaper (admin only)
export async function POST(request: NextRequest) {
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
    const {
      title,
      slug,
      description,
      filename,
      filePath,
      metadataPath,
      thumbnail,
      width,
      height,
      fileSize,
      type,
      categoryId,
      tags,
      isNsfw,
      author,
      source,
      colorPalette,
    } = body;

    // Validate required fields
    if (!title || !slug || !filePath || !width || !height || !fileSize || !type || !categoryId) {
      return NextResponse.json(
        { error: 'Missing required fields: title, slug, filePath, width, height, fileSize, type, categoryId' },
        { status: 400 }
      );
    }

    // Validate type
    if (!['DESKTOP', 'MOBILE', 'BOTH'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be DESKTOP, MOBILE, or BOTH' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existingWallpaper = await db.wallpaper.findUnique({
      where: { slug },
    });

    if (existingWallpaper) {
      return NextResponse.json(
        { error: 'A wallpaper with this slug already exists' },
        { status: 409 }
      );
    }

    // Check if category exists
    const category = await db.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Create wallpaper with tags
    const wallpaper = await db.wallpaper.create({
      data: {
        title,
        slug,
        description,
        filename,
        filePath,
        metadataPath,
        thumbnail,
        width,
        height,
        fileSize,
        type: type as WallpaperType,
        categoryId,
        isNsfw: isNsfw || false,
        author,
        source,
        colorPalette,
        tags: tags
          ? {
              create: tags.map((tagId: string) => ({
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
    if (tags && tags.length > 0) {
      await db.tag.updateMany({
        where: { id: { in: tags } },
        data: { usageCount: { increment: 1 } },
      });
    }

    return NextResponse.json(wallpaper, { status: 201 });
  } catch (error) {
    console.error('Error creating wallpaper:', error);
    return NextResponse.json(
      { error: 'Failed to create wallpaper' },
      { status: 500 }
    );
  }
}
