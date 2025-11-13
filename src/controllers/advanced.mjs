import { 
  getPostsWithCursor, 
  getUsersWithCursor,
  getPostsWithPagination,
  getPostsStatistics,
  getUsersStatistics,
  getPostsByCategory,
  getUsersByCity
} from '../services/dbService.mjs'

// Маршрути з використанням курсорів

export const getPostsWithCursorHandler = async (req, res) => {
  try {
    const posts = await getPostsWithCursor()
    
    res.json({
      success: true,
      message: 'Пости отримано за допомогою курсора',
      count: posts.length,
      data: posts
    })
  } catch (error) {
    console.error('Помилка отримання постів з курсором:', error)
    res.status(500).json({
      success: false,
      message: 'Помилка отримання даних',
      error: error.message
    })
  }
}

export const getUsersWithCursorHandler = async (req, res) => {
  try {
    const { city } = req.query
    const filter = city ? { city } : {}
    
    const users = await getUsersWithCursor(filter)
    
    res.json({
      success: true,
      message: 'Користувачі отримано за допомогою курсора',
      count: users.length,
      filter: filter,
      data: users
    })
  } catch (error) {
    console.error('Помилка отримання користувачів з курсором:', error)
    res.status(500).json({
      success: false,
      message: 'Помилка отримання даних',
      error: error.message
    })
  }
}

export const getPostsWithPaginationHandler = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    
    const posts = await getPostsWithPagination(page, limit)
    
    res.json({
      success: true,
      message: 'Пости отримано з пагінацією (курсор)',
      page: page,
      limit: limit,
      count: posts.length,
      data: posts
    })
  } catch (error) {
    console.error('Помилка пагінації постів:', error)
    res.status(500).json({
      success: false,
      message: 'Помилка отримання даних',
      error: error.message
    })
  }
}

// Маршрути з агрегаційними запитами

export const getPostsStatisticsHandler = async (req, res) => {
  try {
    const stats = await getPostsStatistics()
    
    res.json({
      success: true,
      message: 'Статистика постів отримана',
      data: stats
    })
  } catch (error) {
    console.error('Помилка отримання статистики постів:', error)
    res.status(500).json({
      success: false,
      message: 'Помилка отримання статистики',
      error: error.message
    })
  }
}

export const getUsersStatisticsHandler = async (req, res) => {
  try {
    const stats = await getUsersStatistics()
    
    res.json({
      success: true,
      message: 'Статистика користувачів отримана',
      data: stats
    })
  } catch (error) {
    console.error('Помилка отримання статистики користувачів:', error)
    res.status(500).json({
      success: false,
      message: 'Помилка отримання статистики',
      error: error.message
    })
  }
}

export const getPostsByCategoryHandler = async (req, res) => {
  try {
    const result = await getPostsByCategory()
    
    res.json({
      success: true,
      message: 'Групування постів по категоріях',
      data: result
    })
  } catch (error) {
    console.error('Помилка групування постів:', error)
    res.status(500).json({
      success: false,
      message: 'Помилка отримання даних',
      error: error.message
    })
  }
}

export const getUsersByCityHandler = async (req, res) => {
  try {
    const result = await getUsersByCity()
    
    res.json({
      success: true,
      message: 'Групування користувачів по містах',
      data: result
    })
  } catch (error) {
    console.error('Помилка групування користувачів:', error)
    res.status(500).json({
      success: false,
      message: 'Помилка отримання даних',
      error: error.message
    })
  }
}
