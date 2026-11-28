// Hearth & Ledger — seed data for the Rivera household, November 2026.
// A realistic demo household: two incomes, two kids, one mortgage-free rental.
// Every figure is the site's own starting point; the household edits it, and
// all changes are saved in the browser (localStorage) — nothing leaves the
// device and nothing is fetched from the network.

export const HOUSEHOLD = {
  name: 'Rivera Household',
  members: 'Maya & Jordan, plus Leo (9) and Ana (6)',
  currency: 'USD',
  month: '2026-11',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1d4a38' },
  { id: 'groceries', label: 'Groceries', color: '#0e7c6b' },
  { id: 'dining', label: 'Dining out', color: '#c65a2e' },
  { id: 'transport', label: 'Transport', color: '#2e6da8' },
  { id: 'utilities', label: 'Utilities', color: '#7a6a2f' },
  { id: 'health', label: 'Health', color: '#8a4b8c' },
  { id: 'kids', label: 'Kids & school', color: '#b3402e' },
  { id: 'entertainment', label: 'Entertainment', color: '#e8a13a' },
  { id: 'shopping', label: 'Shopping', color: '#5b7a99' },
  { id: 'other', label: 'Other', color: '#67798f' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'refund', label: 'Refund' },
  { id: 'other-income', label: 'Other income' },
];

// Monthly budget limits (USD) for November 2026.
export const BUDGETS = {
  housing: 1900,
  groceries: 1050,
  dining: 320,
  transport: 380,
  utilities: 330,
  health: 220,
  kids: 300,
  entertainment: 180,
  shopping: 250,
  other: 150,
};

// Savings goals. `saved` is the balance on 1 Nov 2026; `monthly` is the
// standing transfer into each goal.
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 10000, saved: 6400, monthly: 400, note: 'Six months of essentials, for the month nobody plans.' },
  { id: 'vacation', name: 'Summer road trip', target: 3500, saved: 1850, monthly: 150, note: 'Two weeks driving the coast next July — gas, motels, ice cream.' },
  { id: 'car', name: 'Next car down payment', target: 8000, saved: 2200, monthly: 250, note: 'The sedan is at 148,000 miles. A down payment beats a loan.' },
];

// Bills that repeat each month, shown as "coming up".
export const BILLS = [
  { name: 'Rent', amount: 1850, day: 1, category: 'housing' },
  { name: 'Electric — City Power', amount: 132, day: 2, category: 'utilities' },
  { name: 'Internet — Fiber 300', amount: 79.99, day: 9, category: 'utilities' },
  { name: 'Bus passes (2)', amount: 96, day: 12, category: 'transport' },
  { name: 'Car insurance', amount: 148, day: 20, category: 'transport' },
  { name: 'Gym — Family plan', amount: 45, day: 17, category: 'health' },
];

// November 2026 transactions. `id` is stable; the app adds new ones after these.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'income', category: 'salary', payee: 'Maya — Northside Clinic', note: 'Monthly salary', amount: 4100 },
  { id: 't02', date: '2026-11-01', type: 'income', category: 'salary', payee: 'Jordan — Freight Co-op', note: 'Monthly salary', amount: 2750 },
  { id: 't03', date: '2026-11-01', type: 'expense', category: 'housing', payee: 'Harbor Property', note: 'November rent', amount: 1850 },
  { id: 't04', date: '2026-11-02', type: 'expense', category: 'utilities', payee: 'City Power', note: 'October usage', amount: 132.4 },
  { id: 't05', date: '2026-11-03', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Weekly shop — produce, chicken, lunchboxes', amount: 164.2 },
  { id: 't06', date: '2026-11-04', type: 'expense', category: 'transport', payee: 'Shell — Route 9', note: 'Gas, sedan', amount: 42 },
  { id: 't07', date: '2026-11-05', type: 'expense', category: 'dining', payee: "Luigi's Pizzeria", note: 'Thursday pizza night', amount: 68.5 },
  { id: 't08', date: '2026-11-06', type: 'expense', category: 'kids', payee: 'Roosevelt Elementary', note: 'School lunches, November', amount: 45 },
  { id: 't09', date: '2026-11-07', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Top-up shop', amount: 86.75 },
  { id: 't10', date: '2026-11-08', type: 'expense', category: 'entertainment', payee: 'Cineplex', note: 'Movie night — Leo picked the robot one', amount: 54 },
  { id: 't11', date: '2026-11-09', type: 'expense', category: 'utilities', payee: 'Fiber 300', note: 'Internet, November', amount: 79.99 },
  { id: 't12', date: '2026-11-10', type: 'expense', category: 'health', payee: 'CVS Pharmacy', note: "Ana's allergy meds", amount: 28.4 },
  { id: 't13', date: '2026-11-11', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Weekly shop', amount: 132.6 },
  { id: 't14', date: '2026-11-12', type: 'expense', category: 'transport', payee: 'Metro Transit', note: 'Two monthly bus passes', amount: 96 },
  { id: 't15', date: '2026-11-13', type: 'expense', category: 'dining', payee: 'Taco Verde', note: 'Lunch with Jordan', amount: 42.3 },
  { id: 't16', date: '2026-11-14', type: 'income', category: 'freelance', payee: 'Jordan — logo job', note: 'Weekend design work', amount: 420 },
  { id: 't17', date: '2026-11-14', type: 'expense', category: 'utilities', payee: 'City Water', note: 'Water & sewer', amount: 58.2 },
  { id: 't18', date: '2026-11-15', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Weekly shop — incl. Thanksgiving turkey', amount: 148.9 },
  { id: 't19', date: '2026-11-16', type: 'expense', category: 'shopping', payee: 'Shoe Barn', note: "Leo's winter sneakers", amount: 89.99 },
  { id: 't20', date: '2026-11-17', type: 'expense', category: 'health', payee: 'FitZone Gym', note: 'Family plan, November', amount: 45 },
  { id: 't21', date: '2026-11-18', type: 'expense', category: 'dining', payee: 'Noodle House', note: 'Takeout after late shift', amount: 74.25 },
  { id: 't22', date: '2026-11-19', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Weekly shop', amount: 111.4 },
  { id: 't23', date: '2026-11-20', type: 'expense', category: 'transport', payee: 'SafeDrive Insurance', note: 'Car insurance, November', amount: 148 },
  { id: 't24', date: '2026-11-21', type: 'income', category: 'refund', payee: 'GreenMart', note: 'Refund — double-charged turkey', amount: 38.5 },
  { id: 't25', date: '2026-11-21', type: 'expense', category: 'entertainment', payee: 'StreamPlus', note: 'Streaming, monthly', amount: 15.99 },
  { id: 't26', date: '2026-11-22', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Weekly shop', amount: 143.3 },
  { id: 't27', date: '2026-11-23', type: 'expense', category: 'health', payee: 'Bright Smile Dental', note: "Leo's checkup copay", amount: 60 },
  { id: 't28', date: '2026-11-24', type: 'expense', category: 'dining', payee: 'Burger Joint', note: 'Dinner out', amount: 52.8 },
  { id: 't29', date: '2026-11-25', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Top-up shop', amount: 78.15 },
  { id: 't30', date: '2026-11-26', type: 'expense', category: 'shopping', payee: 'Home Depot', note: 'Curtain rod + bulbs', amount: 64.2 },
  { id: 't31', date: '2026-11-27', type: 'expense', category: 'groceries', payee: 'GreenMart', note: 'Weekly shop', amount: 137.6 },
  { id: 't32', date: '2026-11-27', type: 'expense', category: 'transport', payee: 'Shell — Route 9', note: 'Gas, sedan', amount: 38.5 },
];

// Past months, for the Reports page (income, spending, set aside for goals).
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 6850, spending: 5120, saved: 650 },
  { month: '2026-07', income: 6850, spending: 5380, saved: 620 },
  { month: '2026-08', income: 7270, spending: 5610, saved: 700 },
  { month: '2026-09', income: 6850, spending: 5290, saved: 680 },
  { month: '2026-10', income: 7120, spending: 5475, saved: 640 },
];
