function mostrarConfig(seccion) {
  const contenedor = document.getElementById('config-content');

  switch (seccion) {
    case 'documentacion':
      contenedor.innerHTML = `
        <h3>📄 Documentación del Sistema</h3>
        <p>Aquí podrás abrir el manual de uso del sistema (PDF).</p>
        <button id="abrir-pdf">📂 Abrir Manual de Usuario</button>
      `;
      document.getElementById('abrir-pdf').addEventListener('click', () => {
        window.api.abrirDocumento();
      });
      break;

    case 'soporte':
      contenedor.innerHTML = `
        <h3>📞 Contacto de los Desarrolladores</h3>
        <p>Si necesitas ayuda, puedes comunicarte a:</p>
        <ul>
          <li>📱 WhatsApp: +595 984 036 471</li>
          <li>📧 Correo: soporte@kynesis.com</li>
        </ul>
      `;
      break;
  }
}
