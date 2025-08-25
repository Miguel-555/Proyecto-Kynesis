/*Usuarios: Juan; código: 2024; contra: 2002
            Sergio; código: 65; contra: 60
  Admin: Miguel; código: 2025; contra: 2003*/

// Mostrar el formulario de usuario (nuevo o edición)
function mostrarFormularioUsuario(usuario = null, index = null) {
  resetearToggleContrasenas();  
  //Mostrar el formulario y rellenar los campos
  document.getElementById("formularioUsuario").style.display = "block";
  document.getElementById("titulo-formulario").textContent = usuario ? "✏️ Editar Usuario" : "➕ Registrar Usuario";

  document.getElementById("nombreUsuario").value = usuario?.nombre || "";
  document.getElementById("codigoUsuario").value = usuario?.codigo || "";
  document.getElementById("turnoUsuario").value = usuario?.turno || "";
  document.getElementById("estadoUsuario").value = usuario?.estado || "activo";
  document.getElementById("rolUsuario").value = usuario?.rol || "usuario";

  // Mostrar u ocultar campos de contraseña según el modo (nuevo o edición)
  document.getElementById("campoContrasenaNuevo").style.display = usuario ? "none" : "block";
  document.getElementById("seccionCambioContrasena").style.display = usuario ? "block" : "none";

  //Campo visible para nueva contraseña
  document.getElementById("nuevaContrasena").value = "";

  //Campo oculto para enviar la contraseña actual en edicón
  document.getElementById("contrasenaActualOculta").value = usuario?.contrasena || "";

  document.getElementById("formularioUsuario").setAttribute("data-edit-index", index !== null ? index : "");
  document.getElementById("formularioUsuario").setAttribute("data-edit-id", usuario?.id || "");

  // 🔑 Requerido solo si es nuevo
  const inputContrasena = document.getElementById("contrasenaUsuario");
  if (usuario) {
    inputContrasena.removeAttribute("required");
  } else {
    inputContrasena.setAttribute("required", "");
  }

  // Limpiar campos de contraseña
  inputContrasena.value = "";
  document.getElementById("contrasenaActual").value = "";
  document.getElementById("confirmarNuevaContrasena").value = "";

  const boton = document.getElementById("btnGuardarUsuario");
  if (usuario) {
    boton.textContent = "💾 Actualizar";
  } else {
    boton.textContent = "💾 Guardar";
  }
}

// Ocultar el formulario de usuario
function cancelarFormulario() {
  document.getElementById("formularioUsuario").style.display = "none";
  document.getElementById("formularioUsuario").removeAttribute("data-edit-index");

  resetearToggleContrasenas();  
}

// Guardar un nuevo usuario o actualizar uno existente
async function guardarUsuario(event) {
  event.preventDefault();

  const codigo = document.getElementById("codigoUsuario").value.trim();
  const nombre = document.getElementById("nombreUsuario").value.trim();
  const turno = document.getElementById("turnoUsuario").value;
  const estado = document.getElementById("estadoUsuario").value;
  const rol = document.getElementById("rolUsuario").value;
  const index = document.getElementById("formularioUsuario").getAttribute("data-edit-index");
  const id = document.getElementById("formularioUsuario").getAttribute("data-edit-id");

  let contrasena = document.getElementById("contrasenaUsuario").value.trim();

  // Validaciones
  const soloLetras = /^[A-Za-zÁÉÍÓÚÑáéíóúñ\s]+$/;
  const alfanumerico = /^[A-Za-z0-9]+$/;

  if (!soloLetras.test(nombre)) {
    await mostrarAlertaConAceptar("❌ El nombre solo puede contener letras.");
    return;
  }

  if (!alfanumerico.test(codigo)) {
    await mostrarAlertaConAceptar("❌ El código solo puede contener letras y números (sin espacios ni símbolos).");
    return;
  }

  if (!turno) {
    await mostrarAlertaConAceptar("❌ Seleccioná un turno.");
    return;
  }

  if (!rol) {
    await mostrarAlertaConAceptar("❌ Seleccioná un rol.");
    return;
  }

  if (index !== "") {
    // Edición
    const actual = document.getElementById("contrasenaActual").value.trim();
    const nueva = document.getElementById("nuevaContrasena").value.trim();
    const confirmar = document.getElementById("confirmarNuevaContrasena").value.trim();

    const usuarioExistente = usuarios[index];

    if (nueva !== "") {
      if (nueva.length < 6) {
        await mostrarAlertaConAceptar("❌ La nueva contraseña debe tener al menos 6 caracteres.");
        return;
      }

      const esValida = await window.api.verificarContrasenaUsuario(id, actual);
      if (!esValida) {
        await mostrarAlertaConAceptar("❌ La contraseña actual es incorrecta.");
        return;
      }
      if (nueva !== confirmar) {
        await mostrarAlertaConAceptar("❌ La nueva contraseña no coincide con la confirmación.");
        return;
      }
      contrasena = nueva;
    } else {
      contrasena = usuarioExistente.contrasena;
    }

  } else {
    // Registro nuevo
    if (contrasena.length < 6) {
      await mostrarAlertaConAceptar("❌ La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    const existe = await window.api.codigoExiste(codigo);
    if (existe) {
      await mostrarAlertaConAceptar("⚠️ El código ya está en uso por otro usuario. Por favor elige otro.");
      return;
    }
  }

  // Si se está editando, pero cambia el código
  if (index !== "") {
    const usuarioActual = usuarios[index];
    if (usuarioActual.codigo !== codigo) {
      const existe = await window.api.codigoExiste(codigo);
      if (existe) {
        await mostrarAlertaConAceptar("⚠️ El código ya está en uso por otro usuario. Por favor elige otro.");
        return;
      }
    }
  }

  const usuarioData = {
    id: Number(id),
    nombre,
    codigo,
    contrasena,
    turno,
    estado,
    rol
  };

  try {
    if (index !== "") {
      await window.api.actualizarUsuario(usuarioData);
      usuarios[index] = usuarioData;
      mostrarAlertaPersonalizada("✅ Usuario actualizado correctamente.");
    } else {
      const resultado = await window.api.guardarUsuario(usuarioData);
      if (resultado.ok) {
        usuarios.push({ id: resultado.id, ...usuarioData });
        mostrarAlertaPersonalizada("✅ Usuario registrado correctamente.");
      } else {
        await mostrarAlertaConAceptar("Error al guardar usuario: " + resultado.error);
        return;
      }
    }
    cancelarFormulario();
    renderizarUsuarios();
  } catch (error) {
    await mostrarAlertaConAceptar("Error al guardar el usuario: " + error.message);
  }
}

// Renderiza la tabla de usuarios
function renderizarUsuarios() {
  const tbody = document.querySelector("#tablaUsuarios tbody");
  console.log("Intentando renderizar tabla, tbody:", tbody);
  if (!tbody) {
    console.warn("⚠️ No se encontró el elemento #tablaUsuarios tbody. ¿Se cargó el HTML?");
    return;
  }
  tbody.innerHTML = "";

  usuarios.forEach((usuario, index) => {
    let turnoConIcono = "-";
    if (usuario.turno === "mañana") turnoConIcono = "🌅 Mañana";
    else if (usuario.turno === "tarde") turnoConIcono = "🌇 Tarde";

    // Emoji según estado
    let estadoConEmoji = "-";
    if (usuario.estado === "activo") estadoConEmoji = "🟢 Activo";
    else if (usuario.estado === "inactivo") estadoConEmoji = "🛑 Inactivo";

    const fila = document.createElement("tr");
    fila.setAttribute("data-index", index);
    fila.innerHTML = `
      <td>${usuario.nombre}</td>
      <td>${usuario.codigo}</td>
      <td>${turnoConIcono}</td>
      <td>${estadoConEmoji}</td>
      <td>${usuario.rol}</td>
      <td>
        <button class="btn btn-editar" onclick="editarUsuario(${index})">✏️ Editar</button>
      </td>
    `;
    tbody.appendChild(fila);
  });
}

// Abre el formulario para editar un usuario existente
function editarUsuario(index) {
  const usuario = usuarios[index];
  mostrarFormularioUsuario(usuario, index);
}

async function cargarUsuarios() {
  try {
    usuarios = await window.api.obtenerUsuarios();
    renderizarUsuarios(); 
  } catch (error) {
    console.error('Error al cargar usuarios:', error);
    mostrarAlertaPersonalizada('Error al cargar usuarios.', 'error');
  }
}

// Filtra la tabla de usuarios por coincidencia de texto
function filtrarUsuarios() {
  const filtro = document.getElementById("buscadorUsuario").value.toLowerCase();
  const filas = document.querySelectorAll("#tablaUsuarios tbody tr");

  filas.forEach((fila) => {
    const celdas = fila.querySelectorAll("td");

    if (celdas.length >= 2) {
      const nombre = celdas[0].textContent.toLowerCase();
      const codigo = celdas[1].textContent.toLowerCase();

      const coincide = nombre.includes(filtro) || codigo.includes(filtro);
      fila.style.display = coincide ? "" : "none";
    } 
  });
}

//Función del ojo en editar usuario
function inicializarToggleContrasenas() {
  const toggleConfigs = [
    {btnId: 'togglePasswordNuevo', inputId: 'contrasenaUsuario'},
    {btnId: 'togglePasswordActual', inputId: 'contrasenaActual'},
    {btnId: 'togglePasswordNueva', inputId: 'nuevaContrasena'},
    {btnId: 'togglePasswordConfirmar', inputId: 'confirmarNuevaContrasena'},
  ];

  toggleConfigs.forEach(({btnId, inputId}) => {
    const btn = document.getElementById(btnId);
    const input = document.getElementById(inputId);

    if (btn && input) {
      btn.addEventListener('click', () => {
        const icon = btn.querySelector('i');
        if (input.type === 'password') {
          input.type = 'text';
          icon.classList.remove('fa-eye');
          icon.classList.add('fa-eye-slash');
        } else {
          input.type = 'password';
          icon.classList.remove('fa-eye-slash');
          icon.classList.add('fa-eye');
        }
      });
    }
  });
}

//Función para resetaer la funcionalidad del ojo
function resetearToggleContrasenas() {
  const toggleConfigs = [
    {btnId: 'togglePasswordNuevo', inputId: 'contrasenaUsuario'},
    {btnId: 'togglePasswordActual', inputId: 'contrasenaActual'},
    {btnId: 'togglePasswordNueva', inputId: 'nuevaContrasena'},
    {btnId: 'togglePasswordConfirmar', inputId: 'confirmarNuevaContrasena'},
  ];

  toggleConfigs.forEach(({btnId, inputId}) => {
    const btn = document.getElementById(btnId);
    const input = document.getElementById(inputId);

    if (btn && input) {
      input.type = 'password';
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
      }
    }
  });
}
 