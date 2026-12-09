/* ToitenlaHeo 오프라인 저장 (서비스 워커) — 버전은 빌드할 때 자동으로 바뀜 */
var VERSION='5478fc04d6';
var CACHE='toitenlaheo-'+VERSION;
var CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','favicon-32.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE);}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('toitenlaheo-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('message',function(e){if(e.data==='skipWaiting')self.skipWaiting();});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  // 앱 화면: 저장본을 먼저 보여 주고(오프라인 가능), 새 버전은 서비스 워커 업데이트로 받음
  if(u.origin===self.location.origin){
    if(r.mode==='navigate'){
      e.respondWith(caches.match('index.html').then(function(hit){return hit||fetch(r);}).catch(function(){return caches.match('index.html');}));
      return;
    }
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){return hit||fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});}return res;});}));
    return;
  }
  // 로그인 기능 스크립트(gstatic): 받아 둔 것을 재사용
  if(u.hostname==='www.gstatic.com'&&u.pathname.indexOf('/firebasejs/')===0){
    e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});}return res;});}));
  }
  // 그 밖(구글 로그인·저장, 온라인 음성, 사진 번역)은 그대로 인터넷으로
});
