import { getDb } from '../config/database.mjs'
import { ObjectId } from 'mongodb'

// Функції для роботи з користувачами
export async function getAllUsers() {
  const db = await getDb()
  return await db.collection('users').find({}).toArray()
}

export async function getUserById(id) {
  const db = await getDb()
  
  // Перевіряємо валідність ObjectId
  if (!ObjectId.isValid(id)) {
    throw new Error('Invalid ObjectId format')
  }
  
  return await db.collection('users').findOne({ _id: new ObjectId(id) })
}

export async function createSampleUsers() {
  const db = await getDb()
  const collection = db.collection('users')
  
  const count = await collection.countDocuments()
  if (count === 0) {
    const users = [
      { name: 'Олександр Петров', email: 'oleksandr@example.com', age: 25, city: 'Київ' },
      { name: 'Марія Іванова', email: 'maria@example.com', age: 30, city: 'Львів' },
      { name: 'Дмитро Коваленко', email: 'dmytro@example.com', age: 28, city: 'Одеса' },
      { name: 'Анна Шевченко', email: 'anna@example.com', age: 22, city: 'Харків' }
    ]
    await collection.insertMany(users)
    console.log('Створено тестових користувачів')
  }
}

// Функції для роботи з постами/статтями
export async function getAllPosts() {
  const db = await getDb()
  return await db.collection('posts').find({}).toArray()
}

export async function getPostById(id) {
  const db = await getDb()
  
  // Перевіряємо валідність ObjectId
  if (!ObjectId.isValid(id)) {
    throw new Error('Invalid ObjectId format')
  }
  
  return await db.collection('posts').findOne({ _id: new ObjectId(id) })
}

export async function createSamplePosts() {
  const db = await getDb()
  const collection = db.collection('posts')
  
  // Перевіряємо чи вже є дані (замість видалення)
  const count = await collection.countDocuments()
  if (count === 0) {
    const posts = [
      {
        title: 'Вступ до Node.js',
        content: 'Node.js - це потужна платформа для розробки серверних додатків на JavaScript...',
        author: 'Олександр Петров',
        publishDate: '2024-01-15',
        category: 'Веб-розробка',
        tags: ['Node.js', 'JavaScript', 'Backend']
      },
      {
        title: 'Express.js Framework',
        content: 'Express.js є найпопулярнішим веб-фреймворком для Node.js...',
        author: 'Марія Іванова',
        publishDate: '2024-02-20',
        category: 'Backend',
        tags: ['Express.js', 'Node.js', 'Framework']
      },
      {
        title: 'Робота з базами даних',
        content: 'MongoDB та PostgreSQL - найпопулярніші варіанти для веб-додатків...',
        author: 'Дмитро Коваленко',
        publishDate: '2024-03-10',
        category: 'Бази даних',
        tags: ['MongoDB', 'PostgreSQL', 'Database']
      }
    ]
    await collection.insertMany(posts)
    console.log('Створено тестові пости')
  }
}

// === CRUD ОПЕРАЦІЇ ===

// CREATE операції
export async function insertOneDocument(collectionName, document) {
  const db = await getDb()
  const result = await db.collection(collectionName).insertOne(document)
  return result
}

export async function insertManyDocuments(collectionName, documents) {
  const db = await getDb()
  const result = await db.collection(collectionName).insertMany(documents)
  return result
}

// READ операції з проекцією
export async function findDocuments(collectionName, filter = {}, projection = {}) {
  const db = await getDb()
  return await db.collection(collectionName).find(filter).project(projection).toArray()
}

export async function findOneDocument(collectionName, filter, projection = {}) {
  const db = await getDb()
  return await db.collection(collectionName).findOne(filter, { projection })
}

// UPDATE операції
export async function updateOneDocument(collectionName, filter, update) {
  const db = await getDb()
  const result = await db.collection(collectionName).updateOne(filter, update)
  return result
}

export async function updateManyDocuments(collectionName, filter, update) {
  const db = await getDb()
  const result = await db.collection(collectionName).updateMany(filter, update)
  return result
}

export async function replaceOneDocument(collectionName, filter, replacement) {
  const db = await getDb()
  const result = await db.collection(collectionName).replaceOne(filter, replacement)
  return result
}

// DELETE операції
export async function deleteOneDocument(collectionName, filter) {
  const db = await getDb()
  const result = await db.collection(collectionName).deleteOne(filter)
  return result
}

export async function deleteManyDocuments(collectionName, filter) {
  const db = await getDb()
  const result = await db.collection(collectionName).deleteMany(filter)
  return result
}

// === РОБОТА З КУРСОРАМИ ===

// Отримати всі пости за допомогою курсора (більш ефективно для великих даних)
export async function getPostsWithCursor() {
  const db = await getDb()
  const cursor = db.collection('posts').find({})
  const posts = []
  
  // Перебираємо документи за допомогою курсора
  for await (const doc of cursor) {
    posts.push(doc)
  }
  
  return posts
}

// Отримати користувачів за допомогою курсора з фільтром
export async function getUsersWithCursor(filter = {}) {
  const db = await getDb()
  const cursor = db.collection('users').find(filter)
  const users = []
  
  for await (const doc of cursor) {
    users.push(doc)
  }
  
  return users
}

// Отримати пости з пагінацією за допомогою курсора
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

// === АГРЕГАЦІЙНІ ЗАПИТИ ===

// Отримати статистику по постах
export async function getPostsStatistics() {
  const db = await getDb()
  
  const stats = await db.collection('posts').aggregate([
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
  ]).toArray()
  
  return stats[0] || { totalPosts: 0, totalCategories: 0, totalAuthors: 0 }
}

// Отримати статистику по користувачах
export async function getUsersStatistics() {
  const db = await getDb()
  
  const stats = await db.collection('users').aggregate([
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
  ]).toArray()
  
  return stats[0] || { totalUsers: 0, avgAge: 0, minAge: 0, maxAge: 0, totalCities: 0 }
}

// Отримати кількість постів по категоріях
export async function getPostsByCategory() {
  const db = await getDb()
  
  const result = await db.collection('posts').aggregate([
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
  ]).toArray()
  
  return result
}

// Отримати кількість користувачів по містах
export async function getUsersByCity() {
  const db = await getDb()
  
  const result = await db.collection('users').aggregate([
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
  ]).toArray()
  
  return result
}