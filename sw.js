/* Service worker do site da Marise (PWA).
 * - Página (index.html): rede primeiro (pega a versão nova); sem rede ou com rede lenta (mais de 4 s),
 *   usa a cópia salva, e a da rede continua baixando e atualiza a cópia para a próxima vez.
 * - Arquivos do próprio site (ícones, manifesto) e fontes do Google e three.js: usa a cópia salva e atualiza em segundo plano.
 * Os dados da Marise ficam no navegador (localStorage), não aqui.
 * Ao mudar a lista de arquivos, troque VERSAO.
 */
const VERSAO = 'marise-v2';
const ARQUIVOS = [
  './',
  './estilo.css',
  './app.js',
  './config.js',
  './sinc.js',
  './bichos3d.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/icone.svg'
];
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];
const ESPERA_REDE_MS = 4000;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('marise-') && k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function paginaRedePrimeiro(req) {
  return caches.open(VERSAO).then((cache) => {
    const daRede = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
      if (res && res.ok) cache.put('./', res.clone());
      return res;
    });
    const salvo = cache.match('./');
    return new Promise((resolve) => {
      let pronto = false;
      const usa = (r) => { if (!pronto && r) { pronto = true; resolve(r); } };
      daRede.then(
        (r) => (r.ok ? usa(r) : salvo.then((s) => usa(s || r))),
        () => salvo.then((s) => { if (s) usa(s); else if (!pronto) { pronto = true; resolve(Response.error()); } })
      );
      setTimeout(() => salvo.then(usa), ESPERA_REDE_MS);
    });
  });
}

function salvaEAtualiza(req) {
  return caches.open(VERSAO).then((cache) => cache.match(req).then((salvo) => {
    const daRede = fetch(req).then((r) => {
      if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone());
      return r;
    }).catch(() => salvo);
    return salvo || daRede;
  }));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    e.respondWith(paginaRedePrimeiro(req));
    return;
  }
  if (url.origin === self.location.origin || CDN.includes(url.hostname)) {
    e.respondWith(salvaEAtualiza(req));
  }
});
