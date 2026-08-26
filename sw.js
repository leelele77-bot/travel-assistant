/* ============ Service Worker：离线缓存 ============
 * 重要：每次修改代码并发布后，都要把下面 VERSION 加 1（v1 → v2 → v3……），
 * 否则手机/电脑上可能一直用旧版本。
 */
var VERSION = 'v4';
var APP_SHELL = 'app-shell-' + VERSION;

// 需要预先缓存的全部文件（相对路径，适配 GitHub Pages 子目录）
var SHELL_FILES = [
  './',
  './index.html',
  './css/style.css',
  './manifest.json',
  './js/app.js',
  './js/db.js',
  './js/router.js',
  './js/utils.js',
  './js/doodles.js',
  './js/weather.js',
  './js/share.js',
  './js/pages/trips.js',
  './js/pages/tripDetail.js',
  './js/pages/expenses.js',
  './js/pages/memos.js',
  './js/pages/guide.js',
  './js/pages/settings.js',
  './js/data/seed-data.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './fonts/ZCOOLKuaiLe-Regular.ttf'
];

// 安装：把外壳文件全部缓存好（个别文件失败不影响在线使用）
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(APP_SHELL)
      .then(function (c) { return c.addAll(SHELL_FILES); })
      .catch(function (err) { console.warn('预缓存部分失败（不影响在线使用）', err); })
      .then(function () { return self.skipWaiting(); })
  );
});

// 激活：清掉旧版本缓存
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== APP_SHELL; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

// 拦截请求
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // 天气等外部网站的请求不拦截
  if (url.origin !== self.location.origin) return;

  // 打开页面：网络优先（保证最新），没网时用缓存的首页
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(function (res) {
          var copy = res.clone();
          caches.open(APP_SHELL).then(function (c) { c.put('./index.html', copy); });
          return res;
        })
        .catch(function () { return caches.match('./index.html'); })
    );
    return;
  }

  // 静态文件：先用缓存（秒开），同时后台更新
  e.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req)
        .then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(APP_SHELL).then(function (c) { c.put(req, copy); });
          }
          return res;
        })
        .catch(function () { return cached; });
      return cached || network;
    })
  );
});
