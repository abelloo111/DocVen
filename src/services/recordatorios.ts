import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { db } from '../db/database';
import { aFecha } from '../utils/fechas';

export const DIAS_AVISO = [60, 30, 7];
const CANAL = 'vencimientos';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function pedirPermiso(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Vencimientos de documentos',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0F5C6E',
      });
    }
  } catch (error) {
    // Si el canal falla, seguimos: Android usa su canal predeterminado.
    console.warn('No se pudo crear el canal de notificaciones', error);
  }

  try {
    const actual = await Notifications.getPermissionsAsync();
    if (actual.granted) return true;
    const pedido = await Notifications.requestPermissionsAsync();
    return pedido.granted;
  } catch (error) {
    console.warn('No se pudo pedir el permiso de notificaciones', error);
    return false;
  }
}

export async function cancelarRecordatorios(documentoId: number) {
  const filas = db.getAllSync<{ notificacion_id: string }>(
    'SELECT notificacion_id FROM recordatorios WHERE documento_id = ?',
    documentoId
  );
  for (const f of filas) {
    await Notifications.cancelScheduledNotificationAsync(f.notificacion_id);
  }
  db.runSync('DELETE FROM recordatorios WHERE documento_id = ?', documentoId);
}

export async function programarRecordatorios(
  documentoId: number,
  tipo: string,
  personaNombre: string,
  fechaVencimientoISO: string
) {
  await cancelarRecordatorios(documentoId);
  if (!(await pedirPermiso())) return;

  const vence = aFecha(fechaVencimientoISO);
  for (const dias of DIAS_AVISO) {
    const aviso = new Date(vence);
    aviso.setDate(aviso.getDate() - dias);
    aviso.setHours(9, 0, 0, 0);
    if (aviso.getTime() <= Date.now()) continue; // ya pasó esa fecha de aviso

    const notificacionId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${tipo} de ${personaNombre}`,
        body: `Vence en ${dias} días. Revisa si necesitas renovarlo.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: aviso,
        channelId: CANAL,
      },
    });
    db.runSync(
      'INSERT INTO recordatorios (documento_id, dias_anticipacion, notificacion_id) VALUES (?, ?, ?)',
      documentoId, dias, notificacionId
    );
  }
}
