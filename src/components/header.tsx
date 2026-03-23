'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Wallpaper,
  Menu,
  Home,
  Grid3X3,
  Tags,
  Shield,
  Settings,
  LogOut,
  User,
  FolderTree,
  Languages,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeSwitcher } from './theme-switcher';
import { NsfwToggle } from './nsfw-toggle';
import { useAdminStore, useThemeStore } from '@/lib/store';
import { useTranslation } from '@/lib/i18n';
import { toast } from 'sonner';

interface HeaderProps {
  siteName?: string;
  showNsfwToggle?: boolean;
  className?: string;
  onAdminClick?: () => void;
}

export function Header({
  siteName = 'PC Wallpaper Forge',
  showNsfwToggle = true,
  className,
  onAdminClick,
}: HeaderProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const { isAuthenticated, admin, logout } = useAdminStore();
  const { currentTheme } = useThemeStore();
  const { t, locale, setLocale } = useTranslation();

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      if (typeof window !== 'undefined') {
        localStorage.removeItem('adminToken');
      }
      logout();
      toast.success(t('login.logout'));
      window.location.reload();
    } catch {
      toast.error(t('login.logoutError'));
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { id: 'home', label: t('nav.home'), icon: <Home className="h-4 w-4" /> },
    { id: 'wallpapers', label: t('nav.wallpapers'), icon: <Grid3X3 className="h-4 w-4" /> },
    { id: 'tags', label: t('nav.tags'), icon: <Tags className="h-4 w-4" /> },
    { id: 'categories', label: t('nav.categories'), icon: <FolderTree className="h-4 w-4" /> },
  ];

  const toggleLanguage = () => {
    setLocale(locale === 'ru' ? 'en' : 'ru');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-lg shadow-black/5'
          : 'bg-transparent',
        className
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div
            className="flex items-center gap-2 group cursor-pointer"
            onClick={() => scrollToSection('home')}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-lg blur-md opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative p-2 bg-gradient-to-r from-primary to-accent rounded-lg">
                <Wallpaper className="h-5 w-5 text-white" />
              </div>
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {siteName}
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-accent/50"
              >
                {link.icon}
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="gap-1.5"
              title={locale === 'ru' ? 'Switch to English' : 'Переключить на русский'}
            >
              <Languages className="h-4 w-4" />
              <span className="text-xs font-medium uppercase">{locale}</span>
            </Button>

            {/* Theme Switcher - Desktop */}
            <div className="hidden sm:block">
              <ThemeSwitcher />
            </div>

            {/* NSFW Toggle - Desktop */}
            {showNsfwToggle && (
              <div className="hidden md:block">
                <NsfwToggle size="sm" />
              </div>
            )}

            {/* Admin Button */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    <span className="hidden sm:inline">{admin?.username}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onAdminClick}>
                    <Settings className="h-4 w-4 mr-2" />
                    {t('header.adminPanel')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    {t('header.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={onAdminClick}
                className="relative overflow-hidden"
                title={t('header.login')}
              >
                <User className="h-4 w-4" />
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden relative overflow-hidden"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-80 bg-background/95 backdrop-blur-xl border-l border-border/50"
              >
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <div className="p-1.5 bg-gradient-to-r from-primary to-accent rounded-lg">
                      <Wallpaper className="h-4 w-4 text-white" />
                    </div>
                    {siteName}
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col gap-4">
                  {/* Mobile Language, Theme & NSFW */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm font-medium">{locale === 'ru' ? 'Язык' : 'Language'}</span>
                    <Button variant="outline" size="sm" onClick={toggleLanguage} className="gap-1.5">
                      <Languages className="h-4 w-4" />
                      {locale === 'ru' ? 'EN' : 'RU'}
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <ThemeSwitcher showLabel />
                  </div>
                  {showNsfwToggle && (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm font-medium">{t('header.contentFilter')}</span>
                      <NsfwToggle showLabel={false} />
                    </div>
                  )}

                  {/* Mobile Nav Links */}
                  <div className="flex flex-col gap-1 mt-2">
                    {navLinks.map((link) => (
                      <button
                        key={link.id}
                        onClick={() => {
                          scrollToSection(link.id);
                          setIsOpen(false);
                        }}
                        className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-accent/50"
                      >
                        {link.icon}
                        {link.label}
                      </button>
                    ))}
                    
                    {/* Admin in Mobile */}
                    {isAuthenticated ? (
                      <>
                        <button
                          onClick={() => {
                            onAdminClick?.();
                            setIsOpen(false);
                          }}
                          className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-primary transition-colors rounded-lg hover:bg-accent/50"
                        >
                          <Settings className="h-4 w-4" />
                          {t('header.adminPanel')}
                        </button>
                        <button
                          onClick={() => {
                            handleLogout();
                            setIsOpen(false);
                          }}
                          className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-destructive transition-colors rounded-lg hover:bg-destructive/10"
                        >
                          <LogOut className="h-4 w-4" />
                          {t('header.logout')}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          onAdminClick?.();
                          setIsOpen(false);
                        }}
                        className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-accent/50"
                      >
                        <User className="h-4 w-4" />
                        {t('header.login')}
                      </button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
