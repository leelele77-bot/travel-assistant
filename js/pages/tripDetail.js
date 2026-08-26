// ============ 行程详情页 ============
// 结构：行程信息 → 天气卡片 → 行前清单 → 花费 → 按天分组的行程安排

import { dbGet, dbGetAll, dbGetAllByIndex, dbPut, dbDelete } from '../db.js';
import {
  escapeHtml, newId, eachDay, weekdayCN, dateCN, todayStr, showToast,
  openModal, closeModal, fileToResizedBlob, photoObjectUrl, revokePhotoUrl, formatMoney, replayAnim,
} from '../utils.js';
import { navigate } from '../router.js';
import { getWeather } from '../weather.js';
import { shareTrip } from '../share.js';
import { renderExpenseCard } from './expenses.js';
import { doodle } from '../doodles.js';

// 出行方式选项（图标 + 名称）
export const TRANSPORTS = ['飞机', '火车', '地铁', '公交', '打车', '自驾', '步行', '轮船', '其他'];
export const TRANSPORT_ICONS = {
  飞机: '✈️', 火车: '🚄', 地铁: '🚇', 公交: '🚌', 打车: '🚕',
  自驾: '🚗', 步行: '🚶', 轮船: '⛴️', 其他: '📍',
};

// ---------- 主渲染 ----------
export async function renderTripDetail(view, tripId) {
  const trip = await dbGet('trips', tripId);
  if (!trip) { view.innerHTML = '<div class="empty">行程不存在</div>'; return; }

  const [items, photos] = await Promise.all([
    dbGetAllByIndex('items', 'tripId', tripId),
    dbGetAll('photos'),
  ]);
  const photoMap = new Map(photos.map(p => [p.id, p]));
  const days = eachDay(trip.startDate, trip.endDate);

  // 行程项按天分组并排序
  const itemsByDay = {};
  days.forEach(d => { itemsByDay[d] = []; });
  items.forEach(it => { (itemsByDay[it.dayDate] = itemsByDay[it.dayDate] || []).push(it); });
  days.forEach(d => {
    itemsByDay[d].sort((a, b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));
  });

  view.innerHTML = `
    <div class="card">
      <div class="trip-name">${escapeHtml(trip.name)}</div>
      <div class="trip-meta">
        <span>📍 ${escapeHtml(trip.city || '未设置城市')}</span>
        <span>${escapeHtml(trip.startDate)} ~ ${escapeHtml(trip.endDate)}</span>
        <span>${days.length} 天</span>
      </div>
      <div class="btn-row" style="margin-top:12px">
        <button class="btn btn-sm" id="shareTripBtn">📤 分享行程</button>
        <button class="btn btn-sm" id="editTripBtn">✏️ 编辑</button>
      </div>
    </div>

    <div class="weather-card" id="weatherBox"><div class="weather-hint">天气加载中…</div></div>

    <div id="checkCardWrap"></div>
    <div id="expenseCardWrap"></div>

    ${days.map(d => daySectionHtml(d, itemsByDay[d], photoMap)).join('')}
  `;

  // ---- 事件绑定 ----
  view.querySelector('#shareTripBtn').addEventListener('click', () => shareTrip(tripId));
  view.querySelector('#editTripBtn').addEventListener('click', () => navigate(`#/trip/${tripId}/edit`));

  view.querySelectorAll('.add-day-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openItemModal({ trip, dayDate: btn.dataset.day, item: null, photoMap,
        onSaved: () => renderTripDetail(view, tripId) });
    });
  });
  view.querySelectorAll('.item-card').forEach(el => {
    el.addEventListener('click', () => {
      const item = items.find(x => x.id === el.dataset.id);
      if (!item) return;
      openItemModal({ trip, dayDate: item.dayDate, item, photoMap,
        onSaved: () => renderTripDetail(view, tripId) });
    });
  });

  // ---- 子模块（各自独立渲染） ----
  const checkWrap = view.querySelector('#checkCardWrap');
  renderChecklist(checkWrap, tripId, () => renderChecklist(checkWrap, tripId));
  const expenseWrap = view.querySelector('#expenseCardWrap');
  renderExpenseCard(expenseWrap, trip, () => renderExpenseCard(expenseWrap, trip));
  fillWeather(view.querySelector('#weatherBox'), trip.city);
}

// ---------- 按天分组的行程安排 ----------
function daySectionHtml(dayDate, dayItems, photoMap) {
  return `
    <div class="day-header">
      <span class="date">${dateCN(dayDate)}</span>
      <span class="week">${weekdayCN(dayDate)}</span>
    </div>
    ${dayItems.map(it => itemCardHtml(it, photoMap)).join('')}
    <button class="add-day-btn" data-day="${dayDate}">＋ 添加安排</button>
  `;
}

function itemCardHtml(item, photoMap) {
  const icon = TRANSPORT_ICONS[item.transport] || '📍';
  const timeHtml = item.startTime
    ? `${escapeHtml(item.startTime)}${item.endTime ? `<div class="end">${escapeHtml(item.endTime)}</div>` : ''}`
    : '';
  const photoIds = item.photoIds || [];
  return `
    <div class="item-card" data-id="${item.id}">
      <div class="item-time">${timeHtml}</div>
      <div class="item-main">
        ${item.transport ? `<div class="item-transport"><span class="badge">${icon} ${escapeHtml(item.transport)}</span></div>` : ''}
        <div class="item-title">${escapeHtml(item.place || '未填写地点')}</div>
        ${item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : ''}
        ${photoIds.length ? `<div class="photo-grid">${photoIds.map(pid => photoThumbHtml(pid, photoMap)).join('')}</div>` : ''}
      </div>
    </div>`;
}

function photoThumbHtml(pid, photoMap) {
  const p = photoMap.get(pid);
  if (!p) return '';
  return `<img src="${photoObjectUrl(p)}" alt="" loading="lazy">`;
}

// ---------- 行程项编辑弹窗 ----------
// 弹窗里的临时状态：已有照片、要删的照片、新加的照片
let modalState = null;

function openItemModal({ trip, dayDate, item, photoMap, onSaved }) {
  modalState = {
    tripId: trip.id,
    dayDate,
    item: item ? { ...item, photoIds: [...(item.photoIds || [])] } : null,
    existingPhotoIds: item ? [...(item.photoIds || [])] : [],
    removePhotoIds: [],        // 本次要删除的已有照片
    pending: [],               // 新加的照片 {id, blob, url}
    transport: item ? (item.transport || '') : '',
    photoMap,
    onSaved,
  };
  const st = modalState;

  const modal = openModal(`
    <h3>${item ? '编辑安排' : '添加安排'} · ${dateCN(dayDate)}</h3>
    <div class="btn-row" style="margin-bottom:14px">
      <div class="form-group" style="flex:1;margin-bottom:0">
        <label>开始时间</label>
        <input class="input" type="time" id="mStart" value="${escapeHtml(item ? item.startTime : '')}">
      </div>
      <div class="form-group" style="flex:1;margin-bottom:0">
        <label>结束时间（可不填）</label>
        <input class="input" type="time" id="mEnd" value="${escapeHtml(item ? item.endTime : '')}">
      </div>
    </div>
    <div class="form-group">
      <label>地点</label>
      <input class="input" id="mPlace" maxlength="40" placeholder="例如：大阪城公园" value="${escapeHtml(item ? item.place : '')}">
    </div>
    <div class="form-group">
      <label>出行方式</label>
      <div class="chips" id="mTransport">
        ${TRANSPORTS.map(t => `<button type="button" class="chip ${st.transport === t ? 'active' : ''}" data-t="${t}">${TRANSPORT_ICONS[t]} ${t}</button>`).join('')}
      </div>
    </div>
    <div class="form-group">
      <label>备注</label>
      <textarea class="input" id="mNote" rows="3" placeholder="开放时间、门票、预约信息等">${escapeHtml(item ? item.note : '')}</textarea>
    </div>
    <div class="form-group">
      <label>照片</label>
      <div id="mPhotos">${renderModalPhotos(st)}</div>
      <div class="btn-row" style="margin-top:8px">
        <button class="btn btn-sm" id="mCamera">📷 拍照</button>
        <button class="btn btn-sm" id="mGallery">🖼 相册</button>
      </div>
      <input type="file" accept="image/*" capture="environment" id="mCameraInput" hidden>
      <input type="file" accept="image/*" multiple id="mGalleryInput" hidden>
    </div>
    <div class="btn-row">
      <button class="btn btn-primary" id="mSave">保存</button>
      ${item ? '<button class="btn btn-danger" id="mDelete">删除</button>' : ''}
    </div>
  `);

  // 出行方式选择
  modal.querySelector('#mTransport').addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    st.transport = btn.dataset.t;
    modal.querySelectorAll('#mTransport .chip').forEach(c => c.classList.toggle('active', c === btn));
  });

  // 拍照 / 相册
  const refreshPhotos = () => { modal.querySelector('#mPhotos').innerHTML = renderModalPhotos(st); };
  const onFiles = async (files) => {
    for (const f of files) {
      try {
        const blob = await fileToResizedBlob(f);
        st.pending.push({ id: newId(), blob, url: URL.createObjectURL(blob) });
      } catch (err) {
        console.warn('图片处理失败', err);
        showToast('一张图片处理失败，请重试');
      }
    }
    refreshPhotos();
  };
  modal.querySelector('#mCamera').addEventListener('click', () => modal.querySelector('#mCameraInput').click());
  modal.querySelector('#mGallery').addEventListener('click', () => modal.querySelector('#mGalleryInput').click());
  modal.querySelector('#mCameraInput').addEventListener('change', e => { onFiles(e.target.files); e.target.value = ''; });
  modal.querySelector('#mGalleryInput').addEventListener('change', e => { onFiles(e.target.files); e.target.value = ''; });

  // 删除照片（点缩略图上的 ✕）
  modal.querySelector('#mPhotos').addEventListener('click', e => {
    const rmId = e.target.dataset.rm;
    const rmpId = e.target.dataset.rmp;
    if (rmId) st.removePhotoIds.push(rmId);
    if (rmpId) {
      const p = st.pending.find(x => x.id === rmpId);
      if (p) URL.revokeObjectURL(p.url);
      st.pending = st.pending.filter(x => x.id !== rmpId);
    }
    refreshPhotos();
  });

  // 保存
  modal.querySelector('#mSave').addEventListener('click', async () => {
    const place = modal.querySelector('#mPlace').value.trim();
    const startTime = modal.querySelector('#mStart').value;
    const endTime = modal.querySelector('#mEnd').value;
    const note = modal.querySelector('#mNote').value.trim();
    if (!place && !startTime && !note && !st.pending.length) { showToast('请至少填写一项内容'); return; }
    if (endTime && startTime && endTime < startTime) { showToast('结束时间不能早于开始时间'); return; }

    const item = st.item || { id: newId(), tripId: st.tripId, dayDate: st.dayDate, photoIds: [] };
    item.place = place;
    item.startTime = startTime;
    item.endTime = endTime;
    item.note = note;
    item.transport = st.transport;
    // 已有照片去掉本次删除的，再追加新照片
    item.photoIds = (item.photoIds || []).filter(id => !st.removePhotoIds.includes(id));
    item.photoIds = item.photoIds.concat(st.pending.map(p => p.id));

    await dbPut('items', item);
    for (const pid of st.removePhotoIds) {
      await dbDelete('photos', pid);
      revokePhotoUrl(pid);
    }
    for (const p of st.pending) {
      await dbPut('photos', { id: p.id, parentId: item.id, blob: p.blob, createdAt: Date.now() });
      URL.revokeObjectURL(p.url);
    }
    closeModal();
    st.onSaved();
  });

  // 删除整条安排
  if (item) {
    modal.querySelector('#mDelete').addEventListener('click', async () => {
      if (!confirm('删除这条安排吗？它的照片也会一并删除。')) return;
      await dbDelete('items', item.id);
      for (const pid of (item.photoIds || [])) {
        await dbDelete('photos', pid);
        revokePhotoUrl(pid);
      }
      closeModal();
      st.onSaved();
    });
  }

  // 点灰色区域关闭时，清理未保存的新照片地址
  modal.parentElement.addEventListener('click', e => {
    if (e.target === modal.parentElement) {
      st.pending.forEach(p => URL.revokeObjectURL(p.url));
      closeModal();
    }
  });
}

function renderModalPhotos(st) {
  const existing = st.existingPhotoIds
    .filter(id => !st.removePhotoIds.includes(id))
    .map(id => {
      const p = st.photoMap.get(id);
      return p ? `<div class="photo-thumb"><img src="${photoObjectUrl(p)}" alt=""><button class="del" data-rm="${id}">✕</button></div>` : '';
    }).join('');
  const pending = st.pending
    .map(p => `<div class="photo-thumb"><img src="${p.url}" alt=""><button class="del" data-rmp="${p.id}">✕</button></div>`)
    .join('');
  const html = existing + pending;
  return html ? `<div class="photo-grid">${html}</div>` : '<div class="hint">还没有照片，可拍照或从相册选择</div>';
}

// ---------- 行前清单（行程详情页和指南页共用） ----------
export async function renderChecklist(container, tripId, onChanged, bare = false) {
  const checks = await dbGetAllByIndex('checklistItems', 'tripId', tripId);
  checks.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  const doneCount = checks.filter(c => c.done).length;

  const inner = `
    <div class="card-head"><span style="display:flex;align-items:center;gap:6px">${doodle('clipboard', 28)}🧳 行前清单</span><span class="sub">${doneCount}/${checks.length}</span></div>
    ${checks.map(checkItemHtml).join('') || '<div class="hint">清单是空的，在下面添加</div>'}
    <div class="add-row">
      <input class="input" id="newCheckInput" placeholder="添加新事项，如：带转换插头">
      <button class="btn btn-primary btn-sm" id="addCheckBtn">添加</button>
    </div>
  `;
  container.innerHTML = bare ? inner : `<div class="card">${inner}</div>`;

  // 勾选/取消
  container.querySelectorAll('input[type=checkbox]').forEach(cb => {
    cb.addEventListener('change', async () => {
      const c = checks.find(x => x.id === cb.dataset.id);
      if (!c) return;
      c.done = cb.checked;
      await dbPut('checklistItems', c);
      cb.closest('.check-item').classList.toggle('done', cb.checked);
      if (cb.checked) replayAnim(cb.closest('.check-item').querySelector('.mark'), 'check-pop-anim');
      const total = container.querySelectorAll('input[type=checkbox]').length;
      const done = container.querySelectorAll('input[type=checkbox]:checked').length;
      container.querySelector('.card-head .sub').textContent = `${done}/${total}`;
    });
  });

  // 删除
  container.querySelectorAll('.check-item .del').forEach(btn => {
    btn.addEventListener('click', async () => {
      await dbDelete('checklistItems', btn.dataset.id);
      if (onChanged) onChanged();
    });
  });

  // 添加
  container.querySelector('#addCheckBtn').addEventListener('click', async () => {
    const input = container.querySelector('#newCheckInput');
    const title = input.value.trim();
    if (!title) { showToast('请输入内容'); return; }
    const maxOrder = checks.reduce((m, c) => Math.max(m, c.sortOrder || 0), 0);
    await dbPut('checklistItems', { id: newId(), tripId, title, done: false, sortOrder: maxOrder + 1 });
    if (onChanged) onChanged();
  });
}

function checkItemHtml(c) {
  return `
    <div class="check-item ${c.done ? 'done' : ''}">
      <input type="checkbox" data-id="${c.id}" ${c.done ? 'checked' : ''}>
      <span class="title">${escapeHtml(c.title)}</span>
      <span class="mark">♥</span>
      <button class="icon-btn del" data-id="${c.id}" style="color:var(--text-2)" aria-label="删除">✕</button>
    </div>`;
}

// ---------- 天气卡片 ----------
async function fillWeather(box, city) {
  if (!city) {
    box.innerHTML = '<div class="weather-hint">🌤 在「编辑」里填写目的地城市，即可显示当地天气</div>';
    return;
  }
  const w = await getWeather(city);
  if (!w) {
    box.innerHTML = '<div class="weather-hint">😕 天气暂不可用（请检查网络后重进页面）</div>';
    return;
  }
  box.innerHTML = `
    <div class="weather-top">
      ${doodle('suncloud', 54)}
      <div>
        <div class="weather-city">📍 ${escapeHtml(w.city)}</div>
        <div class="weather-now">
          <div class="weather-temp">${w.temp}°</div>
          <div class="weather-text">${escapeHtml(w.text)}</div>
        </div>
      </div>
    </div>
    <div class="weather-daily">
      ${(w.daily || []).map(d => `
        <div class="weather-day">
          <div class="w-week">${escapeHtml(d.week || '')}</div>
          <div class="w-text">${escapeHtml(d.text || '')}</div>
          <div class="w-temp">${d.max}°/${d.min}°</div>
        </div>`).join('')}
    </div>
    ${w.stale ? `<div class="weather-note">⚠️ 离线数据 · 更新于 ${new Date(w.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</div>` : ''}
  `;
}
