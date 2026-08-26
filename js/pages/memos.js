// ============ 备忘录：列表 + 搜索 + 编辑（文字+照片） ============

import { dbGet, dbGetAll, dbPut, dbDelete } from '../db.js';
import {
  escapeHtml, newId, pad2, showToast,
  fileToResizedBlob, photoObjectUrl, revokePhotoUrl,
} from '../utils.js';
import { navigate } from '../router.js';
import { doodle } from '../doodles.js';

// ---------- 备忘录列表 ----------
export async function renderMemos(view) {
  const [memos, photos] = await Promise.all([dbGetAll('memos'), dbGetAll('photos')]);
  const photoMap = new Map(photos.map(p => [p.id, p]));
  memos.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));

  view.innerHTML = `
    <div class="search-box">
      <input class="input" id="memoSearch" placeholder="🔍 搜索备忘录">
    </div>
    <div id="memoList">${memoListHtml(memos, photoMap, '')}</div>
    <button class="fab" id="addMemoBtn" aria-label="新建备忘录">＋</button>
  `;

  const listEl = view.querySelector('#memoList');
  const bindCards = () => {
    listEl.querySelectorAll('.memo-card').forEach(el => {
      el.addEventListener('click', () => navigate('#/memo/' + el.dataset.id));
    });
  };
  view.querySelector('#memoSearch').addEventListener('input', e => {
    listEl.innerHTML = memoListHtml(memos, photoMap, e.target.value.trim());
    bindCards();
  });
  bindCards();
  view.querySelector('#addMemoBtn').addEventListener('click', () => navigate('#/memo/new'));
}

function memoListHtml(memos, photoMap, keyword) {
  const filtered = keyword ? memos.filter(m => (m.text || '').includes(keyword)) : memos;
  if (!filtered.length) {
    if (keyword) return '<div class="empty"><span class="icon">🔍</span>没有找到相关内容</div>';
    return `<div class="empty">${doodle('note', 84)}<br>还没有备忘录<br>点击右下角 ＋ 记下第一笔</div>`;
  }
  return filtered.map(m => {
    const firstPhoto = (m.photoIds || []).map(id => photoMap.get(id)).find(Boolean);
    const d = new Date(m.updatedAt || m.createdAt);
    const timeStr = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    return `
      <div class="card memo-card" data-id="${m.id}">
        ${firstPhoto ? `<img class="memo-thumb" src="${photoObjectUrl(firstPhoto)}" alt="">` : ''}
        <div>
          <div class="memo-text">${escapeHtml(m.text || '（无文字）')}</div>
          <div class="memo-meta">${timeStr}${(m.photoIds || []).length ? ` · 📷${m.photoIds.length}张` : ''}</div>
        </div>
      </div>`;
  }).join('');
}

// ---------- 备忘录编辑 ----------
export async function renderMemoEdit(view, memoId) {
  const realId = memoId && memoId !== 'new' ? memoId : null;
  const memo = realId ? await dbGet('memos', realId) : null;
  if (realId && !memo) { view.innerHTML = '<div class="empty">备忘录不存在</div>'; return; }

  const photos = await dbGetAll('photos');
  const photoMap = new Map(photos.map(p => [p.id, p]));

  // 临时状态：已有的照片、要删的、新加的
  let existingIds = memo ? [...(memo.photoIds || [])] : [];
  let removeIds = [];
  let pending = [];

  view.innerHTML = `
    <div class="card">
      <div class="form-group">
        <label>内容</label>
        <textarea class="input" id="memoText" rows="8" placeholder="酒店地址、外币汇率、常用外语……">${escapeHtml(memo ? memo.text : '')}</textarea>
      </div>
      <div class="form-group">
        <label>照片</label>
        <div id="memoPhotos"></div>
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-sm" id="memoCamera">📷 拍照</button>
          <button class="btn btn-sm" id="memoGallery">🖼 相册</button>
        </div>
        <input type="file" accept="image/*" capture="environment" id="memoCameraInput" hidden>
        <input type="file" accept="image/*" multiple id="memoGalleryInput" hidden>
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" id="memoSave">保存</button>
        ${memo ? '<button class="btn btn-danger" id="memoDelete">删除</button>' : ''}
      </div>
    </div>
  `;

  const photosEl = view.querySelector('#memoPhotos');
  const refreshPhotos = () => {
    const existing = existingIds
      .filter(id => !removeIds.includes(id))
      .map(id => {
        const p = photoMap.get(id);
        return p ? `<div class="photo-thumb"><img src="${photoObjectUrl(p)}" alt=""><button class="del" data-rm="${id}">✕</button></div>` : '';
      }).join('');
    const pend = pending
      .map(p => `<div class="photo-thumb"><img src="${p.url}" alt=""><button class="del" data-rmp="${p.id}">✕</button></div>`)
      .join('');
    const html = existing + pend;
    photosEl.innerHTML = html ? `<div class="photo-grid">${html}</div>` : '<div class="hint">还没有照片，可拍照或从相册选择</div>';
  };
  refreshPhotos();

  // 拍照 / 相册
  const onFiles = async (files) => {
    for (const f of files) {
      try {
        const blob = await fileToResizedBlob(f);
        pending.push({ id: newId(), blob, url: URL.createObjectURL(blob) });
      } catch (err) {
        console.warn('图片处理失败', err);
        showToast('一张图片处理失败，请重试');
      }
    }
    refreshPhotos();
  };
  view.querySelector('#memoCamera').addEventListener('click', () => view.querySelector('#memoCameraInput').click());
  view.querySelector('#memoGallery').addEventListener('click', () => view.querySelector('#memoGalleryInput').click());
  view.querySelector('#memoCameraInput').addEventListener('change', e => { onFiles(e.target.files); e.target.value = ''; });
  view.querySelector('#memoGalleryInput').addEventListener('change', e => { onFiles(e.target.files); e.target.value = ''; });

  // 删除照片
  photosEl.addEventListener('click', e => {
    const rmId = e.target.dataset.rm;
    const rmpId = e.target.dataset.rmp;
    if (rmId) removeIds.push(rmId);
    if (rmpId) {
      const p = pending.find(x => x.id === rmpId);
      if (p) URL.revokeObjectURL(p.url);
      pending = pending.filter(x => x.id !== rmpId);
    }
    refreshPhotos();
  });

  // 保存
  view.querySelector('#memoSave').addEventListener('click', async () => {
    const text = view.querySelector('#memoText').value.trim();
    const keepCount = existingIds.filter(id => !removeIds.includes(id)).length;
    if (!text && !keepCount && !pending.length) { showToast('请写点内容或加张照片'); return; }
    const rec = memo || { id: newId(), createdAt: Date.now() };
    rec.text = text;
    rec.photoIds = existingIds.filter(id => !removeIds.includes(id)).concat(pending.map(p => p.id));
    rec.updatedAt = Date.now();
    await dbPut('memos', rec);
    for (const pid of removeIds) {
      await dbDelete('photos', pid);
      revokePhotoUrl(pid);
    }
    for (const p of pending) {
      await dbPut('photos', { id: p.id, parentId: rec.id, blob: p.blob, createdAt: Date.now() });
      URL.revokeObjectURL(p.url);
    }
    showToast('已保存');
    navigate('#/memos');
  });

  // 删除整条备忘录
  if (memo) {
    view.querySelector('#memoDelete').addEventListener('click', async () => {
      if (!confirm('删除这条备忘录吗？')) return;
      await dbDelete('memos', memo.id);
      for (const pid of (memo.photoIds || [])) {
        await dbDelete('photos', pid);
        revokePhotoUrl(pid);
      }
      showToast('已删除');
      navigate('#/memos');
    });
  }
}
