import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Paleta, useEstilos, useTema } from '../theme';
import { NombreIcono } from '../categorias';
import { Texto } from './Texto';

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
  const x = useContext(Contexto);
  if (!x) throw new Error('Falta DialogosProvider en el layout.');
  return x;
}

export function DialogosProvider({ children }: { children: ReactNode }) {
  const { c } = useTema();
  const e = useEstilos(crear);
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [visible, setVisible] = useState(false);
  const resolver = useRef<((v: unknown) => void) | null>(null);
  const { bottom } = useSafeAreaInsets();

  const abrir = useCallback(
    (p: Pedido) =>
      new Promise<unknown>((resolve) => {
        resolver.current?.(undefined);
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
          tipo: 'confirmar', titulo: o.titulo, mensaje: o.mensaje,
          textoConfirmar: o.textoConfirmar ?? 'Confirmar', peligro: o.peligro ?? false,
        })) === true,
      menu: async (acciones, titulo) => {
        const r = await abrir({ tipo: 'menu', acciones, titulo });
        return typeof r === 'string' ? r : null;
      },
    }),
    [abrir]
  );

  const esMenu = pedido?.tipo === 'menu';
  const cancelar = () => cerrar(pedido?.tipo === 'confirmar' ? false : null);

  return (
    <Contexto.Provider value={api}>
      {children}
      <Modal
        transparent statusBarTranslucent visible={visible}
        animationType={esMenu ? 'slide' : 'fade'} onRequestClose={cancelar}
      >
        <Pressable
          style={[e.fondo, esMenu ? { justifyContent: 'flex-end' } : { justifyContent: 'center', padding: 24 }]}
          onPress={cancelar}
        >
          {pedido?.tipo === 'menu' ? (
            <Pressable onPress={() => {}} style={[e.hoja, { paddingBottom: 16 + bottom }]}>
              <View style={e.asa} />
              {pedido.titulo ? <Texto style={e.hojaTitulo}>{pedido.titulo}</Texto> : null}
              {pedido.acciones.map((a) => (
                <Pressable key={a.id} onPress={() => cerrar(a.id)} accessibilityRole="button" style={e.fila}>
                  {a.icono ? (
                    <MaterialCommunityIcons
                      name={a.icono} size={24} color={a.peligro ? c.rojo : c.acento} style={{ marginRight: 14 }}
                    />
                  ) : null}
                  <Texto style={[e.filaTexto, a.peligro && { color: c.rojo }]}>{a.texto}</Texto>
                </Pressable>
              ))}
              <Pressable onPress={() => cerrar(null)} accessibilityRole="button" style={[e.fila, e.cancelar]}>
                <Texto style={[e.filaTexto, { textAlign: 'center', flex: 1, color: c.texto2 }]}>Cancelar</Texto>
              </Pressable>
            </Pressable>
          ) : pedido ? (
            <Pressable onPress={() => {}} style={e.caja}>
              <Texto style={e.titulo}>{pedido.titulo}</Texto>
              {pedido.mensaje ? <Texto style={e.mensaje}>{pedido.mensaje}</Texto> : null}
              <View style={e.botones}>
                {pedido.tipo === 'confirmar' ? (
                  <>
                    <BotonDialogo texto="Cancelar" fondo={c.acentoSuave} color={c.acento} onPress={() => cerrar(false)} />
                    <BotonDialogo
                      texto={pedido.textoConfirmar}
                      fondo={pedido.peligro ? c.rojo : c.acento}
                      color={pedido.peligro ? c.sobreRojo : c.sobreAcento}
                      onPress={() => cerrar(true)}
                    />
                  </>
                ) : (
                  <BotonDialogo texto="Entendido" fondo={c.acento} color={c.sobreAcento} onPress={() => cerrar(undefined)} />
                )}
              </View>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>
    </Contexto.Provider>
  );
}

function BotonDialogo({ texto, onPress, fondo, color }: { texto: string; onPress: () => void; fondo: string; color: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
        paddingHorizontal: 8, backgroundColor: fondo, opacity: pressed ? 0.85 : 1,
      })}
    >
      <Texto style={{ color, fontSize: 16, fontWeight: '700' }}>{texto}</Texto>
    </Pressable>
  );
}

const crear = (c: Paleta) =>
  StyleSheet.create({
    fondo: { flex: 1, backgroundColor: c.escrim },
    caja: { backgroundColor: c.elevada, borderRadius: 24, padding: 22 },
    titulo: { fontSize: 20, fontWeight: '800', color: c.texto },
    mensaje: { fontSize: 16, lineHeight: 23, color: c.texto2, marginTop: 10 },
    botones: { flexDirection: 'row', gap: 10, marginTop: 22 },
    hoja: { backgroundColor: c.elevada, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 16, paddingTop: 10 },
    asa: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: c.borde, marginBottom: 12 },
    hojaTitulo: { fontSize: 18, fontWeight: '800', color: c.texto, paddingHorizontal: 8, marginBottom: 6 },
    fila: { flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 12, borderRadius: 14 },
    filaTexto: { fontSize: 17, fontWeight: '500', color: c.texto },
    cancelar: { backgroundColor: c.fondo, marginTop: 8 },
  });
