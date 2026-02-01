
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
  user: "consultoriait62@gmail.com",
    pass: "hiibfaoncwhjuxiw"
  }
});

// Función para enviar correo al admin
module.exports.enviarCorreoAdmin = async function(nombre, correo, mensaje) {
  await transporter.sendMail({
    from: correo,
    to: "consultoriait62@gmail.com", // correo del admin
    subject: "Nuevo mensaje desde la web",
    text: `
Nombre: ${nombre}
Correo: ${correo}
Mensaje:
${mensaje}
`
  });
};

// Función para enviar correo de confirmación al cliente
module.exports.enviarCorreoCliente = async function(correoCliente, nombreCliente) {
  await transporter.sendMail({
    from: "consultoriait62@gmail.com", // Tu correo
    to: correoCliente, // Correo del cliente
    subject: "Gracias por contactarnos",
    html: `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #f8f9fa; padding: 20px; text-align: center; }
        .content { padding: 30px 20px; }
        .footer { background-color: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>¡Gracias por contactarnos!</h2>
        </div>
        <div class="content">
            <p>Hola <strong>${nombreCliente}</strong>,</p>
            <p>Hemos recibido tu mensaje correctamente. Te estaremos respondiendo en un lapso de <strong>24 horas</strong>.</p>
            <p>Si tienes alguna urgencia, no dudes en contactarnos nuevamente.</p>
            <p>Saludos cordiales,<br>El equipo de soporte</p>
        </div>
        <div class="footer">
            <p>Este es un correo automático, por favor no responder a este mensaje.</p>
        </div>
    </div>
</body>
</html>
`
  });
};