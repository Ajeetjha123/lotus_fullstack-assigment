const Employee   = require('./employee.model');
const Department = require('../departments/department.model');

const deptInclude = { model: Department, as: 'department', attributes: ['id', 'name'] };

function validateEmployee({ name, email, salary }) {
  const errors = [];
  if (!name?.trim())                          errors.push('Name is required');
  if (!email || !/\S+@\S+\.\S+/.test(email)) errors.push('Valid email is required');
  if (!salary || Number(salary) <= 0)         errors.push('Salary must be a positive number');
  return errors;
}

async function getAll(req, res, next) {
  try {
    const employees = await Employee.findAll({
      include: [deptInclude],
      order: [['name', 'ASC']],
    });
    res.json(employees);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const emp = await Employee.findByPk(req.params.id, { include: [deptInclude] });
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const errors = validateEmployee(req.body);
    if (errors.length) return res.status(422).json({ errors });

    const emp = await Employee.create(req.body);
    res.status(201).json(emp);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const errors = validateEmployee(req.body);
    if (errors.length) return res.status(422).json({ errors });

    const emp = await Employee.findByPk(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });

    await emp.update(req.body);
    res.json(await Employee.findByPk(emp.id, { include: [deptInclude] }));
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const emp = await Employee.findByPk(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    await emp.destroy();
    res.status(204).send();
  } catch (err) { next(err); }
}

async function highestPaid(req, res, next) {
  try {
    const emp = await Employee.findOne({
      include: [deptInclude],
      order: [['salary', 'DESC']],
    });
    if (!emp) return res.status(404).json({ message: 'No employees found' });
    res.json(emp);
  } catch (err) { next(err); }
}

module.exports = { getAll, getOne, create, update, remove, highestPaid };
