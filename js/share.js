// ============ 行程分享 ============
// 把行程生成一个独立的网页文件（样式和照片全部内嵌），
// 发给家人朋友后，用任何浏览器打开就能查看，只读，不需要网络。

import { dbGet, dbGetAll, dbGetAllByIndex } from './db.js';
import {
  eachDay, dateCN, weekdayCN, escapeHtml, blobToDataUrl,
  downloadBlob, showToast, formatMoney,
} from './utils.js';
import { EXPENSE_CATEGORIES } from './pages/expenses.js';
import { TRANSPORT_ICONS } from './pages/tripDetail.js';

export async function shareTrip(tripId) {
  const trip = await dbGet('trips', tripId);
  if (!trip) { showToast('行程不存在'); return; }
  showToast('正在生成分享网页…');

  const [items, expenses, checks, photos] = await Promise.all([
    dbGetAllByIndex('items', 'tripId', tripId),
    dbGetAllByIndex('expenses', 'tripId', tripId),
    dbGetAllByIndex('checklistItems', 'tripId', tripId),
    dbGetAll('photos'),
  ]);
  const photoMap = new Map(photos.map(p => [p.id, p]));
  const days = eachDay(trip.startDate, trip.endDate);

  // 行程项按天分组
  const itemsByDay = {};
  days.forEach(d => { itemsByDay[d] = []; });
  items.forEach(it => { (itemsByDay[it.dayDate] = itemsByDay[it.dayDate] || []).push(it); });
  days.forEach(d => itemsByDay[d].sort((a, b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99')));

  // 用到的照片全部转 base64 内嵌进网页
  const usedIds = [...new Set(items.flatMap(i => i.photoIds || []))];
  const dataUrls = {};
  for (const pid of usedIds) {
    const p = photoMap.get(pid);
    if (p) dataUrls[pid] = await blobToDataUrl(p.blob);
  }

  // 花费汇总
  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const byCat = {};
  EXPENSE_CATEGORIES.forEach(c => { byCat[c.key] = 0; });
  expenses.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0); });

  const html = buildShareHtml({ trip, days, itemsByDay, dataUrls, byCat, total, checks });
  const filename = `${trip.name || '行程'}-分享.html`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });

  // 手机支持系统分享时直接弹出分享菜单（微信、邮件等），否则下载文件
  const file = new File([blob], filename, { type: 'text/html' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: '行程分享：' + trip.name });
      showToast('分享完成');
      return;
    } catch (e) {
      if (e.name === 'AbortError') return; // 用户自己取消了分享
    }
  }
  downloadBlob(blob, filename);
  showToast('分享文件已生成，可发送给朋友查看');
}

// 生成独立的分享网页（完整HTML，含样式、图片、打印样式）
function buildShareHtml({ trip, days, itemsByDay, dataUrls, byCat, total, checks }) {
  const dayHtml = days.map(d => {
    const dayItems = itemsByDay[d] || [];
    return `
      <div class="day">
        <div class="day-head">${dateCN(d)} <span>${weekdayCN(d)}</span></div>
        ${dayItems.map(it => {
          const icon = TRANSPORT_ICONS[it.transport] || '📍';
          const timeHtml = it.startTime
            ? `<div class="time">${escapeHtml(it.startTime)}${it.endTime ? ' - ' + escapeHtml(it.endTime) : ''}</div>`
            : '';
          const photosHtml = (it.photoIds || [])
            .filter(pid => dataUrls[pid])
            .map(pid => `<img src="${dataUrls[pid]}" alt="">`).join('');
          return `
            <div class="item">
              ${timeHtml}
              <div class="body">
                <div class="title">${escapeHtml(it.place || '未填写地点')}${it.transport ? `<span class="badge">${icon} ${escapeHtml(it.transport)}</span>` : ''}</div>
                ${it.note ? `<div class="note">${escapeHtml(it.note)}</div>` : ''}
                ${photosHtml ? `<div class="photos">${photosHtml}</div>` : ''}
              </div>
            </div>`;
        }).join('') || '<div class="nothing">这天还没有安排</div>'}
      </div>`;
  }).join('');

  const catHtml = EXPENSE_CATEGORIES
    .filter(c => byCat[c.key] > 0)
    .map(c => `
      <div class="cat-row">
        <span class="dot" style="background:${c.color}"></span>
        <span>${c.key}</span>
        <span class="amount">${formatMoney(byCat[c.key])}</span>
      </div>`).join('');

  const checkHtml = checks
    .slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map(c => `<li class="${c.done ? 'done' : ''}">${c.done ? '☑' : '☐'} ${escapeHtml(c.title)}</li>`)
    .join('');

  const exportedAt = new Date().toLocaleString('zh-CN');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(trip.name)} · 行程分享</title>
<style>
  body { margin:0; font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif; background:#F5F8FC; color:#2F3B4C; }
  .wrap { max-width:640px; margin:0 auto; padding:16px; }
  .head { background:linear-gradient(135deg,#6FA8DC,#93C3EA); color:#fff; border-radius:14px; padding:20px 18px; }
  .head h1 { margin:0 0 6px; font-size:22px; }
  .head .meta { font-size:13px; opacity:.9; }
  .card { background:#fff; border-radius:12px; padding:14px 16px; margin:12px 0; box-shadow:0 1px 4px rgba(90,120,160,.12); }
  .card h2 { margin:0 0 10px; font-size:16px; }
  .day { margin:18px 0; }
  .day-head { font-weight:700; font-size:15px; margin-bottom:8px; }
  .day-head span { color:#7A8CA0; font-size:12px; font-weight:400; }
  .item { background:#fff; border-radius:10px; padding:12px; margin-bottom:8px; box-shadow:0 1px 4px rgba(90,120,160,.12); }
  .item .time { font-size:13px; font-weight:600; color:#477FB5; margin-bottom:4px; }
  .item .title { font-weight:600; font-size:14px; }
  .item .badge { display:inline-block; padding:2px 8px; border-radius:6px; font-size:11px; background:#DEEAF7; color:#477FB5; margin-left:6px; }
  .item .note { font-size:12px; color:#7A8CA0; margin-top:4px; white-space:pre-wrap; }
  .item .photos { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
  .item .photos img { width:108px; height:108px; object-fit:cover; border-radius:8px; }
  .nothing { color:#7A8CA0; font-size:13px; padding:4px 2px; }
  .cat-row { display:flex; align-items:center; gap:8px; font-size:13px; margin:6px 0; }
  .cat-row .dot { width:10px; height:10px; border-radius:50%; }
  .cat-row .amount { margin-left:auto; font-weight:600; }
  .total { display:flex; justify-content:space-between; font-weight:700; font-size:16px; padding-bottom:8px; border-bottom:1px solid #E3EAF3; }
  ul.check { margin:0; padding-left:4px; list-style:none; }
  ul.check li { padding:6px 0; font-size:14px; }
  ul.check li.done { color:#7A8CA0; text-decoration:line-through; }
  .foot { text-align:center; color:#9AA7B5; font-size:11px; padding:10px 0 24px; }
  @media print {
    body { background:#fff; }
    .head { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  }
</style>
</head>
<body>
<div class="wrap">
  <div class="head">
    <h1>${escapeHtml(trip.name)}</h1>
    <div class="meta">📍 ${escapeHtml(trip.city || '')} ｜ ${escapeHtml(trip.startDate)} ~ ${escapeHtml(trip.endDate)} ｜ 共 ${days.length} 天</div>
  </div>

  <div class="card">
    <h2>🧳 行前清单</h2>
    ${checkHtml ? `<ul class="check">${checkHtml}</ul>` : '<div class="nothing">没有清单内容</div>'}
  </div>

  ${total > 0 ? `
  <div class="card">
    <h2>💰 花费</h2>
    <div class="total"><span>总花费</span><span>${formatMoney(total)}</span></div>
    ${catHtml}
  </div>` : ''}

  <h2 style="font-size:16px;margin:20px 0 0">🗺 行程安排</h2>
  ${dayHtml}

  <div class="foot">由「旅行助手」生成于 ${escapeHtml(exportedAt)}</div>
</div>
</body>
</html>`;
}
