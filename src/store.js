// ─── ACCOUNT MANAGER ────────────────────────────────────────────────────────
const ACTIVE_ACCOUNT_KEY = 'ef_active_account';
const ACCOUNTS_LIST_KEY  = 'ef_accounts_list';

const DEFAULT_ACCOUNTS = [
  { id: 'personal', name: 'Personal Account', type: 'personal', color: '#7c5cbf', emoji: '👤', createdAt: new Date().toISOString() },
  { id: 'demo',     name: 'Demo / Practice',  type: 'demo',     color: '#007aff', emoji: '🎯', createdAt: new Date().toISOString() },
  { id: 'funded',   name: 'Funded Account',   type: 'funded',   color: '#34c759', emoji: '💰', createdAt: new Date().toISOString() },
];

export const getAccounts = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(ACCOUNTS_LIST_KEY));
    if (stored && stored.length > 0) return stored;
  } catch {}
  localStorage.setItem(ACCOUNTS_LIST_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
  return DEFAULT_ACCOUNTS;
};

export const saveAccounts = (accounts) =>
  localStorage.setItem(ACCOUNTS_LIST_KEY, JSON.stringify(accounts));

export const getActiveAccountId = () =>
  localStorage.getItem(ACTIVE_ACCOUNT_KEY) || 'personal';

export const setActiveAccountId = (id) =>
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, id);

export const addAccount = (account) => {
  const accounts = getAccounts();
  const newAcc = { ...account, id: `acc_${Date.now()}`, createdAt: new Date().toISOString() };
  saveAccounts([...accounts, newAcc]);
  return newAcc;
};

export const deleteAccount = (id) => {
  const accounts = getAccounts().filter(a => a.id !== id);
  saveAccounts(accounts);
  // If deleted the active one, switch to first remaining
  if (getActiveAccountId() === id && accounts.length > 0) {
    setActiveAccountId(accounts[0].id);
  }
};

export const updateAccount = (id, updates) => {
  saveAccounts(getAccounts().map(a => a.id === id ? { ...a, ...updates } : a));
};

// ─── ACCOUNT-SCOPED STORAGE HELPERS ─────────────────────────────────────────
const key = (base) => `${base}_${getActiveAccountId()}`;

const load = (k, def = []) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; }
};
const save = (k, val) => localStorage.setItem(k, JSON.stringify(val));

// ─── TRADES ─────────────────────────────────────────────────────────────────
export const getTrades    = ()         => load(key('ef_trades'));
export const saveTrades   = (t)        => save(key('ef_trades'), t);
export const addTrade     = (trade)    => {
  const trades = getTrades();
  const t = { ...trade, id: Date.now().toString(), createdAt: new Date().toISOString() };
  saveTrades([t, ...trades]);
  return t;
};
export const deleteTrade  = (id)       => saveTrades(getTrades().filter(t => t.id !== id));
export const updateTrade  = (id, upd)  => saveTrades(getTrades().map(t => t.id === id ? { ...t, ...upd } : t));

// ─── PLANS ──────────────────────────────────────────────────────────────────
export const getPlans    = ()         => load(key('ef_plans'));
export const savePlans   = (p)        => save(key('ef_plans'), p);
export const addPlan     = (plan)     => {
  const plans = getPlans();
  const p = { ...plan, id: Date.now().toString(), createdAt: new Date().toISOString() };
  savePlans([p, ...plans]);
  return p;
};
export const deletePlan  = (id)       => savePlans(getPlans().filter(p => p.id !== id));
export const updatePlan  = (id, upd)  => savePlans(getPlans().map(p => p.id === id ? { ...p, ...upd } : p));

// ─── NOTES ──────────────────────────────────────────────────────────────────
export const getNotes    = ()         => load(key('ef_notes'));
export const saveNotes   = (n)        => save(key('ef_notes'), n);
export const addNote     = (note)     => {
  const notes = getNotes();
  const now = new Date().toISOString();
  const n = { ...note, id: Date.now().toString(), createdAt: now, updatedAt: now };
  saveNotes([n, ...notes]);
  return n;
};
export const deleteNote  = (id)       => saveNotes(getNotes().filter(n => n.id !== id));
export const updateNote  = (id, upd)  => saveNotes(getNotes().map(n => n.id === id ? { ...n, ...upd, updatedAt: new Date().toISOString() } : n));

// ─── SANCTUARY LOGS ─────────────────────────────────────────────────────────
export const getSanctuaryLogs = ()    => load(key('ef_sanctuary'));
export const addSanctuaryLog  = (log) => {
  const logs = getSanctuaryLogs();
  save(key('ef_sanctuary'), [{ ...log, id: Date.now().toString(), createdAt: new Date().toISOString() }, ...logs]);
};

// ─── STATS ──────────────────────────────────────────────────────────────────
export const calcStats = (trades) => {
  if (!trades || !trades.length) return { total:0,wins:0,losses:0,winRate:0,totalPnl:'0.00',profitFactor:'0',avgWin:'0.00',avgLoss:'0.00',bestTrade:'0.00',worstTrade:'0.00' };
  const closed = trades.filter(t => t.pnl !== undefined && t.pnl !== '');
  const pnls   = closed.map(t => parseFloat(t.pnl) || 0);
  const wins   = pnls.filter(p => p > 0);
  const losses = pnls.filter(p => p < 0);
  const totalPnl  = pnls.reduce((a, b) => a + b, 0);
  const grossWin  = wins.reduce((a, b) => a + b, 0);
  const grossLoss = Math.abs(losses.reduce((a, b) => a + b, 0));
  return {
    total: closed.length, wins: wins.length, losses: losses.length,
    winRate: closed.length ? Math.round((wins.length / closed.length) * 100) : 0,
    totalPnl: totalPnl.toFixed(2),
    profitFactor: grossLoss ? (grossWin / grossLoss).toFixed(2) : wins.length ? '∞' : '0',
    avgWin:  wins.length   ? (grossWin  / wins.length).toFixed(2)   : '0.00',
    avgLoss: losses.length ? (grossLoss / losses.length).toFixed(2) : '0.00',
    bestTrade:  pnls.length ? Math.max(...pnls).toFixed(2) : '0.00',
    worstTrade: pnls.length ? Math.min(...pnls).toFixed(2) : '0.00',
  };
};
