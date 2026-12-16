import { useEffect, useState } from 'react';
import { Image, StyleProp, ImageStyle } from 'react-native';
import { miniaturaDe } from '../db/archivos';
import { imagenDesdeArchivo } from '../services/adjuntos';
import { colores } from '../theme';

const cache = new Map<string, string>();

function useMiniatura(nombre: string | null) {
  const [uri, setUri] = useState<string | null>(nombre ? cache.get(nombre) ?? null : null);
  useEffect(() => {
    let vivo = true;
    if (!nombre) {
      setUri(null);
      return;
    }
    const guardada = cache.get(nombre);
    if (guardada) {
      setUri(guardada);
      return;
    }
    imagenDesdeArchivo(nombre)
      .then((u) => {
        cache.set(nombre, u);
        if (vivo) setUri(u);
      })
      .catch((error) => console.warn('No se pudo cargar una miniatura', error));
    return () => {
      vivo = false;
    };
  }, [nombre]);
  return uri;
}

export function MiniaturaArchivo({ nombre, estilo }: { nombre: string | null; estilo: StyleProp<ImageStyle> }) {
  const uri = useMiniatura(nombre);
  if (!uri) return null;
  return <Image source={{ uri }} style={estilo} resizeMode="cover" />;
}

/** Miniatura que se muestra en la tarjeta de un documento (si tiene fotos adjuntas). */
export function MiniaturaDocumento({ documentoId }: { documentoId: number }) {
  const nombre = miniaturaDe(documentoId);
  const uri = useMiniatura(nombre);
  if (!uri) return null;
  return (
    <Image
      source={{ uri }}
      accessibilityLabel="Miniatura del documento"
      resizeMode="cover"
      style={{
        width: 64, height: 64, borderRadius: 10, alignSelf: 'center', marginRight: 10,
        backgroundColor: colores.borde,
      }}
    />
  );
}
