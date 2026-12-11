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
  tipo: string;
  numero: string | null;
  fecha_emision: string | null;
  fecha_vencimiento: string | null;
  nota: string | null;
};
export type DocumentoConPersona = Documento & { persona_nombre: string };

export const TIPOS_DOCUMENTO = [
  'Cédula',
  'Pasaporte',
  'Partida de nacimiento',
  'Certificado de vacunación',
  'Título o certificado de estudios',
  'Licencia de conducir',
  'Carnet de seguro o salud',
  'Otro',
];
export const PARENTESCOS = ['Yo', 'Pareja', 'Hijo/a', 'Madre', 'Padre', 'Otro familiar', 'Otro'];
