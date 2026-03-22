// Валидаторы проверяют данные, которые приходят от клиента
// Чтобы в базу не попала ерунда

const { body, param } = require('express-validator');
const config = require('../config');

// Правила для создания нового клиента
exports.createCustomer = [
  // Проверяем имя
  body('name')
    .isString().withMessage('Имя должно быть строкой')
    .isLength({ min: config.nameLimits.min, max: config.nameLimits.max })
    .withMessage(`Имя должно быть от ${config.nameLimits.min} до ${config.nameLimits.max} символов`)
    .trim(), // Убираем пробелы в начале и конце
  
  // Проверяем email
  body('email')
    .isEmail().withMessage('Некорректный email')
    .normalizeEmail(), // Приводим к стандартному виду
  
  // Проверяем телефон по регулярному выражению из конфига
  body('phone')
    .matches(config.phoneRegex).withMessage('Телефон должен быть в формате +7(XXX)XXX-XX-XX')
];

// Правила для обновления клиента
exports.updateCustomer = [
  // ID в URL должен быть числом
  param('id').isInt().withMessage('ID должен быть числом'),
  
  // Все поля ниже опциональны (могут не прийти)
  body('name')
    .optional()
    .isString().withMessage('Имя должно быть строкой')
    .isLength({ min: config.nameLimits.min, max: config.nameLimits.max })
    .withMessage(`Имя должно быть от ${config.nameLimits.min} до ${config.nameLimits.max} символов`)
    .trim(),
  
  body('email')
    .optional()
    .isEmail().withMessage('Некорректный email')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .matches(config.phoneRegex).withMessage('Телефон должен быть в формате +7(XXX)XXX-XX-XX')
];