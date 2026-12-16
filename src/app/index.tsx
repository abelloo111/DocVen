import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { listarPersonas } from '../db/personas';
import { PersonaConConteo } from '../types';
import { Avatar, BotonIcono, Encabezado, Marca } from '../components/Encabezado';
import { useDialogos } from '../components/Dialogos';
import { Boton, Vacio } from '../components/ui';
import { Texto } from '../components/Texto';
import { NombreIcono } from '../categorias';
import { Paleta, Preferencia, espacio, useEstilos, useTema } from '../theme';

const OPCIONES_TEMA: { id: Preferencia; texto: string; icono: NombreIcono }[] = [
  { id: 'sistema', texto: 'Automático (según el teléfono)', icono: 'cellphone-cog' },
  { id: 'claro', texto: 'Claro', icono: 'white-balance-sunny' },
  { id: 'oscuro', texto: 'Oscuro', icono: 'weather-night' },
];

export default function Perfiles() {
  const { c, preferencia, setPreferencia } = useTema();
  const { menu } = useDialogos();
  const e = useEstilos(crear);
  const [personas, setPersonas] = useState<PersonaConConteo[]>([]);

  useFocusEffect(
    useCallback(() => {
      setPersonas(listarPersonas());
    }, [])
  );

  async function elegirApariencia() {
    const r = await menu(
      OPCIONES_TEMA.map((o) => ({ id: o.id, texto: o.id === preferencia ? `${o.texto}  ✓` : o.texto, icono: o.icono })),
      'Apariencia'
    );
    if (r === 'sistema' || r === 'claro' || r === 'oscuro') setPreferencia(r);
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Encabezado
        saludo="Bienvenido"
        titulo="Elige un perfil"
        izquierda={<Marca />}
        derecha={<BotonIcono icono="theme-light-dark" etiqueta="Cambiar apariencia" onPress={elegirApariencia} />}
      />
      <ScrollView contentContainerStyle={{ padding: espacio.m, paddingBottom: 40 }}>
        {personas.length === 0 ? (
          <Vacio texto="Crea el primer perfil: puede ser el tuyo o el de alguien de tu familia." />
        ) : (
          personas.map((p) => (
            <Pressable key={p.id} onPress={() => router.push(`/persona/${p.id}`)} accessibilityRole="button" style={e.tarjeta}>
              <Avatar nombre={p.nombre} id={p.id} />
              <View style={{ flex: 1 }}>
                <Texto style={e.nombre}>{p.nombre}</Texto>
                <Texto style={e.sub}>
                  {p.parentesco} · {p.total_documentos} {p.total_documentos === 1 ? 'documento' : 'documentos'}
                </Texto>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={26} color={c.texto2} />
            </Pressable>
          ))
        )}
        <Boton titulo="Agregar perfil" onPress={() => router.push('/persona/nueva')} />
      </ScrollView>
    </View>
  );
}

const crear = (c: Paleta) =>
  StyleSheet.create({
    tarjeta: {
      flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.tarjeta, borderRadius: 18,
      borderWidth: 1, borderColor: c.borde, padding: 14, marginBottom: 10, minHeight: 76,
    },
    nombre: { fontSize: 18, fontWeight: '700', color: c.texto },
    sub: { color: c.texto2, fontSize: 14, marginTop: 2 },
  });
