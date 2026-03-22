// Главный файл приложения
// Здесь создается и настраивается сервер

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const specs = require('./swagger');
const config = require('./config');

// Подключаем маршруты
const customerRouter = require('./routes/customers');
const orderRouter = require('./routes/orders');
const pvzRouter = require('./routes/pvz');
const statsRouter = require('./routes/stats');

const app = express();

// Базовые middleware
app.use(cors());                    // Разрешаем апросы
app.use(express.json());             // JSON из тела запроса

// Логгер выводит информацию о каждом запросе
app.use((req, res, next) => {
    const time = new Date().toISOString();
    console.log(`[${time}] ${req.method} ${req.url} - IP: ${req.ip}`);
    next();
});

// Подключаем Swagger документацию
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(specs, {
        explorer: true,
        swaggerOptions: {
            persistAuthorization: true,
        },
        customSiteTitle: 'Магазин техники API Docs',
    })
);

// приветствие
app.get('/', (req, res) => {
    res.json({
        message: 'Добро пожаловать в API магазина техники!',
        docs: '/api-docs - интерактивная документация',
    });
});

// Подключаем все маршруты с префиксом 
app.use('/api/customers', customerRouter);
app.use('/api/orders', orderRouter);
app.use('/api/pvz', pvzRouter);
app.use('/api/stats', statsRouter);

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
    console.error('Ошибка:', err.message);
    console.error(err.stack);
    
    // Определяем статус код 
    const status = typeof err.statusCode === 'number' ? err.statusCode : 500;
    
    res.status(status).json({
        error: err.message || 'Внутренняя ошибка сервера',
    });
});

// Запускаем сервер
const PORT = config.port || 3000;
app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
    console.log(`Документация Swagger: http://localhost:${PORT}/api-docs`);
});