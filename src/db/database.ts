import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('documentos_v2.db');

const VERSION_ACTUAL = 2;

export function iniciarBD() {
  db.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const fila = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const version = fila?.user_version ?? 0;

  if (version < 1) {
    db.execSync(`
      CREATE TABLE personas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        parentesco TEXT NOT NULL,
        fecha_nacimiento TEXT,
        creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE documentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        persona_id INTEGER NOT NULL REFERENCES personas(id) ON DELETE CASCADE,
        categoria TEXT NOT NULL,
        titulo TEXT,
        datos TEXT,
        fecha_emision TEXT,
        fecha_vencimiento TEXT,
        nota TEXT,
        favorito INTEGER NOT NULL DEFAULT 0,
        creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE archivos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        documento_id INTEGER NOT NULL REFERENCES documentos(id) ON DELETE CASCADE,
        ruta TEXT NOT NULL,
        tipo_archivo TEXT NOT NULL,
        creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE recordatorios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        documento_id INTEGER NOT NULL REFERENCES documentos(id) ON DELETE CASCADE,
        dias_anticipacion INTEGER NOT NULL,
        notificacion_id TEXT NOT NULL
      );
      CREATE INDEX idx_documentos_persona ON documentos(persona_id);
      CREATE INDEX idx_documentos_categoria ON documentos(categoria);
      CREATE INDEX idx_documentos_vence ON documentos(fecha_vencimiento);
    `);
  }

  if (version < 2) {
    // Adjuntos: miniatura cifrada y nombre original (para PDF). No borra datos existentes.
    db.execSync(`
      ALTER TABLE archivos ADD COLUMN miniatura TEXT;
      ALTER TABLE archivos ADD COLUMN nombre TEXT;
      CREATE INDEX idx_archivos_documento ON archivos(documento_id);
    `);
  }

  db.execSync(`PRAGMA user_version = ${VERSION_ACTUAL}`);
}
