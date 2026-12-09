/* ToitenlaHeo 오프라인 저장 (서비스 워커) — 버전은 빌드할 때 자동으로 바뀜 */
var VERSION='c8e7a7cfcc';
var CACHE='toitenlaheo-'+VERSION;
var CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','favicon-32.png'];
self.addEventListener('install',function(e){
  // cache:'reload' = 브라우저의 HTTP 캐시를 건너뛰고 서버에서 새 파일을 받음 (GitHub는 10분 캐시를 둬서 예전 파일이 저장되는 걸 막음)
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:'reload'});}));}));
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
