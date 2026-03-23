"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Shield, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNsfwStore } from "@/lib/store";

interface NsfwToggleProps {
  showLabel?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function NsfwToggle({
  showLabel = true,
  size = "md",
  className,
}: NsfwToggleProps) {
  const { showNsfw, toggleNsfw } = useNsfwStore();

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        className
      )}
    >
      <div className="relative">
        <Switch
          checked={showNsfw}
          onCheckedChange={toggleNsfw}
          className={cn(
            "data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-rose-600 data-[state=checked]:to-pink-600",
            "data-[state=unchecked]:bg-gradient-to-r data-[state=unchecked]:from-emerald-600 data-[state=unchecked]:to-teal-600",
            "transition-all duration-300",
            size === "sm" && "scale-90"
          )}
        />
        {/* Animated glow effect */}
        <div
          className={cn(
            "absolute inset-0 rounded-full blur-md transition-all duration-300 -z-10",
            showNsfw
              ? "bg-gradient-to-r from-rose-500/50 to-pink-500/50 opacity-100"
              : "bg-gradient-to-r from-emerald-500/50 to-teal-500/50 opacity-50"
          )}
        />
      </div>
      {showLabel && (
        <Label
          className={cn(
            "flex items-center gap-1.5 cursor-pointer transition-all duration-300",
            showNsfw
              ? "text-rose-400"
              : "text-emerald-400",
            size === "sm" && "text-xs"
          )}
        >
          {showNsfw ? (
            <>
              <ShieldAlert className="h-4 w-4" />
              <span className="font-medium">NSFW</span>
            </>
          ) : (
            <>
              <Shield className="h-4 w-4" />
              <span className="font-medium">SFW</span>
            </>
          )}
        </Label>
      )}
    </div>
  );
}

export default NsfwToggle;
