const { body, param, query } = require('express-validator');
const config = require('../config');
const db = require('../db/db'); // Нужно для проверки существования клиента и ПВЗ

// Правила для создания заказа
exports.createOrder = [
  body('customerId')
    .isInt().withMessage('ID клиента должен быть числом')
    // Кастомная проверка: существует ли клиент с таким ID
    .custom(value => {
      const customer = db.prepare('SELECT id FROM customers WHERE id = ?').get(value);
      if (!customer) throw new Error('Клиент не существует');
      return true;
    }),
  
  body('pvzId')
    .isInt().withMessage('ID ПВЗ должен быть числом')
    // Кастомная проверка: существует ли ПВЗ с таким ID
    .custom(value => {
      const pvz = db.prepare('SELECT id FROM pvz WHERE id = ?').get(value);
      if (!pvz) throw new Error('ПВЗ не существует');
      return true;
    }),
  
  // Товары должны быть массивом, минимум 1 товар
  body('items')
    .isArray({ min: 1 }).withMessage('Должен быть хотя бы один товар'),
  
  // Проверяем каждый товар в массиве
  body('items.*.productName')
    .isString().withMessage('Название товара должно быть строкой')
    .notEmpty().withMessage('Название товара не может быть пустым'),
  
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Количество должно быть положительным числом'),
  
  body('items.*.price')
    .isFloat({ min: 0 }).withMessage('Цена должна быть неотрицательным числом')
];

// Правила для обновления заказа
exports.updateOrder = [
  param('id').isInt().withMessage('ID должен быть числом'),
  
  body('status')
    .optional()
    .isIn(config.orderStatuses) // Проверяем, что статус из списка допустимых
    .withMessage(`Статус должен быть одним из: ${config.orderStatuses.join(', ')}`),
  
  body('pvzId')
    .optional()
    .isInt().withMessage('ID ПВЗ должен быть числом')
    .custom(value => {
      const pvz = db.prepare('SELECT id FROM pvz WHERE id = ?').get(value);
      if (!pvz) throw new Error('ПВЗ не существует');
      return true;
    })
];

// Правила для query параметров при получении списка заказов
exports.getAllOrdersQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Страница должна быть положительным числом'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: config.pagination.maxLimit })
    .withMessage(`Лимит должен быть от 1 до ${config.pagination.maxLimit}`),
  
  query('status')
    .optional()
    .isIn(config.orderStatuses)
    .withMessage(`Статус должен быть одним из: ${config.orderStatuses.join(', ')}`),
  
  query('pvzId')
    .optional()
    .isInt().withMessage('ID ПВЗ должен быть числом')
];