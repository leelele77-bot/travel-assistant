// ============ 应用入口 ============
// 打开数据库 → 首次运行播种资料库 → 启动路由 → 注册离线缓存

import { openDB, dbGet, dbPut, dbPutAll } from './db.js';
import { startRouter, navigate } from './router.js';
import { showToast, replayAnim } from './utils.js';
import { GUIDE_ARTICLES, CHECKLIST_TEMPLATE } from './data/seed-data.js';
import { injectDoodles } from './doodles.js';

// 首次运行时把内置资料库播种进数据库（用户之后编辑的是数据库副本，不会丢）
async function seedIfFirstRun() {
  const done = await dbGet('settings', 'firstRunDone');
  if (done && done.value === true) return;
  await dbPutAll('guideArticles', GUIDE_ARTICLES);
  await dbPut('settings', { key: 'checklistTemplate', value: JSON.stringify(CHECKLIST_TEMPLATE) });
  await dbPut('settings', { key: 'firstRunDone', value: true });
}

// 注册 Service Worker（离线缓存）
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  // 只在 https 或 localhost 下注册（file:// 直接打开网页时无法注册）
  if (location.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(location.hostname)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(err => console.warn('Service Worker 注册失败（离线缓存不可用）', err));
  });
}

// 页面上直接显示错误，方便排查问题
window.addEventListener('error', e => {
  if (e && e.message) showToast('出错了：' + e.message);
});
window.addEventListener('unhandledrejection', e => {
  console.warn('未处理的错误：', e.reason);
});

(async function init() {
  await openDB();
  await seedIfFirstRun();
  const viewEl = document.getElementById('view');
  injectDoodles(); // 注入插画精灵（底部导航等使用）
  document.getElementById('settingsBtn').addEventListener('click', () => navigate('#/settings'));
  // 底部导航：点击时图标小弹跳
  document.querySelectorAll('#tabbar a').forEach(a => {
    a.addEventListener('click', () => {
      if (!a.classList.contains('active')) {
        replayAnim(a.querySelector('svg'), 'tab-bounce-anim');
      }
    });
  });
  startRouter(viewEl);
  registerSW();
})();
