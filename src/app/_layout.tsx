import { Stack } from 'expo-router';
import { iniciarBD } from '../db/database';
import { colores } from '../theme';

iniciarBD();

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.primario },
        headerTintColor: colores.sobrePrimario,
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Mis documentos' }} />
      <Stack.Screen name="persona/nueva" options={{ title: 'Nueva persona' }} />
      <Stack.Screen name="persona/[id]" options={{ title: 'Persona' }} />
      <Stack.Screen name="documento/nuevo" options={{ title: 'Nuevo documento' }} />
      <Stack.Screen name="documento/[id]" options={{ title: 'Documento' }} />
    </Stack>
  );
}
