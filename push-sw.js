// Ajouté au service worker de FourTwo (importScripts) : affiche les notifications reçues
// et ouvre la bonne page quand on les touche.

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    message = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "FourTwo", {
      body: message.body || "",
      icon: "pwa-192x192.png",
      badge: "pwa-192x192.png",
      tag: message.tag,
      renotify: Boolean(message.tag),
      data: { url: message.url || "" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "", self.registration.scope).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((client) => client.url.startsWith(self.registration.scope));
      if (open) {
        await open.focus();
        if (open.url !== target && "navigate" in open) await open.navigate(target);
        return;
      }
      await self.clients.openWindow(target);
    })(),
  );
});
