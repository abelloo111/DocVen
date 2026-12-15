export type Persona = {
  id: number;
  nombre: string;
  parentesco: string;
  fecha_nacimiento: string | null;
};
export type PersonaConConteo = Persona & { total_documentos: number };

export type Documento = {
  id: number;
  persona_id: number;
  categoria: string;
  titulo: string | null;
  datos: string | null; // JSON con los campos propios de la categoría
  fecha_emision: string | null;
  fecha_vencimiento: string | null;
  nota: string | null;
  favorito: number;
};
export type DocumentoConPersona = Documento & { persona_nombre: string };

export const PARENTESCOS = ['Yo', 'Pareja', 'Hijo/a', 'Madre', 'Padre', 'Otro familiar', 'Otro'];
