import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { eliminarDocumento, obtenerDocumento } from '../../db/documentos';
import { DocumentoConPersona } from '../../types';
import { Boton, Vacio, colorEstado } from '../../components/ui';
import { categoriaDe, leerDatos, tituloDe } from '../../categorias';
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

  const cat = categoriaDe(doc.categoria);
  const datos = leerDatos(doc);
  const estado = estadoDe(doc.fecha_vencimiento);

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: espacio.s }}>
        <View
          style={{
            width: 44, height: 44, borderRadius: 12, backgroundColor: cat.color,
            alignItems: 'center', justifyContent: 'center', marginRight: 12,
          }}
        >
          <MaterialCommunityIcons name={cat.icono} size={26} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: colores.tinta }}>{tituloDe(doc)}</Text>
          <Text style={{ color: colores.tintaSuave }}>{cat.nombre} · {doc.persona_nombre}</Text>
        </View>
      </View>

      {doc.fecha_vencimiento && estado ? (
        <Text style={{ color: colorEstado[estado], fontWeight: '700', marginBottom: espacio.m }}>
          {textoDias(doc.fecha_vencimiento)}
        </Text>
      ) : null}

      {cat.campos.map((c) => (
        <Dato key={c.clave} etiqueta={c.etiqueta} valor={datos[c.clave] ?? '—'} />
      ))}
      <Dato etiqueta={cat.vencimiento ? 'Emisión' : 'Fecha'} valor={aTexto(doc.fecha_emision)} />
      {cat.vencimiento ? <Dato etiqueta="Vencimiento" valor={aTexto(doc.fecha_vencimiento)} /> : null}
      <Dato etiqueta="Nota" valor={doc.nota ?? '—'} />

      <Boton titulo="Eliminar documento" tipo="peligro" onPress={confirmarEliminar} />
    </ScrollView>
  );
}
