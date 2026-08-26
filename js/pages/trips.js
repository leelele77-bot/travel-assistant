// ============ 行程列表页 + 新建/编辑行程 ============

import { dbGet, dbGetAll, dbGetAllByIndex, dbPut, dbDelete, dbPutAll } from '../db.js';
import {
  escapeHtml, newId, todayStr, eachDay,
  photoObjectUrl, revokePhotoUrl, showToast, formatMoney,
} from '../utils.js';
import { navigate } from '../router.js';
import { CHECKLIST_TEMPLATE } from '../data/seed-data.js';
import { doodle } from '../doodles.js';

// 行程卡封面底色（无照片时轮流用莫兰迪浅色）
const COVER_BGS = ['var(--blue-soft)', 'var(--pink-soft)', 'var(--sage-soft)', 'var(--sun-soft)', 'var(--lav-soft)', 'var(--sand-soft)'];

// 空状态场景插画（吉祥物+行李箱+问号气泡）
const EMPTY_SCENE = `
  <svg class="scene" viewBox="0 0 190 120" aria-hidden="true">
    <circle cx="150" cy="26" r="34" fill="var(--pink-soft)" opacity=".7"/>
    <g transform="translate(24,8) scale(1.5)"><use href="#doodle-sun" xlink:href="#doodle-sun"></use></g>
    <g transform="translate(105,42) scale(1.1)"><use href="#doodle-suitcase" xlink:href="#doodle-suitcase"></use></g>
    <g transform="translate(50,40)">
      <rect x="0" y="0" width="48" height="28" rx="14" fill="#FFFFFF" opacity=".95"/>
      <path d="M9,21 L16,9 L25,21 Z" fill="none" stroke="#4A4742" stroke-width="2.5" stroke-linejoin="round" opacity=".7"/>
      <text x="35" y="19" text-anchor="middle" font-family="'ZCOOL KuaiLe','Microsoft YaHei',sans-serif" font-size="15" fill="#4A4742" opacity=".8">?</text>
    </g>
  </svg>`;

// 把模板清单复制成某个行程自己的行前清单
async function seedChecklist(tripId) {
  const tpl = CHECKLIST_TEMPLATE;
  await dbPutAll('checklistItems', tpl.map((t, i) => ({
    id: newId(), tripId, title: t.title, done: false, sortOrder: i,
  })));
}

// 删除行程及它所有的行程项、照片、花费、清单
async function deleteTripAll(tripId) {
  const [items, expenses, checks] = await Promise.all([
    dbGetAllByIndex('items', 'tripId', tripId),
    dbGetAllByIndex('expenses', 'tripId', tripId),
    dbGetAllByIndex('checklistItems', 'tripId', tripId),
  ]);
  const photoIds = items.flatMap(it => it.photoIds || []);
  await Promise.all([
    dbDelete('trips', tripId),
    ...items.map(i => dbDelete('items', i.id)),
    ...expenses.map(e => dbDelete('expenses', e.id)),
    ...checks.map(c => dbDelete('checklistItems', c.id)),
    ...photoIds.map(p => dbDelete('photos', p)),
  ]);
  photoIds.forEach(revokePhotoUrl);
}

// ---------- 行程列表 ----------
export async function renderTrips(view) {
  const [trips, items, photos, expenses] = await Promise.all([
    dbGetAll('trips'), dbGetAll('items'), dbGetAll('photos'), dbGetAll('expenses'),
  ]);
  const photoMap = new Map(photos.map(p => [p.id, p]));
  const expenseTotal = {};
  expenses.forEach(e => { expenseTotal[e.tripId] = (expenseTotal[e.tripId] || 0) + Number(e.amount || 0); });

  // 按开始日期从新到旧排序
  trips.sort((a, b) => (a.startDate < b.startDate ? 1 : -1));

  view.innerHTML = `
    ${trips.length === 0
      ? `<div class="empty">${EMPTY_SCENE}还没有行程<br>点击右下角 ＋ 创建第一个行程吧</div>`
      : ''}
    ${trips.map((trip, i) => tripCardHtml(trip, items, photoMap, expenseTotal, i)).join('')}
    <button class="fab" id="addTripBtn" aria-label="新建行程">＋</button>
  `;

  view.querySelectorAll('.trip-card').forEach(el => {
    el.addEventListener('click', () => navigate('#/trip/' + el.dataset.id));
  });
  view.querySelector('#addTripBtn').addEventListener('click', () => navigate('#/trip/new'));
}

// 生成一张行程卡片
function tripCardHtml(trip, items, photoMap, expenseTotal, idx) {
  const tripItems = items.filter(i => i.tripId === trip.id);
  const dayCount = eachDay(trip.startDate, trip.endDate).length;

  // 封面：找这个行程里第一张有照片的行程项的照片
  const sorted = [...tripItems].sort((a, b) =>
    (a.dayDate + (a.startTime || '99:99')).localeCompare(b.dayDate + (b.startTime || '99:99')));
  const coverPhoto = sorted
    .map(i => ((i.photoIds || []).length ? photoMap.get(i.photoIds[0]) : null))
    .find(Boolean);

  const total = expenseTotal[trip.id] || 0;
  return `
    <div class="card trip-card" data-id="${escapeHtml(trip.id)}">
      ${coverPhoto
        ? `<img class="trip-cover-img" style="width:100%;height:110px;object-fit:cover;display:block" src="${photoObjectUrl(coverPhoto)}" alt="">`
        : `<div class="trip-cover" style="background:${COVER_BGS[idx % COVER_BGS.length]}">${doodle('plane', 64)}</div>`}
      <div class="trip-body">
        <div class="trip-name">${escapeHtml(trip.name)}</div>
        <div class="trip-meta">
          <span>📍 ${escapeHtml(trip.city || '未设置城市')}</span>
          <span>${escapeHtml(trip.startDate)} ~ ${escapeHtml(trip.endDate)}</span>
        </div>
        <div class="trip-meta">
          <span>${dayCount} 天</span>
          <span>${tripItems.length} 条安排</span>
          ${total ? `<span>花费 ${formatMoney(total)}</span>` : ''}
        </div>
      </div>
    </div>`;
}

// ---------- 新建/编辑行程 ----------
export async function renderTripEdit(view, tripId) {
  // tripId 为 'new' 表示新建
  const realId = tripId && tripId !== 'new' ? tripId : null;
  const trip = realId ? await dbGet('trips', realId) : null;
  if (realId && !trip) { view.innerHTML = '<div class="empty">行程不存在</div>'; return; }

  view.innerHTML = `
    <div class="card">
      <div class="form-group">
        <label>行程名称 *</label>
        <input class="input" id="tripName" maxlength="30" placeholder="例如：日本关西7日游" value="${escapeHtml(trip ? trip.name : '')}">
      </div>
      <div class="form-group">
        <label>目的地城市（用于显示当地天气）</label>
        <input class="input" id="tripCity" maxlength="20" placeholder="例如：大阪" value="${escapeHtml(trip ? trip.city : '')}">
      </div>
      <div class="form-group">
        <label>开始日期 *</label>
        <input class="input" type="date" id="tripStart" value="${trip ? trip.startDate : todayStr()}">
      </div>
      <div class="form-group">
        <label>结束日期 *</label>
        <input class="input" type="date" id="tripEnd" value="${trip ? trip.endDate : todayStr()}">
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" id="saveTripBtn">保存</button>
        ${trip ? '<button class="btn btn-danger" id="delTripBtn">删除行程</button>' : ''}
      </div>
    </div>
  `;

  view.querySelector('#saveTripBtn').addEventListener('click', async () => {
    const name = view.querySelector('#tripName').value.trim();
    const city = view.querySelector('#tripCity').value.trim();
    const startDate = view.querySelector('#tripStart').value;
    const endDate = view.querySelector('#tripEnd').value;
    if (!name) { showToast('请填写行程名称'); return; }
    if (!startDate || !endDate) { showToast('请选择日期'); return; }
    if (endDate < startDate) { showToast('结束日期不能早于开始日期'); return; }
    const now = Date.now();
    if (trip) {
      await dbPut('trips', { ...trip, name, city, startDate, endDate, updatedAt: now });
      showToast('已保存');
      navigate('#/trip/' + trip.id);
    } else {
      const id = newId();
      await dbPut('trips', { id, name, city, startDate, endDate, createdAt: now, updatedAt: now });
      await seedChecklist(id); // 自动生成行前清单
      showToast('已创建行程');
      navigate('#/trip/' + id);
    }
  });

  if (trip) {
    view.querySelector('#delTripBtn').addEventListener('click', async () => {
      if (!confirm(`确定删除「${trip.name}」吗？\n行程安排、照片、花费、清单都会一起删除，无法恢复。`)) return;
      await deleteTripAll(trip.id);
      showToast('行程已删除');
      navigate('#/trips');
    });
  }
}
