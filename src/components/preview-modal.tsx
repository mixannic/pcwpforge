"use client";

import * as React from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Download,
  X,
  Share2,
  Twitter,
  Facebook,
  Link2,
  Info,
  Hash,
  Check,
  Heart,
  Eye,
  Calendar,
  User,
  FolderOpen,
  Maximize2,
  Minimize2,
  ChevronUp,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RatingStars } from "./rating-stars";
import { usePreviewStore, useNsfwStore } from "@/lib/store";
import { useTranslation } from "@/lib/i18n";
import { motion, AnimatePresence } from "framer-motion";

export function PreviewModal() {
  const { isOpen, wallpaper, closePreview } = usePreviewStore();
  const { showNsfw } = useNsfwStore();
  const { t } = useTranslation();
  
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [isLiked, setIsLiked] = React.useState(false);
  const [showInfo, setShowInfo] = React.useState(false);
  const [showShareMenu, setShowShareMenu] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [isHovering, setIsHovering] = React.useState(false);

  // Reset state when wallpaper changes
  React.useEffect(() => {
    if (wallpaper) {
      setIsLoaded(false);
      setCopied(false);
      setIsLiked(false);
      setShowShareMenu(false);
      setShowInfo(false);
    }
  }, [wallpaper]);

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'Escape':
          closePreview();
          break;
        case 'i':
          setShowInfo(prev => !prev);
          break;
        case 'f':
          setIsFullscreen(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closePreview]);

  if (!wallpaper) return null;

  const isBlurred = wallpaper.isNsfw && !showNsfw;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleShare = async (platform: "twitter" | "facebook" | "copy") => {
    const url = window.location.href;
    const text = `Check out this amazing wallpaper: ${wallpaper.title}`;

    switch (platform) {
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
          "_blank",
          "width=550,height=420"
        );
        break;
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
          "_blank",
          "width=550,height=420"
        );
        break;
      case "copy":
        handleCopyLink();
        break;
    }
    setShowShareMenu(false);
  };

  // Get image URL
  const imageUrl = wallpaper.thumbnail 
    ? (wallpaper.thumbnail.startsWith('/') ? wallpaper.thumbnail : `/wallpapers/${wallpaper.thumbnail}`)
    : (wallpaper.filePath.startsWith('/') ? wallpaper.filePath : `/wallpapers/${wallpaper.filePath}`);
  const downloadUrl = wallpaper.filePath.startsWith('/') ? wallpaper.filePath : `/wallpapers/${wallpaper.filePath}`;
  const resolution = `${wallpaper.width}x${wallpaper.height}`;
  const fileSize = wallpaper.fileSize ? `${(wallpaper.fileSize / 1024 / 1024).toFixed(2)} MB` : undefined;

  const handleDownload = async () => {
    try {
      // Use GET request to match the API endpoint
      const res = await fetch(`/api/wallpapers/${wallpaper.id}/download`);
      
      if (!res.ok) {
        throw new Error('Download failed');
      }
      
      // Get the blob from response
      const blob = await res.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = wallpaper.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
    }
  };

  const handleRate = async (rating: number) => {
    try {
      const res = await fetch(`/api/wallpapers/${wallpaper.id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      });
      
      if (res.ok) {
        // Could update local state here if needed
      }
    } catch (err) {
      console.error("Rating failed:", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closePreview()}>
      <DialogContent 
        className={cn(
          "w-screen h-screen max-w-none p-0 gap-0 border-none overflow-hidden",
          "bg-black"
        )}
        showCloseButton={false}
      >
        {/* Accessible title for screen readers */}
        <DialogTitle className="sr-only">
          {wallpaper.title} - Wallpaper Preview
        </DialogTitle>
        
        {/* Main Container */}
        <div 
          className="relative w-full h-full flex items-center justify-center"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Background gradient animation */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
          
          {/* Loading skeleton */}
          <AnimatePresence>
            {!isLoaded && (
              <motion.div 
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-black z-10"
              >
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-primary/30 rounded-full" />
                    <div className="absolute inset-0 w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                  <p className="text-white/50 text-sm animate-pulse">{t('common.loading')}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Image */}
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="relative w-full h-full flex items-center justify-center"
          >
            <Image
              src={imageUrl}
              alt={wallpaper.title}
              fill
              className={cn(
                "object-contain transition-all duration-500",
                isBlurred && "blur-2xl scale-105"
              )}
              onLoad={() => setIsLoaded(true)}
              priority
              sizes="100vw"
            />
          </motion.div>

          {/* NSFW Overlay */}
          <AnimatePresence>
            {isBlurred && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-20"
              >
                <div className="text-center text-white p-8">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="p-6 bg-gradient-to-br from-rose-500/20 to-pink-500/20 rounded-full mb-6 mx-auto w-fit border border-rose-500/30"
                  >
                    <Eye className="h-16 w-16 text-rose-400" />
                  </motion.div>
                  <motion.p 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl font-bold mb-2"
                  >
                    {t('wallpaper.nsfw')}
                  </motion.p>
                  <motion.p 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-white/60"
                  >
                    {t('admin.settings.showNsfwDefaultDesc')}
                  </motion.p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top Bar - Title & Close */}
          <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="absolute top-0 left-0 right-0 z-30"
          >
            <div className="bg-gradient-to-b from-black/80 via-black/40 to-transparent p-4 pt-6">
              <div className="flex items-start justify-between">
                {/* Title & Meta */}
                <motion.div 
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="flex-1 min-w-0"
                >
                  <h2 className="text-white font-bold text-xl md:text-2xl truncate max-w-xl drop-shadow-lg">
                    {wallpaper.title}
                  </h2>
                  <div className="flex items-center gap-3 mt-1">
                    <Badge variant="secondary" className="bg-white/10 text-white border-0 backdrop-blur-sm">
                      {resolution}
                    </Badge>
                    {wallpaper.category && (
                      <Badge variant="outline" className="border-primary/50 text-primary bg-black/30 backdrop-blur-sm">
                        <FolderOpen className="h-3 w-3 mr-1" />
                        {wallpaper.category.name}
                      </Badge>
                    )}
                    {wallpaper.isNsfw && showNsfw && (
                      <Badge className="bg-rose-500/80 text-white border-0">
                        18+
                      </Badge>
                    )}
                  </div>
                </motion.div>

                {/* Top Actions */}
                <motion.div 
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  className="flex items-center gap-2"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-black/30 hover:bg-black/50 text-white backdrop-blur-sm border border-white/10"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-black/30 hover:bg-black/50 text-white backdrop-blur-sm border border-white/10"
                    onClick={() => setShowInfo(!showInfo)}
                    title="Toggle info panel"
                  >
                    <Info className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-black/30 hover:bg-rose-500/50 text-white backdrop-blur-sm border border-white/10"
                    onClick={closePreview}
                    title="Close (Esc)"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Bottom Action Bar */}
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="absolute bottom-0 left-0 right-0 z-30"
          >
            <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pb-6">
              <div className="flex items-center justify-center gap-3">
                {/* Download Button */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={handleDownload}
                    size="lg"
                    className="bg-gradient-to-r from-primary via-primary to-accent hover:opacity-90 text-white shadow-lg shadow-primary/30 gap-2 px-6"
                  >
                    <Download className="h-5 w-5" />
                    <span className="hidden sm:inline">{t('preview.download')}</span>
                  </Button>
                </motion.div>

                {/* Like Button */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setIsLiked(!isLiked)}
                    className={cn(
                      "bg-black/30 backdrop-blur-sm border-white/20 text-white hover:bg-rose-500/30 hover:border-rose-500/50",
                      isLiked && "bg-rose-500/30 border-rose-500/50 text-rose-400"
                    )}
                  >
                    <Heart className={cn("h-5 w-5", isLiked && "fill-rose-400")} />
                  </Button>
                </motion.div>

                {/* Share Button */}
                <div className="relative">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setShowShareMenu(!showShareMenu)}
                      className="bg-black/30 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
                    >
                      <Share2 className="h-5 w-5" />
                    </Button>
                  </motion.div>
                  <AnimatePresence>
                    {showShareMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute bottom-full right-0 mb-2 bg-black/90 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl p-2 min-w-[160px]"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-white hover:bg-white/10 rounded-lg"
                          onClick={() => handleShare("twitter")}
                        >
                          <Twitter className="h-4 w-4 mr-3" />
                          Twitter
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-white hover:bg-white/10 rounded-lg"
                          onClick={() => handleShare("facebook")}
                        >
                          <Facebook className="h-4 w-4 mr-3" />
                          Facebook
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-white hover:bg-white/10 rounded-lg"
                          onClick={() => handleShare("copy")}
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4 mr-3 text-green-400" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Link2 className="h-4 w-4 mr-3" />
                              Copy Link
                            </>
                          )}
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Info Toggle Button */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setShowInfo(!showInfo)}
                    className={cn(
                      "bg-black/30 backdrop-blur-sm border-white/20 text-white hover:bg-white/20",
                      showInfo && "bg-primary/30 border-primary/50 text-primary"
                    )}
                  >
                    {showInfo ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Info Panel - Slides from bottom */}
          <AnimatePresence>
            {showInfo && (
              <motion.div
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "100%", opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="absolute bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-96 z-40"
              >
                <div className="bg-black/85 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                  {/* Header */}
                  <div className="p-4 border-b border-white/10 bg-gradient-to-r from-primary/10 to-accent/10">
                    <h3 className="text-lg font-bold text-white truncate">{wallpaper.title}</h3>
                    {wallpaper.description && (
                      <p className="text-sm text-white/60 mt-1 line-clamp-2">{wallpaper.description}</p>
                    )}
                  </div>

                  <div className="p-4 space-y-4 max-h-80 overflow-y-auto custom-scrollbar">
                    {/* Rating */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-amber-400" />
                        <span className="text-sm text-white/70">{t('preview.rating')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RatingStars
                          rating={wallpaper.averageRating}
                          size="md"
                          interactive
                          onRate={handleRate}
                          showValue
                        />
                        <span className="text-xs text-white/50">
                          ({wallpaper.totalRatings})
                        </span>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <Download className="h-4 w-4 text-primary mx-auto mb-1" />
                        <div className="text-sm font-semibold text-white">
                          {wallpaper.downloadCount.toLocaleString()}
                        </div>
                        <div className="text-xs text-white/40">{t('stats.downloads')}</div>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <Eye className="h-4 w-4 text-primary mx-auto mb-1" />
                        <div className="text-sm font-semibold text-white">
                          {wallpaper.viewCount.toLocaleString()}
                        </div>
                        <div className="text-xs text-white/40">{t('stats.views')}</div>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <Calendar className="h-4 w-4 text-primary mx-auto mb-1" />
                        <div className="text-xs font-semibold text-white">
                          {new Date(wallpaper.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="text-xs text-white/40">{t('preview.uploaded')}</div>
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="space-y-2">
                      {wallpaper.author && (
                        <div className="flex items-center gap-3 text-sm">
                          <User className="h-4 w-4 text-white/40" />
                          <span className="text-white/50">{t('preview.author')}:</span>
                          <span className="text-white">{wallpaper.author}</span>
                        </div>
                      )}
                      {fileSize && (
                        <div className="flex items-center gap-3 text-sm">
                          <Download className="h-4 w-4 text-white/40" />
                          <span className="text-white/50">{t('preview.size')}:</span>
                          <span className="text-white">{fileSize}</span>
                        </div>
                      )}
                    </div>

                    {/* Tags */}
                    {wallpaper.tags && wallpaper.tags.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-white/50">
                          <Hash className="h-4 w-4" />
                          <span>{t('preview.tags')}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {wallpaper.tags.slice(0, 8).map((tag) => (
                            <Badge
                              key={tag.id}
                              variant="secondary"
                              className="bg-white/10 text-white/80 hover:bg-white/20 cursor-pointer transition-colors text-xs"
                            >
                              {tag.name}
                            </Badge>
                          ))}
                          {wallpaper.tags.length > 8 && (
                            <Badge className="bg-white/5 text-white/50 text-xs">
                              +{wallpaper.tags.length - 8}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </Dialog>
  );
}

export default PreviewModal;
