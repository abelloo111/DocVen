import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores } from '../theme';
import { NombreIcono } from '../categorias';

export function BotonIcono({
  icono, onPress, etiqueta,
}: { icono: NombreIcono; onPress: () => void; etiqueta: string }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={etiqueta} accessibilityRole="button" style={e.botonIcono}>
      <MaterialCommunityIcons name={icono} size={26} color="#FFFFFF" />
    </Pressable>
  );
}

export function Encabezado({
  saludo, titulo, izquierda, derecha,
}: { saludo: string; titulo: string; izquierda?: ReactNode; derecha?: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={[colores.primario, colores.azulClaro]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[e.caja, { paddingTop: top + 8 }]}
    >
      <View style={e.barra}>
        <View>{izquierda}</View>
        <View style={{ flexDirection: 'row' }}>{derecha}</View>
      </View>
      <Text style={e.saludo}>{saludo}</Text>
      <Text style={e.titulo} numberOfLines={1} adjustsFontSizeToFit>{titulo}</Text>
    </LinearGradient>
  );
}

const e = StyleSheet.create({
  caja: { paddingHorizontal: 20, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  barra: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  botonIcono: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  saludo: { color: '#FFFFFF', fontSize: 18, marginTop: 4 },
  titulo: { color: '#FFFFFF', fontSize: 40, fontWeight: '700' },
});
