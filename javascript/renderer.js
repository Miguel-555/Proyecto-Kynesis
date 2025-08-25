function cargarVista(ruta) {
  fetch(ruta)
    .then(res => res.text())
    .then(html => {
      document.getElementById('contenido').innerHTML = html;

      // 🔧 Preparar lógica según la vista cargada
      if (ruta.includes('inventario.html')) {
        const script = document.createElement('script');
        script.src = '../javascript/inventario.js';
        script.onload = () => {
          if (typeof inicializarInventario === 'function') {
            inicializarInventario();
          } else {
            console.warn("⚠️ inicializarInventario no está definida.");
          }
        };
        document.body.appendChild(script);

      } else if (ruta.includes('paciente.html')) {
        const script = document.createElement('script');
        script.src = '../javascript/pacientes.js';
        script.onload = () => {
          if (typeof mostrarVista === 'function') {
            console.log("📥 Vista de pacientes cargada, activando mostrarVista('datos')");
            mostrarVista('datos');
          } else {
            console.warn("⚠️ mostrarVista no está definida.");
          }
        };
        document.body.appendChild(script);

      } else if (ruta.includes('fichamedica.html')) {
        const script = document.createElement('script');
        script.src = '../javascript/fichamedica.js';
        script.onload = () => {
          if (typeof mostrarVistaFicha === 'function') {
            console.log("📥 Vista de ficha médica cargada, activando mostrarVistaFicha('sin-ficha')");
            mostrarVistaFicha('sin-ficha');
          } else {
            console.warn("⚠️ mostrarVistaFicha no está definida.");
          }

          if (typeof inicializarFormularioFicha === 'function') {
            console.log("📥 Inicializando formulario ficha médica");
            inicializarFormularioFicha();
          } else {
            console.warn("⚠️ inicializarFormularioFicha no está definida.");
          }
        };
        document.body.appendChild(script);

        } else if (ruta.includes('usuarios.html')) {
        const script = document.createElement('script');
        script.src = '../javascript/usuarios.js';
        script.onload = async () => {
          try {
            if (typeof window.api !== "undefined") {
              usuarios = await window.api.obtenerUsuarios();
              if (typeof renderizarUsuarios === 'function') {
                renderizarUsuarios();
              } else {
                console.warn("⚠️ renderizarUsuarios no está definida.");
              }
            }
            // Aquí inicializamos toggle de contraseñas
            if (typeof inicializarToggleContrasenas === 'function') {
              inicializarToggleContrasenas();
            } else {
              console.warn("⚠️ inicializarToggleContrasenas no está definida.");
            }
          } catch (error) {
            console.error("Error al cargar usuarios:", error);
          }
        };
        document.body.appendChild(script);

      } else if (ruta.includes('configuracion.html')) {
        const script = document.createElement('script');
        script.src = '../javascript/configuracion.js';
        document.body.appendChild(script);
      }

    })
    .catch(error => {
      console.error('Error cargando vista:', error);
      document.getElementById('contenido').innerHTML = '<p>Error al cargar la vista.</p>';
    });
}

window.addEventListener('DOMContentLoaded', () => {
  const rol = localStorage.getItem('usuarioRol') || 'usuario';
  const linkUsuarios = document.getElementById('link-usuarios');

  if (rol !== 'admin' && linkUsuarios) {
    linkUsuarios.style.display = 'none';
  }

  // También puedes mostrar el nombre de usuario dinámicamente:
  const nombreUsuario = localStorage.getItem('usuarioNombre') || 'Usuario';
  const spanNombre = document.getElementById('nombre-usuario');
  if (spanNombre) {
    spanNombre.textContent = nombreUsuario;
  }
});
