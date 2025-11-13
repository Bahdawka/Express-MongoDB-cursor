# Express MongoDB - Курсори та Агрегація

Навчальний проект для демонстрації роботи з MongoDB курсорами та агрегаційними запитами в Express.js.

## Мета проекту

Цей проект демонструє **ефективні методи роботи з великими обсягами даних** в MongoDB:

1. **Курсори (Cursors)** - ітеративний перебір документів без завантаження всіх даних в пам'ять одразу
2. **Агрегаційні запити (Aggregation)** - складні обчислення та статистика безпосередньо на рівні бази даних

---

## Встановлення

```bash
# Клонування репозиторію
git clone <repository-url>
cd express-mongodb-cursor

# Встановлення залежностей
npm install
```

```bash
# Запуск в режимі розробки (з автоматичним перезапуском)
npm run dev
```

Сервер запуститься на `http://localhost:3000`

---

## Робота з курсорами

MongoDB курсори дозволяють **ефективно перебирати великі колекції документів** без завантаження всіх даних в пам'ять одразу.

### Технічні деталі:

```javascript
// ❌ Неефективний спосіб (завантажує все в пам'ять)
const posts = await db.collection('posts').find({}).toArray()

// ✅ Ефективний спосіб (використання курсора)
const cursor = db.collection('posts').find({})
for await (const doc of cursor) {
  // Обробляємо кожен документ окремо
  posts.push(doc)
}
```

### Переваги курсорів:

- **Менше використання пам'яті** - документи обробляються по одному
- **Швидший старт** - не потрібно чекати завантаження всіх даних
- **Стримінг даних** - можна почати обробку до завершення запиту
- **Пагінація** - легко реалізувати `.skip()` та `.limit()`

### Реалізовані функції:

1. **`getPostsWithCursor()`** - отримання всіх постів через курсор
2. **`getUsersWithCursor(filter)`** - отримання користувачів з фільтрацією
3. **`getPostsWithPagination(page, limit)`** - пагінація з використанням курсора

---

## Агрегаційні запити

MongoDB Aggregation Pipeline дозволяє виконувати **складні обчислення безпосередньо в базі даних**.

### Технічні деталі:

Агрегація складається з етапів (stages), які обробляють дані послідовно:

```javascript
db.collection('posts').aggregate([
  // Stage 1: Фільтрація
  { $match: { category: 'Backend' } },
  
  // Stage 2: Групування
  { $group: {
    _id: '$category',
    count: { $sum: 1 },
    avgViews: { $avg: '$views' }
  }},
  
  // Stage 3: Сортування
  { $sort: { count: -1 } }
])
```
### Реалізовані функції:

1. **`getPostsStatistics()`** - загальна статистика по постах
2. **`getUsersStatistics()`** - статистика по користувачах
3. **`getPostsByCategory()`** - групування постів за категоріями
4. **`getUsersByCity()`** - групування користувачів за містами

---

## API маршрути

Всі нові маршрути доступні за базовим шляхом `/advanced/`

### Маршрути з курсорами

#### 1. Отримати всі пости через курсор

```
GET /advanced/cursor/posts
```

**Логіка роботи:**
- Створюється курсор для колекції `posts`
- Документи перебираються по одному через `for await`
- Результат повертається у форматі JSON

**Код реалізації:**
```javascript
export async function getPostsWithCursor() {
  const db = await getDb()
  const cursor = db.collection('posts').find({})
  const posts = []
  
  for await (const doc of cursor) {
    posts.push(doc)
  }
  
  return posts
}
```

---

#### 2. Отримати користувачів через курсор

```
GET /advanced/cursor/users
GET /advanced/cursor/users?city=Київ
```

**Параметри запиту:**
- `city` (optional) - фільтр по місту

**Логіка роботи:**
- Приймає необов'язковий параметр `city` з query string
- Створює фільтр для MongoDB запиту
- Використовує курсор для перебору відфільтрованих користувачів

**Приклади фільтрації:**
```javascript
// Всі користувачі
const filter = {}

// Користувачі з Києва
const filter = { city: 'Київ' }
```

---

#### 3. Пагінація постів

```
GET /advanced/cursor/posts/pagination?page=1&limit=5
```

**Параметри запиту:**
- `page` (default: 1) - номер сторінки
- `limit` (default: 10) - кількість записів на сторінці

**Логіка роботи:**
1. Обчислює `skip = (page - 1) * limit`
2. Використовує `.skip()` та `.limit()` з курсором
3. Повертає тільки запитану порцію даних

**Код реалізації:**
```javascript
export async function getPostsWithPagination(page = 1, limit = 10) {
  const db = await getDb()
  const skip = (page - 1) * limit
  
  const cursor = db.collection('posts')
    .find({})
    .skip(skip)
    .limit(limit)
  
  const posts = []
  for await (const doc of cursor) {
    posts.push(doc)
  }
  
  return posts
}
```

**Приклад розрахунку:**
- Сторінка 1, ліміт 5: skip=0, показати 1-5
- Сторінка 2, ліміт 5: skip=5, показати 6-10
- Сторінка 3, ліміт 5: skip=10, показати 11-15

---

### Маршрути з агрегацією

#### 4. Статистика постів

```
GET /advanced/aggregation/posts/statistics
```

**Логіка роботи:**
- **Stage 1 (`$group`)**: Групує всі пости (`_id: null`)
- Підраховує загальну кількість постів (`$sum: 1`)
- Збирає унікальні категорії (`$addToSet: '$category'`)
- Збирає унікальних авторів (`$addToSet: '$author'`)
- **Stage 2 (`$project`)**: Форматує результат і обчислює розміри масивів

**Aggregation Pipeline:**
```javascript
db.collection('posts').aggregate([
  {
    $group: {
      _id: null,
      totalPosts: { $sum: 1 },
      categories: { $addToSet: '$category' },
      uniqueAuthors: { $addToSet: '$author' }
    }
  },
  {
    $project: {
      _id: 0,
      totalPosts: 1,
      totalCategories: { $size: '$categories' },
      totalAuthors: { $size: '$uniqueAuthors' },
      categories: 1,
      authors: '$uniqueAuthors'
    }
  }
])
```

**Що повертає:**
- Загальна кількість постів
- Кількість унікальних категорій
- Кількість унікальних авторів
- Список всіх категорій
- Список всіх авторів

---

#### 5. Статистика користувачів

```
GET /advanced/aggregation/users/statistics
```

**Логіка роботи:**
- **Stage 1 (`$group`)**: Агрегує дані по всіх користувачах
  - `$sum: 1` - підрахунок кількості
  - `$avg: '$age'` - середній вік
  - `$min: '$age'` - мінімальний вік
  - `$max: '$age'` - максимальний вік
  - `$addToSet: '$city'` - унікальні міста
- **Stage 2 (`$project`)**: Округлює середній вік і форматує результат

**Aggregation Pipeline:**
```javascript
db.collection('users').aggregate([
  {
    $group: {
      _id: null,
      totalUsers: { $sum: 1 },
      avgAge: { $avg: '$age' },
      minAge: { $min: '$age' },
      maxAge: { $max: '$age' },
      cities: { $addToSet: '$city' }
    }
  },
  {
    $project: {
      _id: 0,
      totalUsers: 1,
      avgAge: { $round: ['$avgAge', 1] },
      minAge: 1,
      maxAge: 1,
      totalCities: { $size: '$cities' },
      cities: 1
    }
  }
])
```

**Математичні операції:**
- `$avg` обчислює середнє арифметичне
- `$round` округлює до 1 знаку після коми
- `$size` повертає розмір масиву

---

#### 6. Пости по категоріях

```
GET /advanced/aggregation/posts/by-category
```

**Логіка роботи:**
- **Stage 1 (`$group`)**: Групує пости за полем `category`
  - Підраховує кількість в кожній категорії
  - Збирає назви всіх постів в масив
- **Stage 2 (`$sort`)**: Сортує за кількістю (від більшого до меншого)

**Aggregation Pipeline:**
```javascript
db.collection('posts').aggregate([
  {
    $group: {
      _id: '$category',
      count: { $sum: 1 },
      posts: { $push: '$title' }
    }
  },
  {
    $sort: { count: -1 }
  }
])
```

**Оператори:**
- `$group` за `_id: '$category'` - кожна категорія стає окремою групою
- `$push` додає значення в масив (на відміну від `$addToSet`, дозволяє дублікати)
- `$sort: { count: -1 }` - сортування за спаданням (-1)

---

#### 7. Користувачі по містах

```
GET /advanced/aggregation/users/by-city
```

**Логіка роботи:**
- **Stage 1 (`$group`)**: Групує користувачів за містом
  - Підраховує кількість в кожному місті
  - Обчислює середній вік по місту
  - Збирає імена користувачів
- **Stage 2 (`$project`)**: Перейменовує `_id` в `city` і округлює середній вік
- **Stage 3 (`$sort`)**: Сортує міста за кількістю користувачів

**Aggregation Pipeline:**
```javascript
db.collection('users').aggregate([
  {
    $group: {
      _id: '$city',
      count: { $sum: 1 },
      avgAge: { $avg: '$age' },
      users: { $push: '$name' }
    }
  },
  {
    $project: {
      city: '$_id',
      count: 1,
      avgAge: { $round: ['$avgAge', 1] },
      users: 1,
      _id: 0
    }
  },
  {
    $sort: { count: -1 }
  }
])
```

**Особливості:**
- `_id: 0` приховує поле `_id` з результату
- `city: '$_id'` перейменовує `_id` в більш зрозуміле `city`
- Поєднання `$avg` і `$round` дає точну статистику

---

## Приклади запитів

### 1. Тест курсорів - Всі пости

**Запит:**
```http
GET http://localhost:3000/advanced/cursor/posts
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Пости отримано за допомогою курсора",
  "count": 3,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Вступ до Node.js",
      "content": "Node.js - це потужна платформа для розробки серверних додатків на JavaScript...",
      "author": "Олександр Петров",
      "publishDate": "2024-01-15",
      "category": "Веб-розробка",
      "tags": ["Node.js", "JavaScript", "Backend"]
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Express.js Framework",
      "content": "Express.js є найпопулярнішим веб-фреймворком для Node.js...",
      "author": "Марія Іванова",
      "publishDate": "2024-02-20",
      "category": "Backend",
      "tags": ["Express.js", "Node.js", "Framework"]
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "title": "Робота з базами даних",
      "content": "MongoDB та PostgreSQL - найпопулярніші варіанти для веб-додатків...",
      "author": "Дмитро Коваленко",
      "publishDate": "2024-03-10",
      "category": "Бази даних",
      "tags": ["MongoDB", "PostgreSQL", "Database"]
    }
  ]
}
```

**Перевірка:**
- ✅ `success: true`
- ✅ `count` відповідає кількості постів в БД
- ✅ `data` містить масив об'єктів з полями: title, content, author, category

---

### 2. Тест курсорів - Фільтрація користувачів

**Запит:**
```http
GET http://localhost:3000/advanced/cursor/users?city=Київ
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Користувачі отримано за допомогою курсора",
  "count": 1,
  "filter": {
    "city": "Київ"
  },
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Олександр Петров",
      "email": "oleksandr@example.com",
      "age": 25,
      "city": "Київ"
    }
  ]
}
```

**Перевірка:**
- ✅ `filter.city` дорівнює "Київ"
- ✅ Всі користувачі в `data` мають `city: "Київ"`
- ✅ `count` відповідає кількості знайдених користувачів

**Тест без фільтра:**
```http
GET http://localhost:3000/advanced/cursor/users
```

Повинен повернути всіх користувачів з `filter: {}`

---

### 3. Тест курсорів - Пагінація

**Запит (перша сторінка):**
```http
GET http://localhost:3000/advanced/cursor/posts/pagination?page=1&limit=2
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Пости отримано з пагінацією (курсор)",
  "page": 1,
  "limit": 2,
  "count": 2,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Вступ до Node.js",
      "author": "Олександр Петров"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Express.js Framework",
      "author": "Марія Іванова"
    }
  ]
}
```

**Запит (друга сторінка):**
```http
GET http://localhost:3000/advanced/cursor/posts/pagination?page=2&limit=2
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Пости отримано з пагінацією (курсор)",
  "page": 2,
  "limit": 2,
  "count": 1,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "title": "Робота з базами даних",
      "author": "Дмитро Коваленко"
    }
  ]
}
```

**Перевірка:**
- ✅ Сторінка 1 містить перші 2 пости
- ✅ Сторінка 2 містить наступний 1 пост (якщо всього 3)
- ✅ `count` на кожній сторінці не перевищує `limit`
- ✅ Пости не дублюються між сторінками

---

### 4. Тест агрегації - Статистика постів

**Запит:**
```http
GET http://localhost:3000/advanced/aggregation/posts/statistics
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Статистика постів отримана",
  "data": {
    "totalPosts": 3,
    "totalCategories": 3,
    "totalAuthors": 3,
    "categories": [
      "Веб-розробка",
      "Backend",
      "Бази даних"
    ],
    "authors": [
      "Олександр Петров",
      "Марія Іванова",
      "Дмитро Коваленко"
    ]
  }
}
```

**Перевірка:**
- ✅ `totalPosts` відповідає кількості документів в колекції `posts`
- ✅ `totalCategories` = кількість унікальних категорій
- ✅ `totalAuthors` = кількість унікальних авторів
- ✅ `categories` - масив без дублікатів
- ✅ `authors` - масив без дублікатів

---

### 5. Тест агрегації - Статистика користувачів

**Запит:**
```http
GET http://localhost:3000/advanced/aggregation/users/statistics
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Статистика користувачів отримана",
  "data": {
    "totalUsers": 4,
    "avgAge": 26.3,
    "minAge": 22,
    "maxAge": 30,
    "totalCities": 4,
    "cities": [
      "Київ",
      "Львів",
      "Одеса",
      "Харків"
    ]
  }
}
```

**Перевірка:**
- ✅ `totalUsers` = кількість документів в колекції `users`
- ✅ `avgAge` = (25 + 30 + 28 + 22) / 4 = 26.25 ≈ 26.3
- ✅ `minAge` = мінімальне значення поля `age`
- ✅ `maxAge` = максимальне значення поля `age`
- ✅ `totalCities` = кількість унікальних міст
- ✅ `cities` містить всі унікальні міста

**Ручна перевірка середнього:**
```javascript
// Якщо в БД: ages = [25, 30, 28, 22]
const avgAge = (25 + 30 + 28 + 22) / 4 // = 26.25
const rounded = Math.round(avgAge * 10) / 10 // = 26.3
```

---

### 6. Тест агрегації - Пости по категоріях

**Запит:**
```http
GET http://localhost:3000/advanced/aggregation/posts/by-category
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Групування постів по категоріях",
  "data": [
    {
      "_id": "Веб-розробка",
      "count": 1,
      "posts": [
        "Вступ до Node.js"
      ]
    },
    {
      "_id": "Backend",
      "count": 1,
      "posts": [
        "Express.js Framework"
      ]
    },
    {
      "_id": "Бази даних",
      "count": 1,
      "posts": [
        "Робота з базами даних"
      ]
    }
  ]
}
```

**Перевірка:**
- ✅ Кожна категорія представлена один раз
- ✅ `count` відповідає кількості постів в категорії
- ✅ `posts` містить масив назв постів
- ✅ Сортування за `count` (від більшого до меншого)

**Приклад з множинними постами:**
```json
{
  "_id": "Backend",
  "count": 5,
  "posts": [
    "Express.js Framework",
    "REST API розробка",
    "Node.js Performance",
    "Microservices",
    "GraphQL"
  ]
}
```

---

### 7. Тест агрегації - Користувачі по містах

**Запит:**
```http
GET http://localhost:3000/advanced/aggregation/users/by-city
```

**Очікувана відповідь:**
```json
{
  "success": true,
  "message": "Групування користувачів по містах",
  "data": [
    {
      "city": "Київ",
      "count": 1,
      "avgAge": 25.0,
      "users": [
        "Олександр Петров"
      ]
    },
    {
      "city": "Львів",
      "count": 1,
      "avgAge": 30.0,
      "users": [
        "Марія Іванова"
      ]
    },
    {
      "city": "Одеса",
      "count": 1,
      "avgAge": 28.0,
      "users": [
        "Дмитро Коваленко"
      ]
    },
    {
      "city": "Харків",
      "count": 1,
      "avgAge": 22.0,
      "users": [
        "Анна Шевченко"
      ]
    }
  ]
}
```

**Перевірка:**
- ✅ Поле `_id` замінено на `city`
- ✅ `count` відповідає кількості користувачів в місті
- ✅ `avgAge` - середній вік (округлений до 1 знаку)
- ✅ `users` - масив імен користувачів
- ✅ Сортування за кількістю користувачів

**Приклад з множинними користувачами:**
```json
{
  "city": "Київ",
  "count": 3,
  "avgAge": 27.7,
  "users": [
    "Олександр Петров",
    "Іван Іваненко",
    "Петро Петренко"
  ]
}
```

**Перевірка середнього віку:**
- Якщо віки: 25, 28, 30
- avgAge = (25 + 28 + 30) / 3 = 27.666... ≈ 27.7 ✅

---

## 🔍 Перевірка коректності

### Загальні критерії успіху:

1. **Формат відповіді:**
   - ✅ Завжди JSON
   - ✅ Містить поле `success`
   - ✅ Містить поле `message`
   - ✅ Містить поле `data` (для успішних запитів)

2. **Обробка помилок:**
   - ❌ Неправильний URL → `404 Not Found`
   - ❌ Помилка БД → `500 Internal Server Error` з полем `error`

3. **Курсори:**
   - ✅ Не завантажують всі дані в пам'ять одразу
   - ✅ Використовують `for await` для ітерації
   - ✅ Працюють з фільтрами та пагінацією

4. **Агрегація:**
   - ✅ Обчислення виконуються на рівні БД
   - ✅ Використовують операції: `$group`, `$sum`, `$avg`, `$min`, `$max`
   - ✅ Результати правильно відформатовані

---