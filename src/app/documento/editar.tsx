import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FormDocumento } from '../../components/FormDocumento';
import { BotonIcono, Encabezado } from '../../components/Encabezado';
import { obtenerDocumento } from '../../db/documentos';
import { tituloDe } from '../../categorias';

export default function EditarDocumento() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const doc = obtenerDocumento(Number(id));
  return (
    <View style={{ flex: 1 }}>
      <Encabezado
        saludo="Editando documento"
        titulo={doc ? tituloDe(doc) : 'Editar documento'}
        izquierda={<BotonIcono icono="arrow-left" etiqueta="Volver" onPress={() => router.back()} />}
      />
      <FormDocumento documentoId={Number(id)} />
    </View>
  );
}
