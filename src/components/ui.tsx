import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colores, espacio } from '../theme';
import { EstadoVencimiento, aTexto, estadoDe, textoDias } from '../utils/fechas';
import { Documento } from '../types';

export function Boton({
  titulo, onPress, tipo = 'primario',
}: { titulo: string; onPress: () => void; tipo?: 'primario' | 'secundario' | 'peligro' }) {
  const fondo = tipo === 'primario' ? colores.primario : colores.superficie;
  const texto = tipo === 'primario' ? colores.sobrePrimario : tipo === 'peligro' ? colores.alerta : colores.primario;
  const borde = tipo === 'peligro' ? colores.alerta : colores.primario;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [e.boton, { backgroundColor: fondo, borderColor: borde, opacity: pressed ? 0.8 : 1 }]}
    >
      <Text style={[e.botonTexto, { color: texto }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Campo({ etiqueta, ...props }: { etiqueta: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: espacio.m }}>
      <Text style={e.etiqueta}>{etiqueta}</Text>
      <TextInput style={e.input} placeholderTextColor={colores.tintaSuave} {...props} />
    </View>
  );
}

export function Chips({
  etiqueta, opciones, valor, onCambio,
}: { etiqueta: string; opciones: string[]; valor: string; onCambio: (v: string) => void }) {
  return (
    <View style={{ marginBottom: espacio.m }}>
      <Text style={e.etiqueta}>{etiqueta}</Text>
      <View style={e.chips}>
        {opciones.map((o) => {
          const activo = o === valor;
          return (
            <Pressable
              key={o}
              onPress={() => onCambio(o)}
              accessibilityState={{ selected: activo }}
              style={[e.chip, activo && { backgroundColor: colores.primario, borderColor: colores.primario }]}
            >
              <Text style={{ color: activo ? colores.sobrePrimario : colores.tinta }}>{o}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const colorEstado: Record<EstadoVencimiento, string> = {
  vencido: colores.alerta, urgente: colores.alerta, pronto: colores.aviso, vigente: colores.ok,
};

export function FilaDocumento({
  doc, subtitulo, onPress,
}: { doc: Documento; subtitulo?: string; onPress: () => void }) {
  const estado = estadoDe(doc.fecha_vencimiento);
  return (
    <Pressable onPress={onPress} style={e.fila}>
      <View style={[e.franja, { backgroundColor: estado ? colorEstado[estado] : colores.borde }]} />
      <View style={{ flex: 1, paddingBottom: 10 }}>
        <Text style={e.filaTitulo}>{doc.tipo}</Text>
        {subtitulo ? <Text style={e.filaSub}>{subtitulo}</Text> : null}
        <Text style={[e.filaSub, estado && { color: colorEstado[estado] }]}>
          {doc.fecha_vencimiento
            ? `${textoDias(doc.fecha_vencimiento)} (${aTexto(doc.fecha_vencimiento)})`
            : 'Sin fecha de vencimiento'}
        </Text>
      </View>
    </Pressable>
  );
}

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={{ marginBottom: espacio.l }}>
      <Text style={e.seccion}>{titulo}</Text>
      {children}
    </View>
  );
}

export function Vacio({ texto }: { texto: string }) {
  return <Text style={{ color: colores.tintaSuave, lineHeight: 22 }}>{texto}</Text>;
}

const e = StyleSheet.create({
  boton: { borderWidth: 1.5, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: espacio.s },
  botonTexto: { fontSize: 16, fontWeight: '600' },
  etiqueta: { color: colores.tinta, fontWeight: '600', marginBottom: espacio.xs },
  input: {
    backgroundColor: colores.superficie, borderWidth: 1, borderColor: colores.borde,
    borderRadius: 10, padding: 12, fontSize: 16, color: colores.tinta,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  chip: {
    borderWidth: 1, borderColor: colores.borde, backgroundColor: colores.superficie,
    borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14,
  },
  fila: {
    flexDirection: 'row', backgroundColor: colores.superficie, borderRadius: 10,
    borderWidth: 1, borderColor: colores.borde, marginBottom: espacio.s, overflow: 'hidden',
  },
  franja: { width: 6 },
  filaTitulo: { fontSize: 16, fontWeight: '600', color: colores.tinta, paddingTop: 12, paddingHorizontal: 12 },
  filaSub: { color: colores.tintaSuave, paddingHorizontal: 12, paddingBottom: 2 },
  seccion: { fontSize: 18, fontWeight: '700', color: colores.tinta, marginBottom: espacio.s },
});
