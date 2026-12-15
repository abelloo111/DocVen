import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { eliminarPersona, obtenerPersona } from '../../db/personas';
import { listarPorPersona } from '../../db/documentos';
import { Documento, Persona } from '../../types';
import { CATEGORIAS, categoriaDe } from '../../categorias';
import { BotonIcono, Encabezado } from '../../components/Encabezado';
import { Boton, FilaDocumento, Vacio } from '../../components/ui';
import { useDialogos } from '../../components/Dialogos';
import { colores, espacio } from '../../theme';

export default function InicioPerfil() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const personaId = Number(id);
  const { bottom } = useSafeAreaInsets();
  const { confirmar, menu } = useDialogos();
  const [persona, setPersona] = useState<Persona | null>(null);
  const [docs, setDocs] = useState<Documento[]>([]);
  const [filtro, setFiltro] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      setPersona(obtenerPersona(personaId));
      setDocs(listarPorPersona(personaId));
    }, [personaId])
  );

  async function confirmarEliminar() {
    const si = await confirmar({
      titulo: 'Eliminar perfil',
      mensaje: 'Se borrarán también sus documentos y recordatorios. Esta acción no se puede deshacer.',
      textoConfirmar: 'Eliminar',
      peligro: true,
    });
    if (!si) return;
    await eliminarPersona(personaId);
    router.replace('/');
  }

  async function abrirMenu() {
    const opcion = await menu(
      [
        { id: 'editar', texto: 'Editar perfil', icono: 'account-edit-outline' },
        { id: 'eliminar', texto: 'Eliminar perfil', icono: 'trash-can-outline', peligro: true },
      ],
      persona?.nombre
    );
    if (opcion === 'editar') router.push(`/persona/editar?id=${personaId}`);
    if (opcion === 'eliminar') await confirmarEliminar();
  }

  if (!persona) {
    return (
      <View style={{ flex: 1, padding: espacio.m, paddingTop: 80 }}>
        <Vacio texto="No se encontró este perfil." />
        <Boton titulo="Volver a perfiles" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const visibles = filtro ? docs.filter((d) => d.categoria === filtro) : docs;

  return (
    <View style={{ flex: 1, backgroundColor: colores.fondo }}>
      <Encabezado
        saludo="Bienvenido"
        titulo={persona.nombre}
        izquierda={<BotonIcono icono="arrow-left" etiqueta="Cambiar de perfil" onPress={() => router.replace('/')} />}
        derecha={<BotonIcono icono="dots-vertical" etiqueta="Opciones del perfil" onPress={abrirMenu} />}
      />

      <ScrollView contentContainerStyle={{ padding: espacio.m, paddingBottom: 120 + bottom }}>
        <View style={e.accesos}>
          {CATEGORIAS.map((c) => {
            const activa = filtro === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => setFiltro(activa ? null : c.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: activa }}
                accessibilityLabel={`Filtrar por ${c.nombre}`}
                style={[e.acceso, activa && { backgroundColor: c.color + '26' }]}
              >
                <MaterialCommunityIcons name={c.icono} size={30} color={c.color} />
                <Text style={e.accesoTexto} numberOfLines={1} adjustsFontSizeToFit>{c.nombre}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={e.titulo}>{filtro ? categoriaDe(filtro).nombre : 'Todos los documentos'}</Text>

        {visibles.length === 0 ? (
          <Vacio
            texto={
              docs.length === 0
                ? 'Aún no hay documentos. Toca el botón + para agregar el primero.'
                : 'No hay documentos en esta categoría.'
            }
          />
        ) : (
          visibles.map((d) => (
            <FilaDocumento key={d.id} doc={d} onPress={() => router.push(`/documento/${d.id}`)} />
          ))
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push(`/documento/nuevo?personaId=${personaId}`)}
        accessibilityRole="button"
        accessibilityLabel="Agregar documento"
        style={[e.fab, { bottom: 24 + bottom }]}
      >
        <LinearGradient
          colors={[colores.primario, colores.azulClaro]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={e.fabInterior}
        >
          <MaterialCommunityIcons name="plus" size={34} color="#FFFFFF" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const e = StyleSheet.create({
  accesos: {
    flexDirection: 'row', backgroundColor: colores.tarjeta, borderRadius: 16,
    padding: 6, marginBottom: espacio.m,
  },
  acceso: { flex: 1, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 2, borderRadius: 12 },
  accesoTexto: { fontSize: 13, color: colores.tinta, marginTop: 4, fontWeight: '600' },
  titulo: { fontSize: 18, fontWeight: '700', color: colores.tinta, marginBottom: espacio.s },
  fab: {
    position: 'absolute', right: 20, width: 64, height: 64, borderRadius: 32,
    elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
  },
  fabInterior: { flex: 1, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
});
