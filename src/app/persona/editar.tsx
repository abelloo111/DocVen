import { useLocalSearchParams } from 'expo-router';
import { FormPersona } from '../../components/FormPersona';

export default function EditarPersona() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FormPersona personaId={Number(id)} />;
}
