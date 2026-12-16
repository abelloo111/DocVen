import { db } from './database';

export function alternarFavorito(documentoId: number) {
  db.runSync('UPDATE documentos SET favorito = 1 - favorito WHERE id = ?', documentoId);
}
