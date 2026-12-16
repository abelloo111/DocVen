import { useState } from 'react';
import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import { crearDocumento, obtenerDocumento } from '../db/documentos';
import { actualizarDocumento } from '../db/edicion';
import { obtenerPersona } from '../db/personas';
import { cancelarRecordatorios, programarRecordatorios } from '../services/recordatorios';
import { Boton, Campo, Chips, Vacio } from './ui';
import { Texto } from './Texto';
import { useDialogos } from './Dialogos';
import { CATEGORIAS, CampoDef, categoriaDe, leerDatos } from '../categorias';
import { aISO } from '../utils/fechas';
import { aInput } from '../utils/formato';
import { espacio, useTema } from '../theme';

type Props = { personaId?: number; documentoId?: number };

export function FormDocumento({ personaId, documentoId }: Props) {
  const { avisar } = useDialogos();
  const { c } = useTema();
  const [existente] = useState(() => (documentoId ? obtenerDocumento(documentoId) : null));
  const [categoriaId, setCategoriaId] = useState(existente?.categoria ?? CATEGORIAS[0].id);
  const [titulo, setTitulo] = useState(existente?.titulo ?? '');
  const [datos, setDatos] = useState<Record<string, string>>(existente ? leerDatos(existente) : {});
  const [emision, setEmision] = useState(aInput(existente?.fecha_emision));
  const [vencimiento, setVencimiento] = useState(aInput(existente?.fecha_vencimiento));
  const [nota, setNota] = useState(existente?.nota ?? '');

  if (documentoId && !existente) return <Vacio texto="No se encontró este documento." />;

  const cat = categoriaDe(categoriaId);
  const valorDe = (campo: CampoDef) => datos[campo.clave] ?? (campo.tipo === 'opciones' ? campo.opciones![0] : '');
  const poner = (clave: string, valor: string) => setDatos((d) => ({ ...d, [clave]: valor }));

  function cambiarCategoria(nombre: string) {
    const nueva = CATEGORIAS.find((x) => x.nombre === nombre);
    if (nueva) {
      setCategoriaId(nueva.id);
      setDatos({});
    }
  }

  async function fechaOpcional(texto: string, nombre: string): Promise<string | null | undefined> {
    if (!texto.trim()) return null;
    const iso = aISO(texto);
    if (!iso) {
      await avisar('Fecha no válida', `${nombre}: usa el formato DD/MM/AAAA, por ejemplo 25/03/2030.`);
      return undefined;
    }
    return iso;
  }

  async function guardar() {
    const fEmision = await fechaOpcional(emision, cat.vencimiento ? 'Fecha de emisión' : 'Fecha');
    if (fEmision === undefined) return;
    const fVence = cat.vencimiento ? await fechaOpcional(vencimiento, 'Fecha de vencimiento') : null;
    if (fVence === undefined) return;

    const persona = obtenerPersona(existente ? existente.persona_id : Number(personaId));
    if (!persona) return avisar('No se encontró el perfil', 'Vuelve atrás e inténtalo de nuevo.');

    const datosFinal: Record<string, string> = {};
    for (const campo of cat.campos) {
      const v = valorDe(campo).trim();
      if (v) datosFinal[campo.clave] = v;
    }
    const cambios = {
      titulo: titulo.trim() || null,
      datos: Object.keys(datosFinal).length ? JSON.stringify(datosFinal) : null,
      fecha_emision: fEmision,
      fecha_vencimiento: fVence,
      nota: nota.trim() || null,
    };

    let id: number;
    if (existente) {
      actualizarDocumento(existente.id, cambios);
      id = existente.id;
    } else {
      id = crearDocumento({ persona_id: persona.id, categoria: cat.id, ...cambios });
    }

    try {
      const tituloAviso = cambios.titulo ?? datosFinal.subtipo ?? cat.nombre;
      if (fVence) await programarRecordatorios(id, tituloAviso, persona.nombre, fVence);
      else if (existente) await cancelarRecordatorios(id);
    } catch (error) {
      console.warn('No se pudieron actualizar los recordatorios', error);
    }
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }} keyboardShouldPersistTaps="handled">
      {existente ? (
        <Texto style={{ color: c.texto2, marginBottom: espacio.m }}>Categoría: {cat.nombre}</Texto>
      ) : (
        <Chips etiqueta="Categoría" opciones={CATEGORIAS.map((x) => x.nombre)} valor={cat.nombre} onCambio={cambiarCategoria} />
      )}
      <Campo etiqueta="Título (opcional)" value={titulo} onChangeText={setTitulo} placeholder={cat.placeholderTitulo} />

      {cat.campos.map((campo) =>
        campo.tipo === 'opciones' ? (
          <Chips key={campo.clave} etiqueta={campo.etiqueta} opciones={campo.opciones!} valor={valorDe(campo)} onCambio={(v) => poner(campo.clave, v)} />
        ) : (
          <Campo
            key={campo.clave}
            etiqueta={`${campo.etiqueta} (opcional)`}
            value={valorDe(campo)}
            onChangeText={(v) => poner(campo.clave, v)}
            placeholder={campo.placeholder}
            keyboardType={campo.teclado ?? 'default'}
          />
        )
      )}

      <Campo
        etiqueta={cat.vencimiento ? 'Fecha de emisión (opcional)' : 'Fecha (opcional)'}
        value={emision} onChangeText={setEmision} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation"
      />
      {cat.vencimiento ? (
        <Campo
          etiqueta="Fecha de vencimiento (opcional)"
          value={vencimiento} onChangeText={setVencimiento} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation"
        />
      ) : null}
      <Campo etiqueta="Nota (opcional)" value={nota} onChangeText={setNota} multiline />
      <Boton titulo={existente ? 'Guardar cambios' : 'Guardar documento'} onPress={guardar} />
    </ScrollView>
  );
}
