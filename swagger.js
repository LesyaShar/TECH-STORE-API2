// Настройка Swagger для автоматической генерации документации API

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API магазина техники',
            version: '1.0.0',
            description: 'REST API для управления магазином техники',
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Локальный сервер',
            },
        ],
        components: {
            securitySchemes: {
                basicAuth: {
                    type: 'http',
                    scheme: 'basic',
                    description: 'Введите логин и пароль администратора',
                },
            },
            schemas: {
                Customer: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        name: { type: 'string', example: 'Иван Петров' },
                        email: { type: 'string', format: 'email', example: 'ivan@mail.com' },
                        phone: { type: 'string', example: '+7(999)123-45-67' },
                        registeredAt: { type: 'string', format: 'date-time' },
                    },
                },
                Order: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        customerId: { type: 'integer', example: 1 },
                        totalPrice: { type: 'number', example: 15000 },
                        status: { 
                            type: 'string',
                            enum: ['new', 'processing', 'ready_for_pickup', 'completed', 'canceled'],
                            example: 'new'
                        },
                        pvzId: { type: 'integer', example: 1 },
                        createdAt: { type: 'string', format: 'date-time' },
                        items: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    productName: { type: 'string', example: 'Ноутбук' },
                                    quantity: { type: 'integer', example: 1 },
                                    price: { type: 'number', example: 50000 },
                                },
                            },
                        },
                    },
                },
                PVZ: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        address: { type: 'string', example: 'ул. Ленина, 10' },
                        city: { type: 'string', example: 'Москва' },
                    },
                },
                Error: {
                    type: 'object',
                    properties: {
                        error: { type: 'string', example: 'Сообщение об ошибке' },
                    },
                },
            },
        },
    },
    apis: ['./docs/*.yaml'], // Путь к YAML-файлам с описанием маршрутов
};

module.exports = swaggerJsdoc(options);