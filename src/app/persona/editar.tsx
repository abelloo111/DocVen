import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FormPersona } from '../../components/FormPersona';
import { BotonIcono, Encabezado } from '../../components/Encabezado';
import { obtenerPersona } from '../../db/personas';

export default function EditarPersona() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const persona = obtenerPersona(Number(id));
  return (
    <View style={{ flex: 1 }}>
      <Encabezado
        saludo="Editando perfil"
        titulo={persona?.nombre ?? 'Editar perfil'}
        izquierda={<BotonIcono icono="arrow-left" etiqueta="Volver" onPress={() => router.back()} />}
      />
      <FormPersona personaId={Number(id)} />
    </View>
  );
}
