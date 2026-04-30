const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Mirrors db.sql: departments table
const Department = sequelize.define('Department', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: 'uq_dept_name',        // matches UNIQUE KEY uq_dept_name (name)
    validate: { notEmpty: true },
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
  tableName: 'departments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Department;
