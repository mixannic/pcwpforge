'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Settings,
  Palette,
  Tags,
  FolderTree,
  Image as ImageIcon,
  Upload,
  Loader2,
  Plus,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  RefreshCw,
  Globe,
  Shield,
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  FileImage,
  Check,
  LayoutPanelLeft,
  Images,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useAdminStore, useThemeStore } from '@/lib/store';
import { useTranslation } from '@/lib/i18n';
import { THEME_DEFINITIONS } from '@/lib/settings';
import { cn } from '@/lib/utils';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

// Types
interface Wallpaper {
  id: string;
  title: string;
  slug: string;
  description?: string;
  filename: string;
  filePath: string;
  width: number;
  height: number;
  fileSize: number;
  type: 'DESKTOP' | 'MOBILE' | 'BOTH';
  averageRating: number;
  totalRatings: number;
  viewCount: number;
  downloadCount: number;
  isNsfw: boolean;
  isActive: boolean;
  categoryId: string;
  category?: { id: string; name: string };
  tags?: { id: string; name: string }[];
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  isNsfw: boolean;
  order: number;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  isNsfw: boolean;
  usageCount: number;
}

interface FooterPage {
  id: string;
  key: string;
  title: string;
  titleRu: string | null;
  content: string;
  contentRu: string | null;
  isActive: boolean;
  order: number;
}

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  footerText: string;
  showNsfwByDefault: boolean;
  defaultTheme: string;
  wallpapersPerPage: number;
  enableRatings: boolean;
  enableDownloads: boolean;
  maintenanceMode: boolean;
  customCss: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ITEMS_PER_PAGE = 20;

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const { token, isAuthenticated } = useAdminStore();
  const { currentTheme, setTheme } = useThemeStore();
  const { t } = useTranslation();
  
  // State
  const [activeTab, setActiveTab] = React.useState('wallpapers');
  const [loading, setLoading] = React.useState(false);
  const [wallpapers, setWallpapers] = React.useState<Wallpaper[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [tags, setTags] = React.useState<Tag[]>([]);
  const [footerPages, setFooterPages] = React.useState<FooterPage[]>([]);
  const [settings, setSettings] = React.useState<SiteSettings | null>(null);
  const [pagination, setPagination] = React.useState<Pagination>({
    page: 1,
    limit: ITEMS_PER_PAGE,
    total: 0,
    totalPages: 0,
  });
  
  // Filter states for wallpapers
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterCategory, setFilterCategory] = React.useState<string>('all');
  const [filterTag, setFilterTag] = React.useState<string>('all');
  const [filterType, setFilterType] = React.useState<string>('all');
  const [filterActive, setFilterActive] = React.useState<string>('all');
  
  // Dialog states
  const [editingWallpaper, setEditingWallpaper] = React.useState<Wallpaper | null>(null);
  const [editingCategory, setEditingCategory] = React.useState<Category | null>(null);
  const [editingTag, setEditingTag] = React.useState<Tag | null>(null);
  const [showNewCategory, setShowNewCategory] = React.useState(false);
  const [showNewTag, setShowNewTag] = React.useState(false);
  const [showUpload, setShowUpload] = React.useState(false);
  const [showBulkUpload, setShowBulkUpload] = React.useState(false);
  const [showEditWallpaper, setShowEditWallpaper] = React.useState(false);
  const [showEditCategory, setShowEditCategory] = React.useState(false);
  const [showEditTag, setShowEditTag] = React.useState(false);
  const [showEditFooterPage, setShowEditFooterPage] = React.useState(false);
  const [editingFooterPage, setEditingFooterPage] = React.useState<FooterPage | null>(null);
  
  // Form states for new category
  const [newCategoryName, setNewCategoryName] = React.useState('');
  const [newCategorySlug, setNewCategorySlug] = React.useState('');
  const [newCategoryNsfw, setNewCategoryNsfw] = React.useState(false);
  
  // Form states for new tag
  const [newTagName, setNewTagName] = React.useState('');
  const [newTagSlug, setNewTagSlug] = React.useState('');
  const [newTagNsfw, setNewTagNsfw] = React.useState(false);
  
  // Form states for edit category
  const [editCategoryName, setEditCategoryName] = React.useState('');
  const [editCategorySlug, setEditCategorySlug] = React.useState('');
  const [editCategoryNsfw, setEditCategoryNsfw] = React.useState(false);
  
  // Form states for edit tag
  const [editTagName, setEditTagName] = React.useState('');
  const [editTagSlug, setEditTagSlug] = React.useState('');
  const [editTagNsfw, setEditTagNsfw] = React.useState(false);
  
  // Form states for edit footer page
  const [editFooterTitle, setEditFooterTitle] = React.useState('');
  const [editFooterTitleRu, setEditFooterTitleRu] = React.useState('');
  const [editFooterContent, setEditFooterContent] = React.useState('');
  const [editFooterContentRu, setEditFooterContentRu] = React.useState('');
  const [editFooterActive, setEditFooterActive] = React.useState(true);
  
  // Upload form states
  const [uploadFiles, setUploadFiles] = React.useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = React.useState('');
  const [uploadCategory, setUploadCategory] = React.useState('');
  const [uploadType, setUploadType] = React.useState<'DESKTOP' | 'MOBILE' | 'BOTH'>('DESKTOP');
  const [uploadNsfw, setUploadNsfw] = React.useState(false);
  const [uploadTagIds, setUploadTagIds] = React.useState<string[]>([]);
  const [uploadDescription, setUploadDescription] = React.useState('');
  const [isDragging, setIsDragging] = React.useState(false);
  
  // Bulk upload form states
  const [bulkFiles, setBulkFiles] = React.useState<File[]>([]);
  const [bulkCategory, setBulkCategory] = React.useState('');
  const [bulkType, setBulkType] = React.useState<'DESKTOP' | 'MOBILE' | 'BOTH'>('DESKTOP');
  const [bulkNsfw, setBulkNsfw] = React.useState(false);
  const [bulkTagIds, setBulkTagIds] = React.useState<string[]>([]);
  const [bulkGenerateNames, setBulkGenerateNames] = React.useState(true);
  const [bulkIsDragging, setBulkIsDragging] = React.useState(false);
  
  const [saving, setSaving] = React.useState(false);
  const [recalculating, setRecalculating] = React.useState(false);
  
  // Edit wallpaper form state
  const [editTitle, setEditTitle] = React.useState('');
  const [editDescription, setEditDescription] = React.useState('');
  const [editCategory, setEditCategory] = React.useState('');
  const [editType, setEditType] = React.useState<'DESKTOP' | 'MOBILE' | 'BOTH'>('DESKTOP');
  const [editNsfw, setEditNsfw] = React.useState(false);
  const [editActive, setEditActive] = React.useState(true);
  const [editTagIds, setEditTagIds] = React.useState<string[]>([]);

  // Fetch wallpapers with filters and pagination
  const fetchWallpapers = React.useCallback(async (page = 1) => {
    if (!token) return;
    
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const params = new URLSearchParams();
      
      params.append('page', String(page));
      params.append('limit', String(ITEMS_PER_PAGE));
      
      if (searchQuery) params.append('search', searchQuery);
      if (filterCategory && filterCategory !== 'all') params.append('categoryId', filterCategory);
      if (filterType && filterType !== 'all') params.append('type', filterType);
      if (filterActive === 'active') params.append('isActive', 'true');
      if (filterActive === 'inactive') params.append('isActive', 'false');
      
      const res = await fetch(`/api/admin/wallpapers?${params}`, { headers });
      
      if (res.ok) {
        const data = await res.json();
        setWallpapers(data.wallpapers || []);
        setPagination(data.pagination || { page: 1, limit: ITEMS_PER_PAGE, total: 0, totalPages: 0 });
      }
    } catch {
      toast.error(t('error.fetchWallpapers'));
    } finally {
      setLoading(false);
    }
  }, [token, searchQuery, filterCategory, filterType, filterActive, t]);

  // Fetch categories and tags
  const fetchMeta = React.useCallback(async () => {
    if (!token) return;
    
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [catRes, tagRes, settingsRes, footerRes] = await Promise.all([
        fetch('/api/admin/categories', { headers }),
        fetch('/api/admin/tags', { headers }),
        fetch('/api/admin/settings', { headers }),
        fetch('/api/admin/footer-pages', { headers }),
      ]);

      if (catRes.ok) setCategories((await catRes.json()).categories || []);
      if (tagRes.ok) setTags((await tagRes.json()).tags || []);
      if (settingsRes.ok) setSettings(await settingsRes.json());
      if (footerRes.ok) setFooterPages((await footerRes.json()).pages || []);
    } catch {
      // Ignore
    }
  }, [token]);

  // Initial fetch
  React.useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchWallpapers(1);
      fetchMeta();
    }
  }, [isOpen, isAuthenticated, fetchWallpapers, fetchMeta]);

  // Refetch when filters change
  React.useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchWallpapers(1);
    }
  }, [searchQuery, filterCategory, filterType, filterActive, isOpen, isAuthenticated, fetchWallpapers]);

  // Open edit dialog
  const openEditDialog = (wp: Wallpaper) => {
    setEditingWallpaper(wp);
    setEditTitle(wp.title);
    setEditDescription(wp.description || '');
    setEditCategory(wp.categoryId);
    setEditType(wp.type);
    setEditNsfw(wp.isNsfw);
    setEditActive(wp.isActive);
    setEditTagIds(wp.tags?.map(t => t.id) || []);
    setShowEditWallpaper(true);
  };

  // Save wallpaper edit
  const handleSaveEdit = async () => {
    if (!token || !editingWallpaper) return;
    
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/wallpapers/${editingWallpaper.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          categoryId: editCategory,
          type: editType,
          isNsfw: editNsfw,
          isActive: editActive,
          tagIds: editTagIds,
        }),
      });

      if (res.ok) {
        toast.success(t('edit.success'));
        setShowEditWallpaper(false);
        setEditingWallpaper(null);
        fetchWallpapers(pagination.page);
      } else {
        const data = await res.json();
        toast.error(data.error || t('edit.error'));
      }
    } catch {
      toast.error(t('edit.error'));
    } finally {
      setSaving(false);
    }
  };

  // Settings update
  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    if (!token) return;
    
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSettings),
      });

      if (res.ok) {
        setSettings(prev => prev ? { ...prev, ...newSettings } : null);
        toast.success(t('admin.settings.saved'));
      }
    } catch {
      toast.error(t('error.saveError'));
    }
  };

  // Create category
  const handleCreateCategory = async () => {
    if (!token || !newCategoryName || !newCategorySlug) {
      toast.error(t('error.fillAllFields'));
      return;
    }
    
    setSaving(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newCategoryName,
          slug: newCategorySlug,
          isNsfw: newCategoryNsfw,
        }),
      });

      if (res.ok) {
        const newCategory = await res.json();
        setCategories(prev => [...prev, newCategory]);
        setShowNewCategory(false);
        setNewCategoryName('');
        setNewCategorySlug('');
        setNewCategoryNsfw(false);
        toast.success(t('admin.categories.created'));
      } else {
        const data = await res.json();
        toast.error(data.error || t('error.createError'));
      }
    } catch {
      toast.error(t('error.createError'));
    } finally {
      setSaving(false);
    }
  };

  // Create tag
  const handleCreateTag = async () => {
    if (!token || !newTagName || !newTagSlug) {
      toast.error(t('error.fillAllFields'));
      return;
    }
    
    setSaving(true);
    try {
      const res = await fetch('/api/admin/tags', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newTagName,
          slug: newTagSlug,
          isNsfw: newTagNsfw,
        }),
      });

      if (res.ok) {
        const newTag = await res.json();
        setTags(prev => [...prev, newTag]);
        setShowNewTag(false);
        setNewTagName('');
        setNewTagSlug('');
        setNewTagNsfw(false);
        toast.success(t('admin.tags.created'));
      } else {
        const data = await res.json();
        toast.error(data.error || t('error.createError'));
      }
    } catch {
      toast.error(t('error.createError'));
    } finally {
      setSaving(false);
    }
  };

  // Handle file drop
  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setUploadFiles(file);
        setUploadTitle(file.name.replace(/\.[^/.]+$/, ''));
      } else {
        toast.error(t('upload.selectFile'));
      }
    }
  }, [t]);

  const handleDragOver = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  // Upload wallpaper
  const handleUpload = async () => {
    if (!token || !uploadFiles) {
      toast.error(t('upload.selectFile'));
      return;
    }
    
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFiles);
      formData.append('title', uploadTitle || uploadFiles.name);
      formData.append('type', uploadType);
      formData.append('categoryId', uploadCategory);
      formData.append('isNsfw', String(uploadNsfw));
      formData.append('description', uploadDescription);
      formData.append('tagIds', JSON.stringify(uploadTagIds));

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (res.ok) {
        toast.success(t('upload.success'));
        setShowUpload(false);
        setUploadFiles(null);
        setUploadTitle('');
        setUploadCategory('');
        setUploadType('DESKTOP');
        setUploadNsfw(false);
        setUploadTagIds([]);
        setUploadDescription('');
        fetchWallpapers(1);
      } else {
        const data = await res.json();
        toast.error(data.error || t('upload.error'));
      }
    } catch {
      toast.error(t('upload.error'));
    } finally {
      setSaving(false);
    }
  };

  // Handle bulk file drop
  const handleBulkDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setBulkIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
      if (imageFiles.length > 0) {
        setBulkFiles(prev => [...prev, ...imageFiles]);
      }
    }
  }, []);

  const handleBulkDragOver = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setBulkIsDragging(true);
  }, []);

  const handleBulkDragLeave = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setBulkIsDragging(false);
  }, []);

  // Handle bulk file input change
  const handleBulkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
      setBulkFiles(prev => [...prev, ...imageFiles]);
    }
    e.target.value = '';
  };

  // Remove file from bulk upload
  const removeBulkFile = (index: number) => {
    setBulkFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Bulk upload wallpapers
  const handleBulkUpload = async () => {
    if (!token || bulkFiles.length === 0) {
      toast.error(t('bulk.noFiles'));
      return;
    }
    
    if (!bulkCategory) {
      toast.error(t('bulk.noCategory'));
      return;
    }
    
    setSaving(true);
    try {
      const formData = new FormData();
      bulkFiles.forEach(file => {
        formData.append('files', file);
      });
      formData.append('categoryId', bulkCategory);
      formData.append('type', bulkType);
      formData.append('isNsfw', String(bulkNsfw));
      formData.append('tagIds', JSON.stringify(bulkTagIds));
      formData.append('generateNames', String(bulkGenerateNames));

      const res = await fetch('/api/admin/bulk-upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(`${t('bulk.success')} ${data.stats.success}${data.stats.failed > 0 ? `, ${data.stats.failed} ${t('bulk.failed')}` : ''}`);
        setShowBulkUpload(false);
        setBulkFiles([]);
        setBulkCategory('');
        setBulkType('DESKTOP');
        setBulkNsfw(false);
        setBulkTagIds([]);
        setBulkGenerateNames(true);
        fetchWallpapers(1);
      } else {
        const data = await res.json();
        toast.error(data.error || t('bulk.error'));
      }
    } catch {
      toast.error(t('bulk.error'));
    } finally {
      setSaving(false);
    }
  };

  // Delete wallpaper
  const deleteWallpaper = async (id: string) => {
    if (!token || !confirm(t('common.delete'))) return;
    
    try {
      const res = await fetch(`/api/admin/wallpapers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        toast.success(t('common.success'));
        fetchWallpapers(pagination.page);
      }
    } catch {
      toast.error(t('error.deleteError'));
    }
  };

  // Toggle wallpaper active status
  const toggleWallpaperActive = async (id: string, isActive: boolean) => {
    if (!token) return;
    
    try {
      const res = await fetch(`/api/admin/wallpapers/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive }),
      });

      if (res.ok) {
        setWallpapers(prev => prev.map(w => w.id === id ? { ...w, isActive } : w));
        toast.success(isActive ? t('admin.wallpapers.active') : t('admin.wallpapers.inactive'));
      }
    } catch {
      toast.error(t('common.error'));
    }
  };

  // Delete category
  const deleteCategory = async (id: string) => {
    if (!token || !confirm(t('admin.categories.delete'))) return;
    
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setCategories(prev => prev.filter(c => c.id !== id));
        toast.success(t('admin.categories.deleted'));
      }
    } catch {
      toast.error(t('error.deleteError'));
    }
  };

  // Delete tag
  const deleteTag = async (id: string) => {
    if (!token || !confirm(t('admin.tags.delete'))) return;
    
    try {
      const res = await fetch(`/api/admin/tags/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setTags(prev => prev.filter(t => t.id !== id));
        toast.success(t('admin.tags.deleted'));
      }
    } catch {
      toast.error(t('error.deleteError'));
    }
  };

  // Open edit category dialog
  const openEditCategoryDialog = (cat: Category) => {
    setEditingCategory(cat);
    setEditCategoryName(cat.name);
    setEditCategorySlug(cat.slug);
    setEditCategoryNsfw(cat.isNsfw);
    setShowEditCategory(true);
  };

  // Save category edit
  const handleSaveCategoryEdit = async () => {
    if (!token || !editingCategory || !editCategoryName || !editCategorySlug) {
      toast.error(t('error.fillAllFields'));
      return;
    }
    
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/categories/${editingCategory.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editCategoryName,
          slug: editCategorySlug,
          isNsfw: editCategoryNsfw,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCategories(prev => prev.map(c => c.id === editingCategory.id ? data : c));
        toast.success(t('admin.categories.updated'));
        setShowEditCategory(false);
        setEditingCategory(null);
        fetchMeta();
      } else {
        const data = await res.json();
        toast.error(data.error || t('error.saveError'));
      }
    } catch {
      toast.error(t('error.saveError'));
    } finally {
      setSaving(false);
    }
  };

  // Open edit tag dialog
  const openEditTagDialog = (tag: Tag) => {
    setEditingTag(tag);
    setEditTagName(tag.name);
    setEditTagSlug(tag.slug);
    setEditTagNsfw(tag.isNsfw);
    setShowEditTag(true);
  };

  // Save tag edit
  const handleSaveTagEdit = async () => {
    if (!token || !editingTag || !editTagName || !editTagSlug) {
      toast.error(t('error.fillAllFields'));
      return;
    }
    
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/tags/${editingTag.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editTagName,
          slug: editTagSlug,
          isNsfw: editTagNsfw,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTags(prev => prev.map(t => t.id === editingTag.id ? data : t));
        toast.success(t('admin.tags.updated'));
        setShowEditTag(false);
        setEditingTag(null);
        fetchMeta();
      } else {
        const data = await res.json();
        toast.error(data.error || t('error.saveError'));
      }
    } catch {
      toast.error(t('error.saveError'));
    } finally {
      setSaving(false);
    }
  };

  // Transliteration map for Russian characters
  const transliterate = (str: string): string => {
    const ruToEn: Record<string, string> = {
      'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
      'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
      'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
      'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
      'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
      // Ukrainian
      'ї': 'i', 'і': 'i', 'є': 'ye', 'ґ': 'g',
    };
    
    return str
      .toLowerCase()
      .split('')
      .map(char => ruToEn[char] || char)
      .join('');
  };

  // Auto-generate slug from name with transliteration support
  const generateSlug = (name: string) => {
    return transliterate(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  };

  // Recalculate dimensions for all wallpapers
  const recalculateDimensions = async () => {
    if (!token || !confirm(t('recalculate.title'))) return;
    
    setRecalculating(true);
    try {
      const res = await fetch('/api/admin/recalculate-dimensions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(`${t('recalculate.success')} ${data.updated} ${t('recalculate.of')} ${data.total} ${t('recalculate.images')}`);
        fetchWallpapers(pagination.page);
      } else {
        toast.error(t('recalculate.error'));
      }
    } catch {
      toast.error(t('recalculate.error'));
    } finally {
      setRecalculating(false);
    }
  };

  // Open edit footer page dialog
  const openEditFooterPageDialog = (page: FooterPage) => {
    setEditingFooterPage(page);
    setEditFooterTitle(page.title);
    setEditFooterTitleRu(page.titleRu || '');
    setEditFooterContent(page.content);
    setEditFooterContentRu(page.contentRu || '');
    setEditFooterActive(page.isActive);
    setShowEditFooterPage(true);
  };

  // Save footer page edit
  const handleSaveFooterPageEdit = async () => {
    if (!token || !editingFooterPage) return;
    
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/footer-pages/${editingFooterPage.key}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editFooterTitle,
          titleRu: editFooterTitleRu || null,
          content: editFooterContent,
          contentRu: editFooterContentRu || null,
          isActive: editFooterActive,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setFooterPages(prev => prev.map(p => p.key === editingFooterPage.key ? data : p));
        toast.success(t('admin.footer.saved'));
        setShowEditFooterPage(false);
        setEditingFooterPage(null);
      } else {
        const data = await res.json();
        toast.error(data.error || t('admin.footer.error'));
      }
    } catch {
      toast.error(t('admin.footer.error'));
    } finally {
      setSaving(false);
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearchQuery('');
    setFilterCategory('all');
    setFilterTag('all');
    setFilterType('all');
    setFilterActive('all');
  };

  // Reset upload form
  const resetUploadForm = () => {
    setUploadFiles(null);
    setUploadTitle('');
    setUploadCategory('');
    setUploadType('DESKTOP');
    setUploadNsfw(false);
    setUploadTagIds([]);
    setUploadDescription('');
  };

  // Lock body scroll when panel is open
  React.useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  // Handle wheel event to prevent background scroll
  const handleWheel = React.useCallback((e: React.WheelEvent) => {
    e.stopPropagation();
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-5xl bg-background border-l border-border shadow-2xl overflow-hidden flex flex-col"
            onWheel={handleWheel}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-card/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-primary to-accent rounded-lg">
                  <Settings className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{t('admin.title')}</h2>
                  <p className="text-sm text-muted-foreground">{t('admin.subtitle')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => { fetchWallpapers(pagination.page); fetchMeta(); }}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {t('admin.refresh')}
                </Button>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <div className="border-b border-border bg-muted/30">
                <TabsList className="w-full justify-start rounded-none bg-transparent p-0 h-auto">
                  <TabsTrigger value="wallpapers" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                    <ImageIcon className="h-4 w-4" />
                    {t('admin.tab.wallpapers')} ({pagination.total})
                  </TabsTrigger>
                  <TabsTrigger value="categories" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                    <FolderTree className="h-4 w-4" />
                    {t('admin.tab.categories')} ({categories.length})
                  </TabsTrigger>
                  <TabsTrigger value="tags" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                    <Tags className="h-4 w-4" />
                    {t('admin.tab.tags')} ({tags.length})
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                    <Settings className="h-4 w-4" />
                    {t('admin.tab.settings')}
                  </TabsTrigger>
                  <TabsTrigger value="footer" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                    <LayoutPanelLeft className="h-4 w-4" />
                    {t('admin.tab.footer')}
                  </TabsTrigger>
                </TabsList>
              </div>

              <ScrollArea className="flex-1 h-full" type="auto">
                {/* Wallpapers Tab */}
                <TabsContent value="wallpapers" className="p-4 m-0">
                  {/* Filters */}
                  <div className="mb-4 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {/* Search */}
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder={t('admin.wallpapers.search')}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                      
                      {/* Category filter */}
                      <Select value={filterCategory} onValueChange={setFilterCategory}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder={t('admin.wallpapers.allCategories')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t('admin.wallpapers.allCategories')}</SelectItem>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      {/* Type filter */}
                      <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="w-[130px]">
                          <SelectValue placeholder={t('filter.sortBy')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t('admin.wallpapers.allTypes')}</SelectItem>
                          <SelectItem value="DESKTOP">Desktop</SelectItem>
                          <SelectItem value="MOBILE">Mobile</SelectItem>
                          <SelectItem value="BOTH">Both</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      {/* Status filter */}
                      <Select value={filterActive} onValueChange={setFilterActive}>
                        <SelectTrigger className="w-[130px]">
                          <SelectValue placeholder={t('admin.wallpapers.allStatus')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t('admin.wallpapers.allStatus')}</SelectItem>
                          <SelectItem value="active">{t('admin.wallpapers.active')}</SelectItem>
                          <SelectItem value="inactive">{t('admin.wallpapers.inactive')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Filter className="h-4 w-4" />
                        <span>{t('admin.wallpapers.page')} {pagination.page} {t('admin.wallpapers.of')} {pagination.totalPages || 1}</span>
                        <span>• {pagination.total} {t('admin.wallpapers.total')}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={resetFilters}>
                          {t('admin.wallpapers.resetFilters')}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={recalculateDimensions}
                          disabled={recalculating}
                          className="gap-2"
                        >
                          {recalculating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <RefreshCw className="h-4 w-4" />
                          )}
                          {t('admin.wallpapers.recalculateSizes')}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => { 
                            setBulkFiles([]); 
                            setBulkCategory(''); 
                            setBulkType('DESKTOP'); 
                            setBulkNsfw(false); 
                            setBulkTagIds([]); 
                            setBulkGenerateNames(true); 
                            setShowBulkUpload(true); 
                          }} 
                          className="gap-2"
                        >
                          <Images className="h-4 w-4" />
                          {t('bulk.title')}
                        </Button>
                        <Button size="sm" onClick={() => { resetUploadForm(); setShowUpload(true); }} className="gap-2">
                          <Upload className="h-4 w-4" />
                          {t('admin.wallpapers.upload')}
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : wallpapers.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>{t('admin.wallpapers.empty')}</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                        {wallpapers.map((wp) => (
                          <div
                            key={wp.id}
                            className={`group relative rounded-lg overflow-hidden border border-border bg-card ${
                              !wp.isActive ? 'opacity-50' : ''
                            }`}
                          >
                            <div className="aspect-[3/4] bg-muted relative">
                              <img
                                src={`/wallpapers/${wp.filePath}`}
                                alt={wp.title}
                                className="w-full h-full object-cover"
                              />
                              {wp.isNsfw && (
                                <div className="absolute top-1 right-1">
                                  <Badge variant="destructive" className="text-[10px] px-1.5">18+</Badge>
                                </div>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="absolute bottom-1 left-1 right-1 flex gap-1">
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    className="flex-1 h-7"
                                    onClick={() => openEditDialog(wp)}
                                  >
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant={wp.isActive ? 'secondary' : 'default'}
                                    className="h-7"
                                    onClick={() => toggleWallpaperActive(wp.id, !wp.isActive)}
                                  >
                                    {wp.isActive ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    className="h-7"
                                    onClick={() => deleteWallpaper(wp.id)}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <div className="p-2">
                              <p className="text-xs font-medium truncate">{wp.title}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {wp.width}x{wp.height} • {wp.type}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Pagination */}
                      {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-4">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={pagination.page <= 1}
                            onClick={() => fetchWallpapers(pagination.page - 1)}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          
                          <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                              let pageNum: number;
                              if (pagination.totalPages <= 5) {
                                pageNum = i + 1;
                              } else if (pagination.page <= 3) {
                                pageNum = i + 1;
                              } else if (pagination.page >= pagination.totalPages - 2) {
                                pageNum = pagination.totalPages - 4 + i;
                              } else {
                                pageNum = pagination.page - 2 + i;
                              }
                              return (
                                <Button
                                  key={pageNum}
                                  variant={pageNum === pagination.page ? 'default' : 'outline'}
                                  size="sm"
                                  className="w-8 h-8 p-0"
                                  onClick={() => fetchWallpapers(pageNum)}
                                >
                                  {pageNum}
                                </Button>
                              );
                            })}
                          </div>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={pagination.page >= pagination.totalPages}
                            onClick={() => fetchWallpapers(pagination.page + 1)}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </TabsContent>

                {/* Categories Tab */}
                <TabsContent value="categories" className="p-4 m-0">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">{t('admin.categories.title')}</h3>
                    <Button onClick={() => setShowNewCategory(true)} className="gap-2">
                      <Plus className="h-4 w-4" />
                      {t('admin.categories.add')}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <FolderTree className="h-5 w-5 text-primary" />
                          <div>
                            <p className="font-medium">{cat.name}</p>
                            <p className="text-sm text-muted-foreground">{cat.slug}</p>
                          </div>
                          {cat.isNsfw && (
                            <Badge variant="destructive" className="ml-2">18+</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost" onClick={() => openEditCategoryDialog(cat)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteCategory(cat.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                {/* Tags Tab */}
                <TabsContent value="tags" className="p-4 m-0">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">{t('admin.tags.title')}</h3>
                    <Button onClick={() => setShowNewTag(true)} className="gap-2">
                      <Plus className="h-4 w-4" />
                      {t('admin.tags.add')}
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <div
                        key={tag.id}
                        className="group flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <span className="text-sm">{tag.name}</span>
                        <span className="text-xs text-muted-foreground">({tag.usageCount})</span>
                        {tag.isNsfw && (
                          <Badge variant="destructive" className="h-5 text-xs">18+</Badge>
                        )}
                        <div className="hidden group-hover:flex items-center gap-1 ml-1">
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => openEditTagDialog(tag)}>
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive" onClick={() => deleteTag(tag.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings" className="p-4 m-0">
                  {settings && (
                    <div className="space-y-6">
                      {/* Site Info */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <Globe className="h-5 w-5" />
                          {t('admin.settings.siteInfo')}
                        </h3>
                        
                        <div className="grid gap-4">
                          <div className="space-y-2">
                            <Label>{t('admin.settings.siteName')}</Label>
                            <Input
                              value={settings.siteName}
                              onChange={(e) => updateSettings({ siteName: e.target.value })}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label>{t('admin.settings.siteDescription')}</Label>
                            <Textarea
                              value={settings.siteDescription}
                              onChange={(e) => updateSettings({ siteDescription: e.target.value })}
                              rows={2}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label>{t('admin.settings.footerText')}</Label>
                            <Textarea
                              value={settings.footerText}
                              onChange={(e) => updateSettings({ footerText: e.target.value })}
                              rows={2}
                            />
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Theme */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <Palette className="h-5 w-5" />
                          {t('admin.settings.defaultTheme')}
                        </h3>
                        
                        <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                          {THEME_DEFINITIONS.map((theme) => (
                            <button
                              key={theme.slug}
                              onClick={() => {
                                updateSettings({ defaultTheme: theme.slug });
                                setTheme(theme.slug);
                              }}
                              className={cn(
                                'p-3 rounded-lg border-2 transition-all',
                                currentTheme === theme.slug
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border hover:border-primary/50'
                              )}
                            >
                              <div
                                className="w-full h-6 rounded mb-2"
                                style={{ background: theme.preview }}
                              />
                              <p className="text-xs font-medium truncate">{theme.name}</p>
                            </button>
                          ))}
                        </div>
                      </div>

                      <Separator />

                      {/* Features */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <Shield className="h-5 w-5" />
                          {t('admin.settings.features')}
                        </h3>
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                            <div>
                              <p className="font-medium">{t('admin.settings.showNsfwDefault')}</p>
                              <p className="text-sm text-muted-foreground">{t('admin.settings.showNsfwDefaultDesc')}</p>
                            </div>
                            <Switch
                              checked={settings.showNsfwByDefault}
                              onCheckedChange={(checked) => updateSettings({ showNsfwByDefault: checked })}
                            />
                          </div>
                          
                          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                            <div>
                              <p className="font-medium">{t('admin.settings.ratings')}</p>
                              <p className="text-sm text-muted-foreground">{t('admin.settings.ratingsDesc')}</p>
                            </div>
                            <Switch
                              checked={settings.enableRatings}
                              onCheckedChange={(checked) => updateSettings({ enableRatings: checked })}
                            />
                          </div>
                          
                          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                            <div>
                              <p className="font-medium">{t('admin.settings.downloads')}</p>
                              <p className="text-sm text-muted-foreground">{t('admin.settings.downloadsDesc')}</p>
                            </div>
                            <Switch
                              checked={settings.enableDownloads}
                              onCheckedChange={(checked) => updateSettings({ enableDownloads: checked })}
                            />
                          </div>
                          
                          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                            <div>
                              <p className="font-medium">{t('admin.settings.maintenance')}</p>
                              <p className="text-sm text-muted-foreground">{t('admin.settings.maintenanceDesc')}</p>
                            </div>
                            <Switch
                              checked={settings.maintenanceMode}
                              onCheckedChange={(checked) => updateSettings({ maintenanceMode: checked })}
                            />
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Custom CSS */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <FileText className="h-5 w-5" />
                          {t('admin.settings.customCss')}
                        </h3>
                        
                        <Textarea
                          value={settings.customCss}
                          onChange={(e) => updateSettings({ customCss: e.target.value })}
                          placeholder="/* Your CSS code */"
                          rows={6}
                          className="font-mono text-sm"
                        />
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Footer Tab */}
                <TabsContent value="footer" className="p-4 m-0">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold">{t('admin.footer.title')}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {t('admin.footer.contentHint')}
                    </p>
                  </div>

                  <div className="grid gap-4">
                    {footerPages.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <LayoutPanelLeft className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>{t('admin.footer.notFound')}</p>
                      </div>
                    ) : (
                      footerPages.map((page) => (
                        <div
                          key={page.id}
                          className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-primary" />
                            <div>
                              <p className="font-medium">{page.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {page.titleRu || page.title} • {page.key}
                              </p>
                            </div>
                            {!page.isActive && (
                              <Badge variant="secondary" className="ml-2">{t('admin.wallpapers.inactive')}</Badge>
                            )}
                          </div>
                          <Button size="sm" variant="ghost" onClick={() => openEditFooterPageDialog(page)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>
              </ScrollArea>
            </Tabs>
          </motion.div>

          {/* Upload Dialog - Redesigned */}
          <Dialog open={showUpload} onOpenChange={setShowUpload}>
            <DialogContent className="max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  {t('upload.title')}
                </DialogTitle>
              </DialogHeader>
              
              <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                <div className="space-y-5">
                  {/* Dropzone */}
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={cn(
                      'relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer',
                      isDragging 
                        ? 'border-primary bg-primary/10' 
                        : uploadFiles 
                          ? 'border-green-500 bg-green-500/10'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                    )}
                    onClick={() => document.getElementById('file-input')?.click()}
                  >
                    <input
                      id="file-input"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setUploadFiles(file);
                          setUploadTitle(file.name.replace(/\.[^/.]+$/, ''));
                        }
                      }}
                    />
                    
                    {uploadFiles ? (
                      <div className="space-y-3">
                        <div className="relative mx-auto w-32 h-32 rounded-lg overflow-hidden">
                          <img 
                            src={URL.createObjectURL(uploadFiles)} 
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-green-500/20">
                            <Check className="h-8 w-8 text-green-500" />
                          </div>
                        </div>
                        <div>
                          <p className="font-medium">{uploadFiles.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(uploadFiles.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setUploadFiles(null);
                            setUploadTitle('');
                          }}
                        >
                          {t('upload.dropzone.browse')}
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                          <FileImage className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{t('upload.dropzone')}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {t('upload.dropzone.or')} <span className="text-primary">{t('upload.dropzone.browse')}</span>
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">{t('upload.dropzone.formats')}</p>
                      </div>
                    )}
                  </div>

                  {/* Form fields in grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Title */}
                    <div className="space-y-2">
                      <Label>{t('upload.name')}</Label>
                      <Input
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                        placeholder={t('upload.namePlaceholder')}
                      />
                    </div>
                    
                    {/* Category */}
                    <div className="space-y-2">
                      <Label>{t('upload.category')}</Label>
                      <Select value={uploadCategory} onValueChange={setUploadCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('upload.categoryPlaceholder')} />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Type */}
                    <div className="space-y-2">
                      <Label>{t('upload.type')}</Label>
                      <Select value={uploadType} onValueChange={(v) => setUploadType(v as 'DESKTOP' | 'MOBILE' | 'BOTH')}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DESKTOP">{t('upload.typeDesktop')}</SelectItem>
                          <SelectItem value="MOBILE">{t('upload.typeMobile')}</SelectItem>
                          <SelectItem value="BOTH">{t('upload.typeBoth')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* NSFW */}
                    <div className="space-y-2">
                      <Label className="opacity-0">{t('upload.nsfw')}</Label>
                      <div className="flex items-center gap-3 h-10 px-3 rounded-lg border border-border bg-muted/30">
                        <Switch
                          id="nsfw-upload"
                          checked={uploadNsfw}
                          onCheckedChange={setUploadNsfw}
                        />
                        <Label htmlFor="nsfw-upload" className="cursor-pointer font-normal">
                          {t('upload.nsfw')}
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="space-y-2">
                    <Label>{t('upload.tags')}</Label>
                    <div className="flex flex-wrap gap-1.5 p-3 border rounded-lg bg-muted/20 min-h-[80px] max-h-[150px] overflow-y-auto">
                      {tags.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('upload.tagsPlaceholder')}</p>
                      ) : (
                        tags.map((tag) => (
                          <Badge
                            key={tag.id}
                            variant={uploadTagIds.includes(tag.id) ? 'default' : 'outline'}
                            className={cn(
                              'cursor-pointer transition-all select-none',
                              uploadTagIds.includes(tag.id) 
                                ? 'bg-primary text-primary-foreground' 
                                : 'hover:bg-primary/20',
                              tag.isNsfw && !uploadTagIds.includes(tag.id) && 'border-destructive/50'
                            )}
                            onClick={() => {
                              if (uploadTagIds.includes(tag.id)) {
                                setUploadTagIds(uploadTagIds.filter(id => id !== tag.id));
                              } else {
                                setUploadTagIds([...uploadTagIds, tag.id]);
                              }
                            }}
                          >
                            {tag.name}
                            {tag.isNsfw && <span className="ml-1 text-[10px]">18+</span>}
                            {uploadTagIds.includes(tag.id) && <Check className="h-3 w-3 ml-1" />}
                          </Badge>
                        ))
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{t('upload.tagsHint')}</p>
                  </div>
                </div>
              </div>
              
              <DialogFooter className="mt-4 pt-4 border-t">
                <Button variant="outline" onClick={() => setShowUpload(false)}>
                  {t('upload.cancel')}
                </Button>
                <Button onClick={handleUpload} disabled={saving || !uploadFiles}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      {t('upload.uploading')}
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      {t('upload.submit')}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Wallpaper Dialog */}
          <Dialog open={showEditWallpaper} onOpenChange={setShowEditWallpaper}>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{t('edit.title')}</DialogTitle>
              </DialogHeader>
              {editingWallpaper && (
                <div className="space-y-4">
                  {/* Preview */}
                  <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                    <img
                      src={`/wallpapers/${editingWallpaper.filePath}`}
                      alt={editingWallpaper.title}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  
                  {/* Info */}
                  <div className="flex gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">{editingWallpaper.width}x{editingWallpaper.height}</Badge>
                    <Badge variant="secondary">{editingWallpaper.type}</Badge>
                    <Badge variant="secondary">{(editingWallpaper.fileSize / 1024 / 1024).toFixed(2)} MB</Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('edit.name')}</Label>
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('edit.description')}</Label>
                    <Textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      rows={2}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('edit.category')}</Label>
                    <Select value={editCategory} onValueChange={setEditCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('upload.categoryPlaceholder')} />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('edit.type')}</Label>
                    <Select value={editType} onValueChange={(v) => setEditType(v as 'DESKTOP' | 'MOBILE' | 'BOTH')}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DESKTOP">{t('upload.typeDesktop')}</SelectItem>
                        <SelectItem value="MOBILE">{t('upload.typeMobile')}</SelectItem>
                        <SelectItem value="BOTH">{t('upload.typeBoth')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('edit.tags')}</Label>
                    <div className="flex flex-wrap gap-1 p-2 border rounded-lg min-h-[60px] max-h-[120px] overflow-y-auto bg-muted/20">
                      {tags.map((tag) => (
                        <Badge
                          key={tag.id}
                          variant={editTagIds.includes(tag.id) ? 'default' : 'outline'}
                          className={cn(
                            'cursor-pointer transition-all',
                            editTagIds.includes(tag.id) && 'bg-primary text-primary-foreground'
                          )}
                          onClick={() => {
                            if (editTagIds.includes(tag.id)) {
                              setEditTagIds(editTagIds.filter(id => id !== tag.id));
                            } else {
                              setEditTagIds([...editTagIds, tag.id]);
                            }
                          }}
                        >
                          {tag.name}
                          {editTagIds.includes(tag.id) && <Check className="h-3 w-3 ml-1" />}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">{t('upload.tagsHint')}</p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={editNsfw}
                        onCheckedChange={setEditNsfw}
                      />
                      <Label>{t('edit.nsfw')}</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={editActive}
                        onCheckedChange={setEditActive}
                      />
                      <Label>{t('edit.active')}</Label>
                    </div>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowEditWallpaper(false)}>
                  {t('edit.cancel')}
                </Button>
                <Button onClick={handleSaveEdit} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {t('edit.save')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* New Category Dialog */}
          <Dialog open={showNewCategory} onOpenChange={setShowNewCategory}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{t('admin.categories.title')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('admin.categories.name')}</Label>
                  <Input
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      setNewCategorySlug(generateSlug(e.target.value));
                    }}
                    placeholder={t('admin.categories.namePlaceholder')}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>{t('admin.categories.slug')}</Label>
                  <Input
                    value={newCategorySlug}
                    onChange={(e) => setNewCategorySlug(e.target.value)}
                    placeholder={t('admin.categories.slugPlaceholder')}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    checked={newCategoryNsfw}
                    onCheckedChange={setNewCategoryNsfw}
                  />
                  <Label>{t('admin.categories.nsfw')}</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowNewCategory(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleCreateCategory} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {t('admin.categories.create')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* New Tag Dialog */}
          <Dialog open={showNewTag} onOpenChange={setShowNewTag}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{t('admin.tags.title')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('admin.tags.name')}</Label>
                  <Input
                    value={newTagName}
                    onChange={(e) => {
                      setNewTagName(e.target.value);
                      setNewTagSlug(generateSlug(e.target.value));
                    }}
                    placeholder={t('admin.tags.namePlaceholder')}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>{t('admin.tags.slug')}</Label>
                  <Input
                    value={newTagSlug}
                    onChange={(e) => setNewTagSlug(e.target.value)}
                    placeholder={t('admin.tags.slugPlaceholder')}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    checked={newTagNsfw}
                    onCheckedChange={setNewTagNsfw}
                  />
                  <Label>{t('admin.tags.nsfw')}</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowNewTag(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleCreateTag} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {t('admin.tags.create')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Category Dialog */}
          <Dialog open={showEditCategory} onOpenChange={setShowEditCategory}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{t('admin.categories.edit')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('admin.categories.name')}</Label>
                  <Input
                    value={editCategoryName}
                    onChange={(e) => setEditCategoryName(e.target.value)}
                    placeholder={t('admin.categories.namePlaceholder')}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>{t('admin.categories.slug')}</Label>
                  <Input
                    value={editCategorySlug}
                    onChange={(e) => setEditCategorySlug(e.target.value)}
                    placeholder={t('admin.categories.slugPlaceholder')}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editCategoryNsfw}
                    onCheckedChange={setEditCategoryNsfw}
                  />
                  <Label>{t('admin.categories.nsfw')}</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowEditCategory(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleSaveCategoryEdit} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {t('common.save')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Tag Dialog */}
          <Dialog open={showEditTag} onOpenChange={setShowEditTag}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{t('admin.tags.edit')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('admin.tags.name')}</Label>
                  <Input
                    value={editTagName}
                    onChange={(e) => setEditTagName(e.target.value)}
                    placeholder={t('admin.tags.namePlaceholder')}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>{t('admin.tags.slug')}</Label>
                  <Input
                    value={editTagSlug}
                    onChange={(e) => setEditTagSlug(e.target.value)}
                    placeholder={t('admin.tags.slugPlaceholder')}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editTagNsfw}
                    onCheckedChange={setEditTagNsfw}
                  />
                  <Label>{t('admin.tags.nsfw')}</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowEditTag(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleSaveTagEdit} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {t('common.save')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Footer Page Dialog */}
          <Dialog open={showEditFooterPage} onOpenChange={setShowEditFooterPage}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{t('admin.footer.edit')}: {editingFooterPage?.key}</DialogTitle>
              </DialogHeader>
              {editingFooterPage && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t('admin.footer.titleEn')}</Label>
                      <Input
                        value={editFooterTitle}
                        onChange={(e) => setEditFooterTitle(e.target.value)}
                        placeholder={t('admin.footer.titleEn')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t('admin.footer.titleRu')}</Label>
                      <Input
                        value={editFooterTitleRu}
                        onChange={(e) => setEditFooterTitleRu(e.target.value)}
                        placeholder={t('admin.footer.titleRu')}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('admin.footer.contentEn')}</Label>
                    <Textarea
                      value={editFooterContent}
                      onChange={(e) => setEditFooterContent(e.target.value)}
                      placeholder={t('admin.footer.contentHint')}
                      rows={6}
                      className="font-mono text-sm"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('admin.footer.contentRu')}</Label>
                    <Textarea
                      value={editFooterContentRu}
                      onChange={(e) => setEditFooterContentRu(e.target.value)}
                      placeholder={t('admin.footer.contentHint')}
                      rows={6}
                      className="font-mono text-sm"
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={editFooterActive}
                      onCheckedChange={setEditFooterActive}
                    />
                    <Label>{t('admin.footer.active')}</Label>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowEditFooterPage(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleSaveFooterPageEdit} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {t('common.save')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Bulk Upload Dialog */}
          <Dialog open={showBulkUpload} onOpenChange={setShowBulkUpload}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Images className="h-5 w-5" />
                  {t('bulk.title')}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Dropzone */}
                <div
                  className={cn(
                    "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                    bulkIsDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  )}
                  onDrop={handleBulkDrop}
                  onDragOver={handleBulkDragOver}
                  onDragLeave={handleBulkDragLeave}
                >
                  <Images className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">{t('bulk.dropzone')}</p>
                  <p className="text-xs text-muted-foreground mb-3">{t('bulk.dropzoneOr')}</p>
                  <Label className="cursor-pointer">
                    <Input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={handleBulkFileChange}
                    />
                    <Button variant="outline" size="sm" asChild>
                      <span>{t('bulk.browse')}</span>
                    </Button>
                  </Label>
                  <p className="text-xs text-muted-foreground mt-3">{t('bulk.formats')}</p>
                </div>

                {/* Selected files */}
                {bulkFiles.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">
                        {bulkFiles.length} {t('bulk.selected')}
                      </Label>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setBulkFiles([])}
                        className="text-xs"
                      >
                        {t('admin.wallpapers.resetFilters')}
                      </Button>
                    </div>
                    <div className="max-h-40 overflow-y-auto border rounded-lg divide-y">
                      {bulkFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between px-3 py-2 text-sm">
                          <span className="truncate flex-1">{file.name}</span>
                          <span className="text-xs text-muted-foreground mr-2">
                            {(file.size / 1024 / 1024).toFixed(1)} MB
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => removeBulkFile(index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Generate names toggle */}
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <Label className="text-sm font-medium">{t('bulk.generateNames')}</Label>
                    <p className="text-xs text-muted-foreground">{t('bulk.generateNamesHint')}</p>
                  </div>
                  <Switch
                    checked={bulkGenerateNames}
                    onCheckedChange={setBulkGenerateNames}
                  />
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label>{t('bulk.category')} *</Label>
                  <Select value={bulkCategory} onValueChange={setBulkCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('bulk.categoryPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Type */}
                <div className="space-y-2">
                  <Label>{t('bulk.type')}</Label>
                  <Select value={bulkType} onValueChange={(v) => setBulkType(v as 'DESKTOP' | 'MOBILE' | 'BOTH')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DESKTOP">{t('bulk.typeDesktop')}</SelectItem>
                      <SelectItem value="MOBILE">{t('bulk.typeMobile')}</SelectItem>
                      <SelectItem value="BOTH">{t('bulk.typeBoth')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Tags */}
                <div className="space-y-2">
                  <Label>{t('bulk.tags')}</Label>
                  <div className="flex flex-wrap gap-1">
                    {tags.map((tag) => (
                      <Badge
                        key={tag.id}
                        variant={bulkTagIds.includes(tag.id) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => {
                          setBulkTagIds(prev => 
                            prev.includes(tag.id) 
                              ? prev.filter(id => id !== tag.id)
                              : [...prev, tag.id]
                          );
                        }}
                      >
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* NSFW */}
                <div className="flex items-center gap-2">
                  <Switch
                    checked={bulkNsfw}
                    onCheckedChange={setBulkNsfw}
                  />
                  <Label>{t('bulk.nsfw')}</Label>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowBulkUpload(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={handleBulkUpload} disabled={saving || bulkFiles.length === 0}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {saving ? t('bulk.uploading') : t('bulk.upload')} ({bulkFiles.length})
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </AnimatePresence>
  );
}

export default AdminPanel;
