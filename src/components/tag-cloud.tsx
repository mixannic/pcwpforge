"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Hash } from "lucide-react";
import { cn } from "@/lib/utils";

interface TagItem {
  id: string;
  name: string;
  slug: string;
  usageCount?: number;
}

interface TagCloudProps {
  tags: TagItem[];
  selectedTags?: string[];
  onTagClick?: (tagSlug: string) => void;
  maxTags?: number;
  showCount?: boolean;
  variant?: "cloud" | "list";
  className?: string;
}

export function TagCloud({
  tags,
  selectedTags = [],
  onTagClick,
  maxTags,
  showCount = true,
  variant = "cloud",
  className,
}: TagCloudProps) {
  // Sort tags by count and limit
  const sortedTags = React.useMemo(() => {
    const sorted = [...tags].sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
    return maxTags ? sorted.slice(0, maxTags) : sorted;
  }, [tags, maxTags]);

  // Calculate size based on count
  const getTagSize = (tag: TagItem): string => {
    if (!tag.usageCount) return "text-xs";
    const maxCount = Math.max(...tags.map((t) => t.usageCount || 0));
    const ratio = tag.usageCount / maxCount;
    if (ratio > 0.8) return "text-base font-semibold";
    if (ratio > 0.6) return "text-sm font-medium";
    if (ratio > 0.4) return "text-sm";
    return "text-xs";
  };

  // Get gradient color based on count
  const getTagGradient = (tag: TagItem): string => {
    if (!tag.usageCount) return "from-slate-500/20 to-slate-600/20 hover:from-slate-500/30 hover:to-slate-600/30";
    const maxCount = Math.max(...tags.map((t) => t.usageCount || 0));
    const ratio = tag.usageCount / maxCount;
    if (ratio > 0.8) return "from-violet-500/30 to-pink-500/30 hover:from-violet-500/50 hover:to-pink-500/50";
    if (ratio > 0.6) return "from-blue-500/25 to-cyan-500/25 hover:from-blue-500/40 hover:to-cyan-500/40";
    if (ratio > 0.4) return "from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/35 hover:to-teal-500/35";
    return "from-slate-500/15 to-slate-600/15 hover:from-slate-500/25 hover:to-slate-600/25";
  };

  if (variant === "list") {
    return (
      <div className={cn("flex flex-wrap gap-2", className)}>
        {sortedTags.map((tag) => {
          const isSelected = selectedTags.includes(tag.slug);
          return (
            <Badge
              key={tag.id}
              variant={isSelected ? "default" : "secondary"}
              className={cn(
                "cursor-pointer transition-all duration-200",
                "bg-gradient-to-r",
                isSelected
                  ? "from-violet-500 to-pink-500 text-white border-0 shadow-lg shadow-violet-500/25"
                  : getTagGradient(tag),
                "hover:scale-105 hover:shadow-lg"
              )}
              onClick={() => onTagClick?.(tag.slug)}
            >
              <Hash className="h-3 w-3 mr-1" />
              {tag.name}
              {showCount && tag.usageCount !== undefined && (
                <span className="ml-1.5 opacity-70">({tag.usageCount})</span>
              )}
            </Badge>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative p-6 rounded-xl bg-gradient-to-br from-background/50 to-muted/30 backdrop-blur-sm",
        "border border-border/30",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        {sortedTags.map((tag, index) => {
          const isSelected = selectedTags.includes(tag.slug);
          return (
            <button
              key={tag.id}
              onClick={() => onTagClick?.(tag.slug)}
              className={cn(
                "relative group transition-all duration-300",
                "hover:scale-110 hover:-translate-y-1",
                isSelected && "scale-110"
              )}
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              {/* Glow effect */}
              <div
                className={cn(
                  "absolute inset-0 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300",
                  isSelected && "opacity-100",
                  "bg-gradient-to-r from-violet-500/50 to-pink-500/50"
                )}
              />

              <span
                className={cn(
                  "relative flex items-center gap-1 px-3 py-1.5 rounded-full",
                  "bg-gradient-to-r border border-transparent",
                  getTagSize(tag),
                  isSelected
                    ? "from-violet-500 to-pink-500 text-white shadow-lg"
                    : "from-background/80 to-muted/50 text-foreground border-border/30 group-hover:border-violet-500/50",
                  "transition-all duration-300 cursor-pointer"
                )}
              >
                <Hash className="h-3 w-3 opacity-50" />
                <span>{tag.name}</span>
                {showCount && tag.usageCount !== undefined && (
                  <span className="opacity-50 text-[0.7em] ml-0.5">
                    {tag.usageCount}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TagCloud;
