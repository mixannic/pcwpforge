"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Palette,
  Moon,
  Sun,
  Sparkles,
  Zap,
  Leaf,
  Flame,
  Droplets,
  Crown,
  Ghost,
  Heart,
  Code2,
  Sunset,
  Layers,
  Monitor,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useThemeStore } from "@/lib/store";

interface ThemeInfo {
  name: string;
  value: string;
  icon: React.ReactNode;
  gradient: string;
  description: string;
}

const themes: ThemeInfo[] = [
  {
    name: "Cyber Purple",
    value: "cyber-purple",
    icon: <Sparkles className="h-4 w-4" />,
    gradient: "from-violet-500 to-purple-600",
    description: "Default purple gaming theme",
  },
  {
    name: "Neon Green",
    value: "neon-green",
    icon: <Zap className="h-4 w-4" />,
    gradient: "from-green-400 to-emerald-600",
    description: "Bright neon green on dark",
  },
  {
    name: "Ocean Blue",
    value: "ocean-blue",
    icon: <Droplets className="h-4 w-4" />,
    gradient: "from-blue-400 to-cyan-600",
    description: "Deep ocean blue tones",
  },
  {
    name: "Sunset Orange",
    value: "sunset-orange",
    icon: <Sunset className="h-4 w-4" />,
    gradient: "from-orange-400 to-rose-600",
    description: "Warm sunset colors",
  },
  {
    name: "Crimson Red",
    value: "crimson-red",
    icon: <Flame className="h-4 w-4" />,
    gradient: "from-red-500 to-rose-600",
    description: "Deep red gaming theme",
  },
  {
    name: "Midnight Black",
    value: "midnight-black",
    icon: <Moon className="h-4 w-4" />,
    gradient: "from-gray-600 to-gray-800",
    description: "Pure dark theme",
  },
  {
    name: "Arctic White",
    value: "arctic-white",
    icon: <Sun className="h-4 w-4" />,
    gradient: "from-sky-200 to-blue-300",
    description: "Light clean theme",
  },
  {
    name: "Pink Dream",
    value: "pink-dream",
    icon: <Heart className="h-4 w-4" />,
    gradient: "from-pink-400 to-rose-600",
    description: "Soft pink aesthetics",
  },
  {
    name: "Gold Luxury",
    value: "gold-luxury",
    icon: <Crown className="h-4 w-4" />,
    gradient: "from-amber-400 to-yellow-600",
    description: "Premium gold accents",
  },
  {
    name: "Mint Fresh",
    value: "mint-fresh",
    icon: <Leaf className="h-4 w-4" />,
    gradient: "from-emerald-300 to-teal-500",
    description: "Fresh mint colors",
  },
  {
    name: "Dark Neon",
    value: "dark-neon",
    icon: <Sparkles className="h-4 w-4" />,
    gradient: "from-purple-500 to-cyan-500",
    description: "Vibrant neon on black",
  },
  {
    name: "Retro Wave",
    value: "retro-wave",
    icon: <Layers className="h-4 w-4" />,
    gradient: "from-pink-500 to-cyan-500",
    description: "Synthwave aesthetics",
  },
  {
    name: "Forest Night",
    value: "forest-night",
    icon: <Leaf className="h-4 w-4" />,
    gradient: "from-green-600 to-emerald-800",
    description: "Dark green forest",
  },
  {
    name: "Lavender Dreams",
    value: "lavender-dreams",
    icon: <Sparkles className="h-4 w-4" />,
    gradient: "from-violet-300 to-purple-400",
    description: "Soft lavender theme",
  },
  {
    name: "Steel Gray",
    value: "steel-gray",
    icon: <Ghost className="h-4 w-4" />,
    gradient: "from-gray-400 to-gray-600",
    description: "Industrial gray theme",
  },
];

interface ThemeSwitcherProps {
  variant?: "dropdown" | "buttons";
  showLabel?: boolean;
  className?: string;
}

export function ThemeSwitcher({
  variant = "dropdown",
  showLabel = false,
  className,
}: ThemeSwitcherProps) {
  const { currentTheme, setTheme } = useThemeStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Apply theme class when theme changes
  React.useEffect(() => {
    if (mounted && currentTheme) {
      document.body.className = `theme-${currentTheme}`;
      document.documentElement.setAttribute('data-theme', currentTheme);
    }
  }, [currentTheme, mounted]);

  const currentThemeInfo = themes.find((t) => t.value === currentTheme) || themes[0];

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className={className}>
        <Palette className="h-5 w-5" />
      </Button>
    );
  }

  const handleThemeChange = (themeValue: string) => {
    setTheme(themeValue);
  };

  if (variant === "dropdown") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size={showLabel ? "default" : "icon"}
            className={cn(
              "relative overflow-hidden group",
              className
            )}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center gap-2 relative z-10">
              <div
                className={cn(
                  "p-1 rounded-md bg-gradient-to-r text-white",
                  currentThemeInfo.gradient
                )}
              >
                {currentThemeInfo.icon}
              </div>
              {showLabel && (
                <span className="font-medium">{currentThemeInfo.name}</span>
              )}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-72 p-2 bg-background/95 backdrop-blur-xl border-border/50"
        >
          <DropdownMenuLabel className="flex items-center gap-2 px-2">
            <Palette className="h-4 w-4 text-violet-400" />
            <span>Выбрать тему</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="my-2 bg-border/50" />
          <div className="grid grid-cols-1 gap-1 max-h-80 overflow-y-auto">
            {themes.map((t) => (
              <DropdownMenuItem
                key={t.value}
                onClick={() => handleThemeChange(t.value)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-lg transition-all duration-200",
                  currentTheme === t.value
                    ? "bg-gradient-to-r from-violet-500/20 to-pink-500/20 border border-violet-500/30"
                    : "hover:bg-accent"
                )}
              >
                <div
                  className={cn(
                    "p-1.5 rounded-md bg-gradient-to-r text-white",
                    t.gradient
                  )}
                >
                  {t.icon}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.description}
                  </div>
                </div>
                {currentTheme === t.value && (
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-400 to-pink-400" />
                )}
              </DropdownMenuItem>
            ))}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {themes.map((t) => (
        <Button
          key={t.value}
          variant={currentTheme === t.value ? "default" : "outline"}
          size="sm"
          onClick={() => handleThemeChange(t.value)}
          className={cn(
            "gap-2 transition-all duration-200",
            currentTheme === t.value &&
              `bg-gradient-to-r ${t.gradient} text-white border-0`
          )}
        >
          {t.icon}
          <span className="text-xs">{t.name}</span>
        </Button>
      ))}
    </div>
  );
}

export default ThemeSwitcher;
