import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Archivo, listarArchivos } from '../db/archivos';
import {
  abrirPdf, agregarImagen, agregarPdf, eliminarAdjunto, imagenDesdeArchivo, limpiarTemporales, mensajeDe,
} from '../services/adjuntos';
import { MiniaturaArchivo } from './Miniatura';
import { useDialogos } from './Dialogos';
import { Boton } from './ui';
import { colores, espacio } from '../theme';

export function Adjuntos({ documentoId }: { documentoId: number }) {
  const { avisar, confirmar, menu } = useDialogos();
  const { top } = useSafeAreaInsets();
  const [lista, setLista] = useState<Archivo[]>([]);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [visor, setVisor] = useState<string | null>(null);

  const recargar = () => setLista(listarArchivos(documentoId));

  useEffect(() => {
    limpiarTemporales();
    recargar();
    return () => limpiarTemporales();
  }, [documentoId]);

  async function agregar() {
    const opcion = await menu(
      [
        { id: 'camara', texto: 'Tomar foto', icono: 'camera-outline' },
        { id: 'galeria', texto: 'Elegir de la galería', icono: 'image-multiple-outline' },
        { id: 'pdf', texto: 'Agregar un PDF', icono: 'file-pdf-box' },
      ],
      'Agregar adjunto'
    );
    if (!opcion) return;

    try {
      if (opcion === 'camara') {
        const permiso = await ImagePicker.requestCameraPermissionsAsync();
        if (!permiso.granted) {
          await avisar('Permiso de cámara', 'Sin ese permiso no se pueden tomar fotos. Puedes activarlo en los ajustes del teléfono.');
          return;
        }
        const r = await ImagePicker.launchCameraAsync({ quality: 1 });
        if (r.canceled) return;
        setOcupado('Cifrando y guardando…');
        await agregarImagen(documentoId, r.assets[0].uri, r.assets[0].width);
      } else if (opcion === 'galeria') {
        const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
        if (r.canceled) return;
        setOcupado('Cifrando y guardando…');
        await agregarImagen(documentoId, r.assets[0].uri, r.assets[0].width);
      } else {
        const r = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
        if (r.canceled) return;
        setOcupado('Cifrando y guardando…');
        await agregarPdf(documentoId, r.assets[0].uri, r.assets[0].name);
      }
      recargar();
    } catch (error) {
      await avisar('No se pudo guardar', mensajeDe(error));
    } finally {
      setOcupado(null);
    }
  }

  async function tocar(a: Archivo) {
    const esImagen = a.tipo_archivo === 'imagen';
    const opcion = await menu(
      [
        { id: 'ver', texto: esImagen ? 'Ver imagen' : 'Abrir PDF', icono: esImagen ? 'eye-outline' : 'open-in-new' },
        { id: 'eliminar', texto: 'Eliminar adjunto', icono: 'trash-can-outline', peligro: true },
      ],
      esImagen ? 'Foto' : a.nombre ?? 'PDF'
    );
    if (!opcion) return;

    if (opcion === 'eliminar') {
      const si = await confirmar({
        titulo: 'Eliminar adjunto',
        mensaje: 'El archivo cifrado se borrará de este teléfono. Esta acción no se puede deshacer.',
        textoConfirmar: 'Eliminar',
        peligro: true,
      });
      if (!si) return;
      eliminarAdjunto(a);
      recargar();
      return;
    }

    try {
      setOcupado('Descifrando…');
      if (esImagen) setVisor(await imagenDesdeArchivo(a.ruta));
      else await abrirPdf(a);
    } catch (error) {
      await avisar('No se pudo abrir', mensajeDe(error));
    } finally {
      setOcupado(null);
    }
  }

  return (
    <View style={{ marginBottom: espacio.m }}>
      <Text style={e.titulo}>Adjuntos ({lista.length})</Text>

      {lista.length > 0 ? (
        <View style={e.rejilla}>
          {lista.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => tocar(a)}
              accessibilityRole="button"
              accessibilityLabel={a.tipo_archivo === 'imagen' ? 'Foto adjunta' : `PDF ${a.nombre ?? ''}`}
              style={e.celda}
            >
              {a.tipo_archivo === 'imagen' ? (
                <MiniaturaArchivo nombre={a.miniatura} estilo={{ width: '100%', height: '100%' }} />
              ) : (
                <View style={e.pdf}>
                  <MaterialCommunityIcons name="file-pdf-box" size={38} color={colores.alerta} />
                  <Text style={e.pdfNombre} numberOfLines={2}>{a.nombre ?? 'PDF'}</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>
      ) : (
        <Text style={e.vacio}>Aún no hay fotos ni PDF en este documento.</Text>
      )}

      {ocupado ? (
        <View style={e.ocupado}>
          <ActivityIndicator color={colores.primario} />
          <Text style={{ color: colores.tintaSuave, marginLeft: 10 }}>{ocupado}</Text>
        </View>
      ) : (
        <Boton titulo="Agregar foto o PDF" tipo="secundario" onPress={agregar} />
      )}
      <Text style={e.nota}>Se guardan cifrados en este teléfono. Máximo 10 MB por archivo.</Text>

      <Modal visible={!!visor} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setVisor(null)}>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          {visor ? <Image source={{ uri: visor }} style={{ flex: 1 }} resizeMode="contain" /> : null}
          <Pressable
            onPress={() => setVisor(null)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar imagen"
            style={[e.cerrar, { top: top + 8 }]}
          >
            <MaterialCommunityIcons name="close" size={28} color="#FFFFFF" />
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const e = StyleSheet.create({
  titulo: { fontSize: 18, fontWeight: '700', color: colores.tinta, marginBottom: espacio.s },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s, marginBottom: espacio.s },
  celda: { width: 96, height: 96, borderRadius: 12, overflow: 'hidden', backgroundColor: colores.tarjeta },
  pdf: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 6 },
  pdfNombre: { fontSize: 12, color: colores.tinta, textAlign: 'center' },
  vacio: { color: colores.tintaSuave, marginBottom: espacio.s },
  ocupado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 52 },
  nota: { color: colores.tintaSuave, fontSize: 13, marginTop: espacio.xs },
  cerrar: {
    position: 'absolute', right: 16, width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center',
  },
});
