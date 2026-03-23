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

// GET - Get single wallpaper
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

    const wallpaper = await db.wallpaper.findUnique({
      where: { id },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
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

    return NextResponse.json({
      ...wallpaper,
      tags: wallpaper.tags.map((wt) => wt.tag),
    });
  } catch (error) {
    console.error('Get wallpaper error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update wallpaper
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

    // Check if wallpaper exists
    const existing = await db.wallpaper.findUnique({
      where: { id },
      include: { tags: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Wallpaper not found' },
        { status: 404 }
      );
    }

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
      isActive,
      author,
      source,
      colorPalette,
      tagIds,
    } = body;

    // Check slug uniqueness if changing
    if (slug && slug !== existing.slug) {
      const slugExists = await db.wallpaper.findUnique({
        where: { slug },
      });
      if (slugExists) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 400 }
        );
      }
    }

    // Update wallpaper
    const wallpaper = await db.wallpaper.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        slug: slug ?? existing.slug,
        description: description ?? existing.description,
        filename: filename ?? existing.filename,
        filePath: filePath ?? existing.filePath,
        thumbnail: thumbnail ?? existing.thumbnail,
        width: width ?? existing.width,
        height: height ?? existing.height,
        fileSize: fileSize ?? existing.fileSize,
        type: type ?? existing.type,
        categoryId: categoryId ?? existing.categoryId,
        isNsfw: isNsfw ?? existing.isNsfw,
        isActive: isActive ?? existing.isActive,
        author: author ?? existing.author,
        source: source ?? existing.source,
        colorPalette: colorPalette !== undefined 
          ? (colorPalette ? JSON.stringify(colorPalette) : null) 
          : existing.colorPalette,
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

    // Handle tag updates
    if (tagIds !== undefined) {
      // Get current tag IDs
      const currentTagIds = existing.tags.map((wt) => wt.tagId);
      const newTagIds = tagIds as string[];
      
      // Tags to remove
      const tagsToRemove = currentTagIds.filter((t) => !newTagIds.includes(t));
      // Tags to add
      const tagsToAdd = newTagIds.filter((t) => !currentTagIds.includes(t));

      // Remove old tag associations
      if (tagsToRemove.length > 0) {
        await db.wallpaperTag.deleteMany({
          where: {
            wallpaperId: id,
            tagId: { in: tagsToRemove },
          },
        });
        
        // Decrement usage count
        await db.tag.updateMany({
          where: { id: { in: tagsToRemove } },
          data: { usageCount: { decrement: 1 } },
        });
      }

      // Add new tag associations
      if (tagsToAdd.length > 0) {
        await db.wallpaperTag.createMany({
          data: tagsToAdd.map((tagId) => ({
            wallpaperId: id,
            tagId,
          })),
        });
        
        // Increment usage count
        await db.tag.updateMany({
          where: { id: { in: tagsToAdd } },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    // Fetch updated wallpaper with tags
    const updatedWallpaper = await db.wallpaper.findUnique({
      where: { id },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return NextResponse.json({
      ...updatedWallpaper,
      tags: updatedWallpaper?.tags.map((wt) => wt.tag) || [],
    });
  } catch (error) {
    console.error('Update wallpaper error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete wallpaper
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

    // Check if wallpaper exists
    const existing = await db.wallpaper.findUnique({
      where: { id },
      include: { tags: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Wallpaper not found' },
        { status: 404 }
      );
    }

    // Decrement tag usage counts
    const tagIds = existing.tags.map((wt) => wt.tagId);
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

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete wallpaper error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
