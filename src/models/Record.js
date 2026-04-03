const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Record = sequelize.define("Record", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    validate: {
      isDecimal: true,
      min: 0
    }
  },
  type: {
    type: DataTypes.ENUM("income", "expense"),
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [1, 50]
    }
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  deletedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  paranoid: false
});

Record.belongsTo(User, { foreignKey: "createdBy", as: "creator" });
User.hasMany(Record, { foreignKey: "createdBy" });

module.exports = Record;