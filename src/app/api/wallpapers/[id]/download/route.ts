import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { readFile, stat } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Allowed directory for wallpapers
const ALLOWED_DIR = path.resolve(process.cwd(), 'public', 'wallpapers');

// Validate that path is within allowed directory (prevent path traversal)
function isPathSafe(filePath: string): boolean {
  const resolved = path.resolve(ALLOWED_DIR, filePath);
  // Check if resolved path starts with allowed directory
  return resolved.startsWith(ALLOWED_DIR);
}

// GET /api/wallpapers/[id]/download - Download wallpaper and increment counter
export async function GET(request: NextRequest, { params }: RouteParams) {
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

    // Validate path to prevent path traversal
    if (!isPathSafe(wallpaper.filePath)) {
      console.error(`Path traversal attempt detected: ${wallpaper.filePath}`);
      return NextResponse.json(
        { error: 'Invalid file path' },
        { status: 400 }
      );
    }

    // Build full file path
    const filePath = path.join(ALLOWED_DIR, wallpaper.filePath);
    
    // Check if file exists
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { error: 'File not found on server' },
        { status: 404 }
      );
    }

    // Increment download count AFTER file existence check
    await db.wallpaper.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });

    // Read file
    const fileBuffer = await readFile(filePath);
    const fileStats = await stat(filePath);

    // Determine content type based on extension
    const ext = path.extname(wallpaper.filename).toLowerCase();
    const contentTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
      '.bmp': 'image/bmp',
    };
    const contentType = contentTypes[ext] || 'application/octet-stream';

    // Return file with proper headers
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${wallpaper.filename}"`,
        'Content-Length': fileStats.size.toString(),
        'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
      },
    });
  } catch (error) {
    console.error('Error downloading wallpaper:', error);
    return NextResponse.json(
      { error: 'Failed to download wallpaper' },
      { status: 500 }
    );
  }
}
