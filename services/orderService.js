// Сервис для работы с заказами
// Здесь более сложная логика, так как заказы связаны с несколькими таблицами

const db = require('../db/db');
const AppError = require('../utils/appError');

/**
 * Получение списка заказов с пагинацией и фильтрацией
 * @param {Object} options - параметры запроса
 */
exports.getAll = ({ page = 1, limit = 10, status = null, pvzId = null }) => {
    const offset = (page - 1) * limit;
    
    // Основной запрос с JOIN для получения данных о клиенте и ПВЗ
    let query = `
        SELECT o.*, c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
        FROM orders o
        JOIN customers c ON o.customerId = c.id
        JOIN pvz p ON o.pvzId = p.id
    `;
    
    const conditions = [];
    const params = [];
    
    // Добавляем фильтры, если они есть
    if (status) {
        conditions.push('o.status = ?');
        params.push(status);
    }
    
    if (pvzId) {
        conditions.push('o.pvzId = ?');
        params.push(pvzId);
    }
    
    if (conditions.length) {
        query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY o.createdAt DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    // Получаем заказы
    const orders = db.prepare(query).all(...params);
    
    // Для каждого заказа добавляем список товаров
    for (const order of orders) {
        const items = db
            .prepare('SELECT productName, quantity, price FROM order_items WHERE orderId = ?')
            .all(order.id);
        order.items = items;
    }
    
    return orders;
};

/**
 * Получение заказа по ID
 * @param {number} id - ID заказа
 */
exports.getById = (id) => {
    // Получаем заказ с данными клиента и ПВЗ
    const order = db
        .prepare(`
            SELECT o.*, c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
            FROM orders o
            JOIN customers c ON o.customerId = c.id
            JOIN pvz p ON o.pvzId = p.id
            WHERE o.id = ?
        `)
        .get(id);
    
    if (!order) return null;
    
    // Получаем товары этого заказа
    const items = db
        .prepare('SELECT productName, quantity, price FROM order_items WHERE orderId = ?')
        .all(id);
    
    return { ...order, items };
};

/**
 * Создание нового заказа
 * @param {Object} data - данные заказа (customerId, pvzId, items)
 */
exports.create = (data) => {
    const { customerId, pvzId, items } = data;
    
    // Проверяем существование клиента
    const customer = db.prepare('SELECT id FROM customers WHERE id = ?').get(customerId);
    if (!customer) {
        throw new AppError('Клиент не найден', 400);
    }
    
    // Проверяем существование ПВЗ
    const pvz = db.prepare('SELECT id FROM pvz WHERE id = ?').get(pvzId);
    if (!pvz) {
        throw new AppError('ПВЗ не найден', 400);
    }
    
    // Считаем общую сумму заказа
    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    // Подготавливаем запросы для вставки заказа и товаров
    const insertOrder = db.prepare(`
        INSERT INTO orders (customerId, pvzId, totalPrice, status)
        VALUES (?, ?, ?, 'new')
    `);
    
    const insertItem = db.prepare(`
        INSERT INTO order_items (orderId, productName, quantity, price)
        VALUES (?, ?, ?, ?)
    `);
    
    // Используем транзакцию - либо всё сохранится, либо ничего
    const transaction = db.transaction(() => {
        const orderInfo = insertOrder.run(customerId, pvzId, totalPrice);
        const orderId = orderInfo.lastInsertRowid;
        
        for (const item of items) {
            insertItem.run(orderId, item.productName, item.quantity, item.price);
        }
        
        return orderId;
    });
    
    const orderId = transaction();
    return exports.getById(orderId);
};

/**
 * Обновление заказа (только статус или ПВЗ)
 * @param {number} id - ID заказа
 * @param {Object} data - новые данные
 */
exports.update = (id, data) => {
    const { status, pvzId } = data;
    
    const updates = [];
    const params = [];
    
    if (status) {
        updates.push('status = ?');
        params.push(status);
    }
    
    if (pvzId) {
        // Проверяем существование ПВЗ
        const pvz = db.prepare('SELECT id FROM pvz WHERE id = ?').get(pvzId);
        if (!pvz) {
            throw new AppError('ПВЗ не найден', 400);
        }
        updates.push('pvzId = ?');
        params.push(pvzId);
    }
    
    if (!updates.length) {
        throw new AppError('Не указаны поля для обновления', 400);
    }
    
    params.push(id);
    
    const stmt = db.prepare(`
        UPDATE orders
        SET ${updates.join(', ')}
        WHERE id = ?
    `);
    
    const info = stmt.run(...params);
    
    if (info.changes === 0) {
        throw new AppError('Заказ не найден', 404);
    }
    
    return exports.getById(id);
};

/**
 * Удаление заказа
 * @param {number} id - ID заказа
 */
exports.delete = (id) => {
    // Проверяем существование и статус заказа
    const order = db.prepare('SELECT status FROM orders WHERE id = ?').get(id);
    if (!order) throw new AppError('Заказ не найден', 404);
    
    // Можно удалять только новые или отмененные заказы
    if (!['new', 'canceled'].includes(order.status)) {
        throw new AppError(
            'Можно удалять только заказы со статусом "new" или "canceled"',
            409
        );
    }
    
    db.prepare('DELETE FROM orders WHERE id = ?').run(id);
};

/**
 * Получение статистики по заказам
 * Для админ-панели
 */
exports.getStats = () => {
    // Количество заказов по статусам
    const ordersByStatus = db
        .prepare('SELECT status, COUNT(*) as count FROM orders GROUP BY status')
        .all()
        .reduce((acc, row) => ({ ...acc, [row.status]: row.count }), {});
    
    // Общее количество заказов
    const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
    
    // Общая выручка
    const totalRevenue = db.prepare('SELECT SUM(totalPrice) as sum FROM orders').get().sum || 0;
    
    // Статистика по ПВЗ
    const ordersByPvz = db
        .prepare(`
            SELECT p.id as pvzId, p.city, p.address, COUNT(o.id) as orderCount, SUM(o.totalPrice) as revenue
            FROM pvz p
            LEFT JOIN orders o ON p.id = o.pvzId
            GROUP BY p.id
        `)
        .all();
    
    // Количество клиентов, сделавших заказы
    const clientsWithOrders = db
        .prepare('SELECT COUNT(DISTINCT customerId) as count FROM orders')
        .get().count;
    
    return { ordersByStatus, totalOrders, totalRevenue, ordersByPvz, clientsWithOrders };
};