const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database.db");

db.run(`
CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  correo TEXT,
  mensaje TEXT,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);

module.exports = db;
