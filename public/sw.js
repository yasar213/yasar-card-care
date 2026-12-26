self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// No offline cache of financial pages or responses. Payloadless push keeps data off lock screens.
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Card Care',{body:'Your card payment reminder is ready. Open the app to review your bill plan.',tag:'card-care-reminder',icon:'/icon-180.png',data:{url:'/'}})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const all=await clients.matchAll({type:'window',includeUncontrolled:true});for(const c of all)if(new URL(c.url).origin===self.location.origin){await c.focus();return;}await clients.openWindow('/');})());});
