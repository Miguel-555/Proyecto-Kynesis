function cerrarSesion() {
  // Elimina datos del usuario almacenados
  localStorage.removeItem("usuarioId");
  localStorage.removeItem("usuarioRol");
  localStorage.removeItem("usuarioNombre");

  // Redirecciona a la página de login
  window.location.href = "../html/login.html";
}
