'use strict';
const CACHE='crossfit-pro-shell-v1';
const BASE=new URL('./',self.registration.scope);
const HOME=new URL('index.html',BASE).href;
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'].map(p=>new URL(p,BASE).href);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('crossfit-pro-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   let cache=await caches.open(CACHE);
   try{const response=await fetch(req,{cache:'no-store'});if(response.ok){await cache.put(HOME,response.clone());return response}if(response.status<500)return response;}catch(e){}
   return await cache.match(HOME)||await cache.match(BASE.href)||Response.error();
  })());return;
 }
 if(ASSETS.includes(u.href))event.respondWith((async()=>{
  const cache=await caches.open(CACHE);const cached=await cache.match(req);
  if(cached)return cached;
  const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;
 })());
});
