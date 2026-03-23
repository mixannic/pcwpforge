// Main components
export { Header } from "./header";
export { Footer } from "./footer";

// Wallpaper components
export { WallpaperCard } from "./wallpaper-card";
export { WallpaperGrid } from "./wallpaper-grid";
export { PreviewModal } from "./preview-modal";

// UI components
export { RatingStars } from "./rating-stars";
export { TagCloud } from "./tag-cloud";
export { ThemeSwitcher } from "./theme-switcher";
export { NsfwToggle } from "./nsfw-toggle";
export { FilterBar } from "./filter-bar";

// Re-export types from store for convenience
export type { Wallpaper, Tag, Category } from "@/lib/store";
