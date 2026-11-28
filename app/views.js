// Hearth & Ledger views — every page rendered from the store, no network.
import { CATEGORIES, INCOME_CATEGORIES, HOUSEHOLD } from './data.js';
import {
  totalsFor, spentByCategory, budgetStatus, fiftyThirtyTwenty,
  monthLabel, shortMonth, monthsToGoal,
} from './store.js';
import { money, moneyCents, pct, dateLabel, esc, todayStr } from './format.js';
import { donut, groupedBars } from './charts.js';

const catLabel = (id) => (CATEGORIES.find((c) => c.id === id) || INCOME_CATEGORIES.find((c) => c.id === id) || { label: id }).label;
const catColor = (id) => (CATEGORIES.find((c) => c.id === id) || { color: '#67798f' }).color;

let rerender = () => {};
export function setRerender(fn) { rerender = fn; }

// Transaction list filters (module-level, per visit).
export const filters = { type: 'all', category: 'all', q: '' };

function monthNav(month) {
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const dis = (m) => (m < '2026-06' || m > '2026-11' ? 'disabled' : '');
  return `<div class="monthnav">
    <a class="btn ghost" ${dis(prev) ? 'aria-disabled="true"' : `href="#/?month=${prev}"`} data-action="month" data-month="${prev}">← ${shortMonth(prev)}</a>
    <strong>${monthLabel(month)}</strong>
    <a class="btn ghost" ${dis(next) ? 'aria-disabled="true"' : `href="#/?month=${next}"`} data-action="month" data-month="${next}">${shortMonth(next)} →</a>
  </div>`;
}

export function shiftMonth(month, delta) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function progressBar(pctValue, over) {
  const w = Math.min(100, Math.max(0, pctValue));
  return `<span class="bar-track"><span class="bar-fill ${over ? 'over' : ''}" style="display:block;width:${w.toFixed(1)}%"></span></span>`;
}

function txRow(t) {
  const sign = t.type === 'income' ? '+' : '−';
  return `<tr>
    <td>${dateLabel(t.date)}</td>
    <td><strong>${esc(t.payee)}</strong>${t.note ? `<br><span class="muted">${esc(t.note)}</span>` : ''}</td>
    <td><span class="cat-chip" style="--dot:${catColor(t.category)}">${esc(catLabel(t.category))}</span></td>
    <td class="${t.type === 'income' ? 'in' : 'out'}">${sign}${moneyCents(t.amount)}</td>
    <td><button type="button" class="linkbtn" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
  </tr>`;
}

// ---- Dashboard ----
export function dashboardView(state, month) {
  const { income, spending, left, count } = totalsFor(state, month);
  const spent = spentByCategory(state, month);
  const parts = CATEGORIES.map((c) => ({ label: c.label, value: spent[c.id] || 0, color: c.color })).filter((p) => p.value > 0);
  const totalBudget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const over = budgetStatus(state, month).filter((b) => b.pct >= 100);
  const near = budgetStatus(state, month).filter((b) => b.pct >= 80 && b.pct < 100);
  const saved = state.goals.reduce((s, g) => s + g.monthly, 0);
  const recent = [...state.transactions]
    .filter((t) => t.date.slice(0, 7) === month)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const f = fiftyThirtyTwenty(state, month);

  return `
  <section class="hero">
    <p class="kicker">${esc(state.household.name)} · ${esc(state.household.members)}</p>
    <h1>${monthLabel(month)}, at a glance</h1>
    ${monthNav(month)}
    ${count === 0 ? `<p class="note">No transactions recorded for ${monthLabel(month)} yet — the household's
    books on this site start in June 2026. Add the month's transactions on the
    <a href="#/transactions?month=${month}">Transactions</a> page, or go back to November.</p>` : ''}
  </section>

  <div class="stat-tiles">
    <div class="tile"><div class="num">${money(income)}</div><div class="lbl">income in ${shortMonth(month)}</div><div class="sub">${count} transactions</div></div>
    <div class="tile"><div class="num">${money(spending)}</div><div class="lbl">spent in ${shortMonth(month)}</div><div class="sub">of ${money(totalBudget)} budgeted</div></div>
    <div class="tile"><div class="num ${left < 0 ? 'neg' : ''}">${money(left)}</div><div class="lbl">left over</div><div class="sub">of which ${money(saved)} is already set aside for goals</div></div>
    <div class="tile"><div class="num">${money(saved)}</div><div class="lbl">set aside for goals</div><div class="sub">standing monthly transfers · inside the leftover</div></div>
  </div>

  ${over.length ? `<div class="alert"><strong>Over budget:</strong> ${over.map((b) => `${catLabel(b.category)} (${money(b.spent)} of ${money(b.limit)})`).join(', ')}. See <a href="#/budgets">Budgets</a>.</div>` : ''}
  ${!over.length && near.length > 3 ? `<div class="alert soft"><strong>Heads up:</strong> ${near.length} categories are past 80% of budget — ${money(totalBudget - spending)} of the month's budget is left.</div>` : ''}
  ${!over.length && near.length && near.length <= 3 ? `<div class="alert soft"><strong>Heads up:</strong> ${near.map((b) => `${catLabel(b.category)} is at ${pct(b.pct)} of its budget`).join(', ')}.</div>` : ''}

  <div class="grid2">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donut(parts)}
        <ul class="legend-list">
          ${parts.sort((a, b) => b.value - a.value).map((p) => `<li><span class="dot" style="background:${p.color}"></span>${esc(p.label)}<span class="legend-val">${money(p.value)}</span></li>`).join('')}
        </ul>
      </div>
    </section>
    <section class="card">
      <h2>50 / 30 / 20 check</h2>
      <p class="hint">The old rule of thumb: about 50% of take-home pay on needs, 30% on wants, 20% on savings and extra debt payments. Here's ${shortMonth(month)}.</p>
      ${ruleRow('Needs', f.needs, f.income, 50)}
      ${ruleRow('Wants', f.wants, f.income, 30)}
      ${ruleRow('Savings & goals', f.saved + Math.max(0, f.unassigned), f.income, 20)}
      <p style="margin-top:12px"><a href="#/guide">How the 50/30/20 rule works →</a></p>
    </section>
  </div>

  <div class="grid2">
    <section class="card">
      <h2>Recent transactions</h2>
      <div class="table-scroll"><table class="data"><tbody>
        ${recent.map(txRow).join('') || '<tr><td class="empty">No transactions in this month yet.</td></tr>'}
      </tbody></table></div>
      <p style="margin-top:12px"><a href="#/transactions">All transactions →</a></p>
    </section>
    <section class="card">
      <h2>Coming up in December</h2>
      <p class="hint">Bills that repeat every month, with their usual day and amount.</p>
      ${state.bills.map((b) => `<div class="kv"><dt>Dec ${b.day} — ${esc(b.name)}</dt><dd>${moneyCents(b.amount)}</dd></div>`).join('')}
      <p class="hint" style="margin-top:10px">December's repeating bills add up to
      <strong>${money(state.bills.reduce((s, b) => s + b.amount, 0))}</strong> before a single grocery run.</p>
    </section>
  </div>`;
}

function ruleRow(label, amount, income, target) {
  const share = income > 0 ? (amount / income) * 100 : 0;
  return `<div class="rule-row">
    <span class="rule-lbl">${label}</span>
    ${progressBar(share / 1.4, false)}
    <span class="rule-val">${money(amount)} · ${pct(share)} <span class="muted">(aim ${target}%)</span></span>
  </div>`;
}

// ---- Transactions ----
export function transactionsView(state, month) {
  let txs = [...state.transactions].filter((t) => t.date.slice(0, 7) === month);
  if (filters.type !== 'all') txs = txs.filter((t) => t.type === filters.type);
  if (filters.category !== 'all') txs = txs.filter((t) => t.category === filters.category);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    txs = txs.filter((t) => (t.payee + ' ' + (t.note || '') + ' ' + catLabel(t.category)).toLowerCase().includes(q));
  }
  txs.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const { income, spending } = totalsFor(state, month);
  const catOptions = [...CATEGORIES, ...INCOME_CATEGORIES]
    .map((c) => `<option value="${c.id}" ${filters.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('');

  return `
  <p class="crumb"><a href="#/">Dashboard</a> / Transactions</p>
  <h1>Transactions — ${monthLabel(month)}</h1>
  <p class="lede">${money(income)} came in, ${money(spending)} went out, across ${txs.length} matching
  transactions. Add your own below — everything saves in this browser.</p>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-tx" class="form-grid">
      <div class="field"><label for="f-date">Date</label><input id="f-date" type="date" value="${todayStr()}" required></div>
      <div class="field"><label for="f-type">Type</label>
        <select id="f-type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat">
        ${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}
      </select></div>
      <div class="field"><label for="f-payee">Payee / source</label><input id="f-payee" type="text" placeholder="e.g. GreenMart" required></div>
      <div class="field"><label for="f-amount">Amount ($)</label><input id="f-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div class="field"><label for="f-note">Note (optional)</label><input id="f-note" type="text" placeholder="What was this for?"></div>
      <div class="field span2"><button class="btn" type="submit">Add transaction</button>
      <span class="form-msg" id="add-msg" role="status"></span></div>
    </form>
  </section>

  <section class="card">
    <h2>Filter</h2>
    <div class="compare-picks">
      <div class="field"><label for="flt-type">Type</label>
        <select id="flt-type" data-action="filter" data-key="type">
          <option value="all" ${filters.type === 'all' ? 'selected' : ''}>All</option>
          <option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Expenses</option>
          <option value="income" ${filters.type === 'income' ? 'selected' : ''}>Income</option>
        </select></div>
      <div class="field"><label for="flt-cat">Category</label>
        <select id="flt-cat" data-action="filter" data-key="category">
          <option value="all">All categories</option>${catOptions}
        </select></div>
      <div class="field"><label for="flt-q">Search</label>
        <input id="flt-q" type="search" data-action="filter-q" placeholder="Payee or note…" value="${esc(filters.q)}"></div>
      <div class="field"><label>&nbsp;</label><button class="btn ghost" type="button" data-action="export-csv">Download CSV</button></div>
    </div>
    <div class="table-scroll"><table class="data">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead>
      <tbody>${txs.map(txRow).join('') || `<tr><td colspan="5" class="empty">Nothing matches these filters in ${monthLabel(month)}.</td></tr>`}</tbody>
    </table></div>
  </section>`;
}

// ---- Budgets ----
export function budgetsView(state, month) {
  const rows = budgetStatus(state, month);
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  const { income } = totalsFor(state, month);
  const saved = state.goals.reduce((s, g) => s + g.monthly, 0);
  // What's left with no job after the category limits and the standing goal
  // transfers. In November that is fifty cents: income $7,308.50, limits
  // $5,858, transfers $1,450. (Limits and transfers are November's, so in a
  // lower-income past month this can go below zero — then nothing is left.)
  const unassigned = income - totalLimit - saved;

  return `
  <p class="crumb"><a href="#/">Dashboard</a> / Budgets</p>
  <h1>Budgets — ${monthLabel(month)}</h1>
  <p class="lede">A limit for every category, set once and checked all month. Edit any limit and
  save — the dashboard and reports update at once. Total budget
  <strong>${money(totalLimit)}</strong> against ${money(income)} of income${month === state.household.month ? `, and another ${money(saved)} a month goes straight to savings goals, leaving ${moneyCents(Math.max(0, unassigned))} unassigned` : ''}.</p>

  <div class="stat-tiles">
    <div class="tile"><div class="num">${money(totalSpent)}</div><div class="lbl">spent of ${money(totalLimit)} budgeted</div><div class="sub">${pct(totalLimit ? (totalSpent / totalLimit) * 100 : 0)} of the month's budget used</div></div>
    <div class="tile"><div class="num">${money(totalLimit - totalSpent)}</div><div class="lbl">budget left</div><div class="sub">${rows.filter((r) => r.pct >= 100).length} categor${rows.filter((r) => r.pct >= 100).length === 1 ? 'y' : 'ies'} over budget</div></div>
    <div class="tile"><div class="num">${moneyCents(Math.max(0, unassigned))}</div><div class="lbl">left unassigned</div><div class="sub">${unassigned >= 0 ? `after budgets and ${money(saved)} to goals — every dollar has a job` : 'budgets and transfers are set from November, a higher-income month'}</div></div>
  </div>

  <section class="card">
    ${rows.sort((a, b) => b.pct - a.pct).map((r) => {
      const over = r.pct >= 100;
      const near = r.pct >= 80 && !over;
      return `<div class="budget-row">
        <div class="budget-head">
          <span><span class="dot" style="background:${catColor(r.category)}"></span><strong>${esc(catLabel(r.category))}</strong>
          ${over ? '<span class="pill over">over budget</span>' : near ? '<span class="pill near">almost there</span>' : ''}</span>
          <span>${money(r.spent)} of ${money(r.limit)} · ${pct(r.pct)}</span>
        </div>
        ${progressBar(r.pct, over)}
        <div class="budget-edit">
          <label>Monthly limit $ <input type="number" min="0" step="1" value="${r.limit}" data-budget-input="${r.category}" aria-label="Monthly limit for ${esc(catLabel(r.category))}"></label>
          <button class="btn ghost" type="button" data-action="save-budget" data-cat="${r.category}">Save limit</button>
          <span class="muted">${r.left >= 0 ? money(r.left) + ' left' : money(-r.left) + ' over'}</span>
        </div>
      </div>`;
    }).join('')}
  </section>
  <p class="note">A budget is a guess you are allowed to fix. If a category keeps landing over
  its limit, raise the limit and cut somewhere painless — don't keep a number you know is fiction.</p>`;
}

// ---- Goals ----
export function goalsView(state) {
  return `
  <p class="crumb"><a href="#/">Dashboard</a> / Savings goals</p>
  <h1>Savings goals</h1>
  <p class="lede">Three things the Riveras are saving for, with a standing transfer into each
  every month. Record a transfer when money moves into a goal and watch the finish date move closer.</p>

  <div class="grid2">
    ${state.goals.map((g) => {
      const p = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      const left = Math.max(0, g.target - g.saved);
      const months = monthsToGoal(g);
      return `<section class="card">
        <h2>${esc(g.name)}</h2>
        <p class="hint">${esc(g.note || '')}</p>
        <div class="goal-num"><span class="goal-big">${money(g.saved)}</span> of ${money(g.target)}</div>
        ${progressBar(p, false)}
        <p class="hint">${pct(p, 1)} saved · ${money(left)} to go ·
        ${months === 0 ? 'done!' : months === null ? 'no monthly transfer set' : 'about ' + months + ' month' + (months === 1 ? '' : 's') + ' left at ' + money(g.monthly) + '/month'}</p>
        <form class="inline-form" data-goal-form="${g.id}">
          <label>Transfer $ <input type="number" min="1" step="1" placeholder="100" required aria-label="Amount transferred to ${esc(g.name)}"></label>
          <button class="btn" type="submit">Record a transfer</button>
        </form>
        <p class="hint">This records money already moved to the goal — it doesn't change spending.</p>
        <p><button class="linkbtn" type="button" data-action="delete-goal" data-id="${g.id}">Remove this goal</button></p>
      </section>`;
    }).join('')}
  </div>

  <section class="card">
    <h2>Start a new goal</h2>
    <form id="add-goal" class="form-grid">
      <div class="field"><label for="g-name">Goal name</label><input id="g-name" type="text" placeholder="e.g. New roof" required></div>
      <div class="field"><label for="g-target">Target ($)</label><input id="g-target" type="number" min="1" step="1" placeholder="5000" required></div>
      <div class="field"><label for="g-monthly">Monthly transfer ($)</label><input id="g-monthly" type="number" min="0" step="1" placeholder="200" required></div>
      <div class="field"><label for="g-note">Note (optional)</label><input id="g-note" type="text" placeholder="Why this matters"></div>
      <div class="field span2"><button class="btn" type="submit">Create goal</button>
      <span class="form-msg" id="goal-msg" role="status"></span></div>
    </form>
  </section>`;
}

// ---- Reports ----
export function reportsView(state, month) {
  const cur = totalsFor(state, month);
  // Closed months are the history before the viewed month. The viewed month
  // is appended only when it isn't already one of them, so opening Reports
  // with ?month=2026-06 shows June once, with its real figures — never a
  // duplicate June paired with a $0 "current" month.
  const closed = state.history.filter((h) => h.month < month);
  const inHistory = state.history.some((h) => h.month === month);
  const histMonth = inHistory ? state.history.find((h) => h.month === month) : null;
  const months = [...closed.map((h) => h.month), month];
  const income = [...closed.map((h) => h.income), inHistory ? histMonth.income : cur.income];
  const spending = [...closed.map((h) => h.spending), inHistory ? histMonth.spending : cur.spending];
  const spent = spentByCategory(state, month);
  const topCats = CATEGORIES.map((c) => ({ ...c, value: spent[c.id] || 0 }))
    .filter((c) => c.value > 0).sort((a, b) => b.value - a.value);
  const maxCat = topCats[0] ? topCats[0].value : 1;
  const biggest = [...state.transactions]
    .filter((t) => t.type === 'expense' && t.date.slice(0, 7) === month)
    .sort((a, b) => b.amount - a.amount).slice(0, 5);
  const f = fiftyThirtyTwenty(state, month);
  const avgSpending = closed.length ? Math.round(closed.reduce((s, h) => s + h.spending, 0) / closed.length) : 0;
  const avgIncome = closed.length ? Math.round(closed.reduce((s, h) => s + h.income, 0) / closed.length) : 0;
  const closedLabel = closed.length > 1 ? `${shortMonth(closed[0].month)}–${shortMonth(closed[closed.length - 1].month)}` : closed.length === 1 ? shortMonth(closed[0].month) : '';
  const closedNote = closed.length === 0
    ? `${monthLabel(month)} is the first month in the household's books on this site.`
    : `${closedLabel} ${closed.length === 1 ? 'is' : 'are'} the household's closed books; ${shortMonth(month)} is live and changes as transactions are added. Average spending over the closed month${closed.length === 1 ? '' : 's'}: ${money(avgSpending)} a month on ${money(avgIncome)} of income.`;
  const diningNow = spent.dining || 0;
  const diningBudget = state.budgets.dining || 0;

  return `
  <p class="crumb"><a href="#/">Dashboard</a> / Reports</p>
  <h1>Reports — ${months.length === 1 ? monthLabel(month) : `${months.length} months to ${monthLabel(month)}`}</h1>
  <p class="lede">Income against spending, month by month, and where ${shortMonth(month)}'s money actually went.</p>

  <section class="card">
    <h2>Income vs spending</h2>
    ${groupedBars(months.map(shortMonth), income, spending)}
    <p class="hint">${closedNote}</p>
  </section>

  <div class="grid2">
    <section class="card">
      <h2>Spending by category — ${shortMonth(month)}</h2>
      ${topCats.map((c) => `<div class="bar-row">
        <span class="nm">${esc(c.label)}</span>
        <span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.max(2, (c.value / maxCat) * 100).toFixed(1)}%;background:${c.color}"></span></span>
        <span class="val">${money(c.value)}</span>
      </div>`).join('')}
    </section>
    <section class="card">
      <h2>Biggest single expenses</h2>
      ${biggest.map((t, i) => `<div class="kv"><dt>${i + 1}. ${esc(t.payee)} <span class="muted">(${dateLabel(t.date)})</span></dt><dd>${moneyCents(t.amount)}</dd></div>`).join('')}
      <p class="hint">Rent aside, the biggest single hit this month is
      ${biggest[1] ? esc(biggest[1].payee) + ' at ' + moneyCents(biggest[1].amount) : '—'}.</p>
    </section>
  </div>

  <section class="card">
    <h2>50 / 30 / 20, in full</h2>
    <table class="data">
      <thead><tr><th>Bucket</th><th>${shortMonth(month)}</th><th>Share of income</th><th>Rule of thumb</th></tr></thead>
      <tbody>
        <tr><td>Needs — housing, groceries, transport, utilities, health, kids</td><td>${money(f.needs)}</td><td>${pct(f.income ? (f.needs / f.income) * 100 : 0)}</td><td>~50%</td></tr>
        <tr><td>Wants — dining out, entertainment, shopping, other</td><td>${money(f.wants)}</td><td>${pct(f.income ? (f.wants / f.income) * 100 : 0)}</td><td>~30%</td></tr>
        <tr><td>Savings &amp; goals</td><td>${money(f.saved + Math.max(0, f.unassigned))}</td><td>${pct(f.income ? ((f.saved + Math.max(0, f.unassigned)) / f.income) * 100 : 0)}</td><td>~20%</td></tr>
      </tbody>
    </table>
    <p style="margin-top:12px"><strong>What stands out:</strong> dining out is ${money(diningNow)} this month
    against a ${money(diningBudget)} budget — ${diningNow > diningBudget ? 'over the line' : 'inside it'}.
    ${f.wants > f.income * 0.3 ? 'Wants are running hot this month; one fewer takeout night a week would bring them back under 30%.' : 'Wants are inside their 30% lane this month.'}</p>
  </section>`;
}

// ---- Guide ----
export function guideView(state, month) {
  const f = fiftyThirtyTwenty(state, month);
  return `
  <p class="crumb"><a href="#/">Dashboard</a> / Guide</p>
  <h1>A household budget that holds</h1>
  <p class="lede">No jargon, no guilt. A budget is just deciding where the money goes
  before the month decides for you.</p>

  <section class="card">
    <h2>The 50/30/20 rule, with this household's numbers</h2>
    <p>Take-home pay in ${monthLabel(month)} is <strong>${money(f.income)}</strong>. The rule splits it three ways:</p>
    <ul>
      <li><strong>50% — needs (${money(f.income * 0.5)}):</strong> rent, groceries, transport, utilities, health, school. The Riveras are at ${money(f.needs)} — ${pct(f.income ? (f.needs / f.income) * 100 : 0)}.</li>
      <li><strong>30% — wants (${money(f.income * 0.3)}):</strong> eating out, movies, new shoes. The Riveras are at ${money(f.wants)} — ${pct(f.income ? (f.wants / f.income) * 100 : 0)}.</li>
      <li><strong>20% — savings (${money(f.income * 0.2)}):</strong> the emergency fund, the road trip, the next car. The Riveras set aside ${money(f.saved)} a month, plus whatever is left over.</li>
    </ul>
    <p>The percentages are a starting point, not a verdict. Rent in an expensive city can push needs
    past 50% — then the fix is a smaller wants slice, not a lecture.</p>
  </section>

  <section class="card">
    <h2>How to use this site</h2>
    <ol>
      <li><strong>Record as you spend.</strong> Add each expense on the <a href="#/transactions">Transactions</a> page the day it happens; a budget built on memory is a budget built on guesses.</li>
      <li><strong>Check the dashboard weekly.</strong> The bars on <a href="#/budgets">Budgets</a> turn amber at 80% and red at 100% — that is the moment to adjust, not the end of the month.</li>
      <li><strong>Pay goals first.</strong> The standing transfers on <a href="#/goals">Savings goals</a> move on payday, before spending starts. Willpower is unreliable; timing is not.</li>
      <li><strong>Review monthly.</strong> <a href="#/reports">Reports</a> shows six months at once. One bad month is noise; three in a row is a pattern.</li>
    </ol>
  </section>

  <section class="card">
    <h2>Your data</h2>
    <p>Everything you enter is stored in this browser only (localStorage). There is no account,
    no server and no tracking. <strong>Download CSV</strong> on the Transactions page exports the
    books for a spreadsheet. <strong>Reset demo data</strong> restores the Rivera household's
    November starting point — use it after experimenting.</p>
    <p><button class="btn ghost" type="button" data-action="reset-data">Reset demo data</button></p>
  </section>`;
}

export function missingView(path) {
  return `
  <section class="card">
    <h1>Page not found</h1>
    <p>There is no page at <code>${esc(path)}</code> on this site.</p>
    <p><a class="btn" href="#/">Back to Dashboard</a> <a class="btn ghost" href="#/transactions">Transactions</a></p>
  </section>`;
}

// ---- Page-level event wiring (called once from main.js) ----
export function bindApp(state) {
  const app = document.getElementById('app');

  app.addEventListener('submit', (event) => {
    if (event.target.id === 'add-tx') {
      event.preventDefault();
      const msg = document.getElementById('add-msg');
      const type = document.getElementById('f-type').value;
      const category = document.getElementById('f-cat').value;
      const payee = document.getElementById('f-payee').value.trim();
      const amount = Number(document.getElementById('f-amount').value);
      const date = document.getElementById('f-date').value;
      const note = document.getElementById('f-note').value.trim();
      if (!payee || !(amount > 0) || !date) {
        if (msg) msg.textContent = 'Fill in a payee, a date and an amount above $0.';
        return;
      }
      const { addTransaction } = storeApi;
      addTransaction(state, { date, type, category, payee, note, amount });
      const label = `Added ${type === 'income' ? 'income' : 'expense'} of ${moneyCents(amount)} — ${payee}.`;
      event.target.reset();
      rerender();
      // Set the confirmation after rerender: rerender rebuilds the form,
      // so a message set before it would be wiped out with the old element.
      const msgAfter = document.getElementById('add-msg');
      if (msgAfter) msgAfter.textContent = label;
      document.getElementById('f-date').value = todayStr();
    }
    if (event.target.id === 'add-goal') {
      event.preventDefault();
      const msg = document.getElementById('goal-msg');
      const name = document.getElementById('g-name').value.trim();
      const target = Number(document.getElementById('g-target').value);
      const monthly = Number(document.getElementById('g-monthly').value);
      const note = document.getElementById('g-note').value.trim();
      if (!name || !(target > 0) || monthly < 0) {
        if (msg) msg.textContent = 'Give the goal a name and a target above $0.';
        return;
      }
      storeApi.addGoal(state, { name, target, saved: 0, monthly, note });
      const label = `Goal “${name}” created.`;
      rerender();
      const msgAfter = document.getElementById('goal-msg');
      if (msgAfter) msgAfter.textContent = label;
    }
    const goalForm = event.target.closest('[data-goal-form]');
    if (goalForm) {
      event.preventDefault();
      const input = goalForm.querySelector('input');
      const amount = Number(input.value);
      if (!(amount > 0)) return;
      storeApi.contributeToGoal(state, goalForm.dataset.goalForm, amount);
      rerender();
    }
  });

  app.addEventListener('change', (event) => {
    const el = event.target;
    if (el.id === 'f-type') {
      const cat = document.getElementById('f-cat');
      const list = el.value === 'income' ? INCOME_CATEGORIES : CATEGORIES;
      cat.innerHTML = list.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
    }
    const f = el.closest('[data-action="filter"]');
    if (f) {
      filters[f.dataset.key] = f.value;
      rerender();
    }
  });

  app.addEventListener('input', (event) => {
    if (event.target.matches('[data-action="filter-q"]')) {
      filters.q = event.target.value;
      const pos = event.target.selectionStart;
      rerender();
      const again = document.getElementById('flt-q');
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    }
  });

  app.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'delete-tx') {
      storeApi.deleteTransaction(state, el.dataset.id);
      rerender();
    }
    if (action === 'save-budget') {
      const input = document.querySelector(`[data-budget-input="${el.dataset.cat}"]`);
      const limit = Number(input.value);
      if (limit >= 0) {
        storeApi.setBudget(state, el.dataset.cat, Math.round(limit));
        rerender();
      }
    }
    if (action === 'delete-goal') {
      if (window.confirm('Remove this savings goal? Its saved balance is forgotten too.')) {
        storeApi.deleteGoal(state, el.dataset.id);
        rerender();
      }
    }
    if (action === 'export-csv') {
      const blob = new Blob([storeApi.toCsv(state)], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hearth-ledger-transactions.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
    if (action === 'reset-data') {
      if (window.confirm('Reset to the demo household? Everything you entered will be replaced.')) {
        storeApi.resetState();
        location.hash = '#/';
        location.reload();
      }
    }
  });
}

// The store functions, imported here so bindApp can call them without a
// circular import through main.js.
import * as storeApi from './store.js';
