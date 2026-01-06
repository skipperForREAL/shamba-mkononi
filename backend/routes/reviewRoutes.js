import express from 'express';
import {
  createReview,
  getProductReviews,
  getSellerReviews,
} from '../controllers/reviewController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, authorize('buyer'), createReview);
router.get('/product/:productId', getProductReviews);
router.get('/seller/:sellerId', getSellerReviews);

export default router;




