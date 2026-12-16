import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { eliminarDocumento, obtenerDocumento } from '../../db/documentos';
import { alternarFavorito } from '../../db/favoritos';
import { DocumentoConPersona } from '../../types';
import { Boton, BotonFavorito, EtiquetaEstado, Vacio, aTexto } from '../../components/ui';
import { Adjuntos } from '../../components/Adjuntos';
import { Texto } from '../../components/Texto';
import { useDialogos } from '../../components/Dialogos';
import { categoriaDe, leerDatos, tituloDe } from '../../categorias';
import { espacio, useTema } from '../../theme';

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  const { c } = useTema();
  return (
    <View style={{ marginBottom: espacio.m }}>
      <Texto style={{ color: c.texto2, fontSize: 14 }}>{etiqueta}</Texto>
      <Texto style={{ fontSize: 16, color: c.texto, marginTop: 2 }}>{valor}</Texto>
    </View>
  );
}

export default function DetalleDocumento() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTema();
  const { confirmar } = useDialogos();
  const [doc, setDoc] = useState<DocumentoConPersona | null>(null);

  const recargar = useCallback(() => setDoc(obtenerDocumento(Number(id))), [id]);
  useFocusEffect(recargar);

  async function confirmarEliminar() {
    const si = await confirmar({
      titulo: 'Eliminar documento',
      mensaje: 'Se borrarán también sus adjuntos cifrados. Esta acción no se puede deshacer.',
      textoConfirmar: 'Eliminar',
      peligro: true,
    });
    if (!si) return;
    await eliminarDocumento(Number(id));
    router.back();
  }

  if (!doc) return <Vacio texto="No se encontró este documento." />;

  const cat = categoriaDe(doc.categoria);
  const datos = leerDatos(doc);

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m, paddingBottom: 40 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: espacio.s }}>
        <View
          style={{
            width: 52, height: 52, borderRadius: 15, backgroundColor: cat.color,
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <MaterialCommunityIcons name={cat.icono} size={28} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Texto style={{ fontSize: 22, fontWeight: '800', color: c.texto }}>{tituloDe(doc)}</Texto>
          <Texto style={{ color: c.texto2 }}>{cat.nombre} · {doc.persona_nombre}</Texto>
        </View>
        <BotonFavorito
          activo={doc.favorito === 1}
          onPress={() => {
            alternarFavorito(doc.id);
            recargar();
          }}
        />
      </View>

      {doc.fecha_vencimiento ? (
        <View style={{ marginBottom: espacio.m }}>
          <EtiquetaEstado fecha={doc.fecha_vencimiento} />
        </View>
      ) : null}

      <Adjuntos documentoId={doc.id} />

      {cat.campos.map((campo) => (
        <Dato key={campo.clave} etiqueta={campo.etiqueta} valor={datos[campo.clave] ?? '—'} />
      ))}
      <Dato etiqueta={cat.vencimiento ? 'Emisión' : 'Fecha'} valor={aTexto(doc.fecha_emision)} />
      {cat.vencimiento ? <Dato etiqueta="Vencimiento" valor={aTexto(doc.fecha_vencimiento)} /> : null}
      <Dato etiqueta="Nota" valor={doc.nota ?? '—'} />

      <Boton titulo="Editar documento" tipo="secundario" onPress={() => router.push(`/documento/editar?id=${doc.id}`)} />
      <Boton titulo="Eliminar documento" tipo="peligro" onPress={confirmarEliminar} />
    </ScrollView>
  );
}
