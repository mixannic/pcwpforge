import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getOrCreateUserSession } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/wallpapers/[id]/rate - Rate wallpaper (1-5 stars)
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Check if wallpaper exists
    const wallpaper = await db.wallpaper.findUnique({
      where: { id },
    });

    if (!wallpaper) {
      return NextResponse.json(
        { error: 'Wallpaper not found' },
        { status: 404 }
      );
    }

    // Get or create user session
    const sessionHeader = request.headers.get('x-session-token');
    const sessionToken = await getOrCreateUserSession(sessionHeader || undefined);

    // Parse request body
    const body = await request.json();
    const { rating } = body;

    // Validate rating
    if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be a number between 1 and 5' },
        { status: 400 }
      );
    }

    // Check if user already rated this wallpaper
    const existingRating = await db.rating.findUnique({
      where: {
        wallpaperId_sessionId: {
          wallpaperId: id,
          sessionId: sessionToken,
        },
      },
    });

    let ratingRecord;
    let ratingDiff = rating;

    if (existingRating) {
      // Update existing rating
      ratingDiff = rating - existingRating.rating;
      
      ratingRecord = await db.rating.update({
        where: { id: existingRating.id },
        data: { rating },
      });
    } else {
      // Create new rating
      ratingRecord = await db.rating.create({
        data: {
          wallpaperId: id,
          sessionId: sessionToken,
          rating,
        },
      });
    }

    // Update wallpaper rating stats
    const newTotalRatings = existingRating ? wallpaper.totalRatings : wallpaper.totalRatings + 1;
    const newTotalStars = wallpaper.totalStars + ratingDiff;
    const newAverageRating = newTotalRatings > 0 ? newTotalStars / newTotalRatings : 0;

    await db.wallpaper.update({
      where: { id },
      data: {
        totalRatings: newTotalRatings,
        totalStars: newTotalStars,
        averageRating: Math.round(newAverageRating * 100) / 100, // Round to 2 decimal places
      },
    });

    const response = NextResponse.json({
      message: existingRating ? 'Rating updated successfully' : 'Rating submitted successfully',
      rating: ratingRecord,
      sessionToken,
      stats: {
        averageRating: Math.round(newAverageRating * 100) / 100,
        totalRatings: newTotalRatings,
      },
    });

    // Set session token in response header for client to store
    if (!sessionHeader) {
      response.headers.set('x-session-token', sessionToken);
    }

    return response;
  } catch (error) {
    console.error('Error rating wallpaper:', error);
    return NextResponse.json(
      { error: 'Failed to rate wallpaper' },
      { status: 500 }
    );
  }
}
