// Internationalization system
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Locale = 'ru' | 'en';

export const translations = {
  ru: {
    // Navigation
    'nav.home': 'Главная',
    'nav.wallpapers': 'Обои',
    'nav.tags': 'Теги',
    'nav.categories': 'Категории',
    'nav.random': 'Случайные',
    
    // Header
    'header.admin': 'Админ',
    'header.adminPanel': 'Панель управления',
    'header.logout': 'Выйти',
    'header.login': 'Вход для админа',
    'header.contentFilter': 'Фильтр контента',
    
    // Hero
    'hero.title': 'PC Wallpaper Forge',
    'hero.wallpapers': 'обоев',
    'hero.categories': 'категорий',
    'hero.tags': 'тегов',
    'hero.search': 'Поиск обоев...',
    'hero.searchBtn': 'Найти',
    
    // Tabs
    'tabs.all': 'Все',
    'tabs.new': 'Новые',
    'tabs.popular': 'Популярные',
    
    // Filter
    'filter.allTypes': 'Все типы',
    'filter.desktop': 'Для ПК',
    'filter.mobile': 'Для телефонов',
    'filter.both': 'Универсальные',
    'filter.allCategories': 'Все категории',
    'filter.sortBy': 'Сортировка',
    'filter.sort.date': 'По дате',
    'filter.sort.rating': 'По рейтингу',
    'filter.sort.downloads': 'По загрузкам',
    'filter.sort.views': 'По просмотрам',
    'filter.reset': 'Сбросить',
    
    // Empty state
    'empty.title': 'Обои не найдены',
    'empty.description': 'Попробуйте изменить фильтры или поисковый запрос',
    'empty.resetBtn': 'Сбросить фильтры',
    
    // Statistics
    'stats.views': 'Просмотров',
    'stats.downloads': 'Загрузок',
    'stats.rating': 'Рейтинг',
    'stats.collection': 'В коллекции',
    
    // Wallpaper card
    'wallpaper.download': 'Скачать',
    'wallpaper.views': 'просмотров',
    'wallpaper.downloads': 'загрузок',
    'wallpaper.dimensions': 'Размер',
    'wallpaper.type': 'Тип',
    'wallpaper.newBadge': 'Новое',
    'wallpaper.popularBadge': 'Популярное',
    'wallpaper.nsfw': '18+',
    'wallpaper.open': 'Открыть',
    
    // Preview modal
    'preview.download': 'Скачать',
    'preview.info': 'Информация',
    'preview.close': 'Закрыть',
    'preview.filename': 'Файл',
    'preview.size': 'Размер файла',
    'preview.dimensions': 'Размеры',
    'preview.category': 'Категория',
    'preview.tags': 'Теги',
    'preview.author': 'Автор',
    'preview.source': 'Источник',
    'preview.uploaded': 'Загружено',
    'preview.rate': 'Оценить',
    'preview.rating': 'Рейтинг',
    
    // Admin panel
    'admin.title': 'Панель управления',
    'admin.subtitle': 'Управление контентом и настройками',
    'admin.refresh': 'Обновить',
    'admin.tab.wallpapers': 'Обои',
    'admin.tab.categories': 'Категории',
    'admin.tab.tags': 'Теги',
    'admin.tab.settings': 'Настройки',
    
    // Admin wallpapers
    'admin.wallpapers.search': 'Поиск по названию...',
    'admin.wallpapers.allCategories': 'Все категории',
    'admin.wallpapers.allTypes': 'Все типы',
    'admin.wallpapers.allStatus': 'Все',
    'admin.wallpapers.active': 'Активные',
    'admin.wallpapers.inactive': 'Скрытые',
    'admin.wallpapers.page': 'Страница',
    'admin.wallpapers.of': 'из',
    'admin.wallpapers.total': 'обоев',
    'admin.wallpapers.resetFilters': 'Сбросить',
    'admin.wallpapers.recalculateSizes': 'Размеры',
    'admin.wallpapers.upload': 'Загрузить',
    'admin.wallpapers.empty': 'Обои не найдены',
    
    // Upload dialog
    'upload.title': 'Загрузить обои',
    'upload.dropzone': 'Перетащите изображение сюда',
    'upload.dropzone.or': 'или',
    'upload.dropzone.browse': 'Выберите файл',
    'upload.dropzone.formats': 'PNG, JPG, WebP, GIF до 50MB',
    'upload.name': 'Название',
    'upload.namePlaceholder': 'Название обоев',
    'upload.category': 'Категория',
    'upload.categoryPlaceholder': 'Выберите категорию',
    'upload.type': 'Тип',
    'upload.typeDesktop': 'Для ПК',
    'upload.typeMobile': 'Для телефонов',
    'upload.typeBoth': 'Универсальные',
    'upload.tags': 'Теги',
    'upload.tagsPlaceholder': 'Выберите теги',
    'upload.tagsHint': 'Нажмите на тег для добавления/удаления',
    'upload.nsfw': 'NSFW контент',
    'upload.cancel': 'Отмена',
    'upload.submit': 'Загрузить',
    'upload.uploading': 'Загрузка...',
    'upload.success': 'Обои загружены',
    'upload.error': 'Ошибка загрузки',
    'upload.selectFile': 'Выберите файл',
    
    // Edit dialog
    'edit.title': 'Редактировать обои',
    'edit.name': 'Название',
    'edit.description': 'Описание',
    'edit.category': 'Категория',
    'edit.type': 'Тип',
    'edit.tags': 'Теги',
    'edit.nsfw': 'NSFW',
    'edit.active': 'Активен',
    'edit.cancel': 'Отмена',
    'edit.save': 'Сохранить',
    'edit.saving': 'Сохранение...',
    'edit.success': 'Обои обновлены',
    'edit.error': 'Ошибка сохранения',
    
    // Admin categories
    'admin.categories.title': 'Категории',
    'admin.categories.add': 'Добавить',
    'admin.categories.edit': 'Редактировать категорию',
    'admin.categories.name': 'Название',
    'admin.categories.namePlaceholder': 'Название категории',
    'admin.categories.slug': 'Slug',
    'admin.categories.slugPlaceholder': 'category-slug',
    'admin.categories.nsfw': 'NSFW категория',
    'admin.categories.create': 'Создать',
    'admin.categories.created': 'Категория создана',
    'admin.categories.updated': 'Категория обновлена',
    'admin.categories.delete': 'Удалить эту категорию?',
    'admin.categories.deleted': 'Категория удалена',
    
    // Admin tags
    'admin.tags.title': 'Теги',
    'admin.tags.add': 'Добавить',
    'admin.tags.edit': 'Редактировать тег',
    'admin.tags.name': 'Название',
    'admin.tags.namePlaceholder': 'Название тега',
    'admin.tags.slug': 'Slug',
    'admin.tags.slugPlaceholder': 'tag-slug',
    'admin.tags.nsfw': 'NSFW тег',
    'admin.tags.create': 'Создать',
    'admin.tags.created': 'Тег создан',
    'admin.tags.updated': 'Тег обновлен',
    'admin.tags.delete': 'Удалить этот тег?',
    'admin.tags.deleted': 'Тег удален',
    
    // Admin footer pages
    'admin.tab.footer': 'Футер',
    'admin.footer.title': 'Страницы футера',
    'admin.footer.edit': 'Редактировать',
    'admin.footer.key': 'Ключ',
    'admin.footer.titleEn': 'Название (EN)',
    'admin.footer.titleRu': 'Название (RU)',
    'admin.footer.contentEn': 'Содержимое (EN)',
    'admin.footer.contentRu': 'Содержимое (RU)',
    'admin.footer.contentHint': 'Поддерживается HTML-разметка',
    'admin.footer.active': 'Активна',
    'admin.footer.order': 'Порядок',
    'admin.footer.about': 'О нас',
    'admin.footer.contact': 'Контакты',
    'admin.footer.privacy': 'Политика конфиденциальности',
    'admin.footer.terms': 'Условия использования',
    'admin.footer.saved': 'Страница сохранена',
    'admin.footer.error': 'Ошибка сохранения',
    'admin.footer.notFound': 'Страница не найдена',
    
    // Admin settings
    'admin.settings.siteInfo': 'Информация о сайте',
    'admin.settings.siteName': 'Название сайта',
    'admin.settings.siteDescription': 'Описание сайта',
    'admin.settings.footerText': 'Текст в футере',
    'admin.settings.defaultTheme': 'Тема по умолчанию',
    'admin.settings.features': 'Функции',
    'admin.settings.showNsfwDefault': 'Показывать NSFW по умолчанию',
    'admin.settings.showNsfwDefaultDesc': 'Включить отображение контента 18+',
    'admin.settings.ratings': 'Рейтинги',
    'admin.settings.ratingsDesc': 'Разрешить оценку обоев',
    'admin.settings.downloads': 'Скачивания',
    'admin.settings.downloadsDesc': 'Разрешить скачивание обоев',
    'admin.settings.maintenance': 'Режим обслуживания',
    'admin.settings.maintenanceDesc': 'Сайт будет недоступен для посетителей',
    'admin.settings.customCss': 'Произвольный CSS',
    'admin.settings.saved': 'Настройки сохранены',
    
    // Login
    'login.title': 'Вход для администратора',
    'login.username': 'Имя пользователя',
    'login.password': 'Пароль',
    'login.submit': 'Войти',
    'login.logging': 'Вход...',
    'login.error': 'Неверные учетные данные',
    'login.success': 'Вход выполнен',
    'login.logout': 'Вы вышли из системы',
    'login.logoutError': 'Ошибка при выходе',
    
    // Footer
    'footer.quickLinks': 'Быстрые ссылки',
    'footer.support': 'Поддержка',
    'footer.about': 'О нас',
    'footer.contact': 'Контакты',
    'footer.privacy': 'Политика конфиденциальности',
    'footer.terms': 'Условия использования',
    'footer.copyright': 'Все права защищены',
    'footer.madeWith': 'Сделано с',
    'footer.forEnthusiasts': 'для любителей обоев',
    
    // Common
    'common.loading': 'Загрузка...',
    'common.error': 'Ошибка',
    'common.success': 'Успешно',
    'common.cancel': 'Отмена',
    'common.save': 'Сохранить',
    'common.delete': 'Удалить',
    'common.edit': 'Редактировать',
    'common.create': 'Создать',
    'common.confirm': 'Подтвердить',
    'common.yes': 'Да',
    'common.no': 'Нет',
    'common.all': 'Все',
    'common.prev': 'Назад',
    'common.next': 'Вперёд',
    
    // Errors
    'error.fetchWallpapers': 'Ошибка загрузки обоев',
    'error.fetchCategories': 'Ошибка загрузки категорий',
    'error.fetchTags': 'Ошибка загрузки тегов',
    'error.fillAllFields': 'Заполните все поля',
    'error.createError': 'Ошибка создания',
    'error.deleteError': 'Ошибка удаления',
    'error.saveError': 'Ошибка сохранения',
    
    // Recalculate
    'recalculate.title': 'Пересчитать размеры всех изображений?',
    'recalculate.success': 'Обновлено',
    'recalculate.of': 'из',
    'recalculate.images': 'изображений',
    'recalculate.error': 'Ошибка пересчёта размеров',
    
    // Bulk upload
    'bulk.title': 'Массовая загрузка',
    'bulk.selectFiles': 'Выберите файлы',
    'bulk.dropzone': 'Перетащите изображения сюда',
    'bulk.dropzoneOr': 'или',
    'bulk.browse': 'Выберите файлы',
    'bulk.formats': 'PNG, JPG, WebP, GIF до 50MB каждый',
    'bulk.selected': 'выбрано файлов',
    'bulk.generateNames': 'Генерировать названия',
    'bulk.generateNamesHint': 'Автоматически генерировать красивые названия',
    'bulk.category': 'Категория',
    'bulk.categoryPlaceholder': 'Выберите категорию',
    'bulk.type': 'Тип',
    'bulk.typeDesktop': 'Для ПК',
    'bulk.typeMobile': 'Для телефонов',
    'bulk.typeBoth': 'Универсальные',
    'bulk.tags': 'Теги',
    'bulk.tagsPlaceholder': 'Выберите теги',
    'bulk.nsfw': 'NSFW контент',
    'bulk.uploading': 'Загрузка...',
    'bulk.upload': 'Загрузить',
    'bulk.success': 'Загружено',
    'bulk.failed': 'ошибок',
    'bulk.error': 'Ошибка загрузки',
    'bulk.noFiles': 'Выберите файлы',
    'bulk.noCategory': 'Выберите категорию',
  },
  
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.wallpapers': 'Wallpapers',
    'nav.tags': 'Tags',
    'nav.categories': 'Categories',
    'nav.random': 'Random',
    
    // Header
    'header.admin': 'Admin',
    'header.adminPanel': 'Control Panel',
    'header.logout': 'Logout',
    'header.login': 'Admin Login',
    'header.contentFilter': 'Content filter',
    
    // Hero
    'hero.title': 'PC Wallpaper Forge',
    'hero.wallpapers': 'wallpapers',
    'hero.categories': 'categories',
    'hero.tags': 'tags',
    'hero.search': 'Search wallpapers...',
    'hero.searchBtn': 'Search',
    
    // Tabs
    'tabs.all': 'All',
    'tabs.new': 'New',
    'tabs.popular': 'Popular',
    
    // Filter
    'filter.allTypes': 'All types',
    'filter.desktop': 'Desktop',
    'filter.mobile': 'Mobile',
    'filter.both': 'Universal',
    'filter.allCategories': 'All categories',
    'filter.sortBy': 'Sort by',
    'filter.sort.date': 'By date',
    'filter.sort.rating': 'By rating',
    'filter.sort.downloads': 'By downloads',
    'filter.sort.views': 'By views',
    'filter.reset': 'Reset',
    
    // Empty state
    'empty.title': 'No wallpapers found',
    'empty.description': 'Try changing filters or search query',
    'empty.resetBtn': 'Reset filters',
    
    // Statistics
    'stats.views': 'Views',
    'stats.downloads': 'Downloads',
    'stats.rating': 'Rating',
    'stats.collection': 'In collection',
    
    // Wallpaper card
    'wallpaper.download': 'Download',
    'wallpaper.views': 'views',
    'wallpaper.downloads': 'downloads',
    'wallpaper.dimensions': 'Size',
    'wallpaper.type': 'Type',
    'wallpaper.newBadge': 'New',
    'wallpaper.popularBadge': 'Popular',
    'wallpaper.nsfw': '18+',
    'wallpaper.open': 'Open',
    
    // Preview modal
    'preview.download': 'Download',
    'preview.info': 'Information',
    'preview.close': 'Close',
    'preview.filename': 'File',
    'preview.size': 'File size',
    'preview.dimensions': 'Dimensions',
    'preview.category': 'Category',
    'preview.tags': 'Tags',
    'preview.author': 'Author',
    'preview.source': 'Source',
    'preview.uploaded': 'Uploaded',
    'preview.rate': 'Rate',
    'preview.rating': 'Rating',
    
    // Admin panel
    'admin.title': 'Control Panel',
    'admin.subtitle': 'Content and settings management',
    'admin.refresh': 'Refresh',
    'admin.tab.wallpapers': 'Wallpapers',
    'admin.tab.categories': 'Categories',
    'admin.tab.tags': 'Tags',
    'admin.tab.settings': 'Settings',
    
    // Admin wallpapers
    'admin.wallpapers.search': 'Search by name...',
    'admin.wallpapers.allCategories': 'All categories',
    'admin.wallpapers.allTypes': 'All types',
    'admin.wallpapers.allStatus': 'All',
    'admin.wallpapers.active': 'Active',
    'admin.wallpapers.inactive': 'Hidden',
    'admin.wallpapers.page': 'Page',
    'admin.wallpapers.of': 'of',
    'admin.wallpapers.total': 'wallpapers',
    'admin.wallpapers.resetFilters': 'Reset',
    'admin.wallpapers.recalculateSizes': 'Sizes',
    'admin.wallpapers.upload': 'Upload',
    'admin.wallpapers.empty': 'No wallpapers found',
    
    // Upload dialog
    'upload.title': 'Upload Wallpaper',
    'upload.dropzone': 'Drag and drop image here',
    'upload.dropzone.or': 'or',
    'upload.dropzone.browse': 'Browse file',
    'upload.dropzone.formats': 'PNG, JPG, WebP, GIF up to 50MB',
    'upload.name': 'Title',
    'upload.namePlaceholder': 'Wallpaper title',
    'upload.category': 'Category',
    'upload.categoryPlaceholder': 'Select category',
    'upload.type': 'Type',
    'upload.typeDesktop': 'Desktop',
    'upload.typeMobile': 'Mobile',
    'upload.typeBoth': 'Universal',
    'upload.tags': 'Tags',
    'upload.tagsPlaceholder': 'Select tags',
    'upload.tagsHint': 'Click on tag to add/remove',
    'upload.nsfw': 'NSFW content',
    'upload.cancel': 'Cancel',
    'upload.submit': 'Upload',
    'upload.uploading': 'Uploading...',
    'upload.success': 'Wallpaper uploaded',
    'upload.error': 'Upload error',
    'upload.selectFile': 'Select a file',
    
    // Edit dialog
    'edit.title': 'Edit Wallpaper',
    'edit.name': 'Title',
    'edit.description': 'Description',
    'edit.category': 'Category',
    'edit.type': 'Type',
    'edit.tags': 'Tags',
    'edit.nsfw': 'NSFW',
    'edit.active': 'Active',
    'edit.cancel': 'Cancel',
    'edit.save': 'Save',
    'edit.saving': 'Saving...',
    'edit.success': 'Wallpaper updated',
    'edit.error': 'Save error',
    
    // Admin categories
    'admin.categories.title': 'Categories',
    'admin.categories.add': 'Add',
    'admin.categories.edit': 'Edit Category',
    'admin.categories.name': 'Name',
    'admin.categories.namePlaceholder': 'Category name',
    'admin.categories.slug': 'Slug',
    'admin.categories.slugPlaceholder': 'category-slug',
    'admin.categories.nsfw': 'NSFW category',
    'admin.categories.create': 'Create',
    'admin.categories.created': 'Category created',
    'admin.categories.updated': 'Category updated',
    'admin.categories.delete': 'Delete this category?',
    'admin.categories.deleted': 'Category deleted',
    
    // Admin tags
    'admin.tags.title': 'Tags',
    'admin.tags.add': 'Add',
    'admin.tags.edit': 'Edit Tag',
    'admin.tags.name': 'Name',
    'admin.tags.namePlaceholder': 'Tag name',
    'admin.tags.slug': 'Slug',
    'admin.tags.slugPlaceholder': 'tag-slug',
    'admin.tags.nsfw': 'NSFW tag',
    'admin.tags.create': 'Create',
    'admin.tags.created': 'Tag created',
    'admin.tags.updated': 'Tag updated',
    'admin.tags.delete': 'Delete this tag?',
    'admin.tags.deleted': 'Tag deleted',
    
    // Admin settings
    'admin.settings.siteInfo': 'Site Information',
    'admin.settings.siteName': 'Site name',
    'admin.settings.siteDescription': 'Site description',
    'admin.settings.footerText': 'Footer text',
    'admin.settings.defaultTheme': 'Default theme',
    'admin.settings.features': 'Features',
    'admin.settings.showNsfwDefault': 'Show NSFW by default',
    'admin.settings.showNsfwDefaultDesc': 'Enable 18+ content display',
    'admin.settings.ratings': 'Ratings',
    'admin.settings.ratingsDesc': 'Allow wallpaper ratings',
    'admin.settings.downloads': 'Downloads',
    'admin.settings.downloadsDesc': 'Allow wallpaper downloads',
    'admin.settings.maintenance': 'Maintenance mode',
    'admin.settings.maintenanceDesc': 'Site will be unavailable to visitors',
    'admin.settings.customCss': 'Custom CSS',
    'admin.settings.saved': 'Settings saved',
    
    // Login
    'login.title': 'Admin Login',
    'login.username': 'Username',
    'login.password': 'Password',
    'login.submit': 'Login',
    'login.logging': 'Logging in...',
    'login.error': 'Invalid credentials',
    'login.success': 'Login successful',
    'login.logout': 'Logged out successfully',
    'login.logoutError': 'Logout error',
    
    // Footer
    'footer.quickLinks': 'Quick Links',
    'footer.support': 'Support',
    'footer.about': 'About Us',
    'footer.contact': 'Contact',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.copyright': 'All rights reserved',
    'footer.madeWith': 'Made with',
    'footer.forEnthusiasts': 'for wallpaper enthusiasts',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.create': 'Create',
    'common.confirm': 'Confirm',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.all': 'All',
    'common.prev': 'Prev',
    'common.next': 'Next',
    
    // Errors
    'error.fetchWallpapers': 'Error loading wallpapers',
    'error.fetchCategories': 'Error loading categories',
    'error.fetchTags': 'Error loading tags',
    'error.fillAllFields': 'Fill all fields',
    'error.createError': 'Creation error',
    'error.deleteError': 'Deletion error',
    'error.saveError': 'Save error',
    
    // Recalculate
    'recalculate.title': 'Recalculate all image dimensions?',
    'recalculate.success': 'Updated',
    'recalculate.of': 'of',
    'recalculate.images': 'images',
    'recalculate.error': 'Error recalculating dimensions',
    
    // Admin footer pages
    'admin.tab.footer': 'Footer',
    'admin.footer.title': 'Footer Pages',
    'admin.footer.edit': 'Edit',
    'admin.footer.key': 'Key',
    'admin.footer.titleEn': 'Title (EN)',
    'admin.footer.titleRu': 'Title (RU)',
    'admin.footer.contentEn': 'Content (EN)',
    'admin.footer.contentRu': 'Content (RU)',
    'admin.footer.contentHint': 'HTML markup is supported',
    'admin.footer.active': 'Active',
    'admin.footer.order': 'Order',
    'admin.footer.about': 'About Us',
    'admin.footer.contact': 'Contact',
    'admin.footer.privacy': 'Privacy Policy',
    'admin.footer.terms': 'Terms of Service',
    'admin.footer.saved': 'Page saved',
    'admin.footer.error': 'Error saving page',
    'admin.footer.notFound': 'Page not found',
    
    // Bulk upload
    'bulk.title': 'Bulk Upload',
    'bulk.selectFiles': 'Select files',
    'bulk.dropzone': 'Drag and drop images here',
    'bulk.dropzoneOr': 'or',
    'bulk.browse': 'Browse files',
    'bulk.formats': 'PNG, JPG, WebP, GIF up to 50MB each',
    'bulk.selected': 'files selected',
    'bulk.generateNames': 'Generate names',
    'bulk.generateNamesHint': 'Automatically generate beautiful names',
    'bulk.category': 'Category',
    'bulk.categoryPlaceholder': 'Select category',
    'bulk.type': 'Type',
    'bulk.typeDesktop': 'Desktop',
    'bulk.typeMobile': 'Mobile',
    'bulk.typeBoth': 'Universal',
    'bulk.tags': 'Tags',
    'bulk.tagsPlaceholder': 'Select tags',
    'bulk.nsfw': 'NSFW content',
    'bulk.uploading': 'Uploading...',
    'bulk.upload': 'Upload',
    'bulk.success': 'Uploaded',
    'bulk.failed': 'failed',
    'bulk.error': 'Upload error',
    'bulk.noFiles': 'Select files',
    'bulk.noCategory': 'Select category',
  }
} as const;

export type TranslationKey = keyof typeof translations.ru;

interface I18nState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      locale: 'ru',
      setLocale: (locale) => set({ locale }),
      t: (key, params) => {
        const locale = get().locale;
        let text = translations[locale][key] || key;
        
        if (params) {
          Object.entries(params).forEach(([k, v]) => {
            text = text.replace(`{${k}}`, String(v));
          });
        }
        
        return text;
      },
    }),
    {
      name: 'locale-storage',
    }
  )
);

// Hook for translations only (shorter syntax)
export function useTranslation() {
  const { t, locale, setLocale } = useI18n();
  return { t, locale, setLocale };
}
