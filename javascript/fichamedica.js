// Muestra solo la vista correspondiente y carga datos si aplica
function mostrarVistaFicha(idVista) {
  document.querySelectorAll('.modulo').forEach(v => v.style.display = 'none');
  const vista = document.getElementById(`vista-${idVista}`);
  if (!vista) return;
  vista.style.display = 'block';

  if (idVista === 'sin-ficha') {
    mostrarPacientesSinFicha();
  }
  if (idVista === 'buscar-ficha') {
    mostrarFichas();
  }
}

//Mostrar pacientes sin ficha
async function mostrarPacientesSinFicha() {
  const tablaSinFicha = document.getElementById('tabla-sin-ficha');
  if (!tablaSinFicha) return;

  const pacientesSinFicha = await window.api.obtenerPacientesSinFicha();
  tablaSinFicha.innerHTML = '';

  if (pacientesSinFicha.length === 0) {
    tablaSinFicha.innerHTML = `<tr><td colspan="4">No hay pacientes sin ficha médica.</td></tr>`;
    return;
  }

  pacientesSinFicha.forEach(p => {
    const nombreCompleto = [p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido].filter(Boolean).join(' ');
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${p.documento}</td>
      <td>${nombreCompleto}</td>
      <td>${p.telefono}</td>
      <td>${p.sexo}</td>
      <td>
        <button class="btn-crear-ficha" onclick="abrirFormularioFicha('${p.documento}')">
          ➕ Crear Ficha Médica
        </button>
      </td>
    `;
    tablaSinFicha.appendChild(fila);
  });
}

// Mostrar fichas médicas con filtro opcional por documento
async function mostrarFichas(documento = '') {
  const tablaConFicha = document.getElementById('tabla-con-ficha');
  if (!tablaConFicha) return;

  try {
    let fichas = await window.api.buscarFichasMedicas(documento);
    fichas = aplicarFiltrosFicha(fichas);
    tablaConFicha.innerHTML = '';

    if (fichas.length === 0) {
      tablaConFicha.innerHTML = `<tr><td colspan="3">No se encontraron fichas médicas.</td></tr>`;
      return;
    }

    fichas.forEach(f => {
      const nombreCompleto = [f.primer_nombre, f.segundo_nombre, f.primer_apellido, f.segundo_apellido].filter(Boolean).join(' ');
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${f.paciente_documento}</td>
        <td>${nombreCompleto}</td>
        <td>
          <button class="btn-ver" onclick="verDetallesFicha('${f.paciente_documento}')">Ver Detalles</button>
          <button class="btn-editar" onclick="editarFicha('${f.paciente_documento}')">Editar</button>
          <button class="btn-eliminar" onclick="eliminarFicha('${f.paciente_documento}')">Eliminar</button>
        </td>
      `;
      tablaConFicha.appendChild(fila);
    });
  } catch (error) {
    console.error('Error al cargar fichas médicas:', error);
    tablaConFicha.innerHTML = `<tr><td colspan="3">Error al cargar fichas médicas.</td></tr>`;
  }
}

// Inicializa el formulario de ficha médica con submit
function inicializarFormularioFicha() {
  const formFicha = document.getElementById('form-ficha');
  if (!formFicha) return;

  formFicha.addEventListener('submit', async e => {
    e.preventDefault();

    const idFicha = e.target.dataset.idFicha;

    const ficha = {
      id: idFicha || null,
      documento: formFicha.documento.value.trim(),
      dx_medico: formFicha.dx_medico.value.trim(),
      dx_kinesico: formFicha.dx_kinesico.value.trim(),
      antecedentes: formFicha.antecedentes.value.trim(),
      estudios: formFicha.estudios.value.trim(),
      fc: formFicha.fc.value.trim(),
      fr: formFicha.fr.value.trim(),
      pa: formFicha.pa.value.trim(),
      spo2: formFicha.spo2.value.trim(),
      temp: formFicha.temp.value.trim(),
      app_congenitos: formFicha.app_congenitos.value.trim(),
      app_cardio: formFicha.app_cardio.value.trim(),
      app_respiratorio: formFicha.app_respiratorio.value.trim(),
      app_quirurgico: formFicha.app_quirurgico.value.trim(),
      app_neuro: formFicha.app_neuro.value.trim(),
      app_otros: formFicha.app_otros.value.trim(),
      dolor: formFicha.dolor.value.trim(),
      contracturas: formFicha.contracturas.value.trim(),
      posiciones: formFicha.posiciones.value.trim(),
      tono: formFicha.tono.value.trim(),
      movilidad: formFicha.movilidad.value.trim(),
      fuerza: formFicha.fuerza.value.trim(),
      marcha: formFicha.marcha.value.trim(),
      avd: formFicha.avd.value.trim(),
      pruebas: formFicha.pruebas.value.trim(),
      objetivos: formFicha.objetivos.value.trim(),
      plan: formFicha.plan.value.trim(),
    };

    if (!ficha.documento) {
      await mostrarAlertaConAceptar('El documento es obligatorio');
      return;
    }
    
    // Validar que todos los campos estén completos (excepto ID)
    const nombresLegibles = {
      dx_medico: "Diagnóstico Médico",
      dx_kinesico: "Diagnóstico Kinésico",
      antecedentes: "Antecedentes",
      estudios: "Estudios Complementarios",
      fc: "Frecuencia Cardíaca",
      fr: "Frecuencia Respiratoria",
      pa: "Presión Arterial",
      spo2: "SpO2",
      temp: "Temperatura",
      app_congenitos: "APP Congénitos",
      app_cardio: "APP Cardiovasculares",
      app_respiratorio: "APP Respiratorios",
      app_quirurgico: "APP Quirúrgicos",
      app_neuro: "APP Neurológicos",
      app_otros: "Otros APP",
      dolor: "Dolor",
      contracturas: "Contracturas",
      posiciones: "Posiciones",
      tono: "Tono Muscular",
      movilidad: "Movilidad",
      fuerza: "Fuerza",
      marcha: "Marcha",
      avd: "Actividades de la Vida Diaria",
      pruebas: "Pruebas Funcionales",
      objetivos: "Objetivos del Tratamiento",
      plan: "Plan de Tratamiento"
    };

    for (const [clave, valor] of Object.entries(ficha)) {
      if (clave === 'id' || clave === 'documento' || clave === 'usuario_id' || clave === 'actualizado_por') continue;
      if (!valor || valor.trim() === '') {
        const nombreCampo = nombresLegibles[clave] || clave.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        await mostrarAlertaConAceptar(`El campo "${nombreCampo}" es obligatorio.`);

        const input = document.querySelector(`[name="${clave}"]`);
        if (input) input.focus();

        return;
      }
    }

    // Validar que todos los campos estén completos (excepto ID)
    for (const [clave, valor] of Object.entries(ficha)) {
      if (clave === 'id' || clave === 'documento' || clave === 'usuario_id' || clave === 'actualizado_por') continue;
      if (!valor || valor.trim() === '') {
        const nombreCampo = clave.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        await mostrarAlertaConAceptar(`El campo "${nombreCampo}" es obligatorio.`);

        const input = document.querySelector(`[name="${clave}"]`);
        if (input) input.focus();

        return;
      }
    }

    // Agregar usuarioId aquí:
    const usuarioId = parseInt(localStorage.getItem('usuarioId'),10);
    if (!usuarioId) {
      await mostrarAlertaConAceptarrt('Error: Usuario no autenticado. Por favor inicie sesión nuevamente.');
      return;
    }

    if (idFicha) {
      ficha.actualizado_por = usuarioId;  // 👈 Al editar
    } else {
      ficha.usuario_id = usuarioId;       // 👈 Al crear
    }

    try {
      let respuesta;
      if (idFicha) {
        // ACTUALIZAR FICHA
        respuesta = await window.api.actualizarFichaMedica(ficha);
      } else {
        // CREAR FICHA NUEVA
        respuesta = await window.api.guardarFichaMedica(ficha);
      }

      if (respuesta.ok) {
        mostrarAlertaPersonalizada(idFicha ? '✅ Ficha actualizada correctamente.' : '✅ Ficha médica creada correctamente.');
        cerrarFormularioFicha();
        mostrarFichas();
        mostrarPacientesSinFicha(); // refrescar tabla
      } else {
        await mostrarAlertaConAceptar('❌ Error: ' + respuesta.error);
      }
    } catch (err) {
      await mostrarAlertaConAceptar('❌ Error al procesar ficha médica: ' + err.message);
    }
  });
}

// Mostrar alertas temporales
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

// Funcion de abrir el formulario de ficha médica
function abrirFormularioFicha(documento) {
  if (!documento) {
    console.warn('No se proporcionó un documento al abrir el formulario de ficha.');
    return;
  }

  const modal = document.getElementById('formularioFicha');
  const form = document.getElementById('form-ficha');

  form.reset();
  delete form.dataset.idFicha;

  document.getElementById('ficha-documento').value = documento;

  const botonGuardar = document.getElementById('boton-guardar-ficha');
  if (botonGuardar) {
    botonGuardar.textContent = 'Guardar Ficha';
  }

  modal.classList.remove('oculto');
  modal.style.display = 'flex';

  modal.addEventListener('click', e => {
    if (e.target === modal) cerrarFormularioFicha();
  }, { once: true });
}

//Función de cancelar
function cerrarFormularioFicha() {
  const modal = document.getElementById('formularioFicha');
  modal.classList.add('oculto');
  modal.style.display = 'none';

  const form = document.getElementById('form-ficha');
  form.reset();
  delete form.dataset.idFicha;

  //Cambia el texto a Guardar Ficha
  const botonGuardar = document.getElementById('boton-guardar-ficha');
  if (botonGuardar) {
    botonGuardar.textContent = 'Guardar Ficha';
  }
}

// Funciones para ver detalles de la ficha
async function verDetallesFicha(documento) {
  try {
    const fichas = await window.api.obtenerFichaPorDocumento(documento);
    const ficha = fichas[0];
    if (!ficha) {
      await mostrarAlertaConAceptar("Ficha no encontrada");
      return;
    } 

    function setTextContentSafe(id, text) {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    }

    function calcularEdad(fechaNac) {
      if (!fechaNac) return '';
      const hoy = new Date();
      const nacimiento = new Date(fechaNac);
      let edad = hoy.getFullYear() - nacimiento.getFullYear();
      const mes = hoy.getMonth() - nacimiento.getMonth();
      if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
      }
      return edad;
    }

    setTextContentSafe('detalle-fecha-ingreso', ficha.fecha_ingreso || '');
    setTextContentSafe('detalle-nombre', [ficha.primer_nombre, ficha.segundo_nombre, ficha.primer_apellido, ficha.segundo_apellido].filter(Boolean).join(' '));
    setTextContentSafe('detalle-sexo', ficha.sexo || '');
    setTextContentSafe('detalle-fecha-nac', ficha.fecha_nac || '');
    setTextContentSafe('detalle-edad', calcularEdad(ficha.fecha_nac));
    setTextContentSafe('detalle-documento', ficha.paciente_documento || '');
    setTextContentSafe('detalle-direccion', ficha.direccion || '');
    setTextContentSafe('detalle-telefono', ficha.telefono || '');
    setTextContentSafe('detalle-dx-medico', ficha.dx_medico || '');
    setTextContentSafe('detalle-dx-kinesico', ficha.dx_kinesico || '');
    setTextContentSafe('detalle-antecedentes', ficha.antecedentes || '');
    setTextContentSafe('detalle-estudios', ficha.estudios || '');
    setTextContentSafe('detalle-fc', ficha.fc || '');
    setTextContentSafe('detalle-fr', ficha.fr || '');
    setTextContentSafe('detalle-pa', ficha.pa || '');
    setTextContentSafe('detalle-spo2', ficha.spo2 || '');
    setTextContentSafe('detalle-temp', ficha.temp || '');
    setTextContentSafe('detalle-app-congenitos', ficha.app_congenitos || '');
    setTextContentSafe('detalle-app-cardio', ficha.app_cardio || '');
    setTextContentSafe('detalle-app-respiratorio', ficha.app_respiratorio || '');
    setTextContentSafe('detalle-app-quirurgico', ficha.app_quirurgico || '');
    setTextContentSafe('detalle-app-neuro', ficha.app_neuro || '');
    setTextContentSafe('detalle-app-otros', ficha.app_otros || '');
    setTextContentSafe('detalle-dolor', ficha.dolor || '');
    setTextContentSafe('detalle-contracturas', ficha.contracturas || '');
    setTextContentSafe('detalle-posiciones', ficha.posiciones || '');
    setTextContentSafe('detalle-tono', ficha.tono || '');
    setTextContentSafe('detalle-movilidad', ficha.movilidad || '');
    setTextContentSafe('detalle-fuerza', ficha.fuerza || '');
    setTextContentSafe('detalle-marcha', ficha.marcha || '');
    setTextContentSafe('detalle-avd', ficha.avd || '');
    setTextContentSafe('detalle-pruebas', ficha.pruebas || '');
    setTextContentSafe('detalle-objetivos', ficha.objetivos || '');
    setTextContentSafe('detalle-plan', ficha.plan || '');
    setTextContentSafe('detalle-creado-por', ficha.usuario_creador || '');

    // Mostrar actualizado por solo si cumple condiciones
    const mostrarActualizacion = (
      ficha.actualizado_por &&
      ficha.actualizado_por !== ficha.usuario_id &&
      ficha.fecha_actualizacion &&
      ficha.fecha_actualizacion !== ficha.fecha_creacion
    );

    if (mostrarActualizacion) {
      setTextContentSafe('detalle-actualizado-por', ficha.usuario_actualizador || '');

      if (ficha.fecha_actualizacion) {
        const fechaAct = new Date(ficha.fecha_actualizacion);
        const formateadaAct = fechaAct.toLocaleString('es-PY', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
        setTextContentSafe('detalle-fecha-actualizacion', formateadaAct);
      } else {
        setTextContentSafe('detalle-fecha-actualizacion', '');
      }

      // Mostrar los párrafos
      document.getElementById('detalle-actualizado-por-container').style.display = 'block';
      document.getElementById('detalle-fecha-actualizacion-container').style.display = 'block';
    } else {
      setTextContentSafe('detalle-actualizado-por', '');
      setTextContentSafe('detalle-fecha-actualizacion', '');

      // Ocultar los párrafos
      document.getElementById('detalle-actualizado-por-container').style.display = 'none';
      document.getElementById('detalle-fecha-actualizacion-container').style.display = 'none';
    }

    // Fecha de Creación (con formato completo)
    if (ficha.fecha_creacion) {
      const fecha = new Date(ficha.fecha_creacion);
      const formateada = fecha.toLocaleString('es-PY', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });

      const contenedor = document.getElementById('detalle-fecha-creacion');
      if (contenedor) {
        contenedor.textContent = formateada;
      }
    }

    // Ocultar otras vistas y mostrar solo esta
    document.querySelectorAll('.modulo').forEach(m => m.style.display = 'none');

    const detalleFicha = document.getElementById('vista-detalle-ficha');
    if (detalleFicha) {
      detalleFicha.style.display = 'block';
    } else {
      console.warn('No se encontró la sección vista-detalle-ficha en el DOM');
    }
  } catch (err) {
    console.error('Error al mostrar detalles de la ficha:', err);
    await mostrarAlertaConAceptar('Ocurrió un error al cargar los detalles.');
  }
}

//Fución para editar ficha médica 
async function editarFicha(documento) {
  console.log('Editar ficha', documento);
  try {
    const fichas = await window.api.obtenerFichaPorDocumento(documento);
    const ficha = fichas[0];
    if (!ficha) {
      await mostrarAlertaConAceptar("Ficha no encontrada");
      return; 
    }

    // Abrir modal
    abrirFormularioFicha(documento);

    // Cambiar texto botón a actualizar
    const botonGuardar = document.getElementById('boton-guardar-ficha');
    if (botonGuardar) botonGuardar.textContent = 'Actualizar Ficha';

    // Cargar datos en formulario
    document.getElementById('ficha-documento').value = ficha.paciente_documento || '';
    document.getElementById('dx-medico').value = ficha.dx_medico || '';
    document.getElementById('dx-kinesico').value = ficha.dx_kinesico || '';
    document.getElementById('antecedentes').value = ficha.antecedentes || '';
    document.getElementById('estudios').value = ficha.estudios || '';
    document.getElementById('fc').value = ficha.fc || '';
    document.getElementById('fr').value = ficha.fr || '';
    document.getElementById('pa').value = ficha.pa || '';
    document.getElementById('spo2').value = ficha.spo2 || '';
    document.getElementById('temp').value = ficha.temp || '';
    document.getElementById('app-congenitos').value = ficha.app_congenitos || '';
    document.getElementById('app-cardio').value = ficha.app_cardio || '';
    document.getElementById('app-respiratorio').value = ficha.app_respiratorio || '';
    document.getElementById('app-quirurgico').value = ficha.app_quirurgico || '';
    document.getElementById('app-neuro').value = ficha.app_neuro || '';
    document.getElementById('app-otros').value = ficha.app_otros || '';
    document.getElementById('dolor').value = ficha.dolor || '';
    document.getElementById('contracturas').value = ficha.contracturas || '';
    document.getElementById('posiciones').value = ficha.posiciones || '';
    document.getElementById('tono').value = ficha.tono || '';
    document.getElementById('movilidad').value = ficha.movilidad || '';
    document.getElementById('fuerza').value = ficha.fuerza || '';
    document.getElementById('marcha').value = ficha.marcha || '';
    document.getElementById('avd').value = ficha.avd || '';
    document.getElementById('pruebas').value = ficha.pruebas || '';
    document.getElementById('objetivos').value = ficha.objetivos || '';
    document.getElementById('plan').value = ficha.plan || '';

    // Guardar el id de ficha para el submit
    document.getElementById('form-ficha').dataset.idFicha = ficha.id || '';
  } catch (error) {
    console.error("Error al cargar ficha para editar:", error);
    await mostrarAlertaConAceptar("Error al cargar ficha para editar");
  }
}

//Eliminar ficha médica
async function eliminarFicha(documento) {
  const confirmar = await mostrarModalConfirmacion("¿Estás seguro de que deseas eliminar esta ficha médica?");
  if (!confirmar) return;

  try {
    const resultado = await window.api.eliminarFichaMedica(documento);
    if (resultado.ok) {
      mostrarAlertaPersonalizada('✅ Ficha médica eliminada correctamente.');
      mostrarFichas();              // Recarga la tabla con fichas
      mostrarPacientesSinFicha();   // Recarga la tabla sin fichas
    } else {
      await mostrarAlertaConAceptar('❌ Error al eliminar ficha médica: ' + resultado.error);
    }
  } catch (error) {
    console.error('Error al eliminar ficha:', error);
    await mostrarAlertaConAceptar('❌ Error inesperado al eliminar ficha médica');
  }
}

// Volver al listado desde vista detalle
function volverAListado() {
  document.getElementById('vista-detalle-ficha').style.display = 'none';
  document.getElementById('vista-buscar-ficha').style.display = 'block';
  mostrarFichas();
}

// Función para filtrar fichas médicas por Documento o Nombre
function filtrarFichasMedicas() {
  const filtro = document.getElementById("buscador-ficha").value.toLowerCase();
  const filas = document.querySelectorAll("#tabla-con-ficha tr");
  let hayVisible = false;

  filas.forEach((fila) => {
    const celdas = fila.querySelectorAll("td");
    if (celdas.length >= 2) {
      const documento = celdas[0].textContent.toLowerCase();
      const nombre = celdas[1].textContent.toLowerCase();

      if (documento.includes(filtro) || nombre.includes(filtro)) {
        fila.style.display = "";
        hayVisible = true;
      } else {
        fila.style.display = "none";
      }
    }
  });

  // Mostrar mensaje si no hay resultados visibles
  const tablaConFicha = document.getElementById("tabla-con-ficha");
  // Primero remover fila mensaje si ya existiera para evitar duplicados
  const filaMensajeExistente = document.getElementById("fila-mensaje-no-resultados");
  if (filaMensajeExistente) {
    filaMensajeExistente.remove();
  }

  if (!hayVisible) {
    const filaMensaje = document.createElement("tr");
    filaMensaje.id = "fila-mensaje-no-resultados";
    filaMensaje.innerHTML = `<td colspan="3" style="font-style: italic;">No se encontraron fichas médicas.</td>`;
    tablaConFicha.appendChild(filaMensaje);
  }
}

// Al cargar DOM, mostrar fichas médicas
document.addEventListener('DOMContentLoaded', () => {
  inicializarFormularioFicha();

  const buscador = document.getElementById('buscador-ficha');
  if (buscador) {
    buscador.addEventListener('input', () => {
      filtrarFichasMedicas();
    });
  }

  mostrarVistaFicha('sin-ficha');
});

function toggleFiltrosFicha() {
  const bloque = document.getElementById("bloque-filtros-ficha");
  const boton = document.getElementById("btn-toggle-filtros-ficha");

  bloque.classList.toggle("activo");

  if (bloque.classList.contains("activo")) {
    boton.textContent = "🔼 Ocultar Filtros";
  } else {
    boton.textContent = "🔽 Mostrar Filtros";
  }
}

function aplicarFiltrosFicha(fichas) {
  const sexo = document.getElementById('filtro-sexo-ficha')?.value || 'todos';
  const edadMin = parseInt(document.getElementById('edad-min-ficha')?.value, 10);
  const edadMax = parseInt(document.getElementById('edad-max-ficha')?.value, 10);
  const fechaDesde = document.getElementById('filtro-fecha-desde-ficha')?.value;
  const fechaHasta = document.getElementById('filtro-fecha-hasta-ficha')?.value;
  const turno = document.getElementById('filtro-turno-ficha')?.value || '';
  const barrio = (document.getElementById('filtro-barrio-ficha')?.value || '').toLowerCase();

  const hoy = new Date();

  return fichas.filter(ficha => {
    // Filtrar sexo
    if (sexo !== 'todos' && ficha.sexo.toLowerCase() !== sexo.toLowerCase()) {
      return false;
    }

    let edad = null;
    if (ficha.fecha_nac) {
      const nacimiento = new Date(ficha.fecha_nac);
      edad = hoy.getFullYear() - nacimiento.getFullYear();
      const m = hoy.getMonth() - nacimiento.getMonth();
      if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    }

    // Filtrar edad mínima
    if (!isNaN(edadMin) && (edad === null || edad < edadMin)) {
      return false;
    }

    // Filtrar edad máxima
    if (!isNaN(edadMax) && (edad === null || edad > edadMax)) {
      return false;
    }

    // Filtrar fecha ingreso desde
    if (fechaDesde && ficha.fecha_ingreso && ficha.fecha_ingreso < fechaDesde) {
      return false;
    }

    // Filtrar fecha ingreso hasta
    if (fechaHasta && ficha.fecha_ingreso && ficha.fecha_ingreso > fechaHasta) {
      return false;
    }

    // Filtrar turno
    if (turno !== 'todos' && turno !== '' && ficha.usuario_turno && ficha.usuario_turno.toLowerCase() !== turno.toLowerCase()) {
      return false;
    }

    // Filtrar barrio (contiene)
    if (barrio && ficha.barrio && !ficha.barrio.toLowerCase().includes(barrio)) {
      return false;
    }

    return true; // pasa todos los filtros
  });
}

//Limpieza de los filtros
function limpiarFiltrosFicha() {
  const filtroSexo = document.getElementById('filtro-sexo-ficha');
  if (filtroSexo) filtroSexo.value = "todos";

  const edadMin = document.getElementById('edad-min-ficha');
  if (edadMin) edadMin.value = "";

  const edadMax = document.getElementById('edad-max-ficha');
  if (edadMax) edadMax.value = "";

  const fechaDesde = document.getElementById('filtro-fecha-desde-ficha');
  if (fechaDesde) fechaDesde.value = "";

  const fechaHasta = document.getElementById('filtro-fecha-hasta-ficha');
  if (fechaDesde) fechaHasta.value = "";

  const filtroTurno = document.getElementById('filtro-turno-ficha');
  if (filtroTurno) filtroTurno.value = "todos";

  const filtroBarrio = document.getElementById('filtro-barrio-ficha');
  if (filtroBarrio) filtroBarrio.value = "";

  mostrarFichas(); // Refresca la tabla sin filtros
}

//Calcular edad para luego usar en la exportación
function calcularEdadFicha(fechaNac) {
  const hoy = new Date();
  const nacimiento = new Date(fechaNac);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const m = hoy.getMonth() - nacimiento.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }
  return edad;
}

//Función para obtener y mostrar los filtros en el PDF
function obtenerTextoFiltrosFicha() {
  const sexo = document.getElementById('filtro-sexo-ficha')?.value;
  const edadMin = document.getElementById('edad-min-ficha')?.value;
  const edadMax = document.getElementById('edad-max-ficha')?.value;
  const fechaDesde = document.getElementById('filtro-fecha-desde-ficha')?.value;
  const fechaHasta = document.getElementById('filtro-fecha-hasta-ficha')?.value;
  const turno = document.getElementById('filtro-turno-ficha')?.value;
  const barrio = document.getElementById('filtro-barrio-ficha')?.value;

  let filtros = [];

  if (sexo && sexo !== 'todos') filtros.push(`Sexo: ${sexo}`);
  if (edadMin || edadMax) filtros.push(`Edad: ${edadMin || '?'} a ${edadMax || '?'}`);
  if (fechaDesde) filtros.push(`Desde: ${fechaDesde}`);
  if (fechaHasta) filtros.push(`Hasta: ${fechaHasta}`);
  if (turno && turno !== 'todos') filtros.push(`Turno: ${turno}`);
  if (barrio) filtros.push(`Barrio: ${barrio}`);

  return filtros.length > 0 ? filtros.join(" | ") : "";
}

//Función para exportar a excel
async function exportarFichasMedicasExcel() {
  const fichas = aplicarFiltrosFicha(await window.api.buscarFichasMedicas());

  if (!fichas || fichas.length === 0) {
    mostrarAlertaPersonalizada("⚠️ No hay fichas médicas para exportar con los filtros actuales.");
    return;
  }

  const datosExcel = fichas.map(f => ({
    "Fecha Ingreso": f.fecha_ingreso || "",
    "Nombre Completo": `${f.primer_nombre || ''} ${f.segundo_nombre || ''} ${f.primer_apellido || ''} ${f.segundo_apellido || ''}`.trim(),
    "Sexo": f.sexo || "",
    "Fecha Nacimiento": f.fecha_nac || "",
    "Edad": (() => {
      if (!f.fecha_nac) return '';
      const hoy = new Date();
      const nacimiento = new Date(f.fecha_nac);
      let edad = hoy.getFullYear() - nacimiento.getFullYear();
      const m = hoy.getMonth() - nacimiento.getMonth();
      if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
      return edad.toString();
    })(),
    "Documento": f.paciente_documento || "",
    "Dirección": f.direccion || "",
    "Teléfono": f.telefono || "",
    "Diagnóstico Médico": f.dx_medico || "",
    "Diagnóstico Kinésico": f.dx_kinesico || "",
    "Antecedentes": f.antecedentes || "",
    "Estudios Complementarios": f.estudios || "",
    "F.C": f.fc || "",
    "F.R": f.fr || "",
    "P.A": f.pa || "",
    "SPO2": f.spo2 || "",
    "Temperatura": f.temp || "",
    "APP Congénitos": f.app_congenitos || "",
    "APP Cardiovasculares": f.app_cardio || "",
    "APP Respiratorios": f.app_respiratorio || "",
    "APP Quirúrgicos": f.app_quirurgico || "",
    "APP Neurológicos": f.app_neuro || "",
    "APP Otros": f.app_otros || "",
    "Dolor": f.dolor || "",
    "Contracturas y Acortamientos Musculares": f.contracturas || "",
    "Posiciones Viciosas": f.posiciones || "",
    "Tono y Trofismo": f.tono || "",
    "Movilidad Articular": f.movilidad || "",
    "Fuerza Muscular": f.fuerza || "",
    "Marcha": f.marcha || "",
    "A.V.D": f.avd || "",
    "Pruebas Funcionales": f.pruebas || "",
    "Objetivos": f.objetivos || "",
    "Plan de Tratamiento": f.plan || "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(datosExcel);

  // Ajustar ancho columnas según contenido
  const cols = Object.keys(datosExcel[0]).map(key => {
    const maxLength = Math.max(
      key.length, // longitud título
      ...datosExcel.map(r => (r[key] ? r[key].toString().length : 0))
    );
    // Asignar ancho mínimo 10 y máximo 50 para no exceder
    return { wch: Math.min(Math.max(maxLength + 2, 10), 50) };
  });

  worksheet['!cols'] = cols;

  // Negrita en encabezados (fila 1)
  const range = XLSX.utils.decode_range(worksheet['!ref']);
  for(let C = range.s.c; C <= range.e.c; ++C) {
    const cellAddress = XLSX.utils.encode_cell({r:0, c:C});
    if(!worksheet[cellAddress]) continue;
    if(!worksheet[cellAddress].s) worksheet[cellAddress].s = {};
    worksheet[cellAddress].s.font = { bold: true };
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Fichas Médicas");

  XLSX.writeFile(workbook, `fichas_medicas_${new Date().toISOString().slice(0,10)}.xlsx`);

  mostrarAlertaPersonalizada("✅ Fichas médicas exportadas correctamente a Excel con estilos.");
}

//Función para exportar a PDF
async function exportarFichasMedicasPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let fichas = await window.api.buscarFichasMedicas();
  fichas = aplicarFiltrosFicha(fichas);

  if (!fichas || fichas.length === 0) {
    mostrarAlertaPersonalizada("⚠️ No hay fichas médicas para exportar con los filtros actuales.");
    return;
  }

  // Filtros, logo y encabezado (igual que antes) ...
  const sexoFiltro = document.getElementById("filtro-sexo-ficha")?.value || "todos";
  const edadMinValue = document.getElementById("edad-min-ficha")?.value;
  const edadMin = edadMinValue ? parseInt(edadMinValue) : null;
  const edadMaxValue = document.getElementById("edad-max-ficha")?.value;
  const edadMax = edadMaxValue ? parseInt(edadMaxValue) : null;
  const fechaDesdeValue = document.getElementById("filtro-fecha-desde-ficha")?.value;
  const fechaHastaValue = document.getElementById("filtro-fecha-hasta-ficha")?.value;
  const filtroTurno = document.getElementById("filtro-turno-ficha")?.value || "todos";
  const filtroBarrio = document.getElementById("filtro-barrio-ficha")?.value?.trim().toLowerCase() || "";

  const logoBase64 = "data:image/png;base64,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AkSACBABIkAEiACJTFoDRIAIEAEiQASIABEgArtOgETmriOlDRIBIkAEiAARIAJEgAiQyKQ1QASIABEgAkSACBABIrDrBEhk7jpS2iARIAJEgAgQASJABIgAiUxaA0SACBABIkAEiAARIAK7ToBE5q4jpQ0SASJABIgAESACRIAIkMikNUAEiAARIAJEgAgQASKw6wRIZO46UtogESACRIAIEAEiQASIAIlMWgNEgAgQASJABIgAESACu06AROauI6UNEgEiQASIABEgAkSACJDIpDVABIgAESACRIAIEAEisOsESGTuOlLaIBEgAkSACBABIkAEiACJTFoDRIAIEAEiQASIABEgArtOgETmriOlDRIBIkAEiAARIAJEgAiQyKQ1QASIABEgAkSACBABIrDrBEhk7jpS2iARIAJEgAgQASJABIgAiUxaA0SACBABIkAEiAARIAK7ToBE5q4jpQ0SASJABIgAESACRIAIkMikNUAEiAARIAJEgAgQASKw6wRIZO46UtogESACRIAIEAEiQASIAIlMWgNEgAgQASJABIgAESACu06AROauI6UNEgEiQASIABEgAkSACJDIpDVABIgAESACRIAIEAEisOsESGTuOlLaIBEgAkSACBABIkAEiACJTFoDRIAIEAEiQASIABEgArtOgETmriOlDRIBIkAEiAARIAJEgAiQyKQ1QASIABEgAkSACBABIrDrBEhk7jpS2iARIAJEgAgQASJABIgAiUxaA0SACBABIkAEiAARIAK7ToBE5q4jpQ0SASJABIgAESACRIAIkMikNUAEiAARIAJEgAgQASKw6wRIZO46UtogESACRIAIEAEiQASIwH8H9W6duYM5M/sAAAAASUVORK5CYII=";

  // Agrega logo, título, fecha generación, filtros (igual que antes)
  doc.addImage(logoBase64, 'PNG', 5, 5, 50, 35);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("KYNESIS - FICHAS KINÉSICAS", doc.internal.pageSize.getWidth() / 2, 20, { align: "center" });
  const hoy = new Date().toLocaleDateString("es-PY");
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Fecha de generación: ${hoy}`, doc.internal.pageSize.getWidth() - 10, 10, { align: "right" });

  // Filtros aplicados
  const filtrosAplicados = [];
  if (sexoFiltro && sexoFiltro !== "todos") filtrosAplicados.push(`Sexo: ${sexoFiltro}`);
  if (edadMin !== null) filtrosAplicados.push(`Edad desde: ${edadMin}`);
  if (edadMax !== null) filtrosAplicados.push(`Edad hasta: ${edadMax}`);
  if (fechaDesdeValue) filtrosAplicados.push(`Desde: ${fechaDesdeValue}`);
  if (fechaHastaValue) filtrosAplicados.push(`Hasta: ${fechaHastaValue}`);
  if (filtroTurno && filtroTurno !== "todos") filtrosAplicados.push(`Turno: ${filtroTurno}`);
  if (filtroBarrio) filtrosAplicados.push(`Barrio: ${filtroBarrio}`);

  let y = 42;
  if (filtrosAplicados.length > 0) {
    const maxPorLinea = 3;
    const lineas = [];
    for (let i = 0; i < filtrosAplicados.length; i += maxPorLinea) {
      lineas.push(filtrosAplicados.slice(i, i + maxPorLinea).join("   |   "));
    }
    doc.setFontSize(10);
    doc.text("Filtros aplicados:", 10, y);
    lineas.forEach(linea => {
      y += 5;
      doc.text(linea, 10, y);
    });
  }

  let cursorY = filtrosAplicados.length > 0 ? 52 + (Math.ceil(filtrosAplicados.length / 3) * 5) : 45;

  const pageHeight = doc.internal.pageSize.getHeight();
  const marginBottom = 20;

  // Funciones auxiliares para calcular altura sin escribir
  function alturaPar(valor, maxAncho = 180, x = 10, label = "") {
    const anchoLabel = doc.getTextWidth(label);
    const contenidoX = x + anchoLabel + 1;
    const split = doc.splitTextToSize(valor || '', maxAncho - (contenidoX - x));
    return split.length * 6;
  }

  function alturaVineta(texto, maxAncho = 180, x = 10) {
    const [etiqueta, ...resto] = texto.split(":");
    const contenido = resto.join(":").trim();
    const etiquetaX = x + 6;
    const textoEtiqueta = etiqueta + ":";
    const anchoEtiqueta = doc.getTextWidth(textoEtiqueta);
    const contenidoX = etiquetaX + anchoEtiqueta + 1;
    const split = doc.splitTextToSize(contenido, maxAncho - (contenidoX - x));
    return split.length * 6;
  }

  // Funciones que escriben en PDF (actualizan cursorY)
  function escribirPar(label, valor, x = 10, y = cursorY, maxAncho = 180) {
    doc.setFont("helvetica", "bold");
    doc.text(label, x, y);
    const anchoLabel = doc.getTextWidth(label);
    const contenidoX = x + anchoLabel + 1;
    doc.setFont("helvetica", "normal");
    const splitText = doc.splitTextToSize(valor || '', maxAncho - (contenidoX - x));
    doc.text(splitText, contenidoX, y);
    cursorY = y + splitText.length * 6;
  }

  function escribirVineta(texto, x = 10, y = cursorY, maxAncho = 180) {
    const [etiqueta, ...resto] = texto.split(":");
    const contenido = resto.join(":").trim();
    const etiquetaX = x + 6;
    const textoEtiqueta = etiqueta + ":";
    doc.setFont("helvetica", "bold");
    doc.text("•", x, y);
    doc.text(textoEtiqueta, etiquetaX, y);
    const anchoEtiqueta = doc.getTextWidth(textoEtiqueta);
    const contenidoX = etiquetaX + anchoEtiqueta + 1;
    doc.setFont("helvetica", "normal");
    const splitText = doc.splitTextToSize(contenido, maxAncho - (contenidoX - x));
    doc.text(splitText, contenidoX, y);
    cursorY = y + splitText.length * 6;
  }

  function escribirTitulo(titulo, y = cursorY) {
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(titulo, doc.internal.pageSize.getWidth() / 2, y, { align: "center" });
    doc.setFontSize(10);
    return y + 8;
  }

  // Función para verificar espacio y hacer salto de página si es necesario
  function verificarEspacio(alturaRequerida) {
    if (cursorY + alturaRequerida > pageHeight - marginBottom) {
      doc.addPage();
      cursorY = 15;
      // Reescribir encabezado fijo si deseas (logo, título, fecha, etc) aquí también
      // Pero para simplicidad, solo se salta página
    }
  }

  for (let i = 0; i < fichas.length; i++) {
    const f = fichas[i];

    // Cada paciente comienza en página nueva
    if (i > 0) {
      doc.addPage();
      cursorY = 15;
    }

    // Escribir título Ficha Kinésica
    verificarEspacio(8);
    cursorY = escribirTitulo("Ficha Kinésica");

    // Campos básicos
    let alturaBloque;
    let label, valor;

    const campos = [
      ["Fecha de ingreso:", f.fecha_ingreso],
      ["Nombre:", `${f.primer_nombre || ''} ${f.segundo_nombre || ''} ${f.primer_apellido || ''} ${f.segundo_apellido || ''}`],
      ["Sexo:", f.sexo],
      ["Fecha de nacimiento:", f.fecha_nac],
      ["Edad:", (() => {
        if (!f.fecha_nac) return '';
        const hoy = new Date();
        const nacimiento = new Date(f.fecha_nac);
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const m = hoy.getMonth() - nacimiento.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
        return edad.toString();
      })()],
      ["Documento:", f.paciente_documento],
      ["Dirección:", f.direccion],
      ["Teléfono:", f.telefono],
      ["Diagnóstico Médico:", f.dx_medico],
      ["Diagnóstico Kinésico:", f.dx_kinesico],
    ];

    for (const [label, valor] of campos) {
      alturaBloque = alturaPar(valor, 180, 10, label);
      verificarEspacio(alturaBloque);
      escribirPar(label, valor, 10, cursorY);
    }

    // EAP Título
    verificarEspacio(8);
    cursorY = escribirTitulo("Estado actual del paciente (EAP)");

    // EAP Viñetas
    const eapVinetas = [
      `Antecedentes: ${f.antecedentes}`,
      `Estudios Complementarios: ${f.estudios}`,
      "Datos Hemodinámicos:",
    ];

    for (const vText of eapVinetas) {
      alturaBloque = alturaVineta(vText, 180, 10);
      verificarEspacio(alturaBloque);
      escribirVineta(vText, 10, cursorY);
    }

    // Datos Hemodinámicos especial (varias etiquetas y valores en línea)
    // Calcular altura aproximada (una línea de texto con etiquetas)
    verificarEspacio(10);
    const xViñeta = 10 + 6;
    const anchoD = doc.getTextWidth("D");
    const xFCEtiqueta = xViñeta + anchoD;
    const hemodinamicos = [
      { etiqueta: "F.C:", valor: f.fc || "" },
      { etiqueta: "F.R:", valor: f.fr || "" },
      { etiqueta: "P.A:", valor: f.pa || "" },
      { etiqueta: "SPO2:", valor: f.spo2 || "" },
      { etiqueta: "Tº:", valor: f.temp || "" },
    ];

    let x = xFCEtiqueta;
    const yHemodinamicos = cursorY + 7;
    const espacioEntre = 40;
    hemodinamicos.forEach(({ etiqueta, valor }) => {
      doc.setFont("helvetica", "bold");
      doc.text(etiqueta, x, yHemodinamicos);
      const anchoEtiqueta = doc.getTextWidth(etiqueta) + 2;
      doc.setFont("helvetica", "normal");
      doc.text(valor, x + anchoEtiqueta, yHemodinamicos);
      x += espacioEntre;
    });
    cursorY = yHemodinamicos + 10;

    // APP
    verificarEspacio(8);
    cursorY = escribirTitulo("Antecedentes patológicos personales (APP)");
    const appVinetas = [
      `Congénitos: ${f.app_congenitos}`,
      `Cardiovasculares: ${f.app_cardio}`,
      `Respiratorios: ${f.app_respiratorio}`,
      `Quirúrgicos: ${f.app_quirurgico}`,
      `Neurológicos: ${f.app_neuro}`,
      `Otros: ${f.app_otros}`,
    ];
    for (const vText of appVinetas) {
      alturaBloque = alturaVineta(vText, 180, 10);
      verificarEspacio(alturaBloque);
      escribirVineta(vText, 10, cursorY);
    }

    // Osteomioarticular
    verificarEspacio(8);
    cursorY = escribirTitulo("Aparato Osteomioarticular");
    const osteoVinetas = [
      `Dolor: ${f.dolor}`,
      `Contracturas y Acortamientos Musculares: ${f.contracturas}`,
      `Posiciones Viciosas: ${f.posiciones}`,
      `Tono y Trofismo: ${f.tono}`,
      `Movilidad Articular: ${f.movilidad}`,
      `Fuerza Muscular: ${f.fuerza}`,
      `Marcha: ${f.marcha}`,
      `A.V.D: ${f.avd}`,
      `Pruebas Funcionales: ${f.pruebas}`,
    ];
    for (const vText of osteoVinetas) {
      alturaBloque = alturaVineta(vText, 180, 10);
      verificarEspacio(alturaBloque);
      escribirVineta(vText, 10, cursorY);
    }

    // Tratamiento Kinésico
    verificarEspacio(8);
    cursorY = escribirTitulo("Tratamiento Kinésico");
    const tratamientoVinetas = [
      `Objetivos: ${f.objetivos}`,
      `Plan de Tratamiento: ${f.plan}`,
    ];
    for (const vText of tratamientoVinetas) {
      alturaBloque = alturaVineta(vText, 180, 10);
      verificarEspacio(alturaBloque);
      escribirVineta(vText, 10, cursorY);
    }
  }

  // Pie de página con número de página
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Página ${i} de ${pageCount}`, pageWidth - 20, pageHeight - 10);
  }

  doc.save(`fichas_medicas_${new Date().toISOString().slice(0, 10)}.pdf`);
  mostrarAlertaPersonalizada("✅ Fichas médicas exportadas correctamente a PDF.");
}
