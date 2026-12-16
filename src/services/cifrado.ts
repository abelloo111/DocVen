import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { hayArchivos } from '../db/archivos';

const NOMBRE_CLAVE = 'docven-clave-aes-v1';
let enMemoria: AESEncryptionKey | null = null;

/** Devuelve la clave AES-256, guardada en el almacén seguro del sistema (Keystore en Android). */
export async function obtenerClave(): Promise<AESEncryptionKey> {
  if (enMemoria) return enMemoria;

  const hex = await SecureStore.getItemAsync(NOMBRE_CLAVE);
  if (hex) {
    enMemoria = await AESEncryptionKey.import(hex, 'hex');
    return enMemoria;
  }

  // Seguridad: si ya hay archivos cifrados y la clave no aparece, NO se crea otra,
  // porque sobrescribirla dejaría esos archivos ilegibles para siempre.
  if (hayArchivos()) {
    throw new Error('No se pudo leer la clave de cifrado. Cierra la app e inténtalo de nuevo.');
  }

  const nueva = await AESEncryptionKey.generate();
  await SecureStore.setItemAsync(NOMBRE_CLAVE, await nueva.encoded('hex'), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  enMemoria = nueva;
  return nueva;
}

/** Cifra con AES-256-GCM. El resultado incluye IV + datos cifrados + etiqueta de autenticación. */
export async function cifrar(bytes: Uint8Array): Promise<Uint8Array> {
  const clave = await obtenerClave();
  const sellado = await aesEncryptAsync(bytes, clave);
  return (await sellado.combined()) as Uint8Array;
}

export async function descifrarBytes(combinado: Uint8Array): Promise<Uint8Array> {
  const clave = await obtenerClave();
  const sellado = AESSealedData.fromCombined(combinado);
  return (await aesDecryptAsync(sellado, clave)) as Uint8Array;
}

export async function descifrarBase64(combinado: Uint8Array): Promise<string> {
  const clave = await obtenerClave();
  const sellado = AESSealedData.fromCombined(combinado);
  return (await aesDecryptAsync(sellado, clave, { output: 'base64' })) as string;
}
