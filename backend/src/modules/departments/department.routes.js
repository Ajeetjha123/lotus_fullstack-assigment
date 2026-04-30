const { Router } = require('express');
const authenticate = require('../../middleware/auth');
const ctrl = require('./department.controller');

const router = Router();

// Public
router.get('/stats/count',      ctrl.employeeCount);
router.get('/stats/avg-salary', ctrl.averageSalary);
router.get('/',                 ctrl.getAll);
router.get('/:id',              ctrl.getOne);

// Protected
router.post('/',    authenticate, ctrl.create);
router.put('/:id',  authenticate, ctrl.update);
router.delete('/:id', authenticate, ctrl.remove);

module.exports = router;
