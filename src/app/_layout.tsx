import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import { iniciarBD } from '../db/database';
import { DialogosProvider } from '../components/Dialogos';
import { colores } from '../theme';

LogBox.ignoreLogs(['expo-notifications']);
iniciarBD();

export default function Layout() {
  return (
    <DialogosProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colores.primario },
          headerTintColor: colores.sobrePrimario,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colores.fondo },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="persona/nueva" options={{ title: 'Nuevo perfil' }} />
        <Stack.Screen name="persona/editar" options={{ title: 'Editar perfil' }} />
        <Stack.Screen name="persona/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="documento/nuevo" options={{ title: 'Nuevo documento' }} />
        <Stack.Screen name="documento/editar" options={{ title: 'Editar documento' }} />
        <Stack.Screen name="documento/[id]" options={{ title: 'Documento' }} />
      </Stack>
    </DialogosProvider>
  );
}
