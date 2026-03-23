import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';

// GET /api/categories - List categories
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeNsfw = searchParams.get('includeNsfw') === 'true';
    const withCount = searchParams.get('withCount') === 'true';
    const parentId = searchParams.get('parentId');

    // Build filter
    const where: Record<string, unknown> = {};
    
    if (!includeNsfw) {
      where.isNsfw = false;
    }
    
    if (parentId !== null) {
      where.parentId = parentId || null; // null for root categories
    }

    const categories = await db.category.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        children: {
          orderBy: { order: 'asc' },
        },
        ...(withCount && {
          _count: {
            select: { wallpapers: { where: { isActive: true } } },
          },
        }),
      },
    });

    // Transform response
    const response = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      parentId: cat.parentId,
      isNsfw: cat.isNsfw,
      order: cat.order,
      children: cat.children,
      ...(withCount && { wallpaperCount: cat._count?.wallpapers || 0 }),
    }));

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create category (admin only)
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
    const { name, slug, description, parentId, isNsfw, order } = body;

    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Missing required fields: name, slug' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existingCategory = await db.category.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: 'A category with this slug already exists' },
        { status: 409 }
      );
    }

    // Check if parent exists if provided
    if (parentId) {
      const parent = await db.category.findUnique({
        where: { id: parentId },
      });
      if (!parent) {
        return NextResponse.json(
          { error: 'Parent category not found' },
          { status: 404 }
        );
      }
    }

    // Create category
    const category = await db.category.create({
      data: {
        name,
        slug,
        description,
        parentId: parentId || null,
        isNsfw: isNsfw || false,
        order: order || 0,
      },
      include: {
        children: true,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}
