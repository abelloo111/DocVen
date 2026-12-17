import { View } from 'react-native';
import { router } from 'expo-router';
import { FormPersona } from '../../components/FormPersona';
import { BotonIcono, Encabezado } from '../../components/Encabezado';

export default function NuevaPersona() {
  return (
    <View style={{ flex: 1 }}>
      <Encabezado
        saludo="Familia"
        titulo="Nuevo perfil"
        izquierda={<BotonIcono icono="arrow-left" etiqueta="Volver" onPress={() => router.back()} />}
      />
      <FormPersona />
    </View>
  );
}
