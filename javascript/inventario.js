var usuarioId = window.usuarioId || localStorage.getItem("usuarioId") || 1;
window.usuarioId = usuarioId;

// Formulario: Agregar Insumo
function abrirFormulario() {
  document.getElementById('formularioModal').classList.remove('oculto');

  const form = document.getElementById('formularioInsumo');
  const tbody = document.querySelector('#tablaInsumos tbody');

  form.onsubmit = async function (e) {
    e.preventDefault();

    const nombre = form.nombre.value.trim();
    const categoria = form.categoria.value.trim();
    const stock = parseInt(form.stock.value.trim(), 10);
    const unidad = form.unidad.value.trim();
    const ubicacion = form.ubicacion.value.trim();
    const stockMin = parseInt(form.stockMin.value.trim(), 10); 
    const turno = localStorage.getItem("turnoUsuario") || "mañana";

    const soloLetrasEspacio = texto => /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(texto);
    const soloLetrasNumerosEspacio = texto => /^[a-zA-Z0-9\s]+$/.test(texto);
    const positivoEntero = n => Number.isInteger(n) && n >= 0;

    if (!nombre) {
      await mostrarAlertaConAceptar("El campo Nombre es obligatorio.");
      form.nombre.focus();
      return;
    }
    if (!soloLetrasEspacio(nombre)) {
      await mostrarAlertaConAceptar("El nombre solo puede contener letras y espacios.");
      form.nombre.focus();
      return;
    }

    if (!categoria) {
      await mostrarAlertaConAceptar("El campo Categoría es obligatorio.");
      form.categoria.focus();
      return;
    }
    if (!soloLetrasEspacio(categoria)) {
      await mostrarAlertaConAceptar("La categoría solo puede contener letras y espacios.");
      form.categoria.focus();
      return;
    }

    if (isNaN(stock) || stock < 0) {
      await mostrarAlertaConAceptar("El stock debe ser un número entero positivo o cero.");
      form.stock.focus();
      return;
    }

    if (!positivoEntero(stockMin)) {
      await mostrarAlertaConAceptar("El stock mínimo debe ser un número entero positivo o cero.");
      form.stockMin.focus();
      return;
    }

    if (!unidad) {
      await mostrarAlertaConAceptar("El campo Unidad de Medida es obligatorio.");
      form.unidad.focus();
      return;
    }
    if (!soloLetrasEspacio(unidad)) {
      await mostrarAlertaConAceptar("La unidad de medida solo puede contener letras y espacios.");
      form.unidad.focus();
      return;
    }

    if (!ubicacion) {
      await mostrarAlertaConAceptar("El campo Ubicación es obligatorio.");
      form.ubicacion.focus();
      return;
    }
    if (!soloLetrasNumerosEspacio(ubicacion)) {
      await mostrarAlertaConAceptar("La ubicación solo puede contener letras, números y espacios.");
      form.ubicacion.focus();
      return;
    }

    // Guardar en base de datos primero
    const res = await window.api.guardarInsumo({
      nombre,
      categoria,
      stock,
      stockMin,
      unidad,
      ubicacion,
      turno
    }, usuarioId);

    if (!res.ok) {
    if (res.error === 'NOMBRE_DUPLICADO') {
      await mostrarAlertaConAceptar("❌ Ya existe un insumo con ese nombre. Por favor, usá otro nombre.");
    } else {
      await mostrarAlertaConAceptar("⚠️ Error al guardar insumo en la base de datos:\n" + res.error);
    }
    return;
  }

    mostrarAlertaPersonalizada(`✅ Insumo "${nombre}" guardado correctamente.`);

    // Refrescar tabla desde base de datos
    await cargarInsumos();

    actualizarOpcionesSelectInsumos();
    form.reset();
    cerrarFormulario();
  };
}

function cerrarFormulario() {
  document.getElementById('formularioModal').classList.add('oculto');
}

//Función del filtro del buscador 
function filtrarInsumos() {
  const filtro = document.getElementById('busqueda').value.toLowerCase();
  const filas = document.querySelectorAll('#tablaInsumos tbody tr');

  let algunaCoincide = false;

  filas.forEach(fila => {
    const texto = fila.textContent.toLowerCase();
    const coincide = texto.includes(filtro);
    fila.style.display = coincide ? '' : 'none';
    if (coincide) algunaCoincide = true;
  });

  // Eliminar mensaje anterior si existe
  const mensajeExistente = document.querySelector('#tablaInsumos .fila-mensaje');
  if (mensajeExistente) mensajeExistente.remove();

  if (!algunaCoincide) {
    const tbody = document.querySelector('#tablaInsumos tbody');
    const filaMensaje = document.createElement('tr');
    filaMensaje.classList.add('fila-mensaje');
    filaMensaje.innerHTML = `
      <td colspan="6" style="font-style: italic; text-align: center; color: #666;">
        No se encontraron insumos que coincidan con la búsqueda.
      </td>
    `;
    tbody.appendChild(filaMensaje);
  }
}

// Abrir modal de movimiento
function abrirMovimiento() {
  actualizarOpcionesSelectInsumos();
  document.getElementById('movimientoModal').classList.remove('oculto');
}

function cerrarMovimiento() {
  document.getElementById('movimientoModal').classList.add('oculto');
}

// Preparar formulario de movimiento (se llama desde cargarVista)
function prepararFormularioMovimiento() {
  const form = document.getElementById('formularioMovimiento');
  if (!form) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const insumoId = parseInt(this.nombre.value, 10);
    const tipo = this.tipo.value;
    const cantidad = parseInt(this.cantidad.value, 10);

    if (isNaN(insumoId)) {
      await mostrarAlertaConAceptar("⚠️ Por favor seleccioná un insumo válido.");
      return;
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      await mostrarAlertaConAceptar("⚠️ La cantidad debe ser un número entero positivo mayor que cero.");
      this.cantidad.focus();
      return;
    }

    // Buscar la fila del insumo para obtener stock actual
    const fila = document.querySelector(`#tablaInsumos tbody tr[data-id="${insumoId}"]`);
    if (!fila) {
      await mostrarAlertaConAceptar("❌ Insumo no encontrado. Verificá que la selección sea correcta.");
      return;
    }

    const stockActualTexto = fila.children[3].textContent.trim();
    const stockActual = parseInt(stockActualTexto, 10);
    const stockMin = parseInt(fila.getAttribute('data-stock-min'), 10);
    const unidad = fila.getAttribute('data-unidad') || "";

    if (tipo === 'salida') {
      if (cantidad > stockActual) {
        await mostrarAlertaConAceptar(`⚠️ No hay suficiente stock para realizar esta salida.\nStock actual: ${stockActual} ${unidad}.`);
        this.cantidad.focus();
        return;
      }
    }

    // Actualizar stock localmente para mostrar en tabla antes de guardar
    let nuevoStock = stockActual;
    if (tipo === 'entrada') {
      nuevoStock += cantidad;
    } else { // salida
      nuevoStock -= cantidad;
    }

    const stockConAlerta = nuevoStock < stockMin
      ? `<span class="stock-bajo">${nuevoStock} ${unidad} ⚠️</span>`
      : `${nuevoStock} ${unidad}`;
    fila.children[3].innerHTML = stockConAlerta;

    // Guardar movimiento en base de datos
    const res = await window.api.guardarMovimiento({
      insumo_id: insumoId,
      tipo,
      cantidad,
      comentario: this.comentario.value || "",
      fecha: new Date().toLocaleString()
    }, usuarioId);

    if (!res.ok) {
      await mostrarAlertaConAceptar("⚠️ Error al guardar movimiento en la base de datos:\n" + res.error);
    } else {
      mostrarAlertaPersonalizada(`✅ Movimiento (${tipo}) de ${cantidad}, registrado para el insumo.`);
    }

    this.reset();
    cerrarMovimiento();
  });
}

//Función para mostrar y ver historial
async function mostrarHistorial(insumoId, nombreInsumo) {
  const contenedor = document.getElementById('contenedorHistorial');
  contenedor.innerHTML = '';

  const respuesta = await window.api.obtenerMovimientos(insumoId);

  if (!respuesta.ok) {
    contenedor.innerHTML = `<p style="color: red;">❌ Error al cargar historial: ${respuesta.error}</p>`;
    return;
  }

  const registros = respuesta.datos;

  if (registros.length === 0) {
    contenedor.innerHTML = `<p>No hay movimientos registrados para <strong>${nombreInsumo}</strong>.</p>`;
  } else {
    const tabla = document.createElement('table');
    tabla.innerHTML = `
      <thead>
        <tr>
          <th>Realizado por </th>
          <th>Fecha</th>
          <th>Tipo</th>
          <th>Cantidad</th>
          <th>Comentario</th>
        </tr>
      </thead>
      <tbody>
        ${registros.map(mov => `
          <tr>
            <td>${mov.usuario || '-'}</td>
            <td>${mov.fecha}</td>
            <td>${mov.tipo === 'entrada' ? '➕ Entrada' : '➖ Salida'}</td>
            <td>${mov.cantidad}</td>
            <td>${mov.comentario}</td>
          </tr>
        `).join('')}
      </tbody>
    `;
    contenedor.appendChild(tabla);
  }

  document.getElementById('historialModal').classList.remove('oculto');
}

function cerrarHistorial() {
  document.getElementById('historialModal').classList.add('oculto');
}

// Cargar opciones de insumos al select
function actualizarOpcionesSelectInsumos() {
  const select = document.getElementById('selectNombreInsumo');
  select.innerHTML = '<option value="">-- Seleccionar --</option>';

  const filas = document.querySelectorAll('#tablaInsumos tbody tr');
  filas.forEach(fila => {
    if (fila.children.length >= 2) {
      const nombre = fila.children[1].textContent.trim();
      const id = fila.getAttribute("data-id");
      const option = document.createElement('option');
      option.value = id;
      option.textContent = nombre;
      select.appendChild(option);
    }
  });
}

//Función para rellenar opciones de los filtros 
function actualizarFiltrosInsumos() {
  const filas = document.querySelectorAll('#tablaInsumos tbody tr');

  const categorias = new Set();
  const unidades = new Set();
  const ubicaciones = new Set();
  const turnos = new Set();

  filas.forEach(fila => {
    const categoria = fila.children[2]?.textContent.trim();
    const unidad = fila.getAttribute('data-unidad') || '';
    const ubicacion = fila.children[4]?.textContent.trim();
    const turno = (fila.getAttribute('data-turno') || '').trim();

    if (categoria) categorias.add(categoria);
    if (unidad) unidades.add(unidad);
    if (ubicacion) ubicaciones.add(ubicacion);
    if (turno) turnos.add(turno);
  });

  const filtroCategoria = document.getElementById('filtro-categoria');
  const filtroUnidad = document.getElementById('filtro-unidad');
  const filtroUbicacion = document.getElementById('filtro-ubicacion');
  const filtroTurno = document.getElementById('filtro-turno-insumos');

  // CATEGORÍA
  filtroCategoria.innerHTML = '<option value="todos">Todos</option>';
  categorias.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    filtroCategoria.appendChild(opt);
  });

  // UNIDAD
  filtroUnidad.innerHTML = '<option value="todos">Todos</option>';
  unidades.forEach(u => {
    const opt = document.createElement('option');
    opt.value = u;
    opt.textContent = u;
    filtroUnidad.appendChild(opt);
  });
}

//Función para confirmar la eliminación
async function confirmarEliminacion(boton) {
  const fila = boton.closest('tr');
  const id = parseInt(fila.dataset.id, 10);
  const nombre = fila.children[1].textContent.trim();

  const confirmado = await mostrarModalConfirmacion(`¿Eliminar el insumo "${nombre}"?`);

  if (!confirmado) return;

  const res = await window.api.eliminarInsumo(id);

  if (res.ok) {
    mostrarAlertaPersonalizada(`🗑️ Insumo "${nombre}" eliminado.`);
    await cargarInsumos(); 
  } else {
    await mostrarAlertaConAceptar("❌ Error al eliminar insumo: " + res.error);
  }
}

//Función para mostrar los insumos
async function cargarInsumos() {
  const respuesta = await window.api.obtenerInsumos();
  const tbody = document.querySelector('#tablaInsumos tbody');
  tbody.innerHTML = ''; // limpiar tabla

  if (respuesta.ok) {
    if (respuesta.datos.length === 0) {
      // Si no hay insumos, mostrar mensaje en tabla
      const filaMensaje = document.createElement('tr');
      filaMensaje.classList.add("fila-mensaje");
      filaMensaje.innerHTML = `<td colspan="6" style="font-style: italic;">No hay insumos registrados.</td>`;
      tbody.appendChild(filaMensaje);
      actualizarOpcionesSelectInsumos();
      return;
    }

    respuesta.datos.forEach(insumo => {
      const textoStock = `${insumo.stock} ${insumo.unidad}`;
      const alerta = insumo.stock < insumo.stockMin
        ? `<span class="stock-bajo">${textoStock} ⚠️</span>`
        : textoStock;

      const fila = document.createElement('tr');
      fila.setAttribute("data-id", insumo.id); 
      fila.setAttribute("data-turno", (insumo.turno_usuario || '').toLowerCase());
      fila.innerHTML = `
        <td>${insumo.nombre_usuario || '—'}</td>
        <td>${insumo.nombre}</td>
        <td>${insumo.categoria}</td>
        <td>${alerta}</td>
        <td>${insumo.ubicacion}</td>
        <td>
          <button onclick="mostrarHistorial(${insumo.id}, '${insumo.nombre.replace(/'/g, "\\'")}')">📄 Historial</button>
          <button onclick="abrirEditarModal(${insumo.id})">✏️ Editar</button>
          <button onclick="confirmarEliminacion(this)">🗑️ Eliminar</button>
        </td>
      `;
      fila.setAttribute("data-stock-min", insumo.stockMin);
      fila.setAttribute("data-unidad", insumo.unidad);
      tbody.appendChild(fila);
    });

    actualizarOpcionesSelectInsumos();
    actualizarFiltrosInsumos(); 
  } else {
    await mostrarAlertaConAceptar("Error al cargar insumos: " + respuesta.error);
  }
}

//Abre el modal para editar el insumo
function abrirEditarModal(insumoId) {
  const fila = document.querySelector(`#tablaInsumos tbody tr[data-id="${insumoId}"]`);
  if (!fila) return;

  const form = document.getElementById('formularioEditarInsumo');
  form.id.value = insumoId;
  form.nombre.value = fila.children[1].textContent.trim();
  form.categoria.value = fila.children[2].textContent.trim();
  form.stock.value = fila.children[3].textContent.trim().split(" ")[0];
  form.stockMin.value = fila.getAttribute('data-stock-min');
  form.unidad.value = fila.children[3].textContent.trim().split(" ")[1] || "";
  form.ubicacion.value = fila.children[4].textContent.trim();

  document.getElementById('editarModal').classList.remove('oculto');
}

//Función para iniciar inventario y editar el insumo
function inicializarInventario() {
  cargarInsumos();
  prepararFormularioMovimiento();

  const formEditar = document.getElementById("formularioEditarInsumo");
  if (formEditar) {
    formEditar.addEventListener("submit", async function (e) {
      e.preventDefault();
      const form = e.target;

      const nombre = form.nombre.value.trim();
      const categoria = form.categoria.value.trim();
      const stockMin = parseInt(form.stockMin.value.trim(), 10);
      const unidad = form.unidad.value.trim();
      const ubicacion = form.ubicacion.value.trim();

      // Validaciones
      const soloLetrasEspacio = texto => /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(texto);
      const positivoEntero = n => Number.isInteger(n) && n >= 0;

      if (!nombre) {
        await mostrarAlertaConAceptar("El campo Nombre es obligatorio.");
        form.nombre.focus();
        return;
      }
      if (!soloLetrasEspacio(nombre)) {
        await mostrarAlertaConAceptar("El nombre solo puede contener letras y espacios.");
        form.nombre.focus();
        return;
      }

      if (!categoria) {
        await mostrarAlertaConAceptar("El campo Categoría es obligatorio.");
        form.categoria.focus();
        return;
      }
      if (!soloLetrasEspacio(categoria)) {
        await mostrarAlertaConAceptar("La categoría solo puede contener letras y espacios.");
        form.categoria.focus();
        return;
      }

      if (!positivoEntero(stockMin)) {
        await mostrarAlertaConAceptar("El stock mínimo debe ser un número entero positivo o cero.");
        form.stockMin.focus();
        return;
      }

      if (!unidad) {
        await mostrarAlertaConAceptar("El campo Unidad de Medida es obligatorio.");
        form.unidad.focus();
        return;
      }

      if (!ubicacion) {
        await mostrarAlertaConAceptar("El campo Ubicación es obligatorio.");
        form.ubicacion.focus();
        return;
      }

      // Si pasa validaciones, actualizar insumo
      const insumo = {
        id: parseInt(form.id.value, 10),
        nombre,
        categoria,
        stockMin,
        unidad,
        ubicacion
      };

      const res = await window.api.actualizarInsumo(insumo);
      if (res.ok) {
        mostrarAlertaPersonalizada("✅ Insumo actualizado correctamente.");
        cerrarEditarModal();
        cargarInsumos();
      } else {
        await mostrarAlertaConAceptar("❌ Error al actualizar insumo:\n" + res.error);
      }
    });
  }

  document.getElementById('btn-aplicar-filtros-insumos')?.addEventListener('click', aplicarFiltrosInsumos);
  document.getElementById('btn-exportar-excel').addEventListener('click', exportarExcel);
}

//Función para cerrar el modal
function cerrarEditarModal() {
  document.getElementById('editarModal').classList.add('oculto');
}

// Función para mostrar/ocultar filtros en Inventario (Insumos)
function toggleFiltrosInsumos() {
  const bloqueFiltros = document.getElementById('bloque-filtros-insumos');
  const btnToggle = document.getElementById('btn-toggle-filtros-insumos');

  if (bloqueFiltros.classList.contains('activo')) {
    bloqueFiltros.classList.remove('activo');
    btnToggle.textContent = '🔽 Mostrar Filtros';
  } else {
    bloqueFiltros.classList.add('activo');
    btnToggle.textContent = '🔼 Ocultar Filtros';
  }
}

// Función para limpiar filtros de insumos
function limpiarFiltrosInsumos() {
  const categoria = document.getElementById('filtro-categoria');
  if (categoria) categoria.value = "todos";

  const stock = document.getElementById('filtro-stock');
  if (stock) stock.value = "todos";

  const turno = document.getElementById('filtro-turno-insumos');
  if (turno) turno.value = "todos";

  const unidad = document.getElementById('filtro-unidad');
  if (unidad) unidad.value = "todos";

  const ubicacion = document.getElementById('filtro-ubicacion');
  if (ubicacion) ubicacion.value = "";

  // 👉 Eliminar mensaje si está
  const mensajeExistente = document.querySelector('#tablaInsumos .fila-mensaje');
  if (mensajeExistente) mensajeExistente.remove();

  // 👉 Mostrar nuevamente todas las filas
  const filas = document.querySelectorAll('#tablaInsumos tbody tr');
  filas.forEach(fila => {
    fila.style.display = '';
  });
}

// Función para aplicar los filtros a los insumos 
function aplicarFiltrosInsumos() {
  const filtroCategoria = document.getElementById('filtro-categoria').value.toLowerCase();
  const filtroUnidad = document.getElementById('filtro-unidad').value.toLowerCase();
  const filtroUbicacion = document.getElementById('filtro-ubicacion').value.toLowerCase();
  const filtroStock = document.getElementById('filtro-stock').value;
  const filtroTurno = document.getElementById('filtro-turno-insumos').value.toLowerCase();

  const filas = document.querySelectorAll('#tablaInsumos tbody tr');

  let hayCoincidencias = false;

  filas.forEach(fila => {
    // Saltar si es una fila de mensaje
    if (fila.classList.contains("fila-mensaje")) return;

    const categoria = fila.children[2].textContent.toLowerCase();
    const unidad = (fila.getAttribute('data-unidad') || '').toLowerCase();
    const ubicacion = fila.children[4].textContent.toLowerCase();
    const stockTexto = fila.children[3].textContent.trim();
    const stock = parseInt(stockTexto, 10);
    const stockMin = parseInt(fila.getAttribute("data-stock-min"), 10);
    const turno = (fila.getAttribute('data-turno') || '').toLowerCase();

    const coincideCategoria = (filtroCategoria === "todos" || categoria === filtroCategoria);
    const coincideUnidad = (filtroUnidad === "todos" || unidad === filtroUnidad);
    const coincideUbicacion = ubicacion.includes(filtroUbicacion);
    const coincideTurno = (filtroTurno === "todos" || turno === filtroTurno);

    let coincideStock = true;
    if (filtroStock === "conStock") coincideStock = stock > 0;
    if (filtroStock === "sinStock") coincideStock = stock === 0;
    if (filtroStock === "bajoStock") coincideStock = stock < stockMin;

    const mostrar = coincideCategoria && coincideUnidad && coincideUbicacion && coincideStock && coincideTurno;
    fila.style.display = mostrar ? '' : 'none';

    if (mostrar) hayCoincidencias = true;
  });

  // Eliminar mensaje anterior si existe
  const mensajeExistente = document.querySelector('#tablaInsumos .fila-mensaje');
  if (mensajeExistente) mensajeExistente.remove();

  // Si no hay coincidencias, mostrar mensaje
  if (!hayCoincidencias) {
    const tbody = document.querySelector('#tablaInsumos tbody');
    const filaMensaje = document.createElement('tr');
    filaMensaje.classList.add("fila-mensaje");
    filaMensaje.innerHTML = `<td colspan="6" style="font-style: italic;">No se encontraron insumos con esos filtros.</td>`;
    tbody.appendChild(filaMensaje);
  }
}

//Función para exportar a excel
async function exportarExcel() {
  const tabla = document.getElementById('tablaInsumos');
  const filas = tabla.querySelectorAll('tbody tr');

  if (!filas || filas.length === 0) {
    mostrarAlertaPersonalizada("⚠️ No hay insumos para exportar.");
    return;
  }

  // Filtrar solo filas visibles y que no sean mensajes
  const filasVisibles = Array.from(filas).filter(fila =>
    fila.style.display !== 'none' &&
    !fila.classList.contains('fila-mensaje')
  );

  // Evitar exportación si no hay insumos reales
  const sinDatos = filasVisibles.length === 0 || (
    filasVisibles.length === 1 &&
    filasVisibles[0].classList.contains('fila-mensaje')
  );

  if (sinDatos) {
    mostrarAlertaPersonalizada("⚠️ No hay insumos para exportar.");
    return;
  }

  const fecha = new Date();
  const fechaStr = fecha.toISOString().slice(0, 10);
  const nombreArchivo = `inventario_exportado_${fechaStr}.xlsx`;

  const encabezados = Array.from(tabla.querySelectorAll('thead th'))
    .map(th => th.textContent.trim())
    .filter(text => text !== 'Acciones');

  const datos = [encabezados];

  filasVisibles.forEach(fila => {
    const celdas = Array.from(fila.querySelectorAll('td')).slice(0, encabezados.length);
    const filaDatos = celdas.map(td => td.textContent.trim());
    datos.push(filaDatos);
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(datos);

  // Estilo encabezados
  encabezados.forEach((_, idx) => {
    const celda = XLSX.utils.encode_cell({ r: 0, c: idx });
    if (!ws[celda]) return;
    ws[celda].s = {
      font: { bold: true },
      fill: { fgColor: { rgb: "D3D3D3" } }
    };
  });

  // Ancho de columnas dinámico
  const anchoColumnas = encabezados.map((enc, idx) => {
    let maxAncho = enc.length;
    datos.forEach(fila => {
      if (fila[idx] && fila[idx].length > maxAncho) maxAncho = fila[idx].length;
    });
    return { wch: maxAncho + 5 };
  });
  ws['!cols'] = anchoColumnas;

  XLSX.utils.book_append_sheet(wb, ws, 'Inventario');

  try {
    XLSX.writeFile(wb, nombreArchivo);
    mostrarAlertaPersonalizada(`✅ Inventario exportado como "${nombreArchivo}"`);
  } catch (error) {
    await mostrarAlertaConAceptar('❌ Error al exportar Excel: ' + error.message);
  }
}
