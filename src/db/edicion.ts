import { db } from './database';

export function actualizarPersona(
  id: number, nombre: string, parentesco: string, fechaNacimiento: string | null
) {
  db.runSync(
    'UPDATE personas SET nombre = ?, parentesco = ?, fecha_nacimiento = ? WHERE id = ?',
    nombre, parentesco, fechaNacimiento, id
  );
}

export function actualizarDocumento(
  id: number,
  d: {
    titulo: string | null;
    datos: string | null;
    fecha_emision: string | null;
    fecha_vencimiento: string | null;
    nota: string | null;
  }
) {
  db.runSync(
    `UPDATE documentos SET titulo = ?, datos = ?, fecha_emision = ?, fecha_vencimiento = ?, nota = ?
     WHERE id = ?`,
    d.titulo, d.datos, d.fecha_emision, d.fecha_vencimiento, d.nota, id
  );
}
