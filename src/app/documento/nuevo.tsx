import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FormDocumento } from '../../components/FormDocumento';
import { BotonIcono, Encabezado } from '../../components/Encabezado';
import { obtenerPersona } from '../../db/personas';

export default function NuevoDocumento() {
  const { personaId } = useLocalSearchParams<{ personaId: string }>();
  const persona = obtenerPersona(Number(personaId));
  return (
    <View style={{ flex: 1 }}>
      <Encabezado
        saludo={persona ? `Para ${persona.nombre}` : 'Nuevo'}
        titulo="Nuevo documento"
        izquierda={<BotonIcono icono="arrow-left" etiqueta="Volver" onPress={() => router.back()} />}
      />
      <FormDocumento personaId={Number(personaId)} />
    </View>
  );
}
