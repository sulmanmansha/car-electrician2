import api from './api';

const ICON = '/images/hero-dark-coupe.png';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

async function ensureServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    await navigator.serviceWorker.register('/service-worker.js', { scope: '/' });
  } catch (error) {
    console.warn('[push] Service worker registration failed:', error);
  }
  return navigator.serviceWorker.ready;
}

export async function getNotificationConfig() {
  const { data } = await api.get('/notifications/config');
  return data;
}

export async function getPushStatus() {
  const config = await getNotificationConfig().catch(() => ({
    emailEnabled: false,
    pushEnabled: false,
    publicKey: null,
  }));

  if (!isPushSupported()) {
    return { supported: false, ...config, permission: 'unsupported', subscribed: false };
  }

  const registration = await ensureServiceWorker();
  let subscribed = false;
  if (registration) {
    const subscription = await registration.pushManager.getSubscription().catch(() => null);
    subscribed = Boolean(subscription);
    if (subscribed && config.pushEnabled) {
      // Re-register on every dashboard load: server-side subscriptions live in
      // memory, so they need to be restored after a backend restart.
      await api.post('/notifications/subscribe', subscription.toJSON()).catch(() => {});
    }
  }

  return {
    supported: true,
    ...config,
    permission: Notification.permission,
    subscribed,
  };
}

export async function enablePush() {
  if (!isPushSupported()) {
    throw new Error('Is browser push notifications support nahi karta.');
  }

  const config = await getNotificationConfig();
  if (!config.pushEnabled || !config.publicKey) {
    throw new Error('Server par web push configured nahi hai. Pehle VAPID keys set karein.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Notification permission deny ho gayi. Browser settings se allow karein.');
  }

  const registration = await ensureServiceWorker();
  if (!registration) {
    throw new Error('Service worker register nahi ho paya.');
  }

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(config.publicKey),
    });
  }

  await api.post('/notifications/subscribe', subscription.toJSON());
  return true;
}

export async function disablePush() {
  if (!isPushSupported()) return;
  const registration = await navigator.serviceWorker.ready.catch(() => null);
  if (!registration) return;

  const subscription = await registration.pushManager.getSubscription().catch(() => null);
  if (!subscription) return;

  await api.delete('/notifications/unsubscribe', { data: { endpoint: subscription.endpoint } }).catch(() => {});
  await subscription.unsubscribe().catch(() => {});
}

/** Fallback alert when the dashboard tab is open but a server push was not delivered. */
export function showLocalNotification({ title, body, tag }) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    // eslint-disable-next-line no-new
    new Notification(title, { body, tag, icon: ICON });
  } catch {
    // Some browsers only allow notifications through the service worker.
  }
}
