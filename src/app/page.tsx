'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WallpaperGrid } from '@/components/wallpaper-grid';
import { WallpaperCard } from '@/components/wallpaper-card';
import { PreviewModal } from '@/components/preview-modal';
import { FilterBar } from '@/components/filter-bar';
import { TagCloud } from '@/components/tag-cloud';
import { useNsfwStore, usePreviewStore, useFilterStore, useThemeStore, useUserStore, useAdminStore } from '@/lib/store';
import { useTranslation } from '@/lib/i18n';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Clock, Download, Eye, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { AdminLoginModal } from '@/components/admin-login-modal';
import { AdminPanel } from '@/components/admin-panel';

// Types
interface Wallpaper {
  id: string;
  title: string;
  slug: string;
  description?: string;
  filename: string;
  filePath: string;
  thumbnail?: string;
  width: number;
  height: number;
  fileSize: number;
  type: 'DESKTOP' | 'MOBILE' | 'BOTH';
  averageRating: number;
  totalRatings: number;
  viewCount: number;
  downloadCount: number;
  isNsfw: boolean;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  tags?: { id: string; name: string; slug: string }[];
  author?: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  isNsfw: boolean;
  usageCount: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  isNsfw: boolean;
  wallpaperCount?: number;
}

export default function HomePage() {
  const { showNsfw } = useNsfwStore();
  const { openPreview } = usePreviewStore();
  const { currentTheme } = useThemeStore();
  const { category, type, tags, sortBy, sortOrder, page, search, setTags, setSearch } = useFilterStore();
  const { sessionToken, setSessionToken } = useUserStore();
  const { t } = useTranslation();
  
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [tagsData, setTagsData] = useState<Tag[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [activeTab, setActiveTab] = useState('all');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [searchInput, setSearchInput] = useState(search);
  const { login, isAuthenticated, token: savedToken } = useAdminStore();
  
  // Initialize user session
  useEffect(() => {
    const initSession = async () => {
      try {
        const res = await fetch('/api/wallpapers');
        const sessionHeader = res.headers.get('X-Session-Token');
        if (sessionHeader) {
          setSessionToken(sessionHeader);
        }
      } catch {
        // Ignore errors
      }
    };
    
    if (!sessionToken) {
      initSession();
    }
  }, [sessionToken, setSessionToken]);

  // Fetch wallpapers
  const fetchWallpapers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (type !== 'all') params.append('type', type);
      if (tags.length > 0) params.append('tags', tags.join(','));
      if (search) params.append('search', search);
      params.append('sortBy', sortBy);
      params.append('sortOrder', sortOrder);
      params.append('page', String(page));
      params.append('limit', '24');
      params.append('nsfw', String(showNsfw));

      const res = await fetch(`/api/wallpapers?${params}`);
      const data = await res.json();
      
      setWallpapers(data.wallpapers || []);
      setTotalPages(data.totalPages || 1);
      setTotalCount(data.total || 0);
    } catch {
      toast.error(t('error.fetchWallpapers'));
    } finally {
      setLoading(false);
    }
  }, [category, type, tags, sortBy, sortOrder, page, search, showNsfw, t]);

  // Fetch tags for tag cloud
  const fetchTags = useCallback(async () => {
    try {
      const res = await fetch(`/api/tags?nsfw=${showNsfw}`);
      const data = await res.json();
      setTagsData(data.tags || []);
    } catch {
      // Ignore
    }
  }, [showNsfw]);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    fetchWallpapers();
    fetchTags();
    fetchCategories();
  }, [fetchWallpapers, fetchTags, fetchCategories]);

  // Check for saved admin session
  useEffect(() => {
    const checkSession = async () => {
      // SSR check - localStorage is not available on server
      if (typeof window === 'undefined') return;
      
      const savedToken = localStorage.getItem('adminToken');
      if (savedToken && !isAuthenticated) {
        try {
          const res = await fetch('/api/admin/auth/verify', {
            headers: { Authorization: `Bearer ${savedToken}` },
          });
          if (res.ok) {
            const data = await res.json();
            login(savedToken, data.admin);
          } else {
            localStorage.removeItem('adminToken');
          }
        } catch {
          localStorage.removeItem('adminToken');
        }
      }
    };
    checkSession();
  }, [isAuthenticated, login]);

  // Get featured wallpapers (top rated)
  const featuredWallpapers = wallpapers
    .filter(w => w.averageRating >= 4)
    .slice(0, 4);

  // Get new wallpapers (using toSorted to avoid mutation)
  const newWallpapers = [...wallpapers]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);

  // Get popular wallpapers (using toSorted to avoid mutation)
  const popularWallpapers = [...wallpapers]
    .sort((a, b) => b.downloadCount - a.downloadCount)
    .slice(0, 8);

  const handleTagClick = (tagSlug: string) => {
    if (tags.includes(tagSlug)) {
      setTags(tags.filter(t => t !== tagSlug));
    } else {
      setTags([...tags, tagSlug]);
    }
  };

  const handleWallpaperClick = (wallpaper: Wallpaper) => {
    openPreview(wallpaper);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  return (
    <div className={`min-h-screen flex flex-col theme-${currentTheme}`}>
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 gradient-bg opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
      </div>

      {/* Header */}
      <Header 
        onAdminClick={() => {
          if (isAuthenticated) {
            setShowAdminPanel(true);
          } else {
            setShowAdminLogin(true);
          }
        }}
      />

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Home Section */}
        <motion.section 
          id="home"
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                {t('hero.title')}
              </h1>
              <p className="text-sm text-muted-foreground">
                {totalCount} {t('hero.wallpapers')} • {categories.length} {t('hero.categories')} • {tagsData.length} {t('hero.tags')}
              </p>
            </div>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t('hero.search')}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-card/50 border border-border/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <Button type="submit" size="sm">{t('hero.searchBtn')}</Button>
            </form>
          </div>
        </motion.section>

        {/* Tag Cloud Section */}
        {tagsData.length > 0 && (
          <motion.section 
            id="tags"
            className="mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              {t('nav.tags')}
            </h2>
            <TagCloud 
              tags={tagsData.slice(0, 15)} 
              selectedTags={tags}
              onTagClick={handleTagClick}
              variant="cloud"
            />
          </motion.section>
        )}

        {/* Categories Section */}
        {categories.length > 0 && (
          <motion.section 
            id="categories"
            className="mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <h2 className="text-lg font-semibold mb-3">{t('nav.categories')}</h2>
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 10).map((cat) => (
                <Button
                  key={cat.id}
                  variant={category === cat.slug ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => useFilterStore.getState().setCategory(cat.slug === category ? null : cat.slug)}
                  className="gap-1.5"
                >
                  {cat.name}
                  {cat.isNsfw && (
                    <span className="text-[10px] px-1 py-0.5 rounded bg-destructive/20 text-destructive">18+</span>
                  )}
                </Button>
              ))}
            </div>
          </motion.section>
        )}

        {/* Filter Bar */}
        <motion.section
          id="wallpapers"
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <FilterBar 
            categories={categories}
            activeCategory={category}
            activeType={type}
            activeTags={tags}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onCategoryChange={(cat) => useFilterStore.getState().setCategory(cat)}
            onTypeChange={(t) => useFilterStore.getState().setType(t)}
            onTagToggle={(tag) => handleTagClick(tag)}
            onSortChange={(s, o) => useFilterStore.getState().setSort(s, o)}
            onReset={() => useFilterStore.getState().resetFilters()}
          />
        </motion.section>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
          <TabsList className="mb-4">
            <TabsTrigger value="all" className="flex items-center gap-1.5 text-sm">
              <Sparkles className="w-3.5 h-3.5" />
              {t('tabs.all')}
            </TabsTrigger>
            <TabsTrigger value="new" className="flex items-center gap-1.5 text-sm">
              <Clock className="w-3.5 h-3.5" />
              {t('tabs.new')}
            </TabsTrigger>
            <TabsTrigger value="popular" className="flex items-center gap-1.5 text-sm">
              <Download className="w-3.5 h-3.5" />
              {t('tabs.popular')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="aspect-[3/4] rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                ))}
              </div>
            ) : wallpapers.length === 0 ? (
              <motion.div 
                className="text-center py-16"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-5xl mb-3">🖼️</div>
                <h3 className="text-lg font-semibold mb-2">{t('empty.title')}</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {t('empty.description')}
                </p>
                <Button onClick={() => useFilterStore.getState().resetFilters()}>
                  {t('empty.resetBtn')}
                </Button>
              </motion.div>
            ) : (
              <WallpaperGrid 
                wallpapers={wallpapers}
                onWallpaperClick={handleWallpaperClick}
              />
            )}
          </TabsContent>

          <TabsContent value="new">
            <WallpaperGrid 
              wallpapers={newWallpapers}
              onWallpaperClick={handleWallpaperClick}
              showNewBadge
            />
          </TabsContent>

          <TabsContent value="popular">
            <WallpaperGrid 
              wallpapers={popularWallpapers}
              onWallpaperClick={handleWallpaperClick}
              showPopularBadge
            />
          </TabsContent>
        </Tabs>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div 
            className="flex justify-center gap-2 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => useFilterStore.getState().setPage(page - 1)}
              disabled={page === 1}
            >
              {t('common.prev')}
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => useFilterStore.getState().setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => useFilterStore.getState().setPage(page + 1)}
              disabled={page === totalPages}
            >
              {t('common.next')}
            </Button>
          </motion.div>
        )}

        {/* Compact Statistics */}
        <motion.section 
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="bg-card/30 backdrop-blur-sm rounded-lg p-4 text-center border border-border/30">
            <Eye className="w-5 h-5 mx-auto mb-1 text-primary" />
            <div className="text-lg font-bold">
              {wallpapers.reduce((sum, w) => sum + w.viewCount, 0).toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">{t('stats.views')}</div>
          </div>
          <div className="bg-card/30 backdrop-blur-sm rounded-lg p-4 text-center border border-border/30">
            <Download className="w-5 h-5 mx-auto mb-1 text-primary" />
            <div className="text-lg font-bold">
              {wallpapers.reduce((sum, w) => sum + w.downloadCount, 0).toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">{t('stats.downloads')}</div>
          </div>
          <div className="bg-card/30 backdrop-blur-sm rounded-lg p-4 text-center border border-border/30">
            <TrendingUp className="w-5 h-5 mx-auto mb-1 text-primary" />
            <div className="text-lg font-bold">
              {(wallpapers.reduce((sum, w) => sum + w.totalRatings, 0) / Math.max(wallpapers.length, 1)).toFixed(1)}
            </div>
            <div className="text-xs text-muted-foreground">{t('stats.rating')}</div>
          </div>
          <div className="bg-card/30 backdrop-blur-sm rounded-lg p-4 text-center border border-border/30">
            <Sparkles className="w-5 h-5 mx-auto mb-1 text-primary" />
            <div className="text-lg font-bold">{wallpapers.length}</div>
            <div className="text-xs text-muted-foreground">{t('stats.collection')}</div>
          </div>
        </motion.section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Preview Modal */}
      <PreviewModal />

      {/* Admin Login Modal */}
      <AdminLoginModal 
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onSuccess={() => {
          setShowAdminLogin(false);
          setShowAdminPanel(true);
        }}
      />

      {/* Admin Panel */}
      <AdminPanel 
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
      />
    </div>
  );
}
