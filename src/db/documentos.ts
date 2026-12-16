import { db } from './database';
import { Documento, DocumentoConPersona } from '../types';
import { cancelarRecordatorios } from '../services/recordatorios';
import { borrarArchivosDeDocumento } from '../services/adjuntos';

type NuevoDocumento = {
  persona_id: number;
  categoria: string;
  titulo: string | null;
  datos: string | null;
  fecha_emision: string | null;
  fecha_vencimiento: string | null;
  nota: string | null;
};

export function crearDocumento(d: NuevoDocumento): number {
  const r = db.runSync(
    `INSERT INTO documentos (persona_id, categoria, titulo, datos, fecha_emision, fecha_vencimiento, nota)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    d.persona_id, d.categoria, d.titulo, d.datos, d.fecha_emision, d.fecha_vencimiento, d.nota
  );
  return r.lastInsertRowId;
}

export function listarPorPersona(personaId: number): Documento[] {
  return db.getAllSync<Documento>(
    `SELECT * FROM documentos WHERE persona_id = ?
     ORDER BY fecha_vencimiento IS NULL, fecha_vencimiento ASC`,
    personaId
  );
}

export function obtenerDocumento(id: number): DocumentoConPersona | null {
  return (
    db.getFirstSync<DocumentoConPersona>(
      `SELECT d.*, p.nombre AS persona_nombre FROM documentos d
       JOIN personas p ON p.id = d.persona_id WHERE d.id = ?`,
      id
    ) ?? null
  );
}

export function proximosVencimientos(limite = 5): DocumentoConPersona[] {
  return db.getAllSync<DocumentoConPersona>(
    `SELECT d.*, p.nombre AS persona_nombre FROM documentos d
     JOIN personas p ON p.id = d.persona_id
     WHERE d.fecha_vencimiento IS NOT NULL
     ORDER BY d.fecha_vencimiento ASC LIMIT ?`,
    limite
  );
}

export async function eliminarDocumento(id: number) {
  await cancelarRecordatorios(id);
  borrarArchivosDeDocumento(id); // borra los archivos cifrados del disco
  db.runSync('DELETE FROM documentos WHERE id = ?', id);
}
