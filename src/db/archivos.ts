import { db } from './database';

export type Archivo = {
  id: number;
  documento_id: number;
  ruta: string; // nombre del archivo cifrado dentro de la carpeta privada
  tipo_archivo: 'imagen' | 'pdf';
  miniatura: string | null; // nombre del archivo cifrado de la miniatura
  nombre: string | null;
};

export function insertarArchivo(a: Omit<Archivo, 'id'>): number {
  const r = db.runSync(
    'INSERT INTO archivos (documento_id, ruta, tipo_archivo, miniatura, nombre) VALUES (?, ?, ?, ?, ?)',
    a.documento_id, a.ruta, a.tipo_archivo, a.miniatura, a.nombre
  );
  return r.lastInsertRowId;
}

export function listarArchivos(documentoId: number): Archivo[] {
  return db.getAllSync<Archivo>(
    'SELECT id, documento_id, ruta, tipo_archivo, miniatura, nombre FROM archivos WHERE documento_id = ? ORDER BY id',
    documentoId
  );
}

export function eliminarFila(id: number) {
  db.runSync('DELETE FROM archivos WHERE id = ?', id);
}

export function miniaturaDe(documentoId: number): string | null {
  const f = db.getFirstSync<{ miniatura: string }>(
    'SELECT miniatura FROM archivos WHERE documento_id = ? AND miniatura IS NOT NULL ORDER BY id LIMIT 1',
    documentoId
  );
  return f?.miniatura ?? null;
}

export function hayArchivos(): boolean {
  return !!db.getFirstSync('SELECT 1 AS x FROM archivos LIMIT 1');
}
