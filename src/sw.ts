/// <reference lib="webworker" />
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkFirst } from 'workbox-strategies';

declare let self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{
    revision: string | null;
    url: string;
  }>;
};

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
  ({ url }) => url.origin.includes('.supabase.co') && url.pathname.includes('/rest/'),
  new NetworkFirst({
    cacheName: 'supabase-cache',
    networkTimeoutSeconds: 10,
  })
);

self.addEventListener('push', (event) => {
  const payload = event.data?.json() as {
    title?: string;
    body?: string;
    linkPath?: string;
  } | undefined;

  event.waitUntil(
    self.registration.showNotification(payload?.title || 'Squad update', {
      body: payload?.body || 'Open Squad to see the latest update.',
      data: { linkPath: payload?.linkPath || '/notifications' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const linkPath = event.notification.data?.linkPath || '/notifications';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((client) => 'focus' in client);
      if (existing) {
        existing.navigate(linkPath);
        return existing.focus();
      }

      return self.clients.openWindow(linkPath);
    })
  );
});
