import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';
import sharp from 'sharp';
import { readFile } from 'fs/promises';
import path from 'path';

// POST - Recalculate dimensions for all wallpapers
export async function POST(request: NextRequest) {
  try {
    const admin = await validateAdminSessionFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get all wallpapers
    const wallpapers = await db.wallpaper.findMany({
      select: {
        id: true,
        filename: true,
        filePath: true,
        width: true,
        height: true,
      },
    });

    const results = {
      total: wallpapers.length,
      updated: 0,
      errors: [] as string[],
    };

    for (const wallpaper of wallpapers) {
      try {
        const filePath = path.join(
          process.cwd(), 
          'public', 
          'wallpapers', 
          wallpaper.filePath || wallpaper.filename
        );
        
        const buffer = await readFile(filePath);
        const metadata = await sharp(buffer).metadata();
        
        if (metadata.width && metadata.height) {
          // Only update if dimensions are different
          if (wallpaper.width !== metadata.width || wallpaper.height !== metadata.height) {
            await db.wallpaper.update({
              where: { id: wallpaper.id },
              data: {
                width: metadata.width,
                height: metadata.height,
              },
            });
            results.updated++;
          }
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        results.errors.push(`Failed to process ${wallpaper.filename}: ${errorMsg}`);
      }
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error('Recalculate dimensions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function validateAdminSessionFromRequest(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '');
  if (!token) return null;
  return validateAdminSession(token);
}
