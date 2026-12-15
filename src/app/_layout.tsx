import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { iniciarBD } from '../db/database';
import { colores } from '../theme';

iniciarBD();

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colores.primario },
          headerTintColor: colores.sobrePrimario,
          contentStyle: { backgroundColor: colores.fondo },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="persona/nueva" options={{ title: 'Nuevo perfil' }} />
        <Stack.Screen name="persona/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="documento/nuevo" options={{ title: 'Nuevo documento' }} />
        <Stack.Screen name="documento/[id]" options={{ title: 'Documento' }} />
      </Stack>
    </>
  );
}
