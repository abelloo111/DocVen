import { useLocalSearchParams } from 'expo-router';
import { FormDocumento } from '../../components/FormDocumento';

export default function EditarDocumento() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FormDocumento documentoId={Number(id)} />;
}
