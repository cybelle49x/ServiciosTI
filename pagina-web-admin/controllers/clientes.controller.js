const db = require("../database/db");

exports.listar = (req, res) => {
  db.all("SELECT * FROM clientes", (err, rows) => {
    res.json(rows);
  });
};
