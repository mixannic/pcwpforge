"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Wallpaper,
  Github,
  Twitter,
  MessageCircle,
  Heart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SocialLink {
  href: string;
  icon: React.ReactNode;
  label: string;
}

const socialLinks: SocialLink[] = [
  {
    href: "https://github.com",
    icon: <Github className="h-5 w-5" />,
    label: "GitHub",
  },
  {
    href: "https://twitter.com",
    icon: <Twitter className="h-5 w-5" />,
    label: "Twitter",
  },
  {
    href: "https://discord.com",
    icon: <MessageCircle className="h-5 w-5" />,
    label: "Discord",
  },
];

interface FooterPageData {
  key: string;
  title: string;
  content: string;
}

interface FooterProps {
  siteName?: string;
  siteDescription?: string;
  copyrightText?: string;
  className?: string;
}

export function Footer({
  siteName = "PC Wallpaper Forge",
  className,
}: FooterProps) {
  const { t, locale } = useTranslation();
  const [activeModal, setActiveModal] = React.useState<string | null>(null);
  const [footerPages, setFooterPages] = React.useState<FooterPageData[]>([]);
  const [currentPage, setCurrentPage] = React.useState<FooterPageData | null>(null);
  
  // Fetch footer pages
  React.useEffect(() => {
    const fetchFooterPages = async () => {
      try {
        const res = await fetch(`/api/footer-pages?locale=${locale}`);
        if (res.ok) {
          const data = await res.json();
          setFooterPages(data.pages || []);
        }
      } catch {
        // Ignore
      }
    };
    fetchFooterPages();
  }, [locale]);
  
  // Fetch specific page content when modal opens
  React.useEffect(() => {
    if (activeModal) {
      const fetchPage = async () => {
        try {
          const res = await fetch(`/api/footer-pages?key=${activeModal}&locale=${locale}`);
          if (res.ok) {
            const data = await res.json();
            setCurrentPage(data);
          }
        } catch {
          // Ignore
        }
      };
      fetchPage();
    } else {
      setCurrentPage(null);
    }
  }, [activeModal, locale]);

  const quickLinks = [
    { href: "/#home", label: t('nav.home') },
    { href: "/#wallpapers", label: t('nav.wallpapers') },
    { href: "/#categories", label: t('nav.categories') },
    { href: "/#tags", label: t('nav.tags') },
  ];

  const supportLinks = [
    { key: "about", label: t('footer.about') },
    { key: "contact", label: t('footer.contact') },
    { key: "privacy", label: t('footer.privacy') },
    { key: "terms", label: t('footer.terms') },
  ];

  const handleSupportClick = (key: string) => {
    setActiveModal(key);
  };

  return (
    <>
      <footer
        className={cn(
          "relative mt-auto overflow-hidden",
          className
        )}
      >
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/30 to-muted/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-pink-500/5 to-violet-500/5" />

        {/* Top border glow */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />

        <div className="relative container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Section */}
            <div className="md:col-span-2">
              <Link
                href="/"
                className="flex items-center gap-2 group w-fit"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-pink-500 rounded-lg blur-md opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative p-2 bg-gradient-to-r from-violet-500 to-pink-500 rounded-lg">
                    <Wallpaper className="h-5 w-5 text-white" />
                  </div>
                </div>
                <span className="font-bold text-xl bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                  {siteName}
                </span>
              </Link>
              <p className="mt-4 text-sm text-muted-foreground max-w-md leading-relaxed">
                {t('footer.madeWith')} <Heart className="inline h-4 w-4 text-rose-500 fill-rose-500 animate-pulse" /> {t('footer.forEnthusiasts')}
              </p>

              {/* Social Links */}
              <div className="flex items-center gap-2 mt-6">
                {socialLinks.map((link) => (
                  <Button
                    key={link.label}
                    variant="ghost"
                    size="icon"
                    asChild
                    className="relative overflow-hidden group"
                  >
                    <Link href={link.href} target="_blank" aria-label={link.label}>
                      <div className="absolute inset-0 bg-gradient-to-r from-violet-500/0 to-pink-500/0 group-hover:from-violet-500/20 group-hover:to-pink-500/20 transition-all duration-300" />
                      <span className="relative text-muted-foreground group-hover:text-foreground transition-colors">
                        {link.icon}
                      </span>
                    </Link>
                  </Button>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">{t('footer.quickLinks')}</h3>
              <ul className="space-y-2">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1 group"
                    >
                      <span className="group-hover:translate-x-0.5 transition-transform">
                        {link.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="font-semibold text-foreground mb-4">{t('footer.support')}</h3>
              <ul className="space-y-2">
                {supportLinks.map((link) => (
                  <li key={link.key}>
                    <button
                      onClick={() => handleSupportClick(link.key)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1 group"
                    >
                      <span className="group-hover:translate-x-0.5 transition-transform">
                        {link.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Separator className="my-8 bg-border/50" />

          {/* Bottom Section */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground text-center md:text-left">
              © {new Date().getFullYear()} {siteName}. {t('footer.copyright')}
            </p>
          </div>
        </div>
      </footer>

      {/* Footer Page Modal */}
      <Dialog open={!!activeModal} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {currentPage?.title || t(`footer.${activeModal}`)}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 pr-4 -mr-4">
            {currentPage ? (
              <div 
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: currentPage.content }}
              />
            ) : (
              <div className="space-y-4">
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default Footer;
