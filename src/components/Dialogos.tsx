import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores } from '../theme';
import { NombreIcono } from '../categorias';

export type AccionMenu = { id: string; texto: string; icono?: NombreIcono; peligro?: boolean };

type Pedido =
  | { tipo: 'aviso'; titulo: string; mensaje?: string }
  | { tipo: 'confirmar'; titulo: string; mensaje?: string; textoConfirmar: string; peligro: boolean }
  | { tipo: 'menu'; titulo?: string; acciones: AccionMenu[] };

type Api = {
  avisar: (titulo: string, mensaje?: string) => Promise<void>;
  confirmar: (o: { titulo: string; mensaje?: string; textoConfirmar?: string; peligro?: boolean }) => Promise<boolean>;
  menu: (acciones: AccionMenu[], titulo?: string) => Promise<string | null>;
};

const Contexto = createContext<Api | null>(null);

export function useDialogos(): Api {
  const c = useContext(Contexto);
  if (!c) throw new Error('Falta DialogosProvider en el layout.');
  return c;
}

export function DialogosProvider({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [visible, setVisible] = useState(false);
  const resolver = useRef<((v: unknown) => void) | null>(null);
  const { bottom } = useSafeAreaInsets();

  const abrir = useCallback(
    (p: Pedido) =>
      new Promise<unknown>((resolve) => {
        resolver.current?.(undefined); // si había otro abierto, se cancela
        resolver.current = resolve;
        setPedido(p);
        setVisible(true);
      }),
    []
  );

  function cerrar(valor: unknown) {
    setVisible(false);
    const r = resolver.current;
    resolver.current = null;
    r?.(valor);
  }

  const api = useMemo<Api>(
    () => ({
      avisar: async (titulo, mensaje) => {
        await abrir({ tipo: 'aviso', titulo, mensaje });
      },
      confirmar: async (o) =>
        (await abrir({
          tipo: 'confirmar',
          titulo: o.titulo,
          mensaje: o.mensaje,
          textoConfirmar: o.textoConfirmar ?? 'Confirmar',
          peligro: o.peligro ?? false,
        })) === true,
      menu: async (acciones, titulo) => {
        const r = await abrir({ tipo: 'menu', acciones, titulo });
        return typeof r === 'string' ? r : null;
      },
    }),
    [abrir]
  );

  const esMenu = pedido?.tipo === 'menu';

  return (
    <Contexto.Provider value={api}>
      {children}
      <Modal
        transparent
        statusBarTranslucent
        visible={visible}
        animationType={esMenu ? 'slide' : 'fade'}
        onRequestClose={() => cerrar(pedido?.tipo === 'confirmar' ? false : null)}
      >
        <Pressable
          style={[e.fondo, esMenu ? { justifyContent: 'flex-end' } : { justifyContent: 'center', padding: 24 }]}
          onPress={() => cerrar(pedido?.tipo === 'confirmar' ? false : null)}
        >
          {pedido?.tipo === 'menu' ? (
            <Pressable onPress={() => {}} style={[e.hoja, { paddingBottom: 16 + bottom }]}>
              <View style={e.asa} />
              {pedido.titulo ? <Text style={e.hojaTitulo}>{pedido.titulo}</Text> : null}
              {pedido.acciones.map((a) => (
                <Pressable key={a.id} onPress={() => cerrar(a.id)} accessibilityRole="button" style={e.fila}>
                  {a.icono ? (
                    <MaterialCommunityIcons
                      name={a.icono}
                      size={24}
                      color={a.peligro ? colores.alerta : colores.primario}
                      style={{ marginRight: 14 }}
                    />
                  ) : null}
                  <Text style={[e.filaTexto, a.peligro && { color: colores.alerta }]}>{a.texto}</Text>
                </Pressable>
              ))}
              <Pressable onPress={() => cerrar(null)} accessibilityRole="button" style={[e.fila, e.cancelar]}>
                <Text style={[e.filaTexto, { textAlign: 'center', flex: 1, color: colores.tintaSuave }]}>Cancelar</Text>
              </Pressable>
            </Pressable>
          ) : pedido ? (
            <Pressable onPress={() => {}} style={e.caja}>
              <Text style={e.titulo}>{pedido.titulo}</Text>
              {pedido.mensaje ? <Text style={e.mensaje}>{pedido.mensaje}</Text> : null}
              <View style={e.botones}>
                {pedido.tipo === 'confirmar' ? (
                  <>
                    <BotonDialogo texto="Cancelar" onPress={() => cerrar(false)} />
                    <BotonDialogo
                      texto={pedido.textoConfirmar}
                      relleno
                      color={pedido.peligro ? colores.alerta : colores.primario}
                      onPress={() => cerrar(true)}
                    />
                  </>
                ) : (
                  <BotonDialogo texto="Entendido" relleno color={colores.primario} onPress={() => cerrar(undefined)} />
                )}
              </View>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>
    </Contexto.Provider>
  );
}

function BotonDialogo({
  texto, onPress, relleno, color = colores.primario,
}: { texto: string; onPress: () => void; relleno?: boolean; color?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        e.boton,
        { borderColor: color, backgroundColor: relleno ? color : 'transparent', opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={{ color: relleno ? '#FFFFFF' : color, fontSize: 16, fontWeight: '600' }}>{texto}</Text>
    </Pressable>
  );
}

const e = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(10, 25, 45, 0.55)' },
  caja: { backgroundColor: colores.superficie, borderRadius: 24, padding: 22 },
  titulo: { fontSize: 20, fontWeight: '700', color: colores.tinta },
  mensaje: { fontSize: 16, lineHeight: 23, color: colores.tintaSuave, marginTop: 10 },
  botones: { flexDirection: 'row', gap: 10, marginTop: 22 },
  boton: { flex: 1, minHeight: 48, borderWidth: 1.5, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  hoja: { backgroundColor: colores.superficie, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 16, paddingTop: 10 },
  asa: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colores.borde, marginBottom: 12 },
  hojaTitulo: { fontSize: 18, fontWeight: '700', color: colores.tinta, paddingHorizontal: 8, marginBottom: 6 },
  fila: { flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 12, borderRadius: 14 },
  filaTexto: { fontSize: 17, fontWeight: '500', color: colores.tinta },
  cancelar: { backgroundColor: colores.tarjeta, marginTop: 8 },
});
