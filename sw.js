/* Service Worker ของแอป Nursing KPI
 * เก็บเฉพาะ "หน้าแอป" (ไอคอน/หน้าโหลด) ไว้ในเครื่อง เพื่อให้เปิดเร็วและติดตั้งเป็นแอปได้
 * ไม่เก็บข้อมูลผู้ป่วยหรือข้อมูล KPI ใด ๆ ในเครื่อง — ข้อมูลทั้งหมดโหลดสดจาก Google Apps Script ทุกครั้ง
 * เมื่อแก้ไฟล์ในโฟลเดอร์นี้ ให้เปลี่ยนเลขเวอร์ชันด้านล่าง เพื่อให้เครื่องผู้ใช้โหลดไฟล์ใหม่ */
const VERSION = 'nursing-kpi-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // ไม่ยุ่งกับคำขอไปยัง Google
  e.respondWith(
    fetch(e.request).then(res => {                                                  // ใช้ไฟล์ล่าสุดก่อน ถ้าออฟไลน์ค่อยใช้ที่เก็บไว้
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
