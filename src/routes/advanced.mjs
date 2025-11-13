import { Router } from 'express'
import {
  getPostsWithCursorHandler,
  getUsersWithCursorHandler,
  getPostsWithPaginationHandler,
  getPostsStatisticsHandler,
  getUsersStatisticsHandler,
  getPostsByCategoryHandler,
  getUsersByCityHandler
} from '../controllers/advanced.mjs'

export const router = Router()

// Маршрути з курсорами
router.get('/cursor/posts', getPostsWithCursorHandler)
router.get('/cursor/users', getUsersWithCursorHandler)
router.get('/cursor/posts/pagination', getPostsWithPaginationHandler)

// Маршрути з агрегацією
router.get('/aggregation/posts/statistics', getPostsStatisticsHandler)
router.get('/aggregation/users/statistics', getUsersStatisticsHandler)
router.get('/aggregation/posts/by-category', getPostsByCategoryHandler)
router.get('/aggregation/users/by-city', getUsersByCityHandler)

export default router
