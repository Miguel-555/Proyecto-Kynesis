window.addEventListener('DOMContentLoaded', () => {
    cargarVista('inicio.html'); // Carga la vista de Inicio automáticamente
});

window.addEventListener('DOMContentLoaded', () => {
  const rol = localStorage.getItem("usuarioRol") || 'usuario';
  const nombre = localStorage.getItem("usuarioNombre") || 'Invitado';

  const infoUsuarioDiv = document.getElementById("info-usuario");
  if (!infoUsuarioDiv) return;

  // Cambiar el texto "Usuario:" o "Admin:"
  const etiqueta = rol.toLowerCase() === 'admin' ? 'Admin:' : 'Usuario:';

  // Actualizar el texto en el span correspondiente
  // Asumiendo estructura: <span>Usuario:</span> <span id="nombre-usuario">Miguel</span>
  const spans = infoUsuarioDiv.querySelectorAll('span');
  if (spans.length >= 3) {
    spans[1].textContent = etiqueta;
    spans[2].textContent = nombre;
  }
});
