const { Router } = require('express');
const authenticate = require('../../middleware/auth');
const ctrl = require('./employee.controller');

const router = Router();

router.use(authenticate);

router.get('/',                    ctrl.getAll);
router.get('/stats/highest-paid',  ctrl.highestPaid);
router.get('/:id',                 ctrl.getOne);
router.post('/',                   ctrl.create);
router.put('/:id',                 ctrl.update);
router.delete('/:id',              ctrl.remove);

module.exports = router;
