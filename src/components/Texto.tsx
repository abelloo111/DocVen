import { StyleSheet, Text, TextProps } from 'react-native';

// En Android cada peso de una fuente personalizada es una familia distinta.
const FAMILIAS: Record<string, string> = {
  normal: 'Figtree_400Regular', '400': 'Figtree_400Regular',
  '500': 'Figtree_500Medium',
  '600': 'Figtree_700Bold', '700': 'Figtree_700Bold', bold: 'Figtree_700Bold',
  '800': 'Figtree_800ExtraBold', '900': 'Figtree_800ExtraBold',
};

export function Texto({ style, ...resto }: TextProps) {
  const plano = StyleSheet.flatten(style) ?? {};
  const familia = FAMILIAS[String(plano.fontWeight ?? '400')] ?? FAMILIAS['400'];
  return <Text {...resto} style={[style, { fontFamily: familia, fontWeight: undefined }]} />;
}
