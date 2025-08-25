// mostrarModalConfirmacion: alerta personalizada reutilizable con Promise
function mostrarModalConfirmacion(mensaje) {
  console.log('mostrarModalConfirmacion llamada con mensaje:', mensaje);
  return new Promise((resolve) => {
    const fondo = document.createElement('div');
    fondo.classList.add('modal-fondo');

    const modal = document.createElement('div');
    modal.classList.add('modal-contenido');
    modal.innerHTML = `
      <p>${mensaje}</p>
      <div class="modal-botones">
        <button id="confirmar-btn">Sí</button>
        <button id="cancelar-btn">No</button>
      </div>
    `;

    fondo.appendChild(modal);
    document.body.appendChild(fondo);

    document.getElementById('confirmar-btn').onclick = () => {
      document.body.removeChild(fondo);
      resolve(true);
    };
    document.getElementById('cancelar-btn').onclick = () => {
      document.body.removeChild(fondo);
      resolve(false);
    };
  });
}

function mostrarAlertaPersonalizada(mensaje) {
  const alerta = document.getElementById('alerta-sistema');
  const texto = document.getElementById('alerta-mensaje');

  if (!alerta || !texto) {
    console.warn('El contenedor de alerta no existe en el DOM');
    return; 
  }

  texto.textContent = mensaje;
  alerta.classList.remove('oculto');
  alerta.style.display = 'block'; 

  setTimeout(() => {
    alerta.classList.add('oculto');
    alerta.style.display = 'none';
  }, 3000);
}


document.addEventListener("DOMContentLoaded", () => {
  const nombre = localStorage.getItem("usuarioNombre");
  const spanNombre = document.getElementById("nombre-usuario");

  if (nombre && spanNombre) {
    spanNombre.textContent = nombre;
  }
});

//Función de alerta que tiene aceptar
function mostrarAlertaConAceptar(mensaje) {
  return new Promise((resolve) => {
    const fondo = document.createElement('div');
    fondo.classList.add('modal-fondo');

    const modal = document.createElement('div');
    modal.classList.add('modal-contenido');
    modal.innerHTML = `
      <p>${mensaje}</p>
      <div class="modal-botones">
        <button id="aceptar-btn">Aceptar</button>
      </div>
    `;

    fondo.appendChild(modal);
    document.body.appendChild(fondo);

    document.getElementById('aceptar-btn').onclick = () => {
      document.body.removeChild(fondo);
      resolve(); // simplemente continúa
    };
  });
}
