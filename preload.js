window.addEventListener('DOMContentLoaded', () => {
    console.log('Aplicación cargada con éxito')
  })
  
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  guardarPaciente: (paciente) => ipcRenderer.invoke('guardar-paciente', paciente),
  obtenerPacientes: () => ipcRenderer.invoke('obtener-pacientes'),
  eliminarPaciente: (id) => ipcRenderer.invoke('eliminar-paciente', id),
  obtenerDetalles: (documento) => ipcRenderer.invoke('obtener-detalles-paciente', documento),
  actualizarPaciente: (paciente) => ipcRenderer.invoke('actualizar-paciente', paciente),
  obtenerPacientesSinFicha: () => ipcRenderer.invoke('obtener-pacientes-sin-ficha'),
  guardarFichaMedica: (ficha) => ipcRenderer.invoke('guardar-ficha-medica', ficha),
  onFichaGuardada: (callback) => ipcRenderer.on('ficha-guardada', (_, res) => callback(res)),
  buscarFichasMedicas: (documento) => ipcRenderer.invoke('buscar-fichas-medicas', documento),
  obtenerFichaPorDocumento: (documento) => ipcRenderer.invoke('buscar-fichas-medicas', documento),
  obtenerFichaMedica: (pacienteId) => ipcRenderer.invoke('obtener-ficha-medica', pacienteId),
  actualizarFichaMedica: (datos) => ipcRenderer.invoke('actualizar-ficha-medica', datos),
  eliminarFichaMedica: (documento) => ipcRenderer.invoke('eliminar-ficha-medica', documento),
  guardarUsuario: (usuario) => ipcRenderer.invoke('guardar-usuario', usuario),
  codigoExiste: (codigo) => ipcRenderer.invoke('codigo-existe', codigo),
  obtenerUsuarios: () => ipcRenderer.invoke('obtener-usuarios'),
  actualizarUsuario: (usuario) => ipcRenderer.invoke('actualizar-usuario', usuario),
  verificarContrasenaUsuario: (id, contrasena) => ipcRenderer.invoke('verificar-contrasena', id, contrasena),
  verificarLogin: (codigo, contrasena) => ipcRenderer.invoke('verificar-login', { codigo, contrasena }),
  guardarInsumo: (insumo, usuario_id) => ipcRenderer.invoke('guardar-insumo', insumo, usuario_id),
  guardarMovimiento: (movimiento, usuario_id) => ipcRenderer.invoke('guardar-movimiento', movimiento, usuario_id),
  obtenerMovimientos: (insumo_id) => ipcRenderer.invoke('obtener-movimientos', insumo_id),
  obtenerInsumos: () => ipcRenderer.invoke('obtener-insumos'),
  actualizarInsumo: (insumo) => ipcRenderer.invoke('actualizar-insumo', insumo),
  eliminarInsumo: (id) => ipcRenderer.invoke('eliminar-insumo', id),
  abrirDocumento: () => ipcRenderer.send('abrir-documento') //ver pdf de la parte de Ayuda
});

ipcRenderer.on('paciente-guardado', (_, res) => {
  if (!res.ok) {
    alert("❌ Error al guardar: " + res.error);
  }
});
