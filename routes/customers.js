// Маршруты для работы с клиентами
// Связывают URL с контроллерами и применяют валидацию

const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const auth = require('../middleware/auth');
const { createCustomer, updateCustomer } = require('../validators/customer');

// Публичные маршруты 
router.get('/', customerController.getAllCustomers);      
router.get('/:id', customerController.getCustomerById);   

// создать клиента
router.post('/', auth, ...createCustomer, customerController.createCustomer);

// бновить клиента
router.put('/:id', auth, ...updateCustomer, customerController.updateCustomer);

// удалить клиента
router.delete('/:id', auth, customerController.deleteCustomer);

module.exports = router;