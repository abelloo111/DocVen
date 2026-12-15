import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { listarPersonas } from '../db/personas';
import { PersonaConConteo } from '../types';
import { Encabezado } from '../components/Encabezado';
import { Boton, Vacio } from '../components/ui';
import { colores, espacio } from '../theme';

const COLORES_AVATAR = ['#2F6FDB', '#7B4FD0', '#0E9AA7', '#C23B85'];

export default function Perfiles() {
  const [personas, setPersonas] = useState<PersonaConConteo[]>([]);

  useFocusEffect(
    useCallback(() => {
      setPersonas(listarPersonas());
    }, [])
  );

  return (
    <View style={{ flex: 1, backgroundColor: colores.fondo }}>
      <Encabezado saludo="Bienvenido a" titulo="DocVen" />
      <ScrollView contentContainerStyle={{ padding: espacio.m, paddingBottom: 40 }}>
        <Text style={e.pregunta}>¿De quién son los documentos que quieres ver?</Text>

        {personas.length === 0 ? (
          <Vacio texto="Crea el primer perfil: puede ser el tuyo o el de alguien de tu familia." />
        ) : (
          personas.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => router.push(`/persona/${p.id}`)}
              accessibilityRole="button"
              style={e.tarjeta}
            >
              <View style={[e.avatar, { backgroundColor: COLORES_AVATAR[p.id % COLORES_AVATAR.length] }]}>
                <Text style={e.inicial}>{p.nombre.trim().charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={e.nombre}>{p.nombre}</Text>
                <Text style={e.sub}>
                  {p.parentesco} · {p.total_documentos} {p.total_documentos === 1 ? 'documento' : 'documentos'}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={26} color={colores.tintaSuave} />
            </Pressable>
          ))
        )}

        <Boton titulo="Agregar perfil" onPress={() => router.push('/persona/nueva')} />
      </ScrollView>
    </View>
  );
}

const e = StyleSheet.create({
  pregunta: { fontSize: 18, fontWeight: '600', color: colores.tinta, marginBottom: espacio.m, marginTop: espacio.s },
  tarjeta: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colores.tarjeta,
    borderRadius: 16, padding: 14, marginBottom: espacio.s, minHeight: 72,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  inicial: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  nombre: { fontSize: 18, fontWeight: '700', color: colores.tinta },
  sub: { color: colores.tintaSuave, marginTop: 2 },
});
