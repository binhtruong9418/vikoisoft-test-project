import Joi from 'joi';

const notificationSchema = Joi.object({
    email: Joi.string().email().required(),
    subject: Joi.string().min(1).max(200).required(),
    message: Joi.string().min(1).max(1000).required(),
    order_id: Joi.number().integer().positive().optional()
});

const orderStatusSchema = Joi.object({
    status: Joi.string().valid('pending', 'processing', 'shipped', 'delivered', 'cancelled').required(),
    email: Joi.string().email().required()
});

export const validateNotification = (req, res, next) => {
    const { error } = notificationSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            error: 'Validation failed',
            details: error.details.map(d => d.message)
        });
    }
    next();
};

export const validateOrderStatus = (req, res, next) => {
    const { error } = orderStatusSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            error: 'Validation failed',
            details: error.details.map(d => d.message)
        });
    }
    next();
};

export const validateOrderIdParam = (req, res, next) => {
    const orderId = parseInt(req.params.orderId);
    if (isNaN(orderId) || orderId <= 0) {
        return res.status(400).json({
            error: 'Invalid order ID',
            details: ['Order ID must be a positive integer']
        });
    }
    req.params.orderId = orderId;
    next();
};