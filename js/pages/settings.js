// ============ 设置：天气密钥、数据备份、存储占用、关于 ============

import { dbGet, dbGetAll, dbPut, dbClearAll, dbPutAll, STORE_NAMES } from '../db.js';
import { escapeHtml, todayStr, showToast, blobToDataUrl, downloadBlob } from '../utils.js';

export async function renderSettings(view) {
  const [qweatherKey, lastBackupAt] = await Promise.all([
    dbGet('settings', 'qweatherKey'),
    dbGet('settings', 'lastBackupAt'),
  ]);
  const keyValue = (qweatherKey && qweatherKey.value) || '';
  const lastBackup = (lastBackupAt && lastBackupAt.value)
    ? new Date(lastBackupAt.value).toLocaleString('zh-CN')
    : '从未备份';

  view.innerHTML = `
    <div class="section-title">☀️ 天气</div>
    <div class="card">
      <div class="setting-item">
        <div class="s-title">和风天气密钥（选填）</div>
        <div class="s-desc">留空时使用 Open-Meteo 免费天气服务（无需注册）。填写和风天气密钥可提升国内城市天气的准确度，可在 console.qweather.com 免费申请。密钥只保存在你自己的设备里。</div>
        <div class="add-row">
          <input class="input" id="qweatherKeyInput" placeholder="粘贴密钥，留空则用默认服务" value="${escapeHtml(keyValue)}">
          <button class="btn btn-primary btn-sm" id="saveKeyBtn">保存</button>
        </div>
      </div>
    </div>

    <div class="section-title">💾 数据备份</div>
    <div class="card">
      <div class="setting-item">
        <div class="s-title">备份与恢复</div>
        <div class="s-desc">数据全部保存在本设备上，换设备或防丢失时请导出备份文件。iPhone 长期不使用可能会清理网页数据，建议旅行前后各备份一次。</div>
        <div class="s-desc">上次备份：${lastBackup}</div>
        <div class="btn-row">
          <button class="btn btn-primary" id="exportBtn">⬇️ 导出备份</button>
          <button class="btn" id="importBtn">⬆️ 导入备份</button>
        </div>
        <input type="file" id="importFile" accept=".json,application/json" hidden>
      </div>
      <div class="setting-item" id="storageItem">
        <div class="s-title">存储占用</div>
        <div class="s-desc" id="storageDesc">计算中…</div>
      </div>
    </div>

    <div class="section-title">ℹ️ 关于</div>
    <div class="card">
      <div class="setting-item">
        <div class="s-title">安装到手机/电脑</div>
        <div class="s-desc">安卓：Chrome 打开本页 → 菜单 → 「安装应用/添加到主屏幕」。<br>iPhone：Safari 打开本页 → 分享按钮 → 「添加到主屏幕」。<br>Windows：Edge/Chrome 地址栏右侧「安装」按钮。</div>
      </div>
      <div class="version">LOVE TRAVEL v2.0 · 数据仅保存在本设备</div>
    </div>
  `;

  // 保存天气密钥
  view.querySelector('#saveKeyBtn').addEventListener('click', async () => {
    const val = view.querySelector('#qweatherKeyInput').value.trim();
    await dbPut('settings', { key: 'qweatherKey', value: val });
    showToast(val ? '密钥已保存' : '已切换为默认天气服务');
  });

  // 导出 / 导入备份
  view.querySelector('#exportBtn').addEventListener('click', exportBackup);
  view.querySelector('#importBtn').addEventListener('click', () => view.querySelector('#importFile').click());
  view.querySelector('#importFile').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    await importBackup(file);
  });

  // 存储占用（部分浏览器不支持就隐藏这一项）
  if (navigator.storage && navigator.storage.estimate) {
    try {
      const est = await navigator.storage.estimate();
      const used = Math.round((est.usage || 0) / 1024 / 1024 * 10) / 10;
      const quota = est.quota ? Math.round(est.quota / 1024 / 1024) : null;
      view.querySelector('#storageDesc').textContent =
        `已用约 ${used} MB${quota ? ` / 可用约 ${quota} MB` : ''}`;
    } catch (e) {
      view.querySelector('#storageItem').style.display = 'none';
    }
  } else {
    view.querySelector('#storageItem').style.display = 'none';
  }
}

// ---------- 导出备份 ----------
async function exportBackup() {
  showToast('正在生成备份…');
  try {
    const data = {};
    for (const name of STORE_NAMES) {
      data[name] = await dbGetAll(name);
    }
    // 照片是二进制 Blob，转成 base64 才能放进 JSON 文件
    const photoList = [];
    for (const p of (data.photos || [])) {
      photoList.push({
        id: p.id, parentId: p.parentId, createdAt: p.createdAt,
        dataUrl: await blobToDataUrl(p.blob),
      });
    }
    data.photos = photoList;

    const backup = { app: 'travel-assistant', version: 1, exportedAt: new Date().toISOString(), data };
    downloadBlob(
      new Blob([JSON.stringify(backup)], { type: 'application/json' }),
      `旅行助手备份-${todayStr()}.json`);
    await dbPut('settings', { key: 'lastBackupAt', value: new Date().toISOString() });
    showToast('备份已导出，请妥善保存');
  } catch (e) {
    console.error(e);
    showToast('导出失败：' + (e.message || '未知错误'));
  }
}

// ---------- 导入备份（覆盖式恢复） ----------
async function importBackup(file) {
  let backup;
  try {
    backup = JSON.parse(await file.text());
  } catch (e) {
    showToast('文件格式不对，导入失败');
    return;
  }
  if (!backup || backup.app !== 'travel-assistant' || !backup.data || typeof backup.data !== 'object') {
    showToast('这不是本软件的备份文件');
    return;
  }
  if (!confirm('导入会覆盖当前的全部数据（行程、备忘录、照片等），确定继续吗？')) return;

  showToast('正在导入…');
  try {
    await dbClearAll();
    for (const name of STORE_NAMES) {
      const records = backup.data[name] || [];
      if (name === 'photos') {
        // base64 转回 Blob
        const photos = [];
        for (const rec of records) {
          const res = await fetch(rec.dataUrl);
          photos.push({
            id: rec.id, parentId: rec.parentId, createdAt: rec.createdAt,
            blob: await res.blob(),
          });
        }
        await dbPutAll('photos', photos);
      } else {
        await dbPutAll(name, records);
      }
    }
    await dbPut('settings', { key: 'firstRunDone', value: true });
    showToast('导入成功，页面即将刷新');
    setTimeout(() => location.reload(), 1200);
  } catch (e) {
    console.error(e);
    showToast('导入失败：' + (e.message || '未知错误'));
  }
}
