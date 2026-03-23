import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/search - Search wallpapers by title, tags
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100);
    const skip = (page - 1) * limit;
    const includeNsfw = searchParams.get('nsfw') === 'true';
    const type = searchParams.get('type');

    if (!query.trim()) {
      return NextResponse.json({
        data: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
        },
        query: '',
      });
    }

    // Search terms
    const searchTerms = query.trim().toLowerCase().split(/\s+/);
    
    // Find matching tags
    const matchingTags = await db.tag.findMany({
      where: {
        OR: searchTerms.map((term) => ({
          OR: [
            { name: { contains: term } },
            { slug: { contains: term } },
          ],
        })),
      },
      select: { id: true },
    });

    const tagIds = matchingTags.map((t) => t.id);

    // Build where clause
    const where: Record<string, unknown> = {
      isActive: true,
      ...(includeNsfw ? {} : { isNsfw: false }),
    };

    // Type filter
    if (type && ['DESKTOP', 'MOBILE', 'BOTH'].includes(type)) {
      where.type = type;
    }

    // Search conditions
    const searchConditions: Record<string, unknown>[] = [];
    
    // Title search
    for (const term of searchTerms) {
      searchConditions.push({ title: { contains: term } });
      searchConditions.push({ description: { contains: term } });
      searchConditions.push({ author: { contains: term } });
    }

    // Tag search
    if (tagIds.length > 0) {
      searchConditions.push({
        tags: { some: { tagId: { in: tagIds } } },
      });
    }

    where.OR = searchConditions;

    // Get total count
    const total = await db.wallpaper.count({ where });

    // Get wallpapers
    const wallpapers = await db.wallpaper.findMany({
      where,
      skip,
      take: limit,
      orderBy: [
        { averageRating: 'desc' },
        { downloadCount: 'desc' },
        { createdAt: 'desc' },
      ],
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

    // Calculate relevance score for sorting
    const wallpapersWithRelevance = wallpapers.map((wp) => {
      let relevance = 0;
      
      // Title exact match
      if (wp.title.toLowerCase().includes(query.toLowerCase())) {
        relevance += 10;
      }
      
      // Title partial match
      for (const term of searchTerms) {
        if (wp.title.toLowerCase().includes(term)) {
          relevance += 5;
        }
        if (wp.description?.toLowerCase().includes(term)) {
          relevance += 2;
        }
      }
      
      // Tag match
      const wpTagIds = wp.tags.map((t) => t.tagId);
      const matchingTagCount = wpTagIds.filter((id) => tagIds.includes(id)).length;
      relevance += matchingTagCount * 3;
      
      // Boost by rating and downloads
      relevance += wp.averageRating;
      relevance += Math.log10(wp.downloadCount + 1);
      
      return {
        ...wp,
        tags: wp.tags.map((t) => t.tag),
        _relevance: relevance,
      };
    });

    // Sort by relevance
    wallpapersWithRelevance.sort((a, b) => b._relevance - a._relevance);

    // Remove relevance score from response
    const sortedWallpapers = wallpapersWithRelevance.map(({ _relevance, ...wp }) => wp);

    return NextResponse.json({
      data: sortedWallpapers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      query,
    });
  } catch (error) {
    console.error('Error searching wallpapers:', error);
    return NextResponse.json(
      { error: 'Failed to search wallpapers' },
      { status: 500 }
    );
  }
}
