const { Sequelize } = require("sequelize");
require("dotenv").config();

let sequelize;

if (process.env.DATABASE_URL.includes("sqlite")) {
  // SQLite configuration for local development
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: "sqlite",
    storage: process.env.DATABASE_URL.replace("sqlite://", "") || ":memory:",
    logging: false
  });
} else {
  // PostgreSQL configuration for production
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: "postgres",
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    logging: false
  });
}

module.exports = sequelize;