/* Chumash Workbook service worker: installs offline, keeps itself fresh.
   Bump DATA when vocab/ctx/daf data change; index.html always updates itself. */
var CORE='cw-core-1',DATA='cw-data-db20ddd899',DAF='cw-daf-1',EXT='cw-ext-1';
self.addEventListener('install',function(e){e.waitUntil((async function(){
  var c=await caches.open(CORE);await Promise.all(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(function(u){return c.add(u).catch(function(){})}));
  var d=await caches.open(DATA);await Promise.all(['vocab.json','grammar.json','ctx.json','sugyos.json','daf/index.json','learn_rashi.json'].map(function(u){return d.add(u).catch(function(){})}));
  self.skipWaiting()})())});
self.addEventListener('activate',function(e){e.waitUntil((async function(){
  var ks=await caches.keys();await Promise.all(ks.filter(function(k){return k.indexOf('cw-')===0&&[CORE,DATA,DAF,EXT].indexOf(k)<0}).map(function(k){return caches.delete(k)}));
  await self.clients.claim()})())});
function timeout(p,ms){return new Promise(function(ok,no){var t=setTimeout(function(){no(new Error('timeout'))},ms);p.then(function(v){clearTimeout(t);ok(v)},function(x){clearTimeout(t);no(x)})})}
async function netFirst(r,nav){var c=await caches.open(CORE);
  try{var res=await timeout(fetch(r),4000);if(res&&res.ok)c.put(r,res.clone());return res}
  catch(err){var m=await c.match(r,{ignoreSearch:true});if(!m&&nav)m=await c.match('index.html')||await c.match('./');if(m)return m;throw err}}
async function cacheFirst(r,name){var c=await caches.open(name),m=await c.match(r);if(m)return m;
  var res=await fetch(r);if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  if(u.origin===location.origin){var p=u.pathname;
    if(r.mode==='navigate'||/\/(index\.html)?$/.test(p)||/manifest\.webmanifest$/.test(p))e.respondWith(netFirst(r,r.mode==='navigate'));
    else if(/\/(daf|mf)\/(?!index\.json)[^/]+\.json$/.test(p))e.respondWith(cacheFirst(r,DAF));
    else if(/\.(json|png|svg)$/.test(p))e.respondWith(cacheFirst(r,DATA));
  }else if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.host))e.respondWith(cacheFirst(r,EXT))});
