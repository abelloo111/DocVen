import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { eliminarPersona, obtenerPersona } from '../../db/personas';
import { listarPorPersona } from '../../db/documentos';
import { alternarFavorito } from '../../db/favoritos';
import { Documento, Persona } from '../../types';
import { CATEGORIAS, categoriaDe, colorIcono } from '../../categorias';
import { Avatar, BotonIcono, Encabezado } from '../../components/Encabezado';
import { Boton, BotonFavorito, FilaDocumento, Vacio } from '../../components/ui';
import { Texto } from '../../components/Texto';
import { useDialogos } from '../../components/Dialogos';
import { Paleta, espacio, useEstilos, useTema } from '../../theme';

export default function InicioPerfil() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const personaId = Number(id);
  const { c, modo } = useTema();
  const e = useEstilos(crear);
  const { bottom } = useSafeAreaInsets();
  const { confirmar, menu } = useDialogos();
  const [persona, setPersona] = useState<Persona | null>(null);
  const [docs, setDocs] = useState<Documento[]>([]);
  const [filtro, setFiltro] = useState<string | null>(null);
  const [soloFavoritos, setSoloFavoritos] = useState(false);

  const recargar = useCallback(() => {
    setPersona(obtenerPersona(personaId));
    setDocs(listarPorPersona(personaId));
  }, [personaId]);

  useFocusEffect(recargar);

  async function confirmarEliminar() {
    const si = await confirmar({
      titulo: 'Eliminar perfil',
      mensaje: 'Se borrarán también sus documentos, adjuntos y recordatorios. Esta acción no se puede deshacer.',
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

  const visibles = docs.filter((d) => (!filtro || d.categoria === filtro) && (!soloFavoritos || d.favorito === 1));
  const titulo = soloFavoritos ? 'Favoritos' : filtro ? categoriaDe(filtro).nombre : 'Todos los documentos';

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Encabezado
        saludo="Bienvenido"
        titulo={persona.nombre}
        izquierda={<BotonIcono icono="arrow-left" etiqueta="Cambiar de perfil" onPress={() => router.replace('/')} />}
        derecha={
          <>
            <Avatar nombre={persona.nombre} id={persona.id} tamano={36} aro />
            <BotonIcono icono="dots-vertical" etiqueta="Opciones del perfil" onPress={abrirMenu} />
          </>
        }
      />

      <ScrollView contentContainerStyle={{ padding: espacio.m, paddingBottom: 120 + bottom }}>
        <View style={e.accesos}>
          {CATEGORIAS.map((cat) => {
            const activa = filtro === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setFiltro(activa ? null : cat.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: activa }}
                accessibilityLabel={`Filtrar por ${cat.nombre}`}
                style={[e.acceso, activa && { backgroundColor: c.acentoSuave }]}
              >
                <MaterialCommunityIcons name={cat.icono} size={28} color={colorIcono(cat, modo)} />
                <Texto style={e.accesoTexto} numberOfLines={1} adjustsFontSizeToFit>{cat.nombre}</Texto>
              </Pressable>
            );
          })}
        </View>

        <View style={e.tituloFila}>
          <Texto style={e.titulo}>{titulo}</Texto>
          <BotonFavorito activo={soloFavoritos} onPress={() => setSoloFavoritos(!soloFavoritos)} />
        </View>

        {visibles.length === 0 ? (
          <Vacio
            texto={
              docs.length === 0
                ? 'Aún no hay documentos. Toca el botón + para agregar el primero.'
                : soloFavoritos
                  ? 'Aún no marcaste favoritos. Toca la estrella de un documento para guardarlo aquí.'
                  : 'No hay documentos en esta categoría.'
            }
          />
        ) : (
          visibles.map((d) => (
            <FilaDocumento
              key={d.id}
              doc={d}
              onPress={() => router.push(`/documento/${d.id}`)}
              onFavorito={() => {
                alternarFavorito(d.id);
                recargar();
              }}
            />
          ))
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push(`/documento/nuevo?personaId=${personaId}`)}
        accessibilityRole="button"
        accessibilityLabel="Agregar documento"
        style={[e.fab, { bottom: 24 + bottom }]}
      >
        <MaterialCommunityIcons name="plus" size={32} color={c.sobreAcento} />
      </Pressable>
    </View>
  );
}

const crear = (c: Paleta) =>
  StyleSheet.create({
    accesos: { flexDirection: 'row', marginBottom: espacio.m },
    acceso: { flex: 1, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 2, borderRadius: 13 },
    accesoTexto: { fontSize: 13, color: c.texto, marginTop: 4, fontWeight: '500' },
    tituloFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espacio.s },
    titulo: { fontSize: 20, fontWeight: '800', color: c.texto },
    fab: {
      position: 'absolute', right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: c.acento,
      alignItems: 'center', justifyContent: 'center', elevation: 6,
      shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
    },
  });
