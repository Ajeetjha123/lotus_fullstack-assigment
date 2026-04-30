const sequelize = require('../../config/database');
const Department = require('./department.model');
const Employee   = require('../employees/employee.model');

function validateDepartment({ name }) {
  const errors = [];
  if (!name?.trim()) errors.push('Department name is required');
  return errors;
}

async function getAll(req, res, next) {
  try {
    const departments = await Department.findAll({ order: [['name', 'ASC']] });
    res.json(departments);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const errors = validateDepartment(req.body);
    if (errors.length) return res.status(422).json({ errors });

    const dept = await Department.create({ name: req.body.name.trim() });
    res.status(201).json(dept);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const errors = validateDepartment(req.body);
    if (errors.length) return res.status(422).json({ errors });

    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });

    await dept.update({ name: req.body.name.trim() });
    res.json(dept);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    await dept.destroy();
    res.status(204).send();
  } catch (err) { next(err); }
}

async function employeeCount(req, res, next) {
  try {
    const data = await Department.findAll({
      attributes: [
        'id',
        'name',
        [sequelize.fn('COUNT', sequelize.col('Employees.id')), 'employee_count'],
      ],
      include: [{ model: Employee, attributes: [] }],
      group: ['Department.id', 'Department.name'],
      order: [['name', 'ASC']],
    });
    res.json(data);
  } catch (err) { next(err); }
}

async function averageSalary(req, res, next) {
  try {
    const data = await Department.findAll({
      attributes: [
        'id',
        'name',
        [sequelize.fn('ROUND', sequelize.fn('AVG', sequelize.col('Employees.salary')), 2), 'avg_salary'],
      ],
      include: [{ model: Employee, attributes: [] }],
      group: ['Department.id', 'Department.name'],
      order: [['name', 'ASC']],
    });
    res.json(data);
  } catch (err) { next(err); }
}

module.exports = { getAll, getOne, create, update, remove, employeeCount, averageSalary };
