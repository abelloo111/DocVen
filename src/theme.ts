import { createContext, createElement, ReactNode, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import Storage from 'expo-sqlite/kv-store';

export type Paleta = {
  fondo: string; tarjeta: string; elevada: string; campo: string;
  texto: string; texto2: string; borde: string;
  acento: string; sobreAcento: string; acentoSuave: string;
  amarillo: string; amarilloFondo: string; aro: string;
  rojo: string; rojoFondo: string; sobreRojo: string;
  naranja: string; naranjaFondo: string;
  verde: string; verdeFondo: string;
  escrim: string;
  cabecera: string; cabeceraFin: string; sobreCabecera: string;
};

// Azul, amarillo y rojo salen del logo. El azul es la marca; el amarillo solo marca
// favoritos y perfil activo; el rojo solo se usa para alertas.
export const claro: Paleta = {
  fondo: '#ebebebd5', tarjeta: '#FFFFFF', elevada: '#FFFFFF', campo: '#FFFFFF',
  texto: '#1d1c1c', texto2: '#1b1b1c', borde: '#E2E8F0',
  acento: '#fb3a57', sobreAcento: '#FFFFFF', acentoSuave: 'rgba(69, 69, 69, 0.13)',
  amarillo: '#B98900', amarilloFondo: 'rgba(253,191,11,0.24)', aro: '#FDBF0B',
  rojo: '#CC0823', rojoFondo: 'rgba(204,8,35,0.10)', sobreRojo: '#FFFFFF',
  naranja: '#B45309', naranjaFondo: 'rgba(180,83,9,0.10)',
  verde: '#1E7A4C', verdeFondo: 'rgba(30,122,76,0.10)',
  escrim: 'rgba(36, 78, 133, 0.55)55)',
  cabecera: '#C81E45', cabeceraFin: '#FB3A57', sobreCabecera: '#FFFFFF',
};

export const oscuro: Paleta = {
  fondo: '#101010', tarjeta: '#242528', elevada: '#1D232D', campo: '#1e1f21',
  texto: '#F5F7FA', texto2: '#A3ADBA', borde: '#262E3A',
  acento: '#ff5b5b', sobreAcento: '#f2f2f2', acentoSuave: 'rgba(89, 90, 91, 0.25)',
  amarillo: '#FDBF0B', amarilloFondo: 'rgba(253,191,11,0.16)', aro: '#FDBF0B',
  rojo: '#FF6B6B', rojoFondo: 'rgba(255,107,107,0.16)', sobreRojo: '#2A0A0A',
  naranja: '#FFA24A', naranjaFondo: 'rgba(255,162,74,0.16)',
  verde: '#3FCF8E', verdeFondo: 'rgba(63,207,142,0.16)',
  escrim: 'rgba(0,0,0,0.65)',
  cabecera: '#9E2037', cabeceraFin: '#E0364A', sobreCabecera: '#FFFFFF',
};

export const espacio = { xs: 4, s: 8, m: 16, l: 24 };

export type Preferencia = 'sistema' | 'claro' | 'oscuro';
export type Modo = 'claro' | 'oscuro';
type Tema = { c: Paleta; modo: Modo; preferencia: Preferencia; setPreferencia: (p: Preferencia) => void };

const CLAVE = 'docven-tema';
const Contexto = createContext<Tema | null>(null);

function leerPreferencia(): Preferencia {
  try {
    const v = Storage.getItemSync(CLAVE);
    if (v === 'claro' || v === 'oscuro' || v === 'sistema') return v;
  } catch {
    /* sin preferencia guardada */
  }
  return 'sistema';
}

export function TemaProvider({ children }: { children: ReactNode }) {
  const sistema = useColorScheme();
  const [preferencia, setPref] = useState<Preferencia>(leerPreferencia);
  const modo: Modo = preferencia === 'sistema' ? (sistema === 'dark' ? 'oscuro' : 'claro') : preferencia;

  const valor = useMemo<Tema>(
    () => ({
      c: modo === 'oscuro' ? oscuro : claro,
      modo,
      preferencia,
      setPreferencia: (p) => {
        setPref(p);
        try {
          Storage.setItemSync(CLAVE, p);
        } catch {
          /* si no se guarda, vale solo para esta sesión */
        }
      },
    }),
    [modo, preferencia]
  );
  return createElement(Contexto.Provider, { value: valor }, children);
}

export function useTema(): Tema {
  const t = useContext(Contexto);
  if (!t) throw new Error('Falta TemaProvider en el layout.');
  return t;
}

/** Crea estilos que se recalculan al cambiar entre modo claro y oscuro. La fábrica debe estar definida fuera del componente. */
export function useEstilos<T>(fabrica: (c: Paleta) => T): T {
  const { c } = useTema();
  return useMemo(() => fabrica(c), [c, fabrica]);
}
