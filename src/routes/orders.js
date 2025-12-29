import express from 'express';
import OrderController from '../controllers/orderController.js';
import { validateOrder } from '../validators/orderValidator.js';

const router = express.Router();

router.post('/orders', validateOrder, OrderController.createOrder);
router.get('/orders', OrderController.getOrders);
router.get('/orders/:id', OrderController.getOrder);

export default router;