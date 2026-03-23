"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { WallpaperCard } from "./wallpaper-card";
import type { Wallpaper } from "@/lib/store";

interface WallpaperGridProps {
  wallpapers: Wallpaper[];
  onWallpaperClick: (wallpaper: Wallpaper) => void;
  showNewBadge?: boolean;
  showPopularBadge?: boolean;
  className?: string;
}

// Virtualized item with intersection observer for lazy loading
const VirtualizedItem = React.memo(function VirtualizedItem({
  wallpaper,
  onWallpaperClick,
  showNewBadge,
  showPopularBadge,
}: {
  wallpaper: Wallpaper;
  onWallpaperClick: (wallpaper: Wallpaper) => void;
  showNewBadge?: boolean;
  showPopularBadge?: boolean;
}) {
  const [isInView, setIsInView] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.unobserve(element);
        }
      },
      {
        rootMargin: '400px 0px', // Start loading 400px before entering viewport
        threshold: 0.01,
      }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="break-inside-avoid">
      <WallpaperCard
        wallpaper={wallpaper}
        onClick={onWallpaperClick}
        showNewBadge={showNewBadge}
        showPopularBadge={showPopularBadge}
        isInView={isInView}
      />
    </div>
  );
});

export function WallpaperGrid({
  wallpapers,
  onWallpaperClick,
  showNewBadge,
  showPopularBadge,
  className,
}: WallpaperGridProps) {
  // Memoize items for better performance
  const items = React.useMemo(() =>
    wallpapers.map((wallpaper) => (
      <VirtualizedItem
        key={wallpaper.id}
        wallpaper={wallpaper}
        onWallpaperClick={onWallpaperClick}
        showNewBadge={showNewBadge}
        showPopularBadge={showPopularBadge}
      />
    )),
    [wallpapers, onWallpaperClick, showNewBadge, showPopularBadge]
  );

  return (
    <div
      className={cn(
        "wallpaper-grid-container",
        "columns-2 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5",
        "gap-2 sm:gap-3",
        className
      )}
    >
      {items}
    </div>
  );
}

export default WallpaperGrid;
