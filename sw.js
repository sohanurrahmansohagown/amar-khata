const V='khata-1.6-57aac26a',SHELL=['./','index.html','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const file=id=>new Promise((ok,no)=>{const r=indexedDB.open('khata',1);r.onerror=()=>no(r.error);r.onsuccess=()=>{const db=r.result,q=db.transaction('b').objectStore('b').get(id);q.onsuccess=()=>{ok(q.result);db.close()};q.onerror=()=>{no(q.error);db.close()}}});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const m=/\/_blob\/([\w-]+)$/.exec(u.pathname);
 if(m)return e.respondWith(file(m[1]).then(v=>{if(!v)return new Response('',{status:404});const n=v.data.byteLength,t=/^(image\/(?!svg)|video\/|audio\/|application\/pdf)/.test(v.type)?v.type:'application/octet-stream',h={'content-type':t,'accept-ranges':'bytes','cache-control':'no-store'},r=/^bytes=(\d*)-(\d*)$/.exec(e.request.headers.get('range')||'');
  if(!r||(!r[1]&&!r[2]))return new Response(v.data,{headers:{...h,'content-length':n}});let a=r[1]?+r[1]:Math.max(0,n-r[2]),b=r[1]&&r[2]?Math.min(n-1,+r[2]):n-1;if(a>b)return new Response('',{status:416,headers:{'content-range':'bytes */'+n}});return new Response(v.data.slice(a,b+1),{status:206,headers:{...h,'content-length':b-a+1,'content-range':`bytes ${a}-${b}/${n}`}})}).catch(()=>new Response('',{status:404})));
 // each version keeps its own full set of files, so old and new never mix; a new sw.js brings the new set
 e.respondWith(caches.open(V).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})))});
