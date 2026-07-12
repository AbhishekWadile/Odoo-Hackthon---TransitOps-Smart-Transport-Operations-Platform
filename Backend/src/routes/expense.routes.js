const express = require('express');
const ExpenseController = require('../controllers/expense.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/fuel', authenticate, ExpenseController.getFuelLogs);
router.post('/fuel', authenticate, authorize(['Fleet Manager', 'Dispatcher']), ExpenseController.logFuel);

router.get('/other', authenticate, ExpenseController.getExpenses);
router.post('/other', authenticate, authorize(['Fleet Manager', 'Dispatcher']), ExpenseController.logExpense);

module.exports = router;
