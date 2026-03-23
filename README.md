# PC Wallpaper Forge

🚀 **Каталог обоев с CMS-панелью** - Современный каталог высококачественных обоев для ПК и мобильных устройств с административной панелью управления.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748)
![Bun](https://img.shields.io/badge/Bun-1.3-fa7071)

## ✨ Возможности

- 🎨 **15+ тем оформления** - Cyber Purple, Neon Green, Ocean Blue, Sunset Orange и другие
- 🌐 **Двуязычность** - Поддержка русского и английского языков
- 📱 **Адаптивность** - Обои для ПК, мобильных устройств или универсальные
- 🏷️ **Категории и теги** - Удобная организация контента
- 🔍 **Поиск и фильтрация** - Быстрый поиск по названию, категориям, тегам
- ⭐ **Рейтинги** - Система оценок для обоев
- 🔞 **NSFW контент** - Фильтр контента 18+ (по умолчанию скрыт)
- 🛡️ **Админ-панель** - Полное управление контентом через CMS
- 📄 **Страницы футера** - О нас, Контакты, Политика, Условия использования

---

## 🖥️ Установка на Windows 10

### Требования

- **Bun** (рекомендуется) или **Node.js** 18+

### Способ 1: Автоматическая установка (рекомендуется)

1. **Установите Bun** (если не установлен):
   ```cmd
   powershell -c "irm bun.sh/install.ps1 | iex"
   ```
   
2. **Распакуйте архив** `pc-wallpaper-forge.zip` в нужную папку

3. **Запустите setup-windows.bat**:
   - Дважды кликните на файл `setup-windows.bat`
   - Или в командной строке: `setup-windows.bat`

4. **Запустите проект**:
   - Дважды кликните на файл `run-windows.bat`
   - Или в командной строке: `run-windows.bat`

5. **Откройте браузер**: http://localhost:3000

### Способ 2: Ручная установка с Bun

```cmd
# Установка зависимостей
bun install

# Настройка базы данных
bun run setup

# Запуск в режиме разработки
bun run dev
```

### Способ 3: Установка с npm (если нет Bun)

```cmd
# Установка зависимостей
npm install

# Настройка базы данных
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# Запуск в режиме разработки
npm run dev
```

---

## 📦 Продакшн сборка

```cmd
# Сборка проекта
bun run build

# Запуск продакшн сервера
bun run start
```

---

## 🔐 Доступ к админ-панели

После первого запуска используйте следующие учетные данные:

- **Логин:** `WPadmin`
- **Пароль:** `mi230991MI+-`

⚠️ **Важно:** Измените пароль администратора после первого входа!

---

## 📁 Структура проекта

```
pc-wallpaper-forge/
├── prisma/                 # Схема базы данных
│   ├── schema.prisma       # Prisma схема
│   └── seed.ts             # Начальные данные
├── public/                 # Статические файлы
│   ├── wallpapers/         # Папка для обоев
│   └── icon.svg            # Иконка сайта
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── api/            # API маршруты
│   │   ├── layout.tsx      # Основной layout
│   │   ├── page.tsx        # Главная страница
│   │   └── globals.css     # Глобальные стили
│   ├── components/         # React компоненты
│   │   ├── ui/             # shadcn/ui компоненты
│   │   ├── admin-panel.tsx # Админ-панель
│   │   ├── header.tsx      # Шапка сайта
│   │   ├── footer.tsx      # Подвал сайта
│   │   └── ...
│   └── lib/                # Библиотеки
│       ├── db.ts           # Prisma клиент
│       ├── auth.ts         # Аутентификация
│       ├── i18n.ts         # Локализация
│       └── store.ts        # Zustand сторы
├── db/                     # База данных SQLite
├── .env                    # Переменные окружения
├── .env.example            # Пример переменных окружения
├── package.json            # Зависимости проекта
├── bun.lock                # Lockfile для Bun
├── setup-windows.bat       # Скрипт установки для Windows
├── run-windows.bat         # Скрипт запуска для Windows
└── README.md               # Этот файл
```

---

## ⚙️ Конфигурация

### Переменные окружения (.env)

```env
# База данных SQLite
DATABASE_URL="file:./db/wallpapers.db"

# NextAuth секрет (измените на свой!)
NEXTAUTH_SECRET="your-unique-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Данные администратора (при первой установке)
ADMIN_USERNAME="WPadmin"
ADMIN_PASSWORD="your-secure-password"
```

---

## 🎨 Темы оформления

Доступные темы:
- Cyber Purple (по умолчанию)
- Neon Green
- Ocean Blue
- Sunset Orange
- Crimson Red
- Midnight Black
- Arctic White
- Pink Dream
- Gold Luxury
- Mint Fresh
- Dark Neon
- Retro Wave
- Forest Night
- Lavender Dreams
- Steel Gray

Тема выбирается в шапке сайта (кнопка с палитрой).

---

## 🛠️ Полезные команды

```cmd
# Разработка
bun run dev              # Запуск сервера разработки
bun run build            # Сборка для продакшн
bun run start            # Запуск продакшн сервера
bun run lint             # Проверка кода

# База данных
bun run db:push          # Применить схему к БД
bun run db:generate      # Сгенерировать Prisma клиент
bun run db:migrate       # Создать миграцию
bun run db:reset         # Сбросить БД
bun run db:seed          # Заполнить начальными данными
bun run db:studio        # Открыть Prisma Studio

# Быстрая настройка
bun run setup            # Полная настройка БД
```

---

## 🔧 Решение проблем

### Ошибка "Cannot find module"

```cmd
# Удалите node_modules и переустановите
rmdir /s /q node_modules
bun install
```

### Ошибка базы данных

```cmd
# Пересоздайте базу данных
bun run db:push
bun run db:seed
```

### Порт 3000 занят

```cmd
# Найдите процесс на порту 3000
netstat -ano | findstr :3000

# Завершите процесс (замените PID на найденный)
taskkill /PID <PID> /F
```

### Проблемы с Prisma

```cmd
# Регенерируйте клиент
bun run db:generate
```

### Bun не найден

Если Bun не установлен, скрипты автоматически используют npm. Но для лучшей производительности рекомендуется установить Bun:

```cmd
powershell -c "irm bun.sh/install.ps1 | iex"
```

---

## 📝 Лицензия

Этот проект создан для личного использования.

---

## 🙏 Благодарности

- [Next.js](https://nextjs.org/) - React фреймворк
- [Bun](https://bun.sh/) - Быстрый JavaScript runtime
- [Tailwind CSS](https://tailwindcss.com/) - CSS фреймворк
- [shadcn/ui](https://ui.shadcn.com/) - UI компоненты
- [Prisma](https://www.prisma.io/) - ORM
- [Lucide Icons](https://lucide.dev/) - Иконки
- [Framer Motion](https://www.framer.com/motion/) - Анимации
