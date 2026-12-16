import { useEffect } from 'react';
import { LogBox } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  Figtree_400Regular, Figtree_500Medium, Figtree_700Bold, Figtree_800ExtraBold,
} from '@expo-google-fonts/figtree';
import { iniciarBD } from '../db/database';
import { DialogosProvider } from '../components/Dialogos';
import { TemaProvider, useTema } from '../theme';

LogBox.ignoreLogs(['expo-notifications']);
SplashScreen.preventAutoHideAsync();
iniciarBD();

function Pila() {
  const { c, modo } = useTema();
  return (
    <>
      <StatusBar style={modo === 'oscuro' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.fondo },
          headerTintColor: c.texto,
          headerTitleStyle: { fontFamily: 'Figtree_700Bold', fontSize: 18 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: c.fondo },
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
    </>
  );
}

export default function Layout() {
  const [fuentes, errorFuentes] = useFonts({
    Figtree_400Regular, Figtree_500Medium, Figtree_700Bold, Figtree_800ExtraBold,
  });
  const lista = fuentes || !!errorFuentes;

  useEffect(() => {
    if (lista) SplashScreen.hideAsync();
  }, [lista]);

  if (!lista) return null;

  return (
    <TemaProvider>
      <DialogosProvider>
        <Pila />
      </DialogosProvider>
    </TemaProvider>
  );
}
