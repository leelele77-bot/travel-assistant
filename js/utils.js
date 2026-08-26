// ============ 通用工具函数 ============

// 把用户输入的文字转成安全的 HTML（防止特殊字符破坏页面）
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// 生成唯一编号（老版本 Safari 没有 randomUUID，做兜底）
export function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export function pad2(n) { return String(n).padStart(2, '0'); }

// 今天的本地日期，格式 'YYYY-MM-DD'
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// 把 'YYYY-MM-DD' 解析成本地 Date
// 注意：不能用 new Date('YYYY-MM-DD')，那样会被当成 UTC 时间，跨时区会差一天
export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// 列出从 startDate 到 endDate（含两端）的每一天
export function eachDay(startStr, endStr) {
  const days = [];
  const cur = parseDate(startStr);
  const end = parseDate(endStr);
  let guard = 0;
  while (cur <= end && guard < 4000) { // guard 防止死循环
    days.push(`${cur.getFullYear()}-${pad2(cur.getMonth() + 1)}-${pad2(cur.getDate())}`);
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return days;
}

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

// '2026-08-23' → '周日'
export function weekdayCN(dateStr) { return WEEKDAYS[parseDate(dateStr).getDay()]; }

// '2026-08-23' → '8月23日'
export function dateCN(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${m}月${d}日`;
}

// 金额格式化：1234.5 → '¥1234.5'，1234 → '¥1234'
export function formatMoney(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  const str = v.toFixed(2);
  if (str.endsWith('.00')) return '¥' + str.slice(0, -3);
  if (str.endsWith('0')) return '¥' + str.slice(0, -1);
  return '¥' + str;
}

// ---------- 图片 ----------

// 图片压缩：File → Blob（长边不超过 maxEdge，JPEG 质量 quality，约150-400KB/张）
export function fileToResizedBlob(file, maxEdge = 1280, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('图片解析失败'));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        canvas.toBlob(b => (b ? resolve(b) : reject(new Error('压缩失败'))), 'image/jpeg', quality);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Blob → base64 字符串（导出备份、分享网页用）
export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('读取失败'));
    r.readAsDataURL(blob);
  });
}

// 触发浏览器下载一个文件
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

// 照片的显示地址缓存（同一张照片只创建一次地址）
const urlCache = new Map();
export function photoObjectUrl(photo) {
  if (!photo || !photo.blob) return '';
  if (!urlCache.has(photo.id)) urlCache.set(photo.id, URL.createObjectURL(photo.blob));
  return urlCache.get(photo.id);
}
export function revokePhotoUrl(photoId) {
  if (urlCache.has(photoId)) {
    URL.revokeObjectURL(urlCache.get(photoId));
    urlCache.delete(photoId);
  }
}

// ---------- 界面辅助 ----------

// 重播一个 CSS 动画：移除类 → 强制回流 → 加回类
export function replayAnim(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// 底部轻提示
export function showToast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2200);
}

// 打开底部弹窗，返回弹窗内容元素（点灰色区域关闭）
export function openModal(html) {
  closeModal();
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `<div class="modal">${html}</div>`;
  mask.addEventListener('click', e => { if (e.target === mask) closeModal(); });
  document.body.appendChild(mask);
  return mask.querySelector('.modal');
}

export function closeModal() {
  document.querySelectorAll('.modal-mask').forEach(m => m.remove());
}
