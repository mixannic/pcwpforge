"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  X,
  SortAsc,
  Filter,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterBarProps {
  categories?: { id: string; name: string; slug: string }[];
  activeCategory?: string | null;
  activeType?: string;
  activeTags?: string[];
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onCategoryChange?: (category: string | null) => void;
  onTypeChange?: (type: string) => void;
  onTagToggle?: (tagSlug: string) => void;
  onSortChange?: (sortBy: string, sortOrder: string) => void;
  onReset?: () => void;
  showViewToggle?: boolean;
  className?: string;
}

export function FilterBar({
  categories = [],
  activeCategory = null,
  activeType = "all",
  activeTags = [],
  sortBy = "createdAt",
  sortOrder = "desc",
  onCategoryChange,
  onTypeChange,
  onTagToggle,
  onSortChange,
  onReset,
  showViewToggle = false,
  className,
}: FilterBarProps) {
  const { t } = useTranslation();
  const hasActiveFilters = activeCategory || activeType !== "all" || activeTags.length > 0;

  const sortOptions = [
    { value: "createdAt", label: t('filter.sort.date') },
    { value: "averageRating", label: t('filter.sort.rating') },
    { value: "downloadCount", label: t('filter.sort.downloads') },
    { value: "viewCount", label: t('filter.sort.views') },
  ];

  const typeOptions = [
    { value: "all", label: t('filter.allTypes') },
    { value: "DESKTOP", label: t('filter.desktop') },
    { value: "MOBILE", label: t('filter.mobile') },
    { value: "BOTH", label: t('filter.both') },
  ];

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 p-4",
        "bg-card/30 backdrop-blur-sm rounded-xl border border-border/30",
        className
      )}
    >
      {/* Category Filter */}
      <Select 
        value={activeCategory || "all"} 
        onValueChange={(v) => onCategoryChange?.(v === "all" ? null : v)}
      >
        <SelectTrigger className="w-[160px] bg-background/50 border-border/50">
          <Layers className="h-4 w-4 mr-2 text-muted-foreground" />
          <SelectValue placeholder={t('nav.categories')} />
        </SelectTrigger>
        <SelectContent className="bg-background/95 backdrop-blur-xl">
          <SelectItem value="all">{t('filter.allCategories')}</SelectItem>
          {categories.map((category) => (
            <SelectItem
              key={category.id}
              value={category.slug}
              className="cursor-pointer"
            >
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Type Filter */}
      <Select value={activeType} onValueChange={onTypeChange}>
        <SelectTrigger className="w-[140px] bg-background/50 border-border/50">
          <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
          <SelectValue placeholder={t('wallpaper.type')} />
        </SelectTrigger>
        <SelectContent className="bg-background/95 backdrop-blur-xl">
          {typeOptions.map((type) => (
            <SelectItem
              key={type.value}
              value={type.value}
              className="cursor-pointer"
            >
              {type.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Sort */}
      <Select 
        value={sortBy} 
        onValueChange={(v) => onSortChange?.(v, sortOrder)}
      >
        <SelectTrigger className="w-[160px] bg-background/50 border-border/50">
          <SortAsc className="h-4 w-4 mr-2 text-muted-foreground" />
          <SelectValue placeholder={t('filter.sortBy')} />
        </SelectTrigger>
        <SelectContent className="bg-background/95 backdrop-blur-xl">
          {sortOptions.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="cursor-pointer"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Reset Filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4 mr-1" />
          {t('filter.reset')}
        </Button>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="w-full flex items-center gap-2 pt-2 border-t border-border/30 mt-2">
          <div className="flex flex-wrap gap-1">
            {activeCategory && (
              <Badge
                variant="secondary"
                className="bg-violet-500/20 text-violet-400 cursor-pointer hover:bg-violet-500/30"
                onClick={() => onCategoryChange?.(null)}
              >
                {categories.find((c) => c.slug === activeCategory)?.name}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            )}
            {activeType !== "all" && (
              <Badge
                variant="secondary"
                className="bg-violet-500/20 text-violet-400 cursor-pointer hover:bg-violet-500/30"
                onClick={() => onTypeChange?.("all")}
              >
                {typeOptions.find((t) => t.value === activeType)?.label}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            )}
            {activeTags.map((tagSlug) => (
              <Badge
                key={tagSlug}
                variant="secondary"
                className="bg-violet-500/20 text-violet-400 cursor-pointer hover:bg-violet-500/30"
                onClick={() => onTagToggle?.(tagSlug)}
              >
                {tagSlug}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default FilterBar;
