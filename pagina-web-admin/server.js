const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());
app.use(express.static("public"));

app.use("/contacto", require("./routes/contact.routes"));
app.use("/login", require("./routes/auth.routes"));
app.use("/clientes", require("./routes/clientes.routes"));

app.listen(3000, () =>
  console.log("Servidor activo en http://localhost:3000")
);
