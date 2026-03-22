// Маршруты для работы с ПВЗ 

const express = require('express');
const router = express.Router();
const db = require('../db/db');

// получить все пункты выдачи
router.get('/', (req, res) => {
    const pvz = db.prepare('SELECT id, address, city FROM pvz').all();
    res.json(pvz);
});

// получить конкретный ПВЗ
router.get('/:id', (req, res) => {
    const pvz = db.prepare('SELECT id, address, city FROM pvz WHERE id = ?').get(req.params.id);
    if (!pvz) {
        return res.status(404).json({ error: 'ПВЗ не найден' });
    }
    res.json(pvz);
});

module.exports = router;