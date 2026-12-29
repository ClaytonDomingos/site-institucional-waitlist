/* O app ficava neste domínio e deixou um service worker no navegador de quem o usou: ele continuaria
   abrindo a versão antiga do app no lugar do site. O navegador procura a atualização neste mesmo
   endereço; esta versão apaga o que ficou guardado, se desliga e recarrega as abas abertas.
   O site não usa service worker. Não apague este arquivo. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      for (const nome of await caches.keys()) await caches.delete(nome);
      await self.registration.unregister();
      for (const aba of await self.clients.matchAll({ type: "window" })) aba.navigate(aba.url).catch(() => {});
    })(),
  );
});
