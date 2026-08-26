// ============ 记账：类别汇总 + 按天明细 + 记一笔弹窗 ============

import { dbGetAllByIndex, dbPut, dbDelete } from '../db.js';
import {
  escapeHtml, newId, todayStr, eachDay, dateCN, weekdayCN,
  showToast, openModal, closeModal, formatMoney,
} from '../utils.js';
import { doodle } from '../doodles.js';

// 花费类别（莫兰迪配色）
export const EXPENSE_CATEGORIES = [
  { key: '交通', color: '#A6B8C6' },
  { key: '住宿', color: '#B7A8C0' },
  { key: '餐饮', color: '#D9A8A5' },
  { key: '门票', color: '#B5C4B1' },
  { key: '购物', color: '#E3C88F' },
  { key: '其他', color: '#D6C7B0' },
];
const CAT_COLOR = Object.fromEntries(EXPENSE_CATEGORIES.map(c => [c.key, c.color]));

// 花费卡片：汇总彩条 + 按天明细 + 记一笔按钮
export async function renderExpenseCard(container, trip, onChanged) {
  const expenses = await dbGetAllByIndex('expenses', 'tripId', trip.id);
  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

  container.innerHTML = `
    <div class="card">
      <div class="card-head"><span style="display:flex;align-items:center;gap:6px">${doodle('coin', 28)}💰 花费</span><span class="sub">${formatMoney(total)}</span></div>
      <div id="catSummary">${catSummaryHtml(expenses)}</div>
      <div id="expenseList" style="margin-top:6px">${expenseListHtml(expenses)}</div>
      <button class="btn btn-primary btn-sm btn-block" id="addExpenseBtn" style="margin-top:10px">＋ 记一笔</button>
    </div>
  `;

  container.querySelector('#addExpenseBtn').addEventListener('click', () => {
    openExpenseModal(trip, null, () => onChanged());
  });
  container.querySelectorAll('.expense-row').forEach(el => {
    el.addEventListener('click', () => {
      const e = expenses.find(x => x.id === el.dataset.id);
      if (!e) return;
      openExpenseModal(trip, e, () => onChanged());
    });
  });
}

// 分类汇总彩条
function catSummaryHtml(expenses) {
  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const byCat = {};
  EXPENSE_CATEGORIES.forEach(c => { byCat[c.key] = 0; });
  expenses.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0); });
  const rows = EXPENSE_CATEGORIES.filter(c => byCat[c.key] > 0);
  if (!rows.length) return '<div class="hint">还没有记账，点下面的「记一笔」开始</div>';
  return rows.map(c => `
    <div class="cat-row">
      <span class="cat-dot" style="background:${c.color}"></span>
      <span class="cat-name">${c.key}</span>
      <span class="cat-bar-wrap"><span class="cat-bar" style="width:${Math.round(byCat[c.key] / total * 100)}%;background:${c.color}"></span></span>
      <span class="cat-amount">${formatMoney(byCat[c.key])}</span>
    </div>`).join('');
}

// 按天分组的明细列表
function expenseListHtml(expenses) {
  if (!expenses.length) return '';
  const sorted = [...expenses].sort((a, b) =>
    (a.dayDate + String(a.createdAt || 0).padStart(15, '0'))
      .localeCompare(b.dayDate + String(b.createdAt || 0).padStart(15, '0')));
  let html = '';
  let lastDay = null;
  sorted.forEach(e => {
    if (e.dayDate !== lastDay) {
      const dayTotal = expenses
        .filter(x => x.dayDate === e.dayDate)
        .reduce((s, x) => s + Number(x.amount || 0), 0);
      html += `<div class="section-title" style="margin:10px 0 4px">${dateCN(e.dayDate)} 小计 ${formatMoney(dayTotal)}</div>`;
      lastDay = e.dayDate;
    }
    html += `
      <div class="expense-row" data-id="${e.id}">
        <span class="e-cat" style="background:${CAT_COLOR[e.category] || '#9AA7B5'}">${escapeHtml(e.category)}</span>
        <span class="e-note">${escapeHtml(e.note || '')}</span>
        <span class="e-amount">${formatMoney(e.amount)}</span>
      </div>`;
  });
  return html;
}

// 记一笔 / 编辑花费弹窗
export function openExpenseModal(trip, existing, onChanged) {
  const days = eachDay(trip.startDate, trip.endDate);
  const defDay = (todayStr() >= trip.startDate && todayStr() <= trip.endDate) ? todayStr() : trip.startDate;
  let category = existing ? existing.category : '餐饮';
  let dayDate = existing ? existing.dayDate : defDay;

  const modal = openModal(`
    <h3>${existing ? '编辑花费' : '记一笔'}</h3>
    <div class="form-group">
      <label>日期</label>
      <select class="input" id="eDay">
        ${days.map(d => `<option value="${d}" ${d === dayDate ? 'selected' : ''}>${dateCN(d)} ${weekdayCN(d)}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label>金额（元）</label>
      <input class="input" type="number" id="eAmount" min="0" step="0.01" inputmode="decimal" placeholder="0.00" value="${existing ? escapeHtml(existing.amount) : ''}">
    </div>
    <div class="form-group">
      <label>类别</label>
      <div class="chips" id="eCats">
        ${EXPENSE_CATEGORIES.map(c => `<button type="button" class="chip ${c.key === category ? 'active' : ''}" data-k="${c.key}">${c.key}</button>`).join('')}
      </div>
    </div>
    <div class="form-group">
      <label>备注（可不填）</label>
      <input class="input" id="eNote" maxlength="40" placeholder="例如：机场大巴" value="${escapeHtml(existing ? existing.note : '')}">
    </div>
    <div class="btn-row">
      <button class="btn btn-primary" id="eSave">保存</button>
      ${existing ? '<button class="btn btn-danger" id="eDelete">删除</button>' : ''}
    </div>
  `);

  modal.querySelector('#eDay').addEventListener('change', e => { dayDate = e.target.value; });
  modal.querySelector('#eCats').addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    category = btn.dataset.k;
    modal.querySelectorAll('#eCats .chip').forEach(c => c.classList.toggle('active', c === btn));
  });

  modal.querySelector('#eSave').addEventListener('click', async () => {
    const amount = Number(modal.querySelector('#eAmount').value);
    if (!amount || amount <= 0 || Number.isNaN(amount)) { showToast('请输入有效金额'); return; }
    const note = modal.querySelector('#eNote').value.trim();
    if (existing) {
      await dbPut('expenses', { ...existing, amount, category, dayDate, note });
    } else {
      await dbPut('expenses', {
        id: newId(), tripId: trip.id, amount, category, dayDate, note, createdAt: Date.now(),
      });
    }
    closeModal();
    onChanged();
  });

  if (existing) {
    modal.querySelector('#eDelete').addEventListener('click', async () => {
      if (!confirm('删除这条花费记录吗？')) return;
      await dbDelete('expenses', existing.id);
      closeModal();
      onChanged();
    });
  }
}
