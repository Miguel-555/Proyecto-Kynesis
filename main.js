const { app, BrowserWindow, ipcMain, shell  } = require('electron');
const path = require('path');
const db = require('./database');
const bcrypt = require('bcrypt');

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.setMenuBarVisibility(false);
  win.loadFile('html/login.html');
}

app.whenReady().then(async () => {
  await crearAdminPorDefecto();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// 📌 Agregar lógica de la base de datos aquí
//Crea admin por defecto
async function crearAdminPorDefecto() {
  const stmt = db.prepare('SELECT COUNT(*) as count FROM Usuario');
  const { count } = stmt.get();

  if (count === 0) {
    const nombre = 'Admin';
    const codigo = '2025';
    const contrasena = '123';
    const hashed = await bcrypt.hash(contrasena, 10);
    const turno = 'mañana';
    const estado = 'activo';
    const rol = 'admin';
    const fecha_creacion = new Date().toISOString();

    db.prepare(`
      INSERT INTO Usuario (nombre, codigo, contrasena, turno, estado, rol, fecha_creacion)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(nombre, codigo, hashed, turno, estado, rol, fecha_creacion);

    console.log('✅ Usuario admin creado por defecto.');
  }
}

//Función de guardar pacientes
ipcMain.handle('guardar-paciente', (event, paciente) => {
  try {
    // Verificar si ya existe un paciente con mismo tipo_doc y documento
    const checkStmt = db.prepare(`
      SELECT COUNT(*) AS count FROM pacientes WHERE tipo_doc = ? AND documento = ?
    `);
    const { count } = checkStmt.get(paciente.tipo_doc, paciente.documento);

    if (count > 0) {
      // Ya existe un paciente con ese documento
      return { ok: false, error: 'DOCUMENTO_DUPLICADO' };
    }

    const ahoraCompleto = new Date().toISOString();
    paciente.fecha_creacion = ahoraCompleto;

    const stmt = db.prepare(`
      INSERT INTO pacientes (
        tipo_doc, documento, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
        sexo, fecha_nac, estado_civil, ocupacion, telefono, barrio, direccion, diagnostico,
        fecha_ingreso, usuario_id, fecha_creacion
      ) VALUES (
        @tipo_doc, @documento, @primer_nombre, @segundo_nombre, @primer_apellido, @segundo_apellido,
        @sexo, @fecha_nac, @estado_civil, @ocupacion, @telefono, @barrio, @direccion, @diagnostico,
        @fecha_ingreso, @usuario_id, @fecha_creacion
      )
    `);
    const info = stmt.run(paciente);
    console.log('Paciente guardado correctamente.', info);
    return { ok: true };
  } catch (err) {
    console.error('Error al guardar paciente:', err);
    return { ok: false, error: err.message };
  }
});

//Función para obtener pacientes y mostrar
ipcMain.handle('obtener-pacientes', async () => {
  try {
    const pacientes = db.prepare(`
      SELECT p.documento,
             p.primer_nombre,
             p.segundo_nombre,
             p.primer_apellido,
             p.segundo_apellido,
             p.telefono,
             p.sexo,
             p.fecha_nac,
             p.estado_civil,
             p.ocupacion,
             p.barrio,
             p.direccion,
             p.diagnostico,
             p.fecha_ingreso,
             u.turno
      FROM pacientes p
      JOIN Usuario u ON p.usuario_id = u.id
    `).all();
    console.log('Pacientes desde main.js:', pacientes);
    return pacientes;
  } catch (err) {
    console.error('Error al obtener pacientes:', err);
    return [];
  }
});

//Función de eliminar pacientes
ipcMain.handle('eliminar-paciente', async (event, documento) => {
  try {
    // Buscar ID del paciente por su documento
    const paciente = db.prepare(`SELECT id FROM pacientes WHERE documento = ?`).get(documento);
    if (!paciente) {
      return { ok: false, error: `Paciente con documento ${documento} no encontrado.` };
    }

    const pacienteId = paciente.id;

    // Eliminar ficha médica asociada si existe
    db.prepare(`DELETE FROM FichaMedica WHERE paciente_id = ?`).run(pacienteId);

    // Eliminar paciente
    const result = db.prepare(`DELETE FROM pacientes WHERE id = ?`).run(pacienteId);

    if (result.changes > 0) {
      console.log(`✅ Paciente con documento ${documento} eliminado.`);
      return { ok: true };
    } else {
      return { ok: false, error: 'No se pudo eliminar el paciente (no se realizaron cambios).' };
    }

  } catch (err) {
    console.error('❌ Error al eliminar paciente:', err);
    return { ok: false, error: err.message };
  }
});

//Función de ver detalles del paciente
ipcMain.handle('obtener-detalles-paciente', (event, documento) => {
  try {
    const stmt = db.prepare(`
      SELECT p.*,
             u.nombre AS nombre_usuario,
             ua.nombre AS nombre_actualizador,
             p.fecha_actualizacion
      FROM pacientes p
      LEFT JOIN Usuario u ON p.usuario_id = u.id
      LEFT JOIN Usuario ua ON p.actualizado_por = ua.id
      WHERE p.documento = ?
    `);
    const paciente = stmt.get(documento);
    return paciente;
  } catch (err) {
    console.error('Error al obtener detalles:', err);
    return null;
  }
});

//Función de actualizar paciente
ipcMain.handle('actualizar-paciente', (event, paciente) => {
  try {
    const ahora = new Date().toISOString();

    const stmt = db.prepare(`
      UPDATE pacientes SET
        tipo_doc = @tipo_doc,
        primer_nombre = @primer_nombre,
        segundo_nombre = @segundo_nombre,
        primer_apellido = @primer_apellido,
        segundo_apellido = @segundo_apellido,
        sexo = @sexo,
        fecha_nac = @fecha_nac,
        estado_civil = @estado_civil,
        ocupacion = @ocupacion,
        telefono = @telefono,
        barrio = @barrio,
        direccion = @direccion,
        diagnostico = @diagnostico,
        actualizado_por = @actualizado_por,
        fecha_actualizacion = @fecha_actualizacion
      WHERE documento = @documento
    `);

    stmt.run(paciente);

    console.log("Paciente actualizado correctamente:", paciente.documento);
    return { ok: true };
  } catch (err) {
    console.error('Error al actualizar paciente:', err);
    return { ok: false, error: err.message };
  }
});

//Función de obtener pacientes sin ficha médica
ipcMain.handle('obtener-pacientes-sin-ficha', async () => {
  try {
    const pacientes = db.prepare(`
      SELECT p.documento,
             p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
             p.telefono, p.sexo
      FROM pacientes p
      LEFT JOIN FichaMedica f ON p.id = f.paciente_id
      WHERE f.id IS NULL
    `).all();
    console.log('Pacientes sin ficha (handle):', pacientes);
    return pacientes;
  } catch (err) {
    console.error('Error al obtener pacientes sin ficha:', err);
    return [];
  }
});

//Función de guardar en la base de datos la ficha médica
ipcMain.handle('guardar-ficha-medica', async (event, ficha) => {
  try {
    const ahoraCompleto = new Date().toISOString();
    ficha.fecha_creacion = ahoraCompleto;

    if (!ficha.documento) throw new Error('Documento es requerido');

    const paciente = db.prepare(`SELECT id FROM pacientes WHERE documento = ?`).get(ficha.documento);
    if (!paciente) throw new Error(`Paciente con documento ${ficha.documento} no encontrado`);

    if (!ficha.usuario_id) throw new Error('Usuario no especificado');

    console.log("✅ Guardando ficha médica con datos:", ficha);

    const stmt = db.prepare(`
      INSERT INTO FichaMedica (
        paciente_id, dx_medico, dx_kinesico, antecedentes, estudios, fc, fr, pa, spo2, temp,
        app_congenitos, app_cardio, app_respiratorio, app_quirurgico, app_neuro, app_otros,
        dolor, contracturas, posiciones, tono, movilidad, fuerza, marcha, avd, pruebas,
        objetivos, plan, usuario_id, fecha_creacion
      ) VALUES (
        @paciente_id, @dx_medico, @dx_kinesico, @antecedentes, @estudios, @fc, @fr, @pa, @spo2, @temp,
        @app_congenitos, @app_cardio, @app_respiratorio, @app_quirurgico, @app_neuro, @app_otros,
        @dolor, @contracturas, @posiciones, @tono, @movilidad, @fuerza, @marcha, @avd, @pruebas,
        @objetivos, @plan, @usuario_id, @fecha_creacion
      )
    `);

    const datosFicha = { ...ficha, paciente_id: paciente.id };
    stmt.run(datosFicha);

    return { ok: true };
  } catch (err) {
    console.error("❌ Error al guardar ficha médica:", err);
    return { ok: false, error: err.message };
  }
});

//Función de mostrar pacientes con ficha médica
ipcMain.handle('buscar-fichas-medicas', (event, documento) => {
  const sqlBase = `
    SELECT 
      f.*, 
      p.documento AS paciente_documento, 
      p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
      p.fecha_ingreso, p.sexo, p.fecha_nac, p.direccion, p.telefono, p.barrio,
      u.nombre AS usuario_creador,
      u.turno AS usuario_turno,
      u2.nombre AS usuario_actualizador
    FROM FichaMedica f
    JOIN pacientes p ON f.paciente_id = p.id
    LEFT JOIN Usuario u ON f.usuario_id = u.id
    LEFT JOIN Usuario u2 ON f.actualizado_por = u2.id
  `;

  if (!documento) {
    return db.prepare(sqlBase + `
      ORDER BY p.primer_nombre, p.primer_apellido
    `).all();
  } else {
    const ficha = db.prepare(sqlBase + `
      WHERE p.documento = ?
      ORDER BY f.id DESC
    `).get(documento);

    console.log("Ficha encontrada:", ficha);
    return ficha ? [ficha] : [];
  }
});

//Función para actualizar ficha médica
ipcMain.handle('actualizar-ficha-medica', async (event, ficha) => {
  try {
    const ahora = new Date().toISOString();

    const stmt = db.prepare(`
      UPDATE FichaMedica SET
        dx_medico = ?,
        dx_kinesico = ?,
        antecedentes = ?,
        estudios = ?,
        fc = ?,
        fr = ?,
        pa = ?,
        spo2 = ?,
        temp = ?,
        app_congenitos = ?,
        app_cardio = ?,
        app_respiratorio = ?,
        app_quirurgico = ?,
        app_neuro = ?,
        app_otros = ?,
        dolor = ?,
        contracturas = ?,
        posiciones = ?,
        tono = ?,
        movilidad = ?,
        fuerza = ?,
        marcha = ?,
        avd = ?,
        pruebas = ?,
        objetivos = ?,
        plan = ?,
        actualizado_por = ?,
        fecha_actualizacion = ?
      WHERE id = ?
    `);

    stmt.run(
      ficha.dx_medico,
      ficha.dx_kinesico,
      ficha.antecedentes,
      ficha.estudios,
      ficha.fc,
      ficha.fr,
      ficha.pa,
      ficha.spo2,
      ficha.temp,
      ficha.app_congenitos,
      ficha.app_cardio,
      ficha.app_respiratorio,
      ficha.app_quirurgico,
      ficha.app_neuro,
      ficha.app_otros,
      ficha.dolor,
      ficha.contracturas,
      ficha.posiciones,
      ficha.tono,
      ficha.movilidad,
      ficha.fuerza,
      ficha.marcha,
      ficha.avd,
      ficha.pruebas,
      ficha.objetivos,
      ficha.plan,
      ficha.actualizado_por,       
      ahora,                       
      ficha.id
    );

    return { ok: true };

  } catch (error) {
    console.error('❌ Error al actualizar la ficha: ', error);
    return { ok: false, error: error.message };
  }
});

//Función para eliminar la ficha médica
ipcMain.handle('eliminar-ficha-medica', (event, documento) => {
  try {
    const paciente = db.prepare('SELECT id FROM Pacientes WHERE documento = ?').get(documento);
    if (!paciente) {
      return { ok: false, error: 'Paciente no encontrado' };
    }

    const stmt = db.prepare('DELETE FROM FichaMedica WHERE paciente_id = ?');
    stmt.run(paciente.id);

    return { ok: true };
  } catch (error) {
    console.error('Error al eliminar ficha médica:', error);
    return { ok: false, error: error.message };
  }
});

//Funcion para guardar usuario
ipcMain.handle('guardar-usuario', async (event, usuario) => {
  try {
    console.log("Guardando usuario:", usuario);

    const ahoraCompleto = new Date().toISOString();
    usuario.fecha_creacion = ahoraCompleto;

    if (!usuario.contrasena || usuario.contrasena.trim() === '') {
      console.log("Error: contraseña vacía");
      return { ok: false, error: 'La contraseña es obligatoria' };
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(usuario.contrasena, saltRounds);
    console.log("Contraseña hasheada:", hashedPassword);

    const stmt = db.prepare(`
      INSERT INTO Usuario (nombre, codigo, contrasena, turno, estado, rol, fecha_creacion)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      usuario.nombre,
      usuario.codigo,
      hashedPassword,
      usuario.turno,
      usuario.estado,
      usuario.rol,
      usuario.fecha_creacion
    );

    console.log("Resultado inserción:", result);

    return { ok: true, id: result.lastInsertRowid };
  } catch (error) {
    console.error('Error al guardar usuario:', error);
    return { ok: false, error: error.message };
  }
});

//Función para ver si el código del usuario existe
ipcMain.handle('codigo-existe', (event, codigo) => {
  const stmt = db.prepare('SELECT COUNT(*) AS count FROM Usuario WHERE codigo = ?');
  const row = stmt.get(codigo);
  return row.count > 0;
});

//Función para actualizar un usuario
ipcMain.handle('actualizar-usuario', async (event, usuario) => {
  try {
    console.log("Contraseña recibida para actualizar:", usuario.contrasena);
    // Buscar usuario actual en BD
    const usuarioActual = db.prepare(`SELECT * FROM Usuario WHERE id = ?`).get(usuario.id);
    if (!usuarioActual) {
      throw new Error('Usuario no encontrado');
    }

    let contrasenaParaActualizar = usuarioActual.contrasena;

    if (usuario.contrasena && usuario.contrasena.trim() !== '') {
      // Si la contraseña no parece un hash bcrypt (no empieza con '$2'), entonces hashearla
      if (!usuario.contrasena.startsWith('$2')) {
        const saltRounds = 10;
        contrasenaParaActualizar = await bcrypt.hash(usuario.contrasena, saltRounds);
      } else {
        // Ya es un hash, usar tal cual
        contrasenaParaActualizar = usuario.contrasena;
      }
    }

    const stmt = db.prepare(`
      UPDATE Usuario SET
        nombre = ?,
        codigo = ?,
        contrasena = ?,
        turno = ?,
        estado = ?,
        rol = ?
      WHERE id = ?
    `);

    stmt.run(
      usuario.nombre,
      usuario.codigo,
      contrasenaParaActualizar,
      usuario.turno,
      usuario.estado,
      usuario.rol,
      usuario.id
    );

    return { success: true, message: "Usuario actualizado correctamente." };
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    return { success: false, message: error.message };
  }
});

//Obtiene usuarios de la bd para luego mostrarlas
ipcMain.handle('obtener-usuarios', () => {
  const stmt = db.prepare(`SELECT * FROM Usuario`);
  return stmt.all();
});

// Verifica la contraseña para actualizar el usuario
ipcMain.handle('verificar-contrasena', async (event, id, contrasenaIngresada) => {
  try {
    const usuario = db.prepare('SELECT contrasena FROM Usuario WHERE id = ?').get(id);

    if (!usuario) {
      console.log("❌ Usuario no encontrado en la base de datos.");
      return false;
    }

    const coincide = await bcrypt.compare(contrasenaIngresada, usuario.contrasena);
    return coincide;
  } catch (error) {
    console.error("❌ Error en verificar-contrasena:", error);
    return false;
  }
});

//Función para verificar el login
ipcMain.handle('verificar-login', async (event, { codigo, contrasena }) => {
  try {
    // Buscar usuario por código sin importar el estado
    const stmt = db.prepare('SELECT * FROM Usuario WHERE codigo = ?');
    const usuario = stmt.get(codigo);

    // Si no existe el usuario
    if (!usuario) {
      return { exito: false, mensaje: '❌ Usuario/Contraseña incorrecta.' };
    }

    // Si el usuario está inactivo
    if (usuario.estado !== 'activo') {
      return { exito: false, mensaje: '❌ Usuario inactivo. Comunícate con el administrador.' };
    }

    // Verificar la contraseña
    const match = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!match) {
      return { exito: false, mensaje: '❌ Contraseña/Usuario incorrecta.' };
    }

    // Si todo es correcto
    return {
      exito: true,
      id: usuario.id,
      rol: usuario.rol || 'usuario',
      nombre: usuario.nombre,
      turno: usuario.turno || 'mañana'
    };

  } catch (error) {
    console.error('Error en login:', error);
    return { exito: false, mensaje: '❌ Error interno del servidor.' };
  }
});

//Función para guardar un insumo
ipcMain.handle('guardar-insumo', (event, insumo, usuario_id) => {
  try {

    // Validar si nombre ya existe
    const checkStmt = db.prepare(`SELECT COUNT(*) as count FROM insumos WHERE nombre = ?`);
    const { count } = checkStmt.get(insumo.nombre);
    if (count > 0) {
      return { ok: false, error: 'NOMBRE_DUPLICADO' };
    }

    const stmt = db.prepare(`
      INSERT INTO insumos (nombre, categoria, stock, stockMin, unidad, ubicacion, usuario_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      insumo.nombre,
      insumo.categoria,
      insumo.stock,
      insumo.stockMin,
      insumo.unidad,
      insumo.ubicacion,
      usuario_id
    );

    return { ok: true };
  } catch (error) {
    console.error('Error al guardar insumo:', error);
    return { ok: false, error: error.message };
  }
});

// Obtener insumos con nombre del usuario que los agregó
ipcMain.handle('obtener-insumos', (event) => {
  try {
    const stmt = db.prepare(`
      SELECT 
        insumos.*, 
        Usuario.nombre AS nombre_usuario,
        Usuario.turno AS turno_usuario
      FROM insumos
      LEFT JOIN Usuario ON insumos.usuario_id = Usuario.id
    `);
    const insumos = stmt.all();
    return { ok: true, datos: insumos };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

//Función para eliminar un insumo
ipcMain.handle('eliminar-insumo', (event, id) => {
  try {
    const stmt = db.prepare(`DELETE FROM insumos WHERE id = ?`);
    const info = stmt.run(id);

    if (info.changes > 0) {
      return { ok: true };
    } else {
      return { ok: false, error: "No se encontró el insumo con ese ID." };
    }
  } catch (error) {
    console.error('Error eliminando insumo:', error);
    return { ok: false, error: error.message };
  }
});

ipcMain.handle('guardar-movimiento', (event, movimiento, usuario_id) => {
  try {
    // Obtener stock actual del insumo por id
    const stmtGet = db.prepare('SELECT stock FROM insumos WHERE id = ?');
    const insumo = stmtGet.get(movimiento.insumo_id);

    if (!insumo) {
      return { ok: false, error: 'Insumo no encontrado' };
    }

    // Calcular nuevo stock
    let nuevoStock = insumo.stock;
    if (movimiento.tipo === 'entrada') {
      nuevoStock += movimiento.cantidad;
    } else if (movimiento.tipo === 'salida') {
      nuevoStock -= movimiento.cantidad;
      if (nuevoStock < 0) nuevoStock = 0;
    } else {
      return { ok: false, error: 'Tipo de movimiento inválido' };
    }

    // Actualizar stock
    const stmtUpdate = db.prepare('UPDATE insumos SET stock = ? WHERE id = ?');
    stmtUpdate.run(nuevoStock, movimiento.insumo_id);

    // Insertar movimiento en tabla movimientos
    const stmtInsert = db.prepare(`
      INSERT INTO movimientos (insumo_id, tipo, cantidad, comentario, fecha, usuario_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmtInsert.run(
      movimiento.insumo_id,
      movimiento.tipo,
      movimiento.cantidad,
      movimiento.comentario,
      movimiento.fecha,
      usuario_id
    );

    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

//Función para mostrar los movimientos de un insumo
ipcMain.handle('obtener-movimientos', (event, insumo_id) => {
  try {
    const stmt = db.prepare(`
      SELECT m.*, u.nombre AS usuario
      FROM movimientos m
      LEFT JOIN Usuario u ON m.usuario_id = u.id
      WHERE m.insumo_id = ?
      ORDER BY m.fecha DESC
    `);
    const datos = stmt.all(insumo_id);
    return { ok: true, datos };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

//Actualizar el insumo
ipcMain.handle('actualizar-insumo', (event, insumo) => {
  try {
    const stmt = db.prepare(`
      UPDATE insumos SET nombre = ?, categoria = ?, stockMin = ?, unidad = ?, ubicacion = ?
      WHERE id = ?
    `);
    stmt.run(insumo.nombre, insumo.categoria, insumo.stockMin, insumo.unidad, insumo.ubicacion, insumo.id);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

//Función para abrir el pdf del módulo de Ayuda
const fs = require('fs');

ipcMain.on('abrir-documento', () => {
  const rutaPDF = path.join(__dirname, 'doc', 'EP20_Ingenieria_Avanzada_de_Software.pdf');

  if (fs.existsSync(rutaPDF)) {
    shell.openPath(rutaPDF).catch(err => {
      console.error('Error al abrir el PDF:', err);
    });
  } else {
    console.error('El archivo PDF no fue encontrado:', rutaPDF);
  }
});
