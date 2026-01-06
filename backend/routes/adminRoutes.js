import express from 'express';
import {
  getStats,
  updateSellerStatus,
  getUsers,
  toggleProductFeature,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/sellers/:id', updateSellerStatus);
router.put('/products/:id/feature', toggleProductFeature);

export default router;




