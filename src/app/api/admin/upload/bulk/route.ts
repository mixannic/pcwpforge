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

// Title generation templates
const TITLE_TEMPLATES = {
  numeric: (prefix: string, index: number, total: number) => {
    const padding = String(total).length;
    return `${prefix} ${String(index).padStart(padding, '0')}`;
  },
  date: (prefix: string, index: number) => {
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
    return `${prefix} ${date}${index > 1 ? ` #${index}` : ''}`;
  },
  random: (prefix: string) => {
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix} ${random}`;
  },
  simple: (prefix: string, index: number) => {
    return `${prefix} ${index}`;
  },
};

// Generate title for wallpaper
function generateTitle(
  template: keyof typeof TITLE_TEMPLATES,
  prefix: string,
  index: number,
  total: number
): string {
  return TITLE_TEMPLATES[template](prefix, index, total);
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
    
    // Get all files (can be named 'files' or 'files[]')
    const files: File[] = [];
    formData.getAll('files').forEach((item) => {
      if (item instanceof File) {
        files.push(item);
      }
    });
    
    // Also check for 'files[]' format
    formData.getAll('files[]').forEach((item) => {
      if (item instanceof File) {
        files.push(item);
      }
    });

    // Get settings
    const titlePrefix = formData.get('titlePrefix') as string || 'Wallpaper';
    const titleTemplate = (formData.get('titleTemplate') as string || 'numeric') as keyof typeof TITLE_TEMPLATES;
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

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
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

    const results: { success: boolean; wallpaper?: typeof wallpaper; error?: string; filename?: string }[] = [];

    // Process each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      try {
        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
          results.push({
            success: false,
            error: 'File size exceeds 50MB limit',
            filename: file.name,
          });
          continue;
        }

        // Validate file type
        if (!ALLOWED_MIMES.includes(file.type)) {
          results.push({
            success: false,
            error: `Invalid file type: ${file.type}`,
            filename: file.name,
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

        // Get actual image dimensions using sharp
        let width = 1920;
        let height = 1080;
        
        try {
          const metadata = await sharp(buffer).metadata();
          if (metadata.width && metadata.height) {
            width = metadata.width;
            height = metadata.height;
          }
        } catch {
          console.warn('Could not read image dimensions for', file.name);
        }

        // Generate title using template
        const title = generateTitle(titleTemplate, titlePrefix, i + 1, files.length);
        
        // Generate slug
        const slug = generateSlug(title);
        
        // Check if slug exists and make unique
        const existingSlug = await db.wallpaper.findUnique({
          where: { slug },
        });
        
        const finalSlug = existingSlug ? `${slug}-${Date.now()}-${i}` : slug;

        // Create wallpaper record
        const wallpaper = await db.wallpaper.create({
          data: {
            title,
            slug: finalSlug,
            description: null,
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

        results.push({
          success: true,
          wallpaper,
        });
      } catch (fileError) {
        console.error(`Error processing file ${file.name}:`, fileError);
        results.push({
          success: false,
          error: 'Failed to process file',
          filename: file.name,
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    return NextResponse.json({
      success: true,
      message: `Uploaded ${successCount} wallpapers${failCount > 0 ? `, ${failCount} failed` : ''}`,
      total: files.length,
      successCount,
      failCount,
      results,
    }, { status: 201 });
  } catch (error) {
    console.error('Bulk upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
