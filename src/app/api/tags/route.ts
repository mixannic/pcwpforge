import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';

// GET /api/tags - List tags with usage count
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeNsfw = searchParams.get('includeNsfw') === 'true';
    const sortBy = searchParams.get('sortBy') || 'usageCount';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const limit = Math.min(parseInt(searchParams.get('limit') || '100', 10), 500);
    const search = searchParams.get('search');

    // Build filter
    const where: Record<string, unknown> = {};
    
    if (!includeNsfw) {
      where.isNsfw = false;
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
      ];
    }

    // Build sort
    const orderBy: Record<string, string> = {};
    orderBy[sortBy] = sortOrder === 'asc' ? 'asc' : 'desc';

    const tags = await db.tag.findMany({
      where,
      orderBy,
      take: limit,
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tags' },
      { status: 500 }
    );
  }
}

// POST /api/tags - Create tag (admin only)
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
    const { name, slug, isNsfw } = body;

    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Missing required fields: name, slug' },
        { status: 400 }
      );
    }

    // Check if name or slug already exists
    const existingTag = await db.tag.findFirst({
      where: {
        OR: [{ name }, { slug }],
      },
    });

    if (existingTag) {
      return NextResponse.json(
        { error: existingTag.name === name 
          ? 'A tag with this name already exists' 
          : 'A tag with this slug already exists' },
        { status: 409 }
      );
    }

    // Create tag
    const tag = await db.tag.create({
      data: {
        name,
        slug,
        isNsfw: isNsfw || false,
      },
    });

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    console.error('Error creating tag:', error);
    return NextResponse.json(
      { error: 'Failed to create tag' },
      { status: 500 }
    );
  }
}
