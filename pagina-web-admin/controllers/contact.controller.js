const db = require("../database/db");
const { enviarCorreoAdmin, enviarCorreoCliente } = require("../services/mail.service");

exports.enviarContacto = async (req, res) => {
  try {
    const { nombre, correo, mensaje } = req.body;

    // 1. Guardar en la base de datos
    db.run(
      "INSERT INTO clientes (nombre, correo, mensaje) VALUES (?, ?, ?)",
      [nombre, correo, mensaje]
    );

    // 2. Enviar correo al admin
    await enviarCorreoAdmin(nombre, correo, mensaje);

    // 3. Enviar correo de confirmación al cliente
    await enviarCorreoCliente(correo, nombre);

    res.json({ ok: true, message: "Mensaje enviado correctamente" });
    
  } catch (error) {
    console.error("Error en enviarContacto:", error);
    res.status(500).json({ 
      ok: false, 
      error: "Error al enviar el mensaje" 
    });
  }
};