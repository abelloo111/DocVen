import { ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Paleta, espacio, useEstilos, useTema } from '../theme';
import { aTexto, estadoDe, textoDias } from '../utils/fechas';
import { Documento } from '../types';
import { categoriaDe, lineasTarjeta, tituloDe } from '../categorias';
import { MiniaturaDocumento } from './Miniatura';
import { Texto } from './Texto';

export function Boton({
  titulo, onPress, tipo = 'primario',
}: { titulo: string; onPress: () => void; tipo?: 'primario' | 'secundario' | 'peligro' }) {
  const { c } = useTema();
  const m = {
    primario: { fondo: c.acento, texto: c.sobreAcento },
    secundario: { fondo: c.acentoSuave, texto: c.acento },
    peligro: { fondo: c.rojoFondo, texto: c.rojo },
  }[tipo];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        backgroundColor: m.fondo, borderRadius: 14, minHeight: 52, alignItems: 'center',
        justifyContent: 'center', marginTop: espacio.s, opacity: pressed ? 0.85 : 1,
      })}
    >
      <Texto style={{ color: m.texto, fontSize: 16, fontWeight: '700' }}>{titulo}</Texto>
    </Pressable>
  );
}

export function Campo({ etiqueta, ...props }: { etiqueta: string } & TextInputProps) {
  const { c } = useTema();
  const e = useEstilos(crear);
  return (
    <View style={{ marginBottom: espacio.m }}>
      <Texto style={e.etiqueta}>{etiqueta}</Texto>
      <TextInput
        style={[e.input, props.multiline && { minHeight: 90, textAlignVertical: 'top' }]}
        placeholderTextColor={c.texto2}
        selectionColor={c.acento}
        {...props}
      />
    </View>
  );
}

export function Chips({
  etiqueta, opciones, valor, onCambio,
}: { etiqueta: string; opciones: string[]; valor: string; onCambio: (v: string) => void }) {
  const { c } = useTema();
  const e = useEstilos(crear);
  return (
    <View style={{ marginBottom: espacio.m }}>
      <Texto style={e.etiqueta}>{etiqueta}</Texto>
      <View style={e.chips}>
        {opciones.map((o) => {
          const activo = o === valor;
          return (
            <Pressable
              key={o}
              onPress={() => onCambio(o)}
              accessibilityState={{ selected: activo }}
              style={[e.chip, activo && { backgroundColor: c.acento, borderColor: c.acento }]}
            >
              <Texto style={{ color: activo ? c.sobreAcento : c.texto, fontWeight: activo ? '700' : '400' }}>{o}</Texto>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Estado de vencimiento con ícono y texto (no depende solo del color). */
export function EtiquetaEstado({ fecha }: { fecha: string }) {
  const { c } = useTema();
  const estado = estadoDe(fecha);
  if (!estado) return null;
  const m = {
    vencido: { color: c.rojo, fondo: c.rojoFondo, icono: 'alert-circle-outline' },
    urgente: { color: c.naranja, fondo: c.naranjaFondo, icono: 'clock-alert-outline' },
    pronto: { color: c.texto2, fondo: c.acentoSuave, icono: 'clock-outline' },
    vigente: { color: c.verde, fondo: c.verdeFondo, icono: 'check-circle-outline' },
  }[estado] as { color: string; fondo: string; icono: 'alert-circle-outline' };
  return (
    <View
      style={{
        flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: m.fondo,
        borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9, marginTop: 6,
      }}
    >
      <MaterialCommunityIcons name={m.icono} size={15} color={m.color} />
      <Texto style={{ color: m.color, fontSize: 13, fontWeight: '700', marginLeft: 5 }}>{textoDias(fecha)}</Texto>
    </View>
  );
}

export function BotonFavorito({ activo, onPress }: { activo: boolean; onPress: () => void }) {
  const { c } = useTema();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={activo ? 'Quitar de favoritos' : 'Marcar como favorito'}
      style={{
        width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
        backgroundColor: activo ? c.amarilloFondo : 'transparent',
      }}
    >
      <MaterialCommunityIcons name={activo ? 'star' : 'star-outline'} size={24} color={activo ? c.amarillo : c.texto2} />
    </Pressable>
  );
}

export function FilaDocumento({
  doc, subtitulo, onPress, onFavorito,
}: { doc: Documento; subtitulo?: string; onPress: () => void; onFavorito?: () => void }) {
  const e = useEstilos(crear);
  const cat = categoriaDe(doc.categoria);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={e.fila}>
      <View style={[e.icono, { backgroundColor: cat.color }]}>
        <MaterialCommunityIcons name={cat.icono} size={24} color="#FFFFFF" />
      </View>
      <View style={{ flex: 1 }}>
        <Texto style={e.filaTitulo}>{tituloDe(doc)}</Texto>
        {subtitulo ? <Texto style={e.filaSub}>{subtitulo}</Texto> : null}
        {lineasTarjeta(doc).map((l) => (
          <Texto key={l} style={e.filaSub}>{l}</Texto>
        ))}
        {doc.fecha_vencimiento ? <EtiquetaEstado fecha={doc.fecha_vencimiento} /> : null}
      </View>
      <MiniaturaDocumento documentoId={doc.id} />
      {onFavorito ? <BotonFavorito activo={doc.favorito === 1} onPress={onFavorito} /> : null}
    </Pressable>
  );
}

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  const e = useEstilos(crear);
  return (
    <View style={{ marginBottom: espacio.l }}>
      <Texto style={e.seccion}>{titulo}</Texto>
      {children}
    </View>
  );
}

export function Vacio({ texto }: { texto: string }) {
  const { c } = useTema();
  return <Texto style={{ color: c.texto2, lineHeight: 22, fontSize: 15 }}>{texto}</Texto>;
}

export { aTexto };

const crear = (c: Paleta) =>
  StyleSheet.create({
    etiqueta: { color: c.texto, fontSize: 14, fontWeight: '700', marginBottom: espacio.xs },
    input: {
      backgroundColor: c.campo, borderWidth: 1, borderColor: c.borde, borderRadius: 12,
      paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: c.texto, fontFamily: 'Figtree_500Medium',
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
    chip: {
      borderWidth: 1, borderColor: c.borde, backgroundColor: c.tarjeta,
      borderRadius: 999, paddingVertical: 9, paddingHorizontal: 15,
    },
    fila: {
      flexDirection: 'row', alignItems: 'center', backgroundColor: c.tarjeta, borderRadius: 16,
      borderWidth: 1, borderColor: c.borde, padding: 12, marginBottom: 10, gap: 12,
    },
    icono: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    filaTitulo: { fontSize: 16, fontWeight: '700', color: c.texto },
    filaSub: { fontSize: 14, color: c.texto2, marginTop: 1 },
    seccion: { fontSize: 18, fontWeight: '700', color: c.texto, marginBottom: espacio.s },
  });
