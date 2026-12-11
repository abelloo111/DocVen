import { db } from './database';
import { Persona, PersonaConConteo } from '../types';
import { eliminarDocumento } from './documentos';

export function listarPersonas(): PersonaConConteo[] {
  return db.getAllSync<PersonaConConteo>(
    `SELECT p.*, (SELECT COUNT(*) FROM documentos d WHERE d.persona_id = p.id) AS total_documentos
     FROM personas p ORDER BY p.id`
  );
}

export function obtenerPersona(id: number): Persona | null {
  return db.getFirstSync<Persona>('SELECT * FROM personas WHERE id = ?', id) ?? null;
}

export function crearPersona(nombre: string, parentesco: string, fechaNacimiento: string | null): number {
  const r = db.runSync(
    'INSERT INTO personas (nombre, parentesco, fecha_nacimiento) VALUES (?, ?, ?)',
    nombre,
    parentesco,
    fechaNacimiento
  );
  return r.lastInsertRowId;
}

export async function eliminarPersona(id: number) {
  const docs = db.getAllSync<{ id: number }>('SELECT id FROM documentos WHERE persona_id = ?', id);
  for (const d of docs) await eliminarDocumento(d.id); // cancela sus recordatorios
  db.runSync('DELETE FROM personas WHERE id = ?', id);
}
