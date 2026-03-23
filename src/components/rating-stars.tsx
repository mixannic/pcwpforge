"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRate?: (rating: number) => void;
  showValue?: boolean;
  className?: string;
}

const sizeConfig = {
  sm: { star: "h-3 w-3", gap: "gap-0.5", text: "text-xs" },
  md: { star: "h-4 w-4", gap: "gap-1", text: "text-sm" },
  lg: { star: "h-5 w-5", gap: "gap-1.5", text: "text-base" },
};

export function RatingStars({
  rating,
  maxRating = 5,
  size = "md",
  interactive = false,
  onRate,
  showValue = false,
  className,
}: RatingStarsProps) {
  const [hoverRating, setHoverRating] = React.useState(0);
  const [currentRating, setCurrentRating] = React.useState(rating);

  // Sync with props changes
  React.useEffect(() => {
    setCurrentRating(rating);
  }, [rating]);

  const config = sizeConfig[size];

  const handleClick = (value: number) => {
    if (!interactive) return;
    setCurrentRating(value);
    onRate?.(value);
  };

  const displayRating = hoverRating || currentRating;

  return (
    <div className={cn("flex items-center", config.gap, className)}>
      <div className={cn("flex items-center", config.gap)}>
        {Array.from({ length: maxRating }, (_, i) => {
          const value = i + 1;
          const isFilled = value <= displayRating;
          const isHalfFilled =
            value === Math.ceil(displayRating) &&
            displayRating % 1 !== 0;

          return (
            <button
              key={i}
              type="button"
              disabled={!interactive}
              className={cn(
                "relative transition-all duration-200",
                interactive && "cursor-pointer hover:scale-110",
                !interactive && "cursor-default"
              )}
              onMouseEnter={() =>
                interactive && setHoverRating(value)
              }
              onMouseLeave={() => interactive && setHoverRating(0)}
              onClick={() => handleClick(value)}
            >
              {/* Background star */}
              <Star
                className={cn(
                  config.star,
                  "text-muted-foreground/30 transition-colors"
                )}
              />
              {/* Filled star with gradient */}
              <Star
                className={cn(
                  config.star,
                  "absolute inset-0 transition-all duration-300",
                  isFilled || isHalfFilled
                    ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]"
                    : "fill-transparent text-transparent"
                )}
                style={
                  isHalfFilled
                    ? {
                        clipPath: `inset(0 50% 0 0)`,
                      }
                    : undefined
                }
              />
            </button>
          );
        })}
      </div>
      {showValue && (
        <span
          className={cn(
            config.text,
            "font-medium text-amber-400 ml-1"
          )}
        >
          {currentRating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

export default RatingStars;
