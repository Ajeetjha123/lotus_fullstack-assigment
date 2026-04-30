const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Mirrors db.sql: employees table
const Employee = sequelize.define('Employee', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: 'uq_emp_email',        // matches UNIQUE KEY uq_emp_email (email)
    validate: { isEmail: true },
  },
  department_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
    references: {                  // matches CONSTRAINT fk_department FOREIGN KEY
      model: 'departments',
      key: 'id',
    },
    onDelete: 'SET NULL',          // matches ON DELETE SET NULL
  },
  salary: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    validate: { min: 0.01 },       // app-level guard (no CHECK in db.sql)
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,              // matches NOT NULL
    defaultValue: DataTypes.NOW,
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,              // matches NOT NULL
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'employees',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Employee;
