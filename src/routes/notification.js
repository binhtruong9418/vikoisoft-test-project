import express from 'express';
import NotificationController from '../controllers/notificationController.js';
import {
    validateNotification,
    validateOrderStatus,
    validateOrderIdParam
} from '../validators/notificationValidator.js';

const router = express.Router();

router.post('/notifications/send',
    validateNotification,
    NotificationController.sendNotification
);

router.post('/notifications/order/:orderId/status',
    validateOrderIdParam,
    validateOrderStatus,
    NotificationController.updateOrderStatus
);

export default router;