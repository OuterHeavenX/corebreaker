const prefix = 'corebreaker:' + self.registration.scope + ':';
const nameForBuild = prefix + '__VERSION__';
const files = ['./','./index.html','./manifest.webmanifest','./icon.svg', /* ASSETS */];
self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(nameForBuild);
    await cache.addAll(files.map(file => new Request(new URL(file,self.registration.scope),{cache:'reload'})));
})()));
// Wait for old clients to close. A running game keeps its complete asset set.
self.addEventListener('activate', event => event.waitUntil((async () => {
    for(const key of await caches.keys()){
        if(key.startsWith(prefix) && key!==nameForBuild) await caches.delete(key);
    }
    await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
    const request=event.request;
    if(request.method!=='GET' || !request.url.startsWith(self.registration.scope)) return;
    event.respondWith((async () => {
        const cache=await caches.open(nameForBuild);
        return await cache.match(request,{ignoreSearch:request.mode==='navigate'}) || fetch(request);
    })());
});
