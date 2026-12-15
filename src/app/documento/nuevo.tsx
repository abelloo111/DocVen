import { useLocalSearchParams } from 'expo-router';
import { FormDocumento } from '../../components/FormDocumento';

export default function NuevoDocumento() {
  const { personaId } = useLocalSearchParams<{ personaId: string }>();
  return <FormDocumento personaId={Number(personaId)} />;
}
