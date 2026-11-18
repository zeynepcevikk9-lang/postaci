// Postacı: yüklenebilir uygulama (PWA) için asgari hizmet işçisi.
// Bilerek ÇEVRİMDIŞI ÖNBELLEK TUTMAZ: uygulama oturumlu ve canlı veriyle çalışır, eski sayfa göstermek
// zarar verir. Ağ istekleri olduğu gibi geçer; işçi yalnızca tarayıcının "yükle" ölçütünü karşılar.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {
  // istek değiştirilmez
});
