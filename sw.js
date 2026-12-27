/* Un passo alla volta: a ogni nuova versione del sito cambiare il numero in CACHE */
const PRE='un-passo-alla-volta-',CACHE=PRE+'v1',BOX=PRE+'condiviso';
const FILES=['./','index.html','qrcode.js','firebase-config.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/favicon.svg','fonts/atkinson-400.woff2','fonts/atkinson-700.woff2','fonts/bricolage-700.woff2','fonts/bricolage-800.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* si cancellano solo le cache di questa app: sullo stesso indirizzo github.io ce ne sono altre */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==CACHE&&n!==BOX).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),base=new URL(self.registration.scope);
  if(u.origin!==location.origin||!u.pathname.startsWith(base.pathname))return;
  /* testo dal menu Condividi: resta sul telefono, non passa dalla rete */
  if(e.request.method==='POST'&&u.pathname===base.pathname+'condividi'){
    e.respondWith((async()=>{
      try{const f=await e.request.formData(),t=String(f.get('text')||f.get('title')||'');
        await(await caches.open(BOX)).put('testo',new Response(t));}catch(x){}
      return Response.redirect(base.href+'#condiviso',303)})());
    return}
  if(e.request.method!=='GET')return;
  const fresh=e.request.mode==='navigate'||/\/(index\.html|firebase-config\.js)?$/.test(u.pathname);
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),key=e.request.mode==='navigate'?'index.html':e.request;
    if(!fresh){const h=await c.match(key,{ignoreSearch:true});if(h)return h}
    try{const r=await fetch(e.request,fresh?{cache:'no-cache'}:undefined);if(r.ok)c.put(key,r.clone());return r}
    catch(x){const h=await c.match(key,{ignoreSearch:true});if(h)return h;throw x}})());
});
