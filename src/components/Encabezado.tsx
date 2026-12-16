import { ReactNode, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { setStatusBarStyle } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Paleta, useEstilos, useTema } from '../theme';
import { NombreIcono } from '../categorias';
import { Texto } from './Texto';

const COLORES_AVATAR = ['#5856D6', '#9B3FC9', '#0E8A9C', '#C2255C'];

export function Marca() {
  const e = useEstilos(crear);
  return (
    <View style={e.marca}>
      <Texto style={e.marcaTexto}>DocVen</Texto>
      <View style={e.punto} />
    </View>
  );
}

export function BotonIcono({ icono, onPress, etiqueta }: { icono: NombreIcono; onPress: () => void; etiqueta: string }) {
  const { c } = useTema();
  const e = useEstilos(crear);
  return (
    <Pressable onPress={onPress} accessibilityLabel={etiqueta} accessibilityRole="button" style={e.boton}>
      <MaterialCommunityIcons name={icono} size={26} color={c.sobreCabecera} />
    </Pressable>
  );
}

export function Avatar({ nombre, id, tamano = 44, aro = false }: { nombre: string; id: number; tamano?: number; aro?: boolean }) {
  const e = useEstilos(crear);
  return (
    <View
      style={[
        e.avatar,
        { width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: COLORES_AVATAR[id % COLORES_AVATAR.length] },
        aro && e.aro,
      ]}
    >
      <Texto style={{ color: '#FFFFFF', fontSize: tamano * 0.42, fontWeight: '700' }}>
        {nombre.trim().charAt(0).toUpperCase()}
      </Texto>
    </View>
  );
}

export function Encabezado({
  saludo, titulo, izquierda, derecha,
}: { saludo: string; titulo: string; izquierda?: ReactNode; derecha?: ReactNode }) {
  const { top } = useSafeAreaInsets();
  const { c, modo } = useTema();
  const e = useEstilos(crear);

  // Íconos claros en la barra de estado sobre la cabecera de color; al salir vuelve a su modo normal.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle(modo === 'oscuro' ? 'light' : 'dark');
    }, [modo])
  );

  return (
    <LinearGradient
      colors={[c.cabecera, c.cabeceraFin]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[e.caja, { paddingTop: top + 8 }]}
    >
      <View style={e.barra}>
        <View>{izquierda}</View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>{derecha}</View>
      </View>
      <Texto style={e.saludo}>{saludo}</Texto>
      <Texto style={e.titulo} numberOfLines={1} adjustsFontSizeToFit>{titulo}</Texto>
    </LinearGradient>
  );
}

const crear = (c: Paleta) =>
  StyleSheet.create({
    caja: { paddingHorizontal: 20, paddingBottom: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
    saludo: { color: c.sobreCabecera, opacity: 0.9, fontSize: 16, marginTop: 8 },
    titulo: { color: c.sobreCabecera, fontSize: 34, fontWeight: '800' },
    marcaTexto: { color: c.sobreCabecera, fontSize: 20, fontWeight: '800' },
    punto: { width: 7, height: 7, borderRadius: 4, backgroundColor: c.aro, marginLeft: 3, marginTop: 4 },
    avatar: { alignItems: 'center', justifyContent: 'center' },
    aro: { borderWidth: 2.5, borderColor: c.aro },
  });
