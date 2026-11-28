// Hearth & Ledger router: hash routes, no build step, no network.
//
//   #/                     dashboard — the month at a glance
//   #/transactions         every transaction, add / filter / delete / CSV
//   #/budgets              monthly limits per category, editable
//   #/goals                savings goals, contribute / create / remove
//   #/reports              six months of income vs spending, 50/30/20
//   #/guide                how the 50/30/20 rule works, with real numbers
//
// ?month=YYYY-MM picks the month shown (June–November 2026).
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { loadState } from './store.js';
import {
  dashboardView, transactionsView, budgetsView, goalsView,
  reportsView, guideView, missingView, setRerender, bindApp,
} from './views.js';

const state = loadState();
const app = document.getElementById('app');

function parseMonth(params) {
  const m = params.get('month') || '2026-11';
  if (!/^\d{4}-\d{2}$/.test(m)) return '2026-11';
  if (m < '2026-06' || m > '2026-11') return '2026-11';
  return m;
}

function route() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query || '');
  const month = parseMonth(params);
  let html;
  let title = 'Hearth & Ledger — Household Budget';
  let nav = 'home';

  if (path === '/' || path === '') {
    html = dashboardView(state, month);
    title = `Dashboard — ${month} | Hearth & Ledger`;
  } else if (path === '/transactions') {
    html = transactionsView(state, month);
    title = 'Transactions | Hearth & Ledger';
    nav = 'transactions';
  } else if (path === '/budgets') {
    html = budgetsView(state, month);
    title = 'Budgets | Hearth & Ledger';
    nav = 'budgets';
  } else if (path === '/goals') {
    html = goalsView(state);
    title = 'Savings goals | Hearth & Ledger';
    nav = 'goals';
  } else if (path === '/reports') {
    html = reportsView(state, month);
    title = 'Reports | Hearth & Ledger';
    nav = 'reports';
  } else if (path === '/guide') {
    html = guideView(state, month);
    title = 'Budget guide | Hearth & Ledger';
    nav = 'guide';
  } else {
    html = missingView(path);
    title = 'Not found | Hearth & Ledger';
  }

  document.title = title;
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === nav);
  }
  window.__shotReady = false;
  app.innerHTML = html;
  if (route.lastPath !== path) window.scrollTo(0, 0);
  route.lastPath = path;
  window.__shotReady = true;
}
route.lastPath = null;

window.addEventListener('hashchange', route);
setRerender(route);
bindApp(state);
route();
