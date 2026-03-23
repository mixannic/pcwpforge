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

// POST - Upload wallpaper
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
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string || '';
    const description = formData.get('description') as string || '';
    const type = formData.get('type') as string || 'DESKTOP';
    const categoryId = formData.get('categoryId') as string || '';
    const isNsfw = formData.get('isNsfw') === 'true';
    const tagIdsRaw = formData.get('tagIds') as string || '[]';
    
    // Parse tag IDs
    let tagIds: string[] = [];
    try {
      tagIds = JSON.parse(tagIdsRaw);
      if (!Array.isArray(tagIds)) tagIds = [];
    } catch {
      tagIds = [];
    }

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File size exceeds 50MB limit' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_MIMES.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid file type. Allowed: ${ALLOWED_MIMES.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate category - it's required
    if (!categoryId) {
      return NextResponse.json(
        { error: 'Category is required' },
        { status: 400 }
      );
    }

    // Verify category exists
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

    // Generate unique filename
    const filename = generateFilename(file.name);
    const filepath = path.join(uploadDir, filename);

    // Write file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filepath, buffer);

    // Get actual image dimensions using sharp
    let width = 1920;
    let height = 1080;
    
    try {
      const metadata = await sharp(buffer).metadata();
      if (metadata.width && metadata.height) {
        width = metadata.width;
        height = metadata.height;
      }
    } catch (sharpError) {
      console.warn('Could not read image dimensions, using defaults:', sharpError);
    }

    // Generate slug
    const slug = generateSlug(title || file.name);
    
    // Check if slug exists
    const existingSlug = await db.wallpaper.findUnique({
      where: { slug },
    });
    
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    // Create wallpaper record
    const wallpaper = await db.wallpaper.create({
      data: {
        title: title || file.name.replace(/\.[^/.]+$/, ''),
        slug: finalSlug,
        description: description || null,
        filename,
        filePath: filename,
        width,
        height,
        fileSize: file.size,
        type: type as 'DESKTOP' | 'MOBILE' | 'BOTH',
        isNsfw,
        categoryId,
        isActive: true,
        // Connect tags if provided
        ...(tagIds.length > 0 && {
          tags: {
            create: tagIds.map((tagId: string) => ({
              tag: { connect: { id: tagId } }
            }))
          }
        })
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true
          }
        }
      },
    });

    return NextResponse.json({
      success: true,
      wallpaper,
    }, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
