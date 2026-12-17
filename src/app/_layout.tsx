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

// Todas las pantallas llevan su propia cabecera de color, así que la barra de estado es siempre clara.
function Pila() {
  const { c } = useTema();
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo } }} />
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
