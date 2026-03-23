"use client";

import * as React from "react";
import Image from "next/image";
import {
  Download,
  Eye,
  Lock,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNsfwStore, type Wallpaper } from "@/lib/store";

interface WallpaperCardProps {
  wallpaper: Wallpaper;
  onClick?: (wallpaper: Wallpaper) => void;
  showNewBadge?: boolean;
  showPopularBadge?: boolean;
  isInView?: boolean;
  className?: string;
}

// Touch device detection
function useIsTouchDevice() {
  const [isTouch, setIsTouch] = React.useState(false);
  React.useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);
  return isTouch;
}

function formatCount(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
}

export const WallpaperCard = React.memo(function WallpaperCard({
  wallpaper,
  onClick,
  showNewBadge,
  showPopularBadge,
  isInView = true,
  className,
}: WallpaperCardProps) {
  const { showNsfw } = useNsfwStore();
  const isTouchDevice = useIsTouchDevice();
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);

  const isBlurred = wallpaper.isNsfw && !showNsfw;
  
  // Get thumbnail URL
  const thumbnailUrl = wallpaper.thumbnail 
    ? (wallpaper.thumbnail.startsWith('/') ? wallpaper.thumbnail : `/wallpapers/${wallpaper.thumbnail}`)
    : (wallpaper.filePath.startsWith('/') ? wallpaper.filePath : `/wallpapers/${wallpaper.filePath}`);
  
  // Dimensions
  const width = wallpaper.width || 1920;
  const height = wallpaper.height || 1080;
  const aspectRatio = width / height;
  
  // Resolution label
  const resolutionLabel = width >= 3840 ? '4K' : width >= 2560 ? 'QHD' : width >= 1920 ? 'FHD' : `${width}p`;
  
  // Calculate padding (clamped)
  const paddingBottom = Math.min(Math.max((1 / aspectRatio) * 100, 50), 200);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg cursor-pointer select-none",
        "bg-card border border-border/20",
        "transform-gpu will-change-transform",
        !isTouchDevice && "transition-transform duration-200 hover:scale-[1.02]",
        className
      )}
      onClick={() => onClick?.(wallpaper)}
    >
      <div className="relative bg-muted/20" style={{ paddingBottom: `${paddingBottom}%` }}>
        {/* Only render image when in viewport */}
        {isInView && (
          <>
            {!isLoaded && !imageError && (
              <div className="absolute inset-0 bg-muted animate-pulse" />
            )}
            <Image
              src={imageError ? "/placeholder.svg" : thumbnailUrl}
              alt={wallpaper.title}
              fill
              className={cn(
                "transition-opacity duration-300 object-cover",
                isLoaded ? "opacity-100" : "opacity-0",
                isBlurred && "blur-lg"
              )}
              onLoad={() => setIsLoaded(true)}
              onError={() => setImageError(true)}
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
              loading="lazy"
              quality={70}
            />
          </>
        )}

        {/* NSFW Overlay */}
        {isBlurred && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10">
            <div className="flex flex-col items-center gap-1 text-white">
              <Lock className="h-5 w-5" />
              <span className="text-[10px]">18+</span>
            </div>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-60" />

        {/* Top Badges */}
        <div className="absolute top-1.5 left-1.5 right-1.5 flex justify-between items-start z-10">
          <span className="bg-black/70 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
            {resolutionLabel}
          </span>
          <div className="flex gap-1">
            {showNewBadge && (
              <span className="bg-green-500 text-white text-[9px] px-1.5 py-0.5 rounded font-medium">
                NEW
              </span>
            )}
            {showPopularBadge && (
              <span className="bg-amber-500 text-white text-[9px] px-1.5 py-0.5 rounded font-medium">
                HOT
              </span>
            )}
            {wallpaper.isNsfw && showNsfw && (
              <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded">
                18+
              </span>
            )}
          </div>
        </div>

        {/* Bottom Info */}
        <div className="absolute bottom-0 left-0 right-0 p-2 z-10">
          <h3 className="font-medium text-white text-xs line-clamp-1 mb-1">
            {wallpaper.title}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className={cn(
                "h-2.5 w-2.5",
                wallpaper.averageRating >= 3 ? "text-amber-400 fill-amber-400" : "text-white/40"
              )} />
              <span className="text-[10px] text-white/70">{wallpaper.averageRating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-white/60">
              <span className="flex items-center gap-0.5">
                <Download className="h-2.5 w-2.5" />
                {formatCount(wallpaper.downloadCount)}
              </span>
              <span className="flex items-center gap-0.5">
                <Eye className="h-2.5 w-2.5" />
                {formatCount(wallpaper.viewCount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default WallpaperCard;
