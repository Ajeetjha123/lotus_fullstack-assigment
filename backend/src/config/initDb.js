const sequelize = require("./database");

const User = require("../modules/auth/auth.model");
const Department = require("../modules/departments/department.model");
const Employee = require("../modules/employees/employee.model");

Department.hasMany(Employee, {
  foreignKey: "department_id",
  onDelete: "SET NULL",
  constraints: false,
});
Employee.belongsTo(Department, {
  foreignKey: "department_id",
  as: "department",
  constraints: false,
});

async function initDb() {
  await sequelize.authenticate();
  console.log("MySQL connected successfully");

  await sequelize.sync({ alter: true });
  console.log("Database tables synced successfully");
}

module.exports = { initDb, User, Department, Employee };
