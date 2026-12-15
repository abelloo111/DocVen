import { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Documento } from './types';

export type NombreIcono = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type CampoDef = {
  clave: string;
  etiqueta: string;
  tipo: 'texto' | 'opciones';
  opciones?: string[];
  placeholder?: string;
  teclado?: 'default' | 'decimal-pad' | 'number-pad';
  enTarjeta?: boolean; // si aparece como línea en la tarjeta del inicio
};

export type Categoria = {
  id: string;
  nombre: string;
  icono: NombreIcono;
  color: string; // evitar rojo, ámbar y verde: son del estado de vencimiento
  vencimiento: boolean; // si tiene fecha de vencimiento
  placeholderTitulo: string;
  campos: CampoDef[];
};

export const CATEGORIAS: Categoria[] = [
  {
    id: 'identidad',
    nombre: 'Identidad',
    icono: 'card-account-details-outline',
    color: '#2F6FDB',
    vencimiento: true,
    placeholderTitulo: 'Ej.: Cédula de Ana',
    campos: [
      {
        clave: 'subtipo',
        etiqueta: 'Tipo',
        tipo: 'opciones',
        opciones: ['Cédula', 'Pasaporte', 'Partida de nacimiento', 'Licencia de conducir', 'Otro'],
      },
      { clave: 'numero', etiqueta: 'Número', tipo: 'texto', enTarjeta: true },
    ],
  },
  {
    id: 'factura',
    nombre: 'Factura',
    icono: 'receipt-text-outline',
    color: '#7B4FD0',
    vencimiento: false,
    placeholderTitulo: 'Ej.: Factura Air Fryer',
    campos: [
      { clave: 'comercio', etiqueta: 'Comercio', tipo: 'texto', enTarjeta: true },
      { clave: 'monto', etiqueta: 'Monto', tipo: 'texto', teclado: 'decimal-pad', placeholder: 'Ej.: 65', enTarjeta: true },
      { clave: 'referencia', etiqueta: 'Referencia', tipo: 'texto', enTarjeta: true },
    ],
  },
  {
    id: 'banco',
    nombre: 'Banco',
    icono: 'piggy-bank-outline',
    color: '#0E9AA7',
    vencimiento: true,
    placeholderTitulo: 'Ej.: Tarjeta de débito',
    campos: [
      { clave: 'entidad', etiqueta: 'Entidad', tipo: 'texto', enTarjeta: true },
      { clave: 'ultimos', etiqueta: 'Últimos 4 dígitos', tipo: 'texto', teclado: 'number-pad', enTarjeta: true },
    ],
  },
  {
    id: 'medico',
    nombre: 'Médico',
    icono: 'pill',
    color: '#C23B85',
    vencimiento: true,
    placeholderTitulo: 'Ej.: Receta de losartán',
    campos: [{ clave: 'doctor', etiqueta: 'Doctor', tipo: 'texto', enTarjeta: true }],
  },
  {
    id: 'otro',
    nombre: 'Otro',
    icono: 'file-document-outline',
    color: '#5B6B77',
    vencimiento: true,
    placeholderTitulo: 'Ej.: Contrato de alquiler',
    campos: [],
  },
];

export function categoriaDe(id: string): Categoria {
  return CATEGORIAS.find((c) => c.id === id) ?? CATEGORIAS[CATEGORIAS.length - 1];
}

export function leerDatos(doc: Pick<Documento, 'datos'>): Record<string, string> {
  if (!doc.datos) return {};
  try {
    const v = JSON.parse(doc.datos);
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

export function tituloDe(doc: Documento): string {
  return doc.titulo?.trim() || leerDatos(doc).subtipo || categoriaDe(doc.categoria).nombre;
}

export function lineasTarjeta(doc: Documento): string[] {
  const d = leerDatos(doc);
  return categoriaDe(doc.categoria)
    .campos.filter((c) => c.enTarjeta && d[c.clave])
    .map((c) => `${c.etiqueta}: ${d[c.clave]}`);
}
