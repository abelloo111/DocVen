import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { crearDocumento } from '../../db/documentos';
import { obtenerPersona } from '../../db/personas';
import { programarRecordatorios } from '../../services/recordatorios';
import { Boton, Campo, Chips } from '../../components/ui';
import { TIPOS_DOCUMENTO } from '../../types';
import { aISO } from '../../utils/fechas';
import { espacio } from '../../theme';

export default function NuevoDocumento() {
  const { personaId } = useLocalSearchParams<{ personaId: string }>();
  const [tipo, setTipo] = useState(TIPOS_DOCUMENTO[0]);
  const [numero, setNumero] = useState('');
  const [emision, setEmision] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [nota, setNota] = useState('');

  function fechaOpcional(texto: string, nombre: string): string | null | undefined {
    if (!texto.trim()) return null;
    const iso = aISO(texto);
    if (!iso) {
      Alert.alert('Fecha no válida', `${nombre}: usa el formato DD/MM/AAAA, por ejemplo 25/03/2030.`);
      return undefined;
    }
    return iso;
  }

  async function guardar() {
    const fEmision = fechaOpcional(emision, 'Fecha de emisión');
    if (fEmision === undefined) return;
    const fVence = fechaOpcional(vencimiento, 'Fecha de vencimiento');
    if (fVence === undefined) return;

    const persona = obtenerPersona(Number(personaId));
    if (!persona) return Alert.alert('Error', 'No se encontró a la persona.');

    const id = crearDocumento({
      persona_id: persona.id,
      tipo,
      numero: numero.trim() || null,
      fecha_emision: fEmision,
      fecha_vencimiento: fVence,
      nota: nota.trim() || null,
    });
    if (fVence) await programarRecordatorios(id, tipo, persona.nombre, fVence);
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }} keyboardShouldPersistTaps="handled">
      <Chips etiqueta="Tipo de documento" opciones={TIPOS_DOCUMENTO} valor={tipo} onCambio={setTipo} />
      <Campo etiqueta="Número (opcional)" value={numero} onChangeText={setNumero} autoCapitalize="characters" />
      <Campo etiqueta="Fecha de emisión (opcional)" value={emision} onChangeText={setEmision} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" />
      <Campo etiqueta="Fecha de vencimiento (opcional)" value={vencimiento} onChangeText={setVencimiento} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" />
      <Campo etiqueta="Nota (opcional)" value={nota} onChangeText={setNota} multiline />
      <Boton titulo="Guardar documento" onPress={guardar} />
    </ScrollView>
  );
}
