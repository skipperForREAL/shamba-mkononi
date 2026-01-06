import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} from '../controllers/productController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/categories', getCategories);
router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', authenticate, authorize('seller', 'admin'), upload.array('images', 5), createProduct);
router.put('/:id', authenticate, authorize('seller', 'admin'), upload.array('images', 5), updateProduct);
router.delete('/:id', authenticate, authorize('seller', 'admin'), deleteProduct);

export default router;




