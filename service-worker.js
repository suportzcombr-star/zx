const CACHE_NAME = 'my-routine-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/funcion.js',
    '/manifest.json',
    '/assets/fonts/cyberpunk.ttf',
    '/assets/images/fundo.jpg',
    '/assets/images/icon.png'
];

// Instalação: Cache dos arquivos estáticos
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
});

// Ativação: Limpeza de caches antigos
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Fetch: Estratégia Cache-First
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Cache hit - retorna a resposta do cache
                if (response) {
                    return response;
                }

                // Não há no cache - busca na rede
                return fetch(event.request).then(
                    response => {
                        // Verifica se recebemos uma resposta válida
                        if(!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }

                        // IMPORTANTE: Resposta de clone. A resposta é um stream
                        // e só pode ser consumida uma vez.
                        const responseToCache = response.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    }
                ).catch(error => {
                    // Tratar falhas de rede, se necessário
                    console.error('Fetch failed:', error);
                    // Aqui você pode retornar uma página offline personalizada
                    // return caches.match('/offline.html');
                });
            })
    );
});
