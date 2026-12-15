import { useState } from 'react';
import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import { crearPersona, obtenerPersona } from '../db/personas';
import { listarPorPersona } from '../db/documentos';
import { actualizarPersona } from '../db/edicion';
import { programarRecordatorios } from '../services/recordatorios';
import { Boton, Campo, Chips, Vacio } from './ui';
import { useDialogos } from './Dialogos';
import { tituloDe } from '../categorias';
import { PARENTESCOS } from '../types';
import { aISO } from '../utils/fechas';
import { aInput } from '../utils/formato';
import { espacio } from '../theme';

async function reprogramarAvisos(personaId: number, nombre: string) {
  try {
    for (const d of listarPorPersona(personaId)) {
      if (d.fecha_vencimiento) await programarRecordatorios(d.id, tituloDe(d), nombre, d.fecha_vencimiento);
    }
  } catch (error) {
    console.warn('No se pudieron actualizar los recordatorios', error);
  }
}

export function FormPersona({ personaId }: { personaId?: number }) {
  const { avisar } = useDialogos();
  const [existente] = useState(() => (personaId ? obtenerPersona(personaId) : null));
  const [nombre, setNombre] = useState(existente?.nombre ?? '');
  const [parentesco, setParentesco] = useState(existente?.parentesco ?? PARENTESCOS[0]);
  const [nacimiento, setNacimiento] = useState(aInput(existente?.fecha_nacimiento));

  if (personaId && !existente) return <Vacio texto="No se encontró este perfil." />;

  async function guardar() {
    if (!nombre.trim()) return avisar('Falta el nombre', 'Escribe el nombre del perfil.');
    let iso: string | null = null;
    if (nacimiento.trim()) {
      iso = aISO(nacimiento);
      if (!iso) return avisar('Fecha no válida', 'Usa el formato DD/MM/AAAA, por ejemplo 25/03/1990.');
    }
    if (existente) {
      actualizarPersona(existente.id, nombre.trim(), parentesco, iso);
      if (nombre.trim() !== existente.nombre) await reprogramarAvisos(existente.id, nombre.trim());
    } else {
      crearPersona(nombre.trim(), parentesco, iso);
    }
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
      <Boton titulo={existente ? 'Guardar cambios' : 'Guardar perfil'} onPress={guardar} />
    </ScrollView>
  );
}
