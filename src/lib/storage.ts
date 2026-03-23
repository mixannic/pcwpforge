// File Storage System for Wallpapers
import fs from 'fs';
import path from 'path';
import { db } from './db';

const WALLPAPERS_DIR = path.join(process.cwd(), 'wallpapers');

// Ensure directory structure exists
export function ensureDirectoryStructure(): void {
  const dirs = [
    WALLPAPERS_DIR,
    path.join(WALLPAPERS_DIR, 'desktop'),
    path.join(WALLPAPERS_DIR, 'mobile'),
    path.join(WALLPAPERS_DIR, 'thumbnails'),
  ];
  
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

// Get wallpaper directory path
export function getWallpaperPath(type: 'DESKTOP' | 'MOBILE' | 'BOTH', category: string): string {
  const typeDir = type === 'MOBILE' ? 'mobile' : 'desktop';
  return path.join(WALLPAPERS_DIR, typeDir, category);
}

// Parse metadata from .txt file
export interface WallpaperMetadata {
  title: string;
  description?: string;
  author?: string;
  source?: string;
  tags?: string[];
  colors?: string[];
}

export function parseMetadataFile(content: string): WallpaperMetadata {
  const lines = content.split('\n');
  const metadata: WallpaperMetadata = { title: '' };
  
  for (const line of lines) {
    const [key, ...valueParts] = line.split(':');
    const value = valueParts.join(':').trim();
    
    switch (key.trim().toLowerCase()) {
      case 'title':
        metadata.title = value;
        break;
      case 'description':
        metadata.description = value;
        break;
      case 'author':
        metadata.author = value;
        break;
      case 'source':
        metadata.source = value;
        break;
      case 'tags':
        metadata.tags = value.split(',').map(t => t.trim());
        break;
      case 'colors':
        metadata.colors = value.split(',').map(c => c.trim());
        break;
    }
  }
  
  return metadata;
}

// Generate metadata file content
export function generateMetadataFile(metadata: WallpaperMetadata): string {
  const lines: string[] = [];
  
  lines.push(`Title: ${metadata.title}`);
  if (metadata.description) lines.push(`Description: ${metadata.description}`);
  if (metadata.author) lines.push(`Author: ${metadata.author}`);
  if (metadata.source) lines.push(`Source: ${metadata.source}`);
  if (metadata.tags?.length) lines.push(`Tags: ${metadata.tags.join(', ')}`);
  if (metadata.colors?.length) lines.push(`Colors: ${metadata.colors.join(', ')}`);
  
  return lines.join('\n');
}

// List wallpapers in a directory
export function listWallpaperFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  
  return fs.readdirSync(dir)
    .filter(file => /\.(jpg|jpeg|png|webp|gif)$/i.test(file));
}

// Get file stats
export function getFileStats(filePath: string): { size: number; created: Date; modified: Date } | null {
  if (!fs.existsSync(filePath)) return null;
  
  const stats = fs.statSync(filePath);
  return {
    size: stats.size,
    created: stats.birthtime,
    modified: stats.mtime,
  };
}

// Create slug from string
export function createSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Get image dimensions using sharp
export async function getImageDimensions(
  filePath: string
): Promise<{ width: number; height: number }> {
  try {
    const sharp = (await import('sharp')).default;
    const metadata = await sharp(filePath).metadata();
    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
    };
  } catch {
    return { width: 0, height: 0 };
  }
}

// Generate thumbnail
export async function generateThumbnail(
  sourcePath: string,
  thumbnailPath: string,
  size: number = 300
): Promise<boolean> {
  try {
    const sharp = (await import('sharp')).default;
    await sharp(sourcePath)
      .resize(size, size, { fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(thumbnailPath);
    return true;
  } catch {
    return false;
  }
}

// Delete wallpaper files
export function deleteWallpaperFiles(filePath: string, thumbnailPath?: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  if (thumbnailPath && fs.existsSync(thumbnailPath)) {
    fs.unlinkSync(thumbnailPath);
  }
  // Try to delete metadata file
  const metadataPath = filePath.replace(/\.[^.]+$/, '.txt');
  if (fs.existsSync(metadataPath)) {
    fs.unlinkSync(metadataPath);
  }
}

// Move wallpaper to correct directory
export function moveWallpaper(
  sourcePath: string,
  targetDir: string,
  filename: string
): string {
  ensureDirectoryStructure();
  
  const targetPath = path.join(targetDir, filename);
  
  if (sourcePath !== targetPath) {
    // Ensure target directory exists
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    
    // Move file
    fs.renameSync(sourcePath, targetPath);
  }
  
  return targetPath;
}

// Get relative path from wallpapers directory
export function getRelativePath(absolutePath: string): string {
  return path.relative(WALLPAPERS_DIR, absolutePath);
}

// Get absolute path from relative path
export function getAbsolutePath(relativePath: string): string {
  return path.join(WALLPAPERS_DIR, relativePath);
}
