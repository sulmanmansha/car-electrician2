/* VoltEdge Auto — push notification service worker */

self.addEventListener('install', () => {
  // Activate immediately so a freshly deployed worker can receive pushes.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};

  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { title: 'VoltEdge Auto', body: event.data.text() };
    }
  }

  const title = payload.title || 'VoltEdge Auto';
  const options = {
    body: payload.body || 'A new request was submitted.',
    tag: payload.tag || `voltedge-${Date.now()}`,
    icon: '/images/hero-dark-coupe.png',
    badge: '/images/hero-dark-coupe.png',
    data: { url: payload.url || '/admin', type: payload.type || '' },
    requireInteraction: false,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const target = event.notification.data?.url || '/admin';
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if (client.url.includes(target) && 'focus' in client) {
            return client.focus();
          }
        }
        return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
      }),
  );
});
