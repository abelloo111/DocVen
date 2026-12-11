import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { eliminarDocumento, obtenerDocumento } from '../../db/documentos';
import { DocumentoConPersona } from '../../types';
import { Boton, Vacio } from '../../components/ui';
import { aTexto, estadoDe, textoDias } from '../../utils/fechas';
import { colores, espacio } from '../../theme';

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={{ marginBottom: espacio.m }}>
      <Text style={{ color: colores.tintaSuave }}>{etiqueta}</Text>
      <Text style={{ fontSize: 16, color: colores.tinta }}>{valor}</Text>
    </View>
  );
}

export default function DetalleDocumento() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [doc, setDoc] = useState<DocumentoConPersona | null>(null);

  useFocusEffect(useCallback(() => setDoc(obtenerDocumento(Number(id))), [id]));

  function confirmarEliminar() {
    Alert.alert('Eliminar documento', 'Esta acción no se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarDocumento(Number(id));
          router.back();
        },
      },
    ]);
  }

  if (!doc) return <Vacio texto="No se encontró este documento." />;
  const estado = estadoDe(doc.fecha_vencimiento);
  const colorEstado = estado === 'vigente' ? colores.ok : estado === 'pronto' ? colores.aviso : colores.alerta;

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }}>
      <Text style={{ fontSize: 22, fontWeight: '700', color: colores.tinta }}>{doc.tipo}</Text>
      <Text style={{ color: colores.tintaSuave, marginBottom: espacio.s }}>{doc.persona_nombre}</Text>
      {doc.fecha_vencimiento ? (
        <Text style={{ color: colorEstado, fontWeight: '600', marginBottom: espacio.m }}>
          {textoDias(doc.fecha_vencimiento)}
        </Text>
      ) : null}

      <Dato etiqueta="Número" valor={doc.numero ?? '—'} />
      <Dato etiqueta="Emisión" valor={aTexto(doc.fecha_emision)} />
      <Dato etiqueta="Vencimiento" valor={aTexto(doc.fecha_vencimiento)} />
      <Dato etiqueta="Nota" valor={doc.nota ?? '—'} />

      <Boton titulo="Eliminar documento" tipo="peligro" onPress={confirmarEliminar} />
    </ScrollView>
  );
}
