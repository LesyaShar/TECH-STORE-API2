const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'store.db');
const db = new Database(dbPath, { verbose: console.log });

// Включаем поддержку внешних ключей
db.pragma('foreign_keys = ON');

// Создание таблиц
db.exec(`
  CREATE TABLE IF NOT EXISTS pvz (
    id INTEGER PRIMARY KEY,
    address TEXT NOT NULL,
    city TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK(length(name) >= 3 AND length(name) <= 50),
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL UNIQUE,
    registeredAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customerId INTEGER NOT NULL,
    totalPrice REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL CHECK(status IN ('new', 'processing', 'ready_for_pickup', 'completed', 'canceled')),
    pvzId INTEGER NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE RESTRICT,
    FOREIGN KEY (pvzId) REFERENCES pvz(id) ON DELETE RESTRICT
  );

  CREATE TABLE IF NOT EXISTS order_items (
    orderId INTEGER NOT NULL,
    productName TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    price REAL NOT NULL CHECK(price >= 0),
    PRIMARY KEY (orderId, productName),
    FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
  );
`);

// Заполнение таблицы ПВЗ начальными данными
const pvzCount = db.prepare('SELECT COUNT(*) as count FROM pvz').get().count;

if (pvzCount === 0) {
  const pvzList = [
    [1, 'ул. Ленина, 10', 'Москва'],
    [2, 'пр. Мира, 25', 'Санкт-Петербург'],
    [3, 'ул. Гагарина, 5', 'Екатеринбург'],
    [4, 'ул. Кирова, 15', 'Казань'],
    [5, 'пр. Победы, 7', 'Новосибирск']
  ];

  const insertPvz = db.prepare('INSERT INTO pvz (id, address, city) VALUES (?, ?, ?)');
  
  const transaction = db.transaction(() => {
    for (const pvz of pvzList) {
      insertPvz.run(...pvz);
    }
  });
  
  transaction();
}

module.exports = db;