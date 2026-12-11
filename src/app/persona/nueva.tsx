import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { crearPersona } from '../../db/personas';
import { Boton, Campo, Chips } from '../../components/ui';
import { PARENTESCOS } from '../../types';
import { aISO } from '../../utils/fechas';
import { espacio } from '../../theme';

export default function NuevaPersona() {
  const [nombre, setNombre] = useState('');
  const [parentesco, setParentesco] = useState(PARENTESCOS[0]);
  const [nacimiento, setNacimiento] = useState('');

  function guardar() {
    if (!nombre.trim()) return Alert.alert('Falta el nombre', 'Escribe el nombre de la persona.');
    let iso: string | null = null;
    if (nacimiento.trim()) {
      iso = aISO(nacimiento);
      if (!iso) return Alert.alert('Fecha no válida', 'Usa el formato DD/MM/AAAA, por ejemplo 25/03/1990.');
    }
    crearPersona(nombre.trim(), parentesco, iso);
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }} keyboardShouldPersistTaps="handled">
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre y apellido" />
      <Chips etiqueta="Parentesco" opciones={PARENTESCOS} valor={parentesco} onCambio={setParentesco} />
      <Campo
        etiqueta="Fecha de nacimiento (opcional)"
        value={nacimiento}
        onChangeText={setNacimiento}
        placeholder="DD/MM/AAAA"
        keyboardType="numbers-and-punctuation"
      />
      <Boton titulo="Guardar persona" onPress={guardar} />
    </ScrollView>
  );
}
