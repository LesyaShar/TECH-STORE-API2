// Этот middleware проверяет, авторизован ли пользователь
// Использует базовую аутентификацию (Basic Auth)

const config = require('../config'); // Подключаем настройки с логином/паролем админа
const AppError = require('../utils/appError'); // Класс для ошибок

const authMiddleware = (req, res, next) => {
  // Берем заголовок Authorization из запроса
  const authHeader = req.headers.authorization;
  
  // Проверяем, есть ли заголовок и начинается ли он с 'Basic '
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return next(new AppError('Отсутствуют учетные данные', 401));
  }
  
  // Декодируем Base64 строку (basic auth кодирует логин:пароль в base64)
  const base64Credentials = authHeader.split(' ')[1];
  const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
  const [username, password] = credentials.split(':');
  
  // Сравниваем с данными из конфига
  if (username === config.admin.username && password === config.admin.password) {
    return next(); // Всё ок, пропускаем дальше
  }
  
  // Если не совпало - ошибка
  next(new AppError('Неверное имя пользователя или пароль', 401));
};

module.exports = authMiddleware;