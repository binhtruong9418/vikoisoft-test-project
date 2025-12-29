import Joi from 'joi';

const orderSchema = Joi.object({
    user_id: Joi.number().integer().positive().required(),
    items: Joi.array()
        .items(
            Joi.object({
                product_id: Joi.number().integer().positive().required(),
                quantity: Joi.number().integer().positive().required()
            })
        )
        .min(1)
        .required(),
    note: Joi.string().optional()
});

export const validateOrder = (req, res, next) => {
    const { error } = orderSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            error: 'Validation failed',
            details: error.details.map(d => d.message)
        });
    }
    next();
};