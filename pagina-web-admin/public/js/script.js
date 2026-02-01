function mostrar(id) {
  document.querySelectorAll(".contenido").forEach(sec => {
    sec.style.display = "none";
  });
  document.getElementById(id).style.display = "block";
}

function abrirLogin() {
  modalLogin.style.display = "flex";
}

function cerrarLogin() {
  modalLogin.style.display = "none";
}

function login() {
  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      usuario: user.value,
      password: pass.value
    })
  })
  .then(res => res.json())
  .then(d => {
    if (d.ok) window.location = "admin.html";
    else alert("Credenciales incorrectas");
  });
}

function enviar() {
  fetch("/contacto", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: nombre.value,
      correo: correo.value,
      mensaje: mensaje.value
    })
  }).then(() => {
    alert("Mensaje enviado correctamente");
    nombre.value = correo.value = mensaje.value = "";
  });
}
