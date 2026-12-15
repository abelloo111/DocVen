import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { crearDocumento } from '../../db/documentos';
import { obtenerPersona } from '../../db/personas';
import { programarRecordatorios } from '../../services/recordatorios';
import { Boton, Campo, Chips } from '../../components/ui';
import { CATEGORIAS, CampoDef, categoriaDe } from '../../categorias';
import { aISO } from '../../utils/fechas';
import { espacio } from '../../theme';

export default function NuevoDocumento() {
  const { personaId } = useLocalSearchParams<{ personaId: string }>();
  const [categoriaId, setCategoriaId] = useState(CATEGORIAS[0].id);
  const [titulo, setTitulo] = useState('');
  const [datos, setDatos] = useState<Record<string, string>>({});
  const [emision, setEmision] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [nota, setNota] = useState('');

  const cat = categoriaDe(categoriaId);

  const valorDe = (c: CampoDef) => datos[c.clave] ?? (c.tipo === 'opciones' ? c.opciones![0] : '');
  const poner = (clave: string, valor: string) => setDatos((d) => ({ ...d, [clave]: valor }));

  function cambiarCategoria(nombre: string) {
    const nueva = CATEGORIAS.find((c) => c.nombre === nombre);
    if (nueva) {
      setCategoriaId(nueva.id);
      setDatos({});
    }
  }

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
    const fEmision = fechaOpcional(emision, cat.vencimiento ? 'Fecha de emisión' : 'Fecha');
    if (fEmision === undefined) return;
    const fVence = cat.vencimiento ? fechaOpcional(vencimiento, 'Fecha de vencimiento') : null;
    if (fVence === undefined) return;

    const persona = obtenerPersona(Number(personaId));
    if (!persona) return Alert.alert('Error', 'No se encontró a la persona.');

    const datosFinal: Record<string, string> = {};
    for (const c of cat.campos) {
      const v = valorDe(c).trim();
      if (v) datosFinal[c.clave] = v;
    }
    const tituloFinal = titulo.trim() || datosFinal.subtipo || cat.nombre;

    const id = crearDocumento({
      persona_id: persona.id,
      categoria: cat.id,
      titulo: titulo.trim() || null,
      datos: Object.keys(datosFinal).length ? JSON.stringify(datosFinal) : null,
      fecha_emision: fEmision,
      fecha_vencimiento: fVence,
      nota: nota.trim() || null,
    });
    if (fVence) await programarRecordatorios(id, tituloFinal, persona.nombre, fVence);
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }} keyboardShouldPersistTaps="handled">
      <Chips
        etiqueta="Categoría"
        opciones={CATEGORIAS.map((c) => c.nombre)}
        valor={cat.nombre}
        onCambio={cambiarCategoria}
      />
      <Campo etiqueta="Título (opcional)" value={titulo} onChangeText={setTitulo} placeholder={cat.placeholderTitulo} />

      {cat.campos.map((c) =>
        c.tipo === 'opciones' ? (
          <Chips
            key={c.clave}
            etiqueta={c.etiqueta}
            opciones={c.opciones!}
            valor={valorDe(c)}
            onCambio={(v) => poner(c.clave, v)}
          />
        ) : (
          <Campo
            key={c.clave}
            etiqueta={`${c.etiqueta} (opcional)`}
            value={valorDe(c)}
            onChangeText={(v) => poner(c.clave, v)}
            placeholder={c.placeholder}
            keyboardType={c.teclado ?? 'default'}
          />
        )
      )}

      <Campo
        etiqueta={cat.vencimiento ? 'Fecha de emisión (opcional)' : 'Fecha (opcional)'}
        value={emision}
        onChangeText={setEmision}
        placeholder="DD/MM/AAAA"
        keyboardType="numbers-and-punctuation"
      />
      {cat.vencimiento ? (
        <Campo
          etiqueta="Fecha de vencimiento (opcional)"
          value={vencimiento}
          onChangeText={setVencimiento}
          placeholder="DD/MM/AAAA"
          keyboardType="numbers-and-punctuation"
        />
      ) : null}
      <Campo etiqueta="Nota (opcional)" value={nota} onChangeText={setNota} multiline />
      <Boton titulo="Guardar documento" onPress={guardar} />
    </ScrollView>
  );
}
