import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';
import { WallpaperType } from '@prisma/client';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/wallpapers/[id] - Get single wallpaper
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const wallpaper = await db.wallpaper.findUnique({
      where: { id },
      include: {
        category: {
          select: { id: true, name: true, slug: true, description: true },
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

    if (!wallpaper) {
      return NextResponse.json(
        { error: 'Wallpaper not found' },
        { status: 404 }
      );
    }

    // Increment view count
    await db.wallpaper.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    // Transform response
    const response = {
      ...wallpaper,
      tags: wallpaper.tags.map((t) => t.tag),
      viewCount: wallpaper.viewCount + 1,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching wallpaper:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wallpaper' },
      { status: 500 }
    );
  }
}

// PUT /api/wallpapers/[id] - Update wallpaper (admin only)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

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

    // Check if wallpaper exists
    const existingWallpaper = await db.wallpaper.findUnique({
      where: { id },
      include: { tags: true },
    });

    if (!existingWallpaper) {
      return NextResponse.json(
        { error: 'Wallpaper not found' },
        { status: 404 }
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
      isActive,
    } = body;

    // Check if new slug conflicts with existing
    if (slug && slug !== existingWallpaper.slug) {
      const slugConflict = await db.wallpaper.findUnique({
        where: { slug },
      });
      if (slugConflict) {
        return NextResponse.json(
          { error: 'A wallpaper with this slug already exists' },
          { status: 409 }
        );
      }
    }

    // Validate type if provided
    if (type && !['DESKTOP', 'MOBILE', 'BOTH'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be DESKTOP, MOBILE, or BOTH' },
        { status: 400 }
      );
    }

    // Check if category exists if provided
    if (categoryId) {
      const category = await db.category.findUnique({
        where: { id: categoryId },
      });
      if (!category) {
        return NextResponse.json(
          { error: 'Category not found' },
          { status: 404 }
        );
      }
    }

    // Handle tags update
    if (tags !== undefined) {
      // Get old tag IDs
      const oldTagIds = existingWallpaper.tags.map((t) => t.tagId);
      
      // Delete old tag associations
      await db.wallpaperTag.deleteMany({
        where: { wallpaperId: id },
      });

      // Create new tag associations
      if (tags.length > 0) {
        await db.wallpaperTag.createMany({
          data: tags.map((tagId: string) => ({
            wallpaperId: id,
            tagId,
          })),
        });
      }

      // Update tag usage counts
      const tagsToRemove = oldTagIds.filter((t) => !tags.includes(t));
      const tagsToAdd = tags.filter((t: string) => !oldTagIds.includes(t));

      if (tagsToRemove.length > 0) {
        await db.tag.updateMany({
          where: { id: { in: tagsToRemove } },
          data: { usageCount: { decrement: 1 } },
        });
      }

      if (tagsToAdd.length > 0) {
        await db.tag.updateMany({
          where: { id: { in: tagsToAdd } },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    // Update wallpaper
    const wallpaper = await db.wallpaper.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(slug !== undefined && { slug }),
        ...(description !== undefined && { description }),
        ...(filename !== undefined && { filename }),
        ...(filePath !== undefined && { filePath }),
        ...(metadataPath !== undefined && { metadataPath }),
        ...(thumbnail !== undefined && { thumbnail }),
        ...(width !== undefined && { width }),
        ...(height !== undefined && { height }),
        ...(fileSize !== undefined && { fileSize }),
        ...(type !== undefined && { type: type as WallpaperType }),
        ...(categoryId !== undefined && { categoryId }),
        ...(isNsfw !== undefined && { isNsfw }),
        ...(author !== undefined && { author }),
        ...(source !== undefined && { source }),
        ...(colorPalette !== undefined && { colorPalette }),
        ...(isActive !== undefined && { isActive }),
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

    return NextResponse.json(wallpaper);
  } catch (error) {
    console.error('Error updating wallpaper:', error);
    return NextResponse.json(
      { error: 'Failed to update wallpaper' },
      { status: 500 }
    );
  }
}

// DELETE /api/wallpapers/[id] - Delete wallpaper (admin only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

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

    // Check if wallpaper exists
    const existingWallpaper = await db.wallpaper.findUnique({
      where: { id },
      include: { tags: true },
    });

    if (!existingWallpaper) {
      return NextResponse.json(
        { error: 'Wallpaper not found' },
        { status: 404 }
      );
    }

    // Update tag usage counts before deletion
    const tagIds = existingWallpaper.tags.map((t) => t.tagId);
    if (tagIds.length > 0) {
      await db.tag.updateMany({
        where: { id: { in: tagIds } },
        data: { usageCount: { decrement: 1 } },
      });
    }

    // Delete wallpaper (cascade will handle related records)
    await db.wallpaper.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Wallpaper deleted successfully' });
  } catch (error) {
    console.error('Error deleting wallpaper:', error);
    return NextResponse.json(
      { error: 'Failed to delete wallpaper' },
      { status: 500 }
    );
  }
}
