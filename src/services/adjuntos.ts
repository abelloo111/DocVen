import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Sharing from 'expo-sharing';
import { randomUUID } from 'expo-crypto';
import { cifrar, descifrarBase64, descifrarBytes } from './cifrado';
import { Archivo, eliminarFila, insertarArchivo, listarArchivos } from '../db/archivos';

export const MAX_BYTES = 10 * 1024 * 1024; // 10 MB por archivo
const ANCHO_MAX = 1600;
const ANCHO_MINI = 320;

export function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

function carpeta(): Directory {
  const d = new Directory(Paths.document, 'adjuntos');
  if (!d.exists) d.create({ intermediates: true });
  return d;
}

function borrarSilencioso(uri: string) {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    /* no pasa nada si no se puede borrar un temporal */
  }
}

async function guardarCifrado(bytes: Uint8Array): Promise<string> {
  const nombre = `${randomUUID()}.enc`;
  const f = new File(carpeta(), nombre);
  f.create({ overwrite: true });
  f.write(await cifrar(bytes));
  return nombre;
}

async function leerDescifrado(nombre: string): Promise<Uint8Array> {
  return descifrarBytes(await new File(carpeta(), nombre).bytes());
}

export function borrarCifrado(nombre: string) {
  try {
    const f = new File(carpeta(), nombre);
    if (f.exists) f.delete();
  } catch (error) {
    console.warn('No se pudo borrar un archivo cifrado', error);
  }
}

async function redimensionar(uri: string, ancho: number | undefined, calidad: number): Promise<string> {
  const ctx = ImageManipulator.manipulate(uri);
  if (ancho) ctx.resize({ width: ancho });
  const imagen = await ctx.renderAsync();
  const res = await imagen.saveAsync({ format: SaveFormat.JPEG, compress: calidad });
  return res.uri;
}

/** Reduce, vuelve a codificar (así se descartan datos EXIF como la ubicación), cifra y guarda. */
export async function agregarImagen(documentoId: number, uri: string, anchoOriginal?: number) {
  const temporales = [uri];
  try {
    const principal = await redimensionar(uri, anchoOriginal && anchoOriginal > ANCHO_MAX ? ANCHO_MAX : undefined, 0.8);
    temporales.push(principal);
    const mini = await redimensionar(principal, ANCHO_MINI, 0.6);
    temporales.push(mini);

    const bytesPrincipal = await new File(principal).bytes();
    if (bytesPrincipal.length > MAX_BYTES) throw new Error('La imagen supera el máximo de 10 MB.');
    const bytesMini = await new File(mini).bytes();

    const ruta = await guardarCifrado(bytesPrincipal);
    const miniatura = await guardarCifrado(bytesMini);
    insertarArchivo({ documento_id: documentoId, ruta, tipo_archivo: 'imagen', miniatura, nombre: null });
  } finally {
    temporales.forEach(borrarSilencioso); // no quedan copias sin cifrar en la caché
  }
}

export async function agregarPdf(documentoId: number, uri: string, nombre: string) {
  try {
    const f = new File(uri);
    if (typeof f.size === 'number' && f.size > MAX_BYTES) throw new Error('El PDF supera el máximo de 10 MB.');
    const bytes = await f.bytes();
    if (bytes.length > MAX_BYTES) throw new Error('El PDF supera el máximo de 10 MB.');
    const ruta = await guardarCifrado(bytes);
    insertarArchivo({ documento_id: documentoId, ruta, tipo_archivo: 'pdf', miniatura: null, nombre });
  } finally {
    borrarSilencioso(uri);
  }
}

/** Descifra en memoria y devuelve una imagen lista para mostrar. */
export async function imagenDesdeArchivo(nombreCifrado: string): Promise<string> {
  const base64 = await descifrarBase64(await new File(carpeta(), nombreCifrado).bytes());
  return `data:image/jpeg;base64,${base64}`;
}

/** Descifra el PDF a un archivo temporal y abre el selector de apps del sistema. */
export async function abrirPdf(archivo: Archivo) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Este teléfono no puede abrir archivos desde la app.');
  const bytes = await leerDescifrado(archivo.ruta);
  const tmp = new Directory(Paths.cache, 'docven-tmp');
  if (!tmp.exists) tmp.create({ intermediates: true });
  const limpio = (archivo.nombre ?? 'documento').replace(/[^\w.-]+/g, '_');
  const f = new File(tmp, limpio.toLowerCase().endsWith('.pdf') ? limpio : `${limpio}.pdf`);
  f.create({ overwrite: true });
  f.write(bytes);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Abrir PDF' });
}

export function limpiarTemporales() {
  try {
    const tmp = new Directory(Paths.cache, 'docven-tmp');
    if (tmp.exists) tmp.delete();
  } catch {
    /* ignorar */
  }
}

export function eliminarAdjunto(a: Archivo) {
  borrarCifrado(a.ruta);
  if (a.miniatura) borrarCifrado(a.miniatura);
  eliminarFila(a.id);
}

export function borrarArchivosDeDocumento(documentoId: number) {
  for (const a of listarArchivos(documentoId)) {
    borrarCifrado(a.ruta);
    if (a.miniatura) borrarCifrado(a.miniatura);
  }
}
