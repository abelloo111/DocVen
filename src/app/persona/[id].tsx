import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { eliminarPersona, obtenerPersona } from '../../db/personas';
import { listarPorPersona } from '../../db/documentos';
import { Documento, Persona } from '../../types';
import { Boton, FilaDocumento, Vacio } from '../../components/ui';
import { colores, espacio } from '../../theme';

export default function DetallePersona() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const personaId = Number(id);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [docs, setDocs] = useState<Documento[]>([]);

  useFocusEffect(
    useCallback(() => {
      setPersona(obtenerPersona(personaId));
      setDocs(listarPorPersona(personaId));
    }, [personaId])
  );

  function confirmarEliminar() {
    Alert.alert(
      'Eliminar persona',
      'Se borrarán también sus documentos y recordatorios. Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await eliminarPersona(personaId);
            router.back();
          },
        },
      ]
    );
  }

  if (!persona) return <Vacio texto="No se encontró a esta persona." />;

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }}>
      <Text style={{ fontSize: 22, fontWeight: '700', color: colores.tinta }}>{persona.nombre}</Text>
      <Text style={{ color: colores.tintaSuave, marginBottom: espacio.m }}>{persona.parentesco}</Text>

      {docs.length === 0 ? (
        <Vacio texto="Aún no hay documentos. Agrega el primero: cédula, pasaporte, partida de nacimiento…" />
      ) : (
        docs.map((d) => (
          <FilaDocumento key={d.id} doc={d} onPress={() => router.push(`/documento/${d.id}`)} />
        ))
      )}

      <Boton titulo="Agregar documento" onPress={() => router.push(`/documento/nuevo?personaId=${personaId}`)} />
      <Boton titulo="Eliminar persona" tipo="peligro" onPress={confirmarEliminar} />
    </ScrollView>
  );
}
