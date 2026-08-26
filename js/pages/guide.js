// ============ 指南：行前清单 + 目的地资料库 ============

import { dbGetAll, dbPut } from '../db.js';
import { escapeHtml, showToast } from '../utils.js';
import { navigate } from '../router.js';
import { DESTINATIONS, GUIDE_ARTICLES, SECTIONS } from '../data/seed-data.js';
import { renderChecklist } from './tripDetail.js';
import { doodle } from '../doodles.js';

// ---------- 指南首页 ----------
export async function renderGuideHome(view) {
  const trips = await dbGetAll('trips');
  trips.sort((a, b) => (a.startDate < b.startDate ? 1 : -1));

  view.innerHTML = `
    <div class="section-title">🧳 行前清单</div>
    <div class="card">
      ${trips.length ? `
        <select class="input" id="checkTripSelect">
          ${trips.map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('')}
        </select>
        <div id="checklistBox" style="margin-top:6px"></div>
      ` : '<div class="hint">还没有行程。<a href="#/trip/new">创建行程</a>后，会自动生成行前清单</div>'}
    </div>

    <div class="section-title">🌏 目的地资料库</div>
    <div class="dest-grid">
      ${DESTINATIONS.map(d => `
        <button class="dest-card" data-key="${d.key}">
          <span class="pin-svg">${doodle('pin', 32)}</span><span>${d.name}</span>
        </button>`).join('')}
    </div>
    <p class="hint">资料仅供参考，出发前请以官方最新信息为准</p>
  `;

  // 行前清单：按选择的行程显示（裸渲染，因为外面已经有卡片了）
  if (trips.length) {
    const select = view.querySelector('#checkTripSelect');
    const box = view.querySelector('#checklistBox');
    const load = () => renderChecklist(box, select.value, () => load(), true);
    select.addEventListener('change', load);
    load();
  }

  // 目的地卡片跳转
  view.querySelectorAll('.dest-card').forEach(el => {
    el.addEventListener('click', () => navigate('#/guide/' + el.dataset.key));
  });
}

// ---------- 某目的地资料库详情（可编辑） ----------
export async function renderDestination(view, destKey) {
  const dest = DESTINATIONS.find(d => d.key === destKey);
  if (!dest) { view.innerHTML = '<div class="empty">目的地不存在</div>'; return; }

  const articles = await dbGetAll('guideArticles');
  const bySection = new Map(articles.filter(a => a.destKey === destKey).map(a => [a.sectionKey, a]));
  // 原始默认内容（"恢复默认"用）
  const defaults = new Map(GUIDE_ARTICLES.filter(a => a.destKey === destKey).map(a => [a.sectionKey, a]));

  let editing = false;
  render();

  function render() {
    view.innerHTML = `
      <div class="card" style="display:flex;align-items:center;gap:10px">
        <span style="font-size:30px">${dest.flag}</span>
        <div style="flex:1">
          <div style="font-weight:700;font-size:16px">${escapeHtml(dest.name)}</div>
          <div style="font-size:12px;color:var(--text-light)">旅行注意事项 · 可自行编辑</div>
        </div>
        <button class="btn btn-sm" id="editToggleBtn">${editing ? '完成' : '✏️ 编辑'}</button>
      </div>
      ${SECTIONS.map(sec => {
        const art = bySection.get(sec.key);
        const content = art ? art.content : (defaults.get(sec.key) ? defaults.get(sec.key).content : '（暂无内容）');
        if (editing) {
          return `
            <div class="card guide-section">
              <h3>${sec.title}</h3>
              <textarea class="input" id="ta_${sec.key}" rows="5">${escapeHtml(content)}</textarea>
              <div class="actions">
                <button class="btn btn-sm" id="reset_${sec.key}">恢复默认</button>
                <button class="btn btn-sm btn-primary" id="save_${sec.key}">保存</button>
              </div>
            </div>`;
        }
        return `
          <div class="card guide-section">
            <h3>${sec.title}</h3>
            <p>${escapeHtml(content).replace(/\n/g, '<br>')}</p>
          </div>`;
      }).join('')}
      <p class="hint">资料仅供参考，出发前请以官方最新信息为准</p>
    `;

    view.querySelector('#editToggleBtn').addEventListener('click', () => { editing = !editing; render(); });

    if (editing) {
      SECTIONS.forEach(sec => {
        view.querySelector('#save_' + sec.key).addEventListener('click', async () => {
          const content = view.querySelector('#ta_' + sec.key).value.trim();
          const record = {
            id: `${destKey}_${sec.key}`, destKey, sectionKey: sec.key,
            title: sec.title, content, updatedAt: Date.now(),
          };
          await dbPut('guideArticles', record);
          bySection.set(sec.key, record);
          showToast('已保存');
          editing = false; render();
        });
        view.querySelector('#reset_' + sec.key).addEventListener('click', async () => {
          const def = defaults.get(sec.key);
          if (!def) return;
          const record = {
            id: `${destKey}_${sec.key}`, destKey, sectionKey: sec.key,
            title: sec.title, content: def.content, updatedAt: Date.now(),
          };
          await dbPut('guideArticles', record);
          bySection.set(sec.key, record);
          view.querySelector('#ta_' + sec.key).value = def.content;
          showToast('已恢复默认内容');
        });
      });
    }
  }
}
