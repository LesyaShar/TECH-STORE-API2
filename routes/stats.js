// Маршрут для статистики 

const express = require('express');
const router = express.Router();
const orderService = require('../services/orderService');
const auth = require('../middleware/auth');

// получить статистику по заказам
router.get('/', auth, async (req, res, next) => {
    try {
        const stats = await orderService.getStats();
        res.json(stats);
    } catch (err) {
        next(err);
    }
});

module.exports = router;