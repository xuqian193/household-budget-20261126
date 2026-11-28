// Hearth & Ledger store — the household's books, kept in the browser.
// State lives in localStorage under one key, so the books survive a reload
// and never leave the device. Everything here is computed from the
// transactions, so an edit anywhere updates every page at once.

import { TRANSACTIONS, BUDGETS, GOALS, BILLS, MONTHLY_HISTORY, HOUSEHOLD } from './data.js';

const KEY = 'hearthledger.v1';

function clone(x) {
  return JSON.parse(JSON.stringify(x));
}

function seed() {
  return {
    transactions: clone(TRANSACTIONS),
    budgets: clone(BUDGETS),
    goals: clone(GOALS),
    bills: clone(BILLS),
    history: clone(MONTHLY_HISTORY),
    household: clone(HOUSEHOLD),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(KEY);
  return seed();
}

export function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function txInMonth(state, month) {
  return state.transactions.filter((t) => monthOf(t.date) === month);
}

export function totalsFor(state, month) {
  const txs = txInMonth(state, month);
  let income = 0;
  let spending = 0;
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else spending += t.amount;
  }
  return { income, spending, left: income - spending, count: txs.length };
}

export function spentByCategory(state, month) {
  const out = {};
  for (const t of txInMonth(state, month)) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetStatus(state, month) {
  const spent = spentByCategory(state, month);
  return Object.entries(state.budgets).map(([cat, limit]) => {
    const s = spent[cat] || 0;
    return { category: cat, limit, spent: s, left: limit - s, pct: limit > 0 ? (s / limit) * 100 : 0 };
  });
}

// 50/30/20 split of take-home pay: needs / wants / savings & extra debt pay.
// "Savings" here is every dollar not spent (income - spending): the standing
// goal transfers plus whatever is left unassigned. When spending is about 80%
// of income, that lands near 20% — the rule's savings lane.
export function fiftyThirtyTwenty(state, month) {
  const { income, spending } = totalsFor(state, month);
  const spent = spentByCategory(state, month);
  const needsCats = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
  const needs = needsCats.reduce((s, c) => s + (spent[c] || 0), 0);
  const wants = spending - needs;
  const saved = state.goals.reduce((s, g) => s + g.monthly, 0);
  const unassigned = Math.max(0, income - spending - saved);
  return { income, needs, wants, saved, unassigned };
}

export function monthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shortMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function newId(state) {
  return 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

export function addTransaction(state, tx) {
  state.transactions.push({ id: newId(state), ...tx });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  saveState(state);
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudget(state, category, limit) {
  state.budgets[category] = limit;
  saveState(state);
}

export function contributeToGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal || !(amount > 0)) return false;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  saveState(state);
  return true;
}

export function addGoal(state, goal) {
  state.goals.push({ id: newId(state), ...goal });
  saveState(state);
}

export function deleteGoal(state, id) {
  state.goals = state.goals.filter((g) => g.id !== id);
  saveState(state);
}

// Months (in whole months, rounded up) until a goal is reached at its
// standing monthly transfer. Returns null when it never gets there.
export function monthsToGoal(goal) {
  if (goal.monthly <= 0) return null;
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / goal.monthly);
}

export function toCsv(state) {
  const rows = [['date', 'type', 'category', 'payee', 'note', 'amount']];
  const sorted = [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const t of sorted) {
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    rows.push([t.date, t.type, t.category, cell(t.payee), cell(t.note), t.amount.toFixed(2)].join(','));
  }
  return rows.join('\n');
}
