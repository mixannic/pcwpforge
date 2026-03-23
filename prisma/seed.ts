// Seed script for demo data
import { db } from '../src/lib/db';
import { initializeDefaultAdmin } from '../src/lib/auth';
import { initializeSettings, initializeThemes } from '../src/lib/settings';

async function main() {
  console.log('🌱 Seeding database...');

  // Initialize default admin
  await initializeDefaultAdmin();
  console.log('✅ Admin initialized');

  // Initialize settings
  await initializeSettings();
  console.log('✅ Settings initialized');

  // Initialize themes
  await initializeThemes();
  console.log('✅ Themes initialized');

  // Create root categories (upsert to handle existing data)
  const desktopCategory = await db.category.upsert({
    where: { slug: 'desktop' },
    update: {},
    create: {
      name: 'Десктопные',
      slug: 'desktop',
      description: 'Обои для ПК и мониторов',
      order: 1,
    },
  });

  const mobileCategory = await db.category.upsert({
    where: { slug: 'mobile' },
    update: {},
    create: {
      name: 'Мобильные',
      slug: 'mobile',
      description: 'Обои для смартфонов и планшетов',
      order: 2,
    },
  });

  console.log('✅ Root categories created');

  // Create subcategories for desktop (upsert)
  await Promise.all([
    db.category.upsert({
      where: { slug: 'desktop-abstract' },
      update: {},
      create: {
        name: 'Абстракция',
        slug: 'desktop-abstract',
        description: 'Абстрактные и сюрреалистические обои',
        parentId: desktopCategory.id,
        order: 1,
      },
    }),
    db.category.upsert({
      where: { slug: 'desktop-nature' },
      update: {},
      create: {
        name: 'Природа',
        slug: 'desktop-nature',
        description: 'Пейзажи, горы, леса, океаны',
        parentId: desktopCategory.id,
        order: 2,
      },
    }),
    db.category.upsert({
      where: { slug: 'desktop-space' },
      update: {},
      create: {
        name: 'Космос',
        slug: 'desktop-space',
        description: 'Звезды, планеты, галактики',
        parentId: desktopCategory.id,
        order: 3,
      },
    }),
    db.category.upsert({
      where: { slug: 'desktop-cyberpunk' },
      update: {},
      create: {
        name: 'Киберпанк',
        slug: 'desktop-cyberpunk',
        description: 'Киберпанк и футуризм',
        parentId: desktopCategory.id,
        order: 4,
      },
    }),
    db.category.upsert({
      where: { slug: 'desktop-anime' },
      update: {},
      create: {
        name: 'Аниме',
        slug: 'desktop-anime',
        description: 'Аниме обои и арты',
        parentId: desktopCategory.id,
        order: 5,
      },
    }),
    db.category.upsert({
      where: { slug: 'desktop-minimal' },
      update: {},
      create: {
        name: 'Минимализм',
        slug: 'desktop-minimal',
        description: 'Минималистичные и чистые обои',
        parentId: desktopCategory.id,
        order: 6,
      },
    }),
    db.category.upsert({
      where: { slug: 'desktop-nsfw' },
      update: {},
      create: {
        name: '18+',
        slug: 'desktop-nsfw',
        description: 'Контент для взрослых',
        parentId: desktopCategory.id,
        isNsfw: true,
        order: 7,
      },
    }),
  ]);

  // Create subcategories for mobile (upsert)
  await Promise.all([
    db.category.upsert({
      where: { slug: 'mobile-abstract' },
      update: {},
      create: {
        name: 'Абстракция',
        slug: 'mobile-abstract',
        description: 'Абстрактные обои для телефона',
        parentId: mobileCategory.id,
        order: 1,
      },
    }),
    db.category.upsert({
      where: { slug: 'mobile-nature' },
      update: {},
      create: {
        name: 'Природа',
        slug: 'mobile-nature',
        description: 'Природные обои для телефона',
        parentId: mobileCategory.id,
        order: 2,
      },
    }),
    db.category.upsert({
      where: { slug: 'mobile-anime' },
      update: {},
      create: {
        name: 'Аниме',
        slug: 'mobile-anime',
        description: 'Аниме обои для телефона',
        parentId: mobileCategory.id,
        order: 3,
      },
    }),
    db.category.upsert({
      where: { slug: 'mobile-amoled' },
      update: {},
      create: {
        name: 'AMOLED',
        slug: 'mobile-amoled',
        description: 'Обои для AMOLED экранов',
        parentId: mobileCategory.id,
        order: 4,
      },
    }),
  ]);

  console.log('✅ Subcategories created');

  // Create tags (upsert)
  await Promise.all([
    db.tag.upsert({ where: { slug: '4k' }, update: {}, create: { name: '4K', slug: '4k' } }),
    db.tag.upsert({ where: { slug: '8k' }, update: {}, create: { name: '8K', slug: '8k' } }),
    db.tag.upsert({ where: { slug: 'hdr' }, update: {}, create: { name: 'HDR', slug: 'hdr' } }),
    db.tag.upsert({ where: { slug: 'mountains' }, update: {}, create: { name: 'Горы', slug: 'mountains' } }),
    db.tag.upsert({ where: { slug: 'ocean' }, update: {}, create: { name: 'Океан', slug: 'ocean' } }),
    db.tag.upsert({ where: { slug: 'sunset' }, update: {}, create: { name: 'Закат', slug: 'sunset' } }),
    db.tag.upsert({ where: { slug: 'neon' }, update: {}, create: { name: 'Неон', slug: 'neon' } }),
    db.tag.upsert({ where: { slug: 'gradient' }, update: {}, create: { name: 'Градиент', slug: 'gradient' } }),
    db.tag.upsert({ where: { slug: 'geometry' }, update: {}, create: { name: 'Геометрия', slug: 'geometry' } }),
    db.tag.upsert({ where: { slug: 'fractals' }, update: {}, create: { name: 'Фракталы', slug: 'fractals' } }),
    db.tag.upsert({ where: { slug: 'forest' }, update: {}, create: { name: 'Лес', slug: 'forest' } }),
    db.tag.upsert({ where: { slug: 'space' }, update: {}, create: { name: 'Космос', slug: 'space' } }),
    db.tag.upsert({ where: { slug: 'city' }, update: {}, create: { name: 'Город', slug: 'city' } }),
    db.tag.upsert({ where: { slug: 'architecture' }, update: {}, create: { name: 'Архитектура', slug: 'architecture' } }),
    db.tag.upsert({ where: { slug: 'retro' }, update: {}, create: { name: 'Ретро', slug: 'retro' } }),
    db.tag.upsert({ where: { slug: 'sci-fi' }, update: {}, create: { name: 'Sci-Fi', slug: 'sci-fi' } }),
    db.tag.upsert({ where: { slug: 'fantasy' }, update: {}, create: { name: 'Фэнтези', slug: 'fantasy' } }),
    db.tag.upsert({ where: { slug: 'japan' }, update: {}, create: { name: 'Япония', slug: 'japan' } }),
    db.tag.upsert({ where: { slug: 'nsfw' }, update: {}, create: { name: 'NSFW', slug: 'nsfw', isNsfw: true } }),
    db.tag.upsert({ where: { slug: '18-plus' }, update: {}, create: { name: '18+', slug: '18-plus', isNsfw: true } }),
  ]);

  console.log('✅ Tags created');

  // Create footer pages (upsert)
  await Promise.all([
    db.footerPage.upsert({
      where: { key: 'about' },
      update: {},
      create: {
        key: 'about',
        title: 'About Us',
        titleRu: 'О нас',
        content: `<h2>About PC Wallpaper Forge</h2>
<p>Welcome to PC Wallpaper Forge - your ultimate destination for high-quality wallpapers for desktop and mobile devices.</p>
<h3>Our Mission</h3>
<p>We aim to provide the best collection of wallpapers, carefully curated and organized for easy discovery.</p>`,
        contentRu: `<h2>О PC Wallpaper Forge</h2>
<p>Добро пожаловать в PC Wallpaper Forge - ваш главный источник качественных обоев для десктопов и мобильных устройств.</p>`,
        order: 1,
      },
    }),
    db.footerPage.upsert({
      where: { key: 'contact' },
      update: {},
      create: {
        key: 'contact',
        title: 'Contact Us',
        titleRu: 'Контакты',
        content: `<h2>Get in Touch</h2>
<p>We'd love to hear from you! Feel free to reach out.</p>`,
        contentRu: `<h2>Свяжитесь с нами</h2>
<p>Мы будем рады услышать вас!</p>`,
        order: 2,
      },
    }),
    db.footerPage.upsert({
      where: { key: 'privacy' },
      update: {},
      create: {
        key: 'privacy',
        title: 'Privacy Policy',
        titleRu: 'Политика конфиденциальности',
        content: `<h2>Privacy Policy</h2>
<p>We collect minimal information to provide our services.</p>`,
        contentRu: `<h2>Политика конфиденциальности</h2>
<p>Мы собираем минимум информации для предоставления наших услуг.</p>`,
        order: 3,
      },
    }),
    db.footerPage.upsert({
      where: { key: 'terms' },
      update: {},
      create: {
        key: 'terms',
        title: 'Terms of Service',
        titleRu: 'Условия использования',
        content: `<h2>Terms of Service</h2>
<p>By using PC Wallpaper Forge, you agree to these terms.</p>`,
        contentRu: `<h2>Условия использования</h2>
<p>Используя PC Wallpaper Forge, вы соглашаетесь с этими условиями.</p>`,
        order: 4,
      },
    }),
  ]);

  console.log('✅ Footer pages created');

  console.log('🎉 Seeding complete!');
  console.log('\nAdmin credentials:');
  console.log('  Username: WPadmin');
  console.log('  Password: mi230991MI+-');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
