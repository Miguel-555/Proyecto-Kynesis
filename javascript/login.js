document.getElementById("form-login").addEventListener("submit", async function (e) {
  e.preventDefault();

  const codigo = document.getElementById("codigo").value.trim();
  const contrasena = document.getElementById("contraseña").value.trim();
  const mensajeError = document.getElementById("mensaje-error");

  const resultado = await window.api.verificarLogin(codigo, contrasena);

  if (resultado.exito) {
    const rol = resultado.rol;
    
    if (rol !== "admin" && rol !== "usuario") {
      mensajeError.textContent = "❌ Rol de usuario no reconocido.";
      mensajeError.style.display = "block";
      return;
    }

    localStorage.setItem("usuarioId", resultado.id);
    localStorage.setItem("usuarioRol", rol);
    localStorage.setItem("usuarioNombre", resultado.nombre || '');
    localStorage.setItem("turnoUsuario", resultado.turno || 'mañana');

    window.location.href = "../html/index.html";
  } else {
    mensajeError.textContent = resultado.mensaje || "❌ Código o contraseña incorrectos.";
    mensajeError.style.display = "block";
  }
});

// 👁️ Mostrar u ocultar contraseña
document.getElementById("toggle-password").addEventListener("click", function () {
  const input = document.getElementById("contraseña");
  const tipoActual = input.getAttribute("type");
  const icon = this.querySelector('i');
  input.setAttribute("type", tipoActual === "password" ? "text" : "password");
  
    if (tipoActual === "password") {
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
});
