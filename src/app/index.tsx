import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { listarPersonas } from '../db/personas';
import { proximosVencimientos } from '../db/documentos';
import { DocumentoConPersona, PersonaConConteo } from '../types';
import { Boton, FilaDocumento, Seccion, Vacio } from '../components/ui';
import { colores, espacio } from '../theme';

export default function Inicio() {
  const [personas, setPersonas] = useState<PersonaConConteo[]>([]);
  const [vencimientos, setVencimientos] = useState<DocumentoConPersona[]>([]);

  useFocusEffect(
    useCallback(() => {
      setPersonas(listarPersonas());
      setVencimientos(proximosVencimientos(5));
    }, [])
  );

  return (
    <ScrollView contentContainerStyle={{ padding: espacio.m }}>
      <Seccion titulo="Próximos vencimientos">
        {vencimientos.length === 0 ? (
          <Vacio texto="Cuando registres documentos con fecha de vencimiento, aparecerán aquí." />
        ) : (
          vencimientos.map((d) => (
            <FilaDocumento
              key={d.id}
              doc={d}
              subtitulo={d.persona_nombre}
              onPress={() => router.push(`/documento/${d.id}`)}
            />
          ))
        )}
      </Seccion>

      <Seccion titulo="Familia">
        {personas.length === 0 ? (
          <Vacio texto="Agrega a quien quieras guardar documentos: tú, tus hijos, tus padres." />
        ) : (
          personas.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => router.push(`/persona/${p.id}`)}
              style={{
                backgroundColor: colores.superficie, borderRadius: 10, borderWidth: 1,
                borderColor: colores.borde, padding: 14, marginBottom: espacio.s,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: colores.tinta }}>{p.nombre}</Text>
              <Text style={{ color: colores.tintaSuave }}>
                {p.parentesco} · {p.total_documentos} {p.total_documentos === 1 ? 'documento' : 'documentos'}
              </Text>
            </Pressable>
          ))
        )}
        <Boton titulo="Agregar persona" onPress={() => router.push('/persona/nueva')} />
      </Seccion>
    </ScrollView>
  );
}
