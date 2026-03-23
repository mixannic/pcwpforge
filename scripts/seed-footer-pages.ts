import { db } from '../src/lib/db';

async function seedFooterPages() {
  const defaultPages = [
    {
      key: 'about',
      title: 'About Us',
      titleRu: 'О нас',
      content: '<h2>About Us</h2><p>Welcome to PC Wallpaper Forge - your destination for high-quality wallpapers for PC and mobile devices.</p>',
      contentRu: '<h2>О нас</h2><p>Добро пожаловать в PC Wallpaper Forge - ваш источник высококачественных обоев для ПК и мобильных устройств.</p>',
      isActive: true,
      order: 1,
    },
    {
      key: 'contact',
      title: 'Contact',
      titleRu: 'Контакты',
      content: '<h2>Contact Us</h2><p>Email: contact@wallpaperforge.com</p><p>Telegram: @wallpaperforge</p>',
      contentRu: '<h2>Контакты</h2><p>Email: contact@wallpaperforge.com</p><p>Telegram: @wallpaperforge</p>',
      isActive: true,
      order: 2,
    },
    {
      key: 'privacy',
      title: 'Privacy Policy',
      titleRu: 'Политика конфиденциальности',
      content: '<h2>Privacy Policy</h2><p>We respect your privacy and do not collect personal information without consent.</p>',
      contentRu: '<h2>Политика конфиденциальности</h2><p>Мы уважаем вашу конфиденциальность и не собираем личную информацию без согласия.</p>',
      isActive: true,
      order: 3,
    },
    {
      key: 'terms',
      title: 'Terms of Service',
      titleRu: 'Условия использования',
      content: '<h2>Terms of Service</h2><p>By using this site, you agree to our terms of service.</p>',
      contentRu: '<h2>Условия использования</h2><p>Используя этот сайт, вы соглашаетесь с нашими условиями использования.</p>',
      isActive: true,
      order: 4,
    },
  ];

  for (const page of defaultPages) {
    const existing = await db.footerPage.findUnique({
      where: { key: page.key },
    });

    if (!existing) {
      await db.footerPage.create({ data: page });
      console.log(`Created footer page: ${page.key}`);
    } else {
      console.log(`Footer page already exists: ${page.key}`);
    }
  }

  console.log('Done!');
}

seedFooterPages()
  .catch(console.error)
  .finally(() => process.exit(0));
