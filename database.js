const Database = require('better-sqlite3');
const path = require('path');

// Ruta del archivo .db
const db = new Database(path.join(__dirname, 'data', 'kynesis.db'));

//Activaciones de las claves foráneas
db.pragma('foreign_keys = ON');

// Crear tabla de pacientes
db.prepare(`
  CREATE TABLE IF NOT EXISTS pacientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_doc TEXT,
    documento TEXT,
    primer_nombre TEXT,
    segundo_nombre TEXT,
    primer_apellido TEXT,
    segundo_apellido TEXT,
    sexo TEXT,
    fecha_nac TEXT,
    estado_civil TEXT,
    ocupacion TEXT,
    telefono TEXT,
    barrio TEXT,
    direccion TEXT,
    diagnostico TEXT,
    fecha_ingreso TEXT,
    usuario_id INTEGER,
    fecha_creacion TEXT,
    actualizado_por INTEGER,
    fecha_actualizacion TEXT,
    FOREIGN KEY(usuario_id) REFERENCES Usuario(id)
  )
`).run();

// Crear tabla de usuarios
db.prepare(`
  CREATE TABLE IF NOT EXISTS Usuario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    codigo TEXT NOT NULL UNIQUE,
    contrasena TEXT NOT NULL,
    turno TEXT NOT NULL DEFAULT 'mañana',
    estado TEXT NOT NULL DEFAULT 'activo',
    rol TEXT NOT NULL DEFAULT 'usuario',
    fecha_creacion TEXT
  )
`).run();

//Tabla de Ficha Médica
db.prepare(`
  CREATE TABLE IF NOT EXISTS FichaMedica (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    paciente_id INTEGER UNIQUE, -- cada paciente tiene solo una ficha
    dx_medico TEXT,
    dx_kinesico TEXT,
    antecedentes TEXT,
    estudios TEXT,
    fc TEXT,
    fr TEXT,
    pa TEXT,
    spo2 TEXT,
    temp TEXT,
    app_congenitos TEXT,
    app_cardio TEXT,
    app_respiratorio TEXT,
    app_quirurgico TEXT,
    app_neuro TEXT,
    app_otros TEXT,
    dolor TEXT,
    contracturas TEXT,
    posiciones TEXT,
    tono TEXT,
    movilidad TEXT,
    fuerza TEXT,
    marcha TEXT,
    avd TEXT,
    pruebas TEXT,
    objetivos TEXT,
    plan TEXT,
    usuario_id INTEGER,
    fecha_creacion TEXT,
    actualizado_por INTEGER,
    fecha_actualizacion TEXT,
    FOREIGN KEY(paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY(usuario_id) REFERENCES Usuario(id)
  )
`).run();

// Tabla de Insumos
db.prepare(`
  CREATE TABLE IF NOT EXISTS insumos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT UNIQUE,
    categoria TEXT,
    stock INTEGER,
    stockMin INTEGER,
    unidad TEXT,
    ubicacion TEXT,
    usuario_id INTEGER,
    FOREIGN KEY(usuario_id) REFERENCES Usuario(id)
  )
`).run();

// Tabla de Movimientos
db.prepare(`
  CREATE TABLE IF NOT EXISTS movimientos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    insumo_id INTEGER,
    tipo TEXT CHECK(tipo IN ('entrada', 'salida')),
    cantidad INTEGER,
    comentario TEXT,
    fecha TEXT,
    usuario_id INTEGER,
    FOREIGN KEY(insumo_id) REFERENCES insumos(id) ON DELETE CASCADE,
    FOREIGN KEY(usuario_id) REFERENCES Usuario(id)
  );
`).run();

module.exports = db;















/* Eliminar cualquier cosa
const idAEliminar = 6;
db.prepare("DELETE FROM pacientes WHERE id = ?").run(idAEliminar);
console.log(`Insumo con ID ${idAEliminar} eliminado.`);

/*Agregar un campo a las tablas
ALTER TABLE para agregar campo fecha_creacion (ejecutar una vez)
db.prepare(`ALTER TABLE FichaMedica ADD COLUMN fecha_actualizacion TEXT`).run();
db.prepare(`ALTER TABLE FichaMedica ADD COLUMN actualizado_por INTEGER`).run();*/

