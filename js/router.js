// ============ 哈希路由 ============
// 原理：地址栏 # 后面的部分决定显示哪个页面，例如 #/trips、#/trip/abc123
// 好处：浏览器返回键直接可用，刷新后还停留在原页面

import { renderTrips, renderTripEdit } from './pages/trips.js';
import { renderTripDetail } from './pages/tripDetail.js';
import { renderMemos, renderMemoEdit } from './pages/memos.js';
import { renderGuideHome, renderDestination } from './pages/guide.js';
import { renderSettings } from './pages/settings.js';

// 每个页面的顶部标题
const TITLES = {
  trips: '行程', trip: '行程详情', memos: '备忘录',
  memo: '备忘录', guide: '指南', settings: '设置',
};

// 跳转
export function navigate(hash) {
  location.hash = hash;
}

export function startRouter(viewEl) {
  window.addEventListener('hashchange', () => render(viewEl));
  render(viewEl);
}

function render(viewEl) {
  const hash = location.hash || '#/trips';
  // '#/trip/abc/edit' → ['trip', 'abc', 'edit']
  const seg = hash.replace(/^#\//, '').split('/');
  const page = seg[0] || 'trips';
  const id = seg[1] || null;
  const sub = seg[2] || null;

  // ---- 顶部栏：标题 + 返回按钮 ----
  document.getElementById('pageTitle').textContent = TITLES[page] || 'LOVE TRAVEL';
  const backBtn = document.getElementById('backBtn');
  const isTopPage = (page === 'trips' || page === 'memos' || page === 'guide');
  backBtn.style.visibility = isTopPage ? 'hidden' : 'visible';
  // 手机独立窗口里没有浏览器返回键，所以页面里放一个返回按钮
  backBtn.onclick = () => {
    if (page === 'trip' && sub === 'edit') navigate('#/trip/' + id); // 编辑页 → 详情页
    else if (page === 'trip') navigate('#/trips');
    else if (page === 'memo') navigate('#/memos');
    else if (page === 'guide' && id) navigate('#/guide');
    else navigate('#/trips');
  };

  // ---- 底部导航高亮 ----
  const activeTab = { trips: 'trips', trip: 'trips', memos: 'memos', memo: 'memos', guide: 'guide' }[page] || null;
  document.querySelectorAll('#tabbar a').forEach(a => {
    a.classList.toggle('active', a.dataset.tab === activeTab);
  });

  // ---- 根据地址显示对应页面 ----
  if (page === 'trips') renderTrips(viewEl);
  else if (page === 'trip' && sub === 'edit') renderTripEdit(viewEl, id);
  else if (page === 'trip' && id === 'new') renderTripEdit(viewEl, null); // 新建行程
  else if (page === 'trip') renderTripDetail(viewEl, id);
  else if (page === 'memos') renderMemos(viewEl);
  else if (page === 'memo') renderMemoEdit(viewEl, id);
  else if (page === 'guide' && id) renderDestination(viewEl, id);
  else if (page === 'guide') renderGuideHome(viewEl);
  else if (page === 'settings') renderSettings(viewEl);
  else renderTrips(viewEl);

  viewEl.scrollTop = 0;
}
