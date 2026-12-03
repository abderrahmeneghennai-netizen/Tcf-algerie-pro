/**
 * Rappel quotidien de révision (notification locale Android).
 * Heure mémorisée dans localStorage : aucune lecture ni écriture SQLite.
 */
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const STORAGE_KEY = 'tcf-v4-reminder';
const NOTIFICATION_ID = 1001;

function readTime() {
  try { return localStorage.getItem(STORAGE_KEY) || ''; } catch { return ''; }
}

function saveTime(value) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* stockage facultatif */ }
}

export function initReminder() {
  const input = document.querySelector('#reminderTime');
  const enable = document.querySelector('#reminderEnable');
  const disable = document.querySelector('#reminderDisable');
  const status = document.querySelector('#reminderStatus');
  if (!input || !enable || !disable || !status) return;

  const show = (time) => {
    disable.hidden = !time;
    enable.textContent = time ? 'Modifier l’heure' : 'Activer';
    status.textContent = time ? 'Rappel activé chaque jour vers ' + time + '.' : '';
  };
  const cancel = () => LocalNotifications.cancel({ notifications: [{ id: NOTIFICATION_ID }] });

  const saved = readTime();
  if (saved) input.value = saved;
  show(saved);

  enable.addEventListener('click', async () => {
    if (!Capacitor.isNativePlatform()) {
      status.textContent = 'Le rappel fonctionne uniquement dans l’application Android.';
      return;
    }
    const [hour, minute] = input.value.split(':').map(Number);
    if (!Number.isInteger(hour) || !Number.isInteger(minute)) {
      status.textContent = 'Choisissez une heure.';
      return;
    }
    try {
      let permission = await LocalNotifications.checkPermissions();
      if (permission.display !== 'granted') permission = await LocalNotifications.requestPermissions();
      if (permission.display !== 'granted') {
        status.textContent = 'Autorisez les notifications de TCF PRO dans les réglages du téléphone.';
        return;
      }
      await cancel();
      await LocalNotifications.schedule({
        notifications: [{
          id: NOTIFICATION_ID,
          title: 'TCF PRO',
          body: 'C’est l’heure de réviser votre TCF.',
          schedule: { on: { hour, minute }, allowWhileIdle: true }
        }]
      });
      saveTime(input.value);
      show(input.value);
    } catch (error) {
      console.error('[TCF V4.0] Rappel non programmé', error);
      status.textContent = 'Le rappel n’a pas pu être activé.';
    }
  });

  disable.addEventListener('click', async () => {
    try {
      await cancel();
      saveTime('');
      show('');
      status.textContent = 'Rappel désactivé.';
    } catch (error) {
      console.error('[TCF V4.0] Rappel non désactivé', error);
      status.textContent = 'Le rappel n’a pas pu être désactivé.';
    }
  });
}
