import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateAdminSession } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import sharp from 'sharp';

// Helper to verify admin auth
async function getAdminFromRequest(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '');
  if (!token) return null;
  return validateAdminSession(token);
}

// Allowed file types
const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// Generate unique filename
function generateFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}${ext}`;
}

// Generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Adjectives for name generation
const ADJECTIVES = [
  'Beautiful', 'Stunning', 'Amazing', 'Epic', 'Serene', 'Vibrant', 'Mystical',
  'Peaceful', 'Dramatic', 'Ethereal', 'Majestic', 'Tranquil', 'Enchanting',
  'Breathtaking', 'Captivating', 'Radiant', 'Sublime', 'Dreamy', 'Cosmic',
  'Celestial', 'Aurora', 'Crystal', 'Golden', 'Silver', 'Crimson', 'Azure',
  'Emerald', 'Ruby', 'Sapphire', 'Amber', 'Jade', 'Obsidian', 'Pearl'
];

// Nouns for name generation
const NOUNS = [
  'Horizon', 'Sunset', 'Sunrise', 'Landscape', 'Vista', 'Panorama', 'Scenery',
  'Mountain', 'Valley', 'Forest', 'Ocean', 'River', 'Lake', 'Waterfall',
  'Galaxy', 'Nebula', 'Constellation', 'Aurora', 'Twilight', 'Dawn', 'Dusk',
  'Meadow', 'Canyon', 'Glacier', 'Desert', 'Tundra', 'Jungle', 'Paradise',
  'Sanctuary', 'Haven', 'Realm', 'Domain', 'Eden', 'Oasis', 'Summit'
];

// Generate random wallpaper name
function generateWallpaperName(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 999) + 1;
  return `${adj} ${noun} ${num}`;
}

// POST - Bulk upload wallpapers
export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    
    // Get all files
    const files = formData.getAll('files') as File[];
    const categoryId = formData.get('categoryId') as string || '';
    const type = formData.get('type') as string || 'DESKTOP';
    const isNsfw = formData.get('isNsfw') === 'true';
    const tagIdsRaw = formData.get('tagIds') as string || '[]';
    const generateNames = formData.get('generateNames') === 'true';
    
    // Parse tag IDs
    let tagIds: string[] = [];
    try {
      tagIds = JSON.parse(tagIdsRaw);
      if (!Array.isArray(tagIds)) tagIds = [];
    } catch {
      tagIds = [];
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    // Validate category
    if (!categoryId) {
      return NextResponse.json(
        { error: 'Category is required' },
        { status: 400 }
      );
    }

    const category = await db.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 400 }
      );
    }

    // Create upload directory
    const uploadDir = path.join(process.cwd(), 'public', 'wallpapers');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const results: { success: boolean; filename?: string; title?: string; error?: string }[] = [];
    
    // Process each file
    for (const file of files) {
      try {
        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
          results.push({
            success: false,
            filename: file.name,
            error: 'File size exceeds 50MB limit'
          });
          continue;
        }

        // Validate file type
        if (!ALLOWED_MIMES.includes(file.type)) {
          results.push({
            success: false,
            filename: file.name,
            error: 'Invalid file type'
          });
          continue;
        }

        // Generate unique filename
        const filename = generateFilename(file.name);
        const filepath = path.join(uploadDir, filename);

        // Write file
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filepath, buffer);

        // Get image dimensions
        let width = 1920;
        let height = 1080;
        
        try {
          const metadata = await sharp(buffer).metadata();
          if (metadata.width && metadata.height) {
            width = metadata.width;
            height = metadata.height;
          }
        } catch {
          // Use defaults
        }

        // Generate title
        const title = generateNames 
          ? generateWallpaperName() 
          : file.name.replace(/\.[^/.]+$/, '');
        
        // Generate unique slug
        let slug = generateSlug(title);
        const existingSlug = await db.wallpaper.findUnique({
          where: { slug },
        });
        
        if (existingSlug) {
          slug = `${slug}-${Date.now()}`;
        }

        // Create wallpaper record
        await db.wallpaper.create({
          data: {
            title,
            slug,
            filename,
            filePath: filename,
            width,
            height,
            fileSize: file.size,
            type: type as 'DESKTOP' | 'MOBILE' | 'BOTH',
            isNsfw,
            categoryId,
            isActive: true,
            ...(tagIds.length > 0 && {
              tags: {
                create: tagIds.map((tagId: string) => ({
                  tag: { connect: { id: tagId } }
                }))
              }
            })
          },
        });

        results.push({
          success: true,
          filename: file.name,
          title
        });
      } catch (fileError) {
        results.push({
          success: false,
          filename: file.name,
          error: 'Failed to process file'
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    return NextResponse.json({
      success: true,
      message: `Uploaded ${successCount} wallpapers${failCount > 0 ? `, ${failCount} failed` : ''}`,
      results,
      stats: {
        total: files.length,
        success: successCount,
        failed: failCount
      }
    }, { status: 201 });
  } catch (error) {
    console.error('Bulk upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
