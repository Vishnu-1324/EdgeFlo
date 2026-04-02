import { useState, useEffect } from 'react';
import { ShieldAlert, Calculator, AlertTriangle, TrendingDown, DollarSign, Target, Percent as PercentIcon } from 'lucide-react';

// Pip values per pair (standard 100k lot, USD account)
// ─── PIP VALUE ACCURACY GUIDE ───────────────────────────────────────────────
// exact:true   → mathematically fixed, always correct for USD account
// exact:false  → APPROXIMATE — real value changes with live exchange rates
//
// Formula reference (USD account, standard 100k lot):
//   USD/quote pair  (EUR/USD, GBP/USD…) → pip value = 0.0001 × 100,000 = $10 EXACT
//   USD/base pair   (USD/JPY, USD/CAD…) → pip value = (0.01 or 0.0001 × 100,000) / current rate  ← VARIES
//   Cross pair      (EUR/GBP, EUR/JPY…) → pip value = pip in quote × (quote/USD rate)             ← VARIES
//   Metals/Index    → broker-specific contract size, varies significantly
//
// For live accuracy: enter your broker's actual pip value from their trade ticket.
// ─────────────────────────────────────────────────────────────────────────────
const PAIR_PRESETS = {
  // ── MAJOR USD PAIRS ──────────────────────────────────────────────────────
  // USD is the quote currency → pip value is ALWAYS exactly $10 per standard lot (USD account)
  'EUR/USD': { pipSize: 0.0001, pipValuePerLot: 10,    category: 'Major',  placeholder: '1.0850',  exact: true,  formula: '0.0001 × 100,000 = $10',                        note: 'Exact: $10.00 / std lot'     },
  'GBP/USD': { pipSize: 0.0001, pipValuePerLot: 10,    category: 'Major',  placeholder: '1.2650',  exact: true,  formula: '0.0001 × 100,000 = $10',                        note: 'Exact: $10.00 / std lot'     },
  'AUD/USD': { pipSize: 0.0001, pipValuePerLot: 10,    category: 'Major',  placeholder: '0.6500',  exact: true,  formula: '0.0001 × 100,000 = $10',                        note: 'Exact: $10.00 / std lot'     },
  'NZD/USD': { pipSize: 0.0001, pipValuePerLot: 10,    category: 'Major',  placeholder: '0.5950',  exact: true,  formula: '0.0001 × 100,000 = $10',                        note: 'Exact: $10.00 / std lot'     },
  // USD is the BASE currency → pip value = $10 ÷ current rate → APPROXIMATE
  'USD/CAD': { pipSize: 0.0001, pipValuePerLot: 7.35,  category: 'Major',  placeholder: '1.3600',  exact: false, formula: '$10 ÷ USD/CAD rate (≈1.36)',                    note: 'Approx ~$7.35 (varies with rate)' },
  'USD/CHF': { pipSize: 0.0001, pipValuePerLot: 11.36, category: 'Major',  placeholder: '0.8800',  exact: false, formula: '$10 ÷ USD/CHF rate (≈0.88)',                    note: 'Approx ~$11.36 (varies with rate)'},
  'USD/JPY': { pipSize: 0.01,   pipValuePerLot: 6.71,  category: 'Major',  placeholder: '149.00',  exact: false, formula: '(0.01 × 100,000) ÷ USD/JPY rate (≈149)',        note: 'Approx ~$6.71 (varies with rate)' },
  // ── CROSS PAIRS ─────────────────────────────────────────────────────────
  // All cross-pair pip values are APPROXIMATE — they depend on live USD conversion rate
  'EUR/GBP': { pipSize: 0.0001, pipValuePerLot: 12.65, category: 'Cross',  placeholder: '0.8560',  exact: false, formula: '(0.0001 × 100,000) × GBP/USD rate (≈1.265)',    note: 'Approx ~$12.65 (moves with GBP/USD)' },
  'EUR/JPY': { pipSize: 0.01,   pipValuePerLot: 6.71,  category: 'Cross',  placeholder: '161.50',  exact: false, formula: '(0.01 × 100,000) ÷ USD/JPY rate (≈149)',        note: 'Approx ~$6.71 (moves with USD/JPY)'  },
  'GBP/JPY': { pipSize: 0.01,   pipValuePerLot: 6.71,  category: 'Cross',  placeholder: '188.00',  exact: false, formula: '(0.01 × 100,000) ÷ USD/JPY rate (≈149)',        note: 'Approx ~$6.71 (moves with USD/JPY)'  },
  'EUR/CHF': { pipSize: 0.0001, pipValuePerLot: 11.36, category: 'Cross',  placeholder: '0.9450',  exact: false, formula: '(0.0001 × 100,000) × USD/CHF rate (≈0.88)',     note: 'Approx ~$11.36 (moves with USD/CHF)' },
  'AUD/JPY': { pipSize: 0.01,   pipValuePerLot: 6.71,  category: 'Cross',  placeholder: '97.50',   exact: false, formula: '(0.01 × 100,000) ÷ USD/JPY rate (≈149)',        note: 'Approx ~$6.71 (moves with USD/JPY)'  },
  'GBP/AUD': { pipSize: 0.0001, pipValuePerLot: 6.25,  category: 'Cross',  placeholder: '1.9200',  exact: false, formula: '(0.0001 × 100,000) ÷ GBP/USD × AUD/USD',       note: 'Approx ~$6.25 (varies with both rates)'},
  'CAD/JPY': { pipSize: 0.01,   pipValuePerLot: 6.71,  category: 'Cross',  placeholder: '110.50',  exact: false, formula: '(0.01 × 100,000) ÷ USD/JPY rate (≈149)',        note: 'Approx ~$6.71 (moves with USD/JPY)'  },
  'NZD/JPY': { pipSize: 0.01,   pipValuePerLot: 6.71,  category: 'Cross',  placeholder: '91.00',   exact: false, formula: '(0.01 × 100,000) ÷ USD/JPY rate (≈149)',        note: 'Approx ~$6.71 (moves with USD/JPY)'  },
  'CHF/JPY': { pipSize: 0.01,   pipValuePerLot: 6.71,  category: 'Cross',  placeholder: '168.50',  exact: false, formula: '(0.01 × 100,000) ÷ USD/JPY rate (≈149)',        note: 'Approx ~$6.71 (moves with USD/JPY)'  },
  // ── METALS ───────────────────────────────────────────────────────────────
  // Highly broker-dependent — contract sizes vary widely. Values shown are common retail defaults.
  'XAU/USD': { pipSize: 0.01,   pipValuePerLot: 10,    category: 'Metal',  placeholder: '2320.00', exact: false, formula: '0.01 × 100oz contract = $1/pip per lot (broker varies)', note: 'Broker-dependent. Verify your contract size.' },
  'XAG/USD': { pipSize: 0.001,  pipValuePerLot: 50,    category: 'Metal',  placeholder: '27.50',   exact: false, formula: '5000oz std contract — varies by broker',           note: 'Broker-dependent. Verify your contract size.'  },
  // ── INDICES ──────────────────────────────────────────────────────────────
  // Index pip values are fully broker-dependent — contract sizes are NOT standardised
  'US30':    { pipSize: 1,      pipValuePerLot: 1,     category: 'Index',  placeholder: '38500',   exact: false, formula: 'Broker-dependent (commonly $1/pt per 1 lot)',      note: 'Verify with your broker — varies significantly' },
  'NAS100':  { pipSize: 0.1,    pipValuePerLot: 1,     category: 'Index',  placeholder: '17800',   exact: false, formula: 'Broker-dependent (commonly $1/pt per 1 lot)',      note: 'Verify with your broker — varies significantly' },
  'SP500':   { pipSize: 0.1,    pipValuePerLot: 1,     category: 'Index',  placeholder: '5200',    exact: false, formula: 'Broker-dependent (commonly $1/pt per 0.1 lot)',    note: 'Verify with your broker — varies significantly' },
  'GER40':   { pipSize: 1,      pipValuePerLot: 1,     category: 'Index',  placeholder: '18200',   exact: false, formula: 'Broker-dependent (€1/pt, convert to USD)',         note: 'Verify with your broker — EUR contract'        },
  'UK100':   { pipSize: 1,      pipValuePerLot: 1,     category: 'Index',  placeholder: '8100',    exact: false, formula: 'Broker-dependent (GBP contract)',                  note: 'Verify with your broker — GBP contract'        },
  // ── CRYPTO ───────────────────────────────────────────────────────────────
  // Crypto contract sizes vary massively by broker — these are illustrative only
  'BTC/USD': { pipSize: 1,      pipValuePerLot: 1,     category: 'Crypto', placeholder: '62000',   exact: false, formula: 'Broker-dependent — contract size varies widely',   note: 'Highly broker-dependent. Verify contract.' },
  'ETH/USD': { pipSize: 0.1,    pipValuePerLot: 1,     category: 'Crypto', placeholder: '3400',    exact: false, formula: 'Broker-dependent — contract size varies widely',   note: 'Highly broker-dependent. Verify contract.' },
};

const CATEGORIES = ['Major','Cross','Metal','Index','Crypto'];
const CAT_COLOR = { Major:'#7c5cbf', Cross:'#007aff', Metal:'#ff9500', Index:'#34c759', Crypto:'#ff6b6b' };


const LOAD_KEY = 'ef_risk_settings';
const loadS = () => { try { return JSON.parse(localStorage.getItem(LOAD_KEY)) || {}; } catch { return {}; } };
const saveS = (s) => localStorage.setItem(LOAD_KEY, JSON.stringify(s));

function Section({ title, icon: Icon, children }) {
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--purple-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={15} color="var(--purple)" />
        </div>
        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function ResultBox({ items }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: 10, marginTop: 14 }}>
      {items.map(([label, value, color, sub]) => (
        <div key={label} style={{ background: 'rgba(124,92,191,0.05)', borderRadius: 10, padding: '14px', textAlign: 'center', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6, letterSpacing: '0.02em' }}>{label}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: color || 'var(--text-primary)', letterSpacing: '-0.03em' }}>{value}</div>
          {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{sub}</div>}
        </div>
      ))}
    </div>
  );
}

export default function RiskManagement() {
  const [account, setAccount] = useState(loadS().account || { balance:'', currency:'USD', riskPercent:'1', maxDailyLoss:'3', maxWeeklyLoss:'6', maxTrades:'5' });
  const [calc, setCalc] = useState({ entry:'', sl:'', pair:'EUR/USD', pipValue: PAIR_PRESETS['EUR/USD'].pipValuePerLot.toString(), accountSize: '' });
  const [lotResult, setLotResult] = useState(null);
  const [rr, setRr] = useState({ entry:'', sl:'', tp:'', direction:'LONG' });
  const [rrResult, setRrResult] = useState(null);
  const [dd, setDd] = useState(loadS().drawdown || { startBalance:'', currentBalance:'', peakBalance:'' });
  const [rules, setRules] = useState(loadS().rules || [
    {id:'1',text:'Never risk more than 1% per trade',active:true},
    {id:'2',text:'Stop trading after 3% daily loss',active:true},
    {id:'3',text:'No trading 15min before/after high-impact news',active:true},
    {id:'4',text:'Wait for higher TF alignment before entry',active:false},
    {id:'5',text:'Take partials at 1:1 RR minimum',active:true},
  ]);
  const [newRule, setNewRule] = useState('');
  const [kelly, setKelly] = useState({ winRate:'', avgWin:'', avgLoss:'' });
  const [kellyResult, setKellyResult] = useState(null);

  useEffect(() => { saveS({ account, drawdown: dd, rules }); }, [account, dd, rules]);

  const setAcc = (k,v) => setAccount(a => ({...a,[k]:v}));

  const calcLot = () => {
    const bal = parseFloat(calc.accountSize) || parseFloat(account.balance);
    const risk = parseFloat(account.riskPercent);
    const entry = parseFloat(calc.entry), sl = parseFloat(calc.sl), pv = parseFloat(calc.pipValue);
    const preset = PAIR_PRESETS[calc.pair];
    if (!bal||!risk||!entry||!sl||!pv) return setLotResult({error:'Set account balance in Account Settings (or fill override below)'});
    const riskAmt = (bal * risk) / 100;
    const pipSize = preset ? preset.pipSize : 0.0001;
    const pips = Math.abs(entry - sl) / pipSize;
    if (pips === 0) return setLotResult({error:'Entry and SL cannot be equal'});
    const lots = riskAmt / (pips * pv);
    setLotResult({
      riskAmt: riskAmt.toFixed(2),
      pips: pips.toFixed(1),
      lots: lots.toFixed(4),
      miniLots: (lots * 10).toFixed(3),
      microLots: (lots * 100).toFixed(2),
      units: Math.round(lots * 100000).toLocaleString(),
    });
  };

  const calcRR = () => {
    const e=parseFloat(rr.entry),s=parseFloat(rr.sl),t=parseFloat(rr.tp);
    if (!e||!s||!t) return setRrResult({error:'Fill all fields'});
    const risk=Math.abs(e-s), reward=Math.abs(t-e), ratio=reward/risk;
    const be=(1/(1+ratio)*100).toFixed(1);
    setRrResult({ risk:risk.toFixed(5), reward:reward.toFixed(5), ratio:ratio.toFixed(2), be });
  };

  const calcKelly = () => {
    const w=parseFloat(kelly.winRate)/100, aw=parseFloat(kelly.avgWin), al=parseFloat(kelly.avgLoss);
    if (!w||!aw||!al) return setKellyResult({error:'Fill all fields'});
    const k=((w*aw-(1-w)*al)/aw)*100;
    const ev=(w*aw-(1-w)*al).toFixed(2);
    setKellyResult({ kelly:k.toFixed(2), half:(k/2).toFixed(2), ev, pos:parseFloat(ev)>0 });
  };

  const ddCalc = (() => {
    const cur=parseFloat(dd.currentBalance), peak=parseFloat(dd.peakBalance)||parseFloat(dd.startBalance);
    if (!cur||!peak) return null;
    const fromPeak=((peak-cur)/peak*100).toFixed(2), needed=peak>cur?((peak/cur-1)*100).toFixed(2):'0.00';
    return { fromPeak, needed, ok:cur>=peak };
  })();

  const riskAmt = account.balance&&account.riskPercent ? ((parseFloat(account.balance)*parseFloat(account.riskPercent))/100).toFixed(2) : null;
  const dailyAmt = account.balance&&account.maxDailyLoss ? ((parseFloat(account.balance)*parseFloat(account.maxDailyLoss))/100).toFixed(2) : null;
  const weeklyAmt = account.balance&&account.maxWeeklyLoss ? ((parseFloat(account.balance)*parseFloat(account.maxWeeklyLoss))/100).toFixed(2) : null;

  return (
    <div className="page-wrap">
      <h1 className="page-title">Risk Management</h1>
      <p className="page-sub">Position sizing · guardrails · drawdown tracking · trading rules</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

        {/* Account + Summary */}
        <Section title="Account Settings" icon={DollarSign}>
          <div className="grid-2">
            <div className="form-group"><label>Account Balance</label><input type="number" placeholder="10000" value={account.balance} onChange={e=>setAcc('balance',e.target.value)}/></div>
            <div className="form-group"><label>Currency</label><select value={account.currency} onChange={e=>setAcc('currency',e.target.value)}>{['USD','EUR','GBP','JPY','AUD','CAD'].map(c=><option key={c}>{c}</option>)}</select></div>
            <div className="form-group"><label>Risk Per Trade %</label><input type="number" step="0.1" placeholder="1" value={account.riskPercent} onChange={e=>setAcc('riskPercent',e.target.value)}/></div>
            <div className="form-group"><label>Max Daily Loss %</label><input type="number" step="0.1" placeholder="3" value={account.maxDailyLoss} onChange={e=>setAcc('maxDailyLoss',e.target.value)}/></div>
            <div className="form-group"><label>Max Weekly Loss %</label><input type="number" step="0.1" placeholder="6" value={account.maxWeeklyLoss} onChange={e=>setAcc('maxWeeklyLoss',e.target.value)}/></div>
            <div className="form-group"><label>Max Trades/Day</label><input type="number" placeholder="5" value={account.maxTrades} onChange={e=>setAcc('maxTrades',e.target.value)}/></div>
          </div>
          {account.balance && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 6 }}>
              {[[`Risk/Trade`, riskAmt ? `${account.currency} ${riskAmt}` : '—', 'var(--purple)'],
                ['Max Daily', dailyAmt ? `${account.currency} ${dailyAmt}` : '—', 'var(--red)'],
                ['Max Weekly', weeklyAmt ? `${account.currency} ${weeklyAmt}` : '—', 'var(--red)']].map(([l,v,c])=>(
                <div key={l} style={{ background: c+'10', borderRadius: 10, padding: '12px', textAlign: 'center', border: `1px solid ${c}25` }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{l}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: c }}>{v}</div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Rules */}
        <Section title="Trading Rules" icon={ShieldAlert}>
          <div style={{ marginBottom: 12 }}>
            {rules.map(rule => (
              <div key={rule.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <button onClick={() => setRules(rules.map(r=>r.id===rule.id?{...r,active:!r.active}:r))} style={{ width: 20, height: 20, borderRadius: 5, flexShrink: 0, background: rule.active ? 'var(--purple-btn)' : 'transparent', border: `1.5px solid ${rule.active ? 'var(--purple)' : 'var(--border-strong)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                  {rule.active && <span style={{ color: '#fff', fontSize: 11 }}>✓</span>}
                </button>
                <span style={{ flex: 1, fontSize: 13, color: rule.active ? 'var(--text-primary)' : 'var(--text-muted)', textDecoration: rule.active ? 'none' : 'line-through' }}>{rule.text}</span>
                <button onClick={() => setRules(rules.filter(r=>r.id!==rule.id))} style={{ background: 'none', color: 'var(--text-muted)', fontSize: 16 }}>×</button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input placeholder="Add new rule..." value={newRule} onChange={e=>setNewRule(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&newRule.trim()){setRules([...rules,{id:Date.now().toString(),text:newRule.trim(),active:true}]);setNewRule('');}}} />
            <button className="btn-primary btn-sm" onClick={()=>{if(newRule.trim()){setRules([...rules,{id:Date.now().toString(),text:newRule.trim(),active:true}]);setNewRule('');}}} style={{ whiteSpace:'nowrap' }}>+ Add</button>
          </div>
          <div style={{ marginTop: 12, padding: '10px 13px', background: 'var(--purple-dim)', borderRadius: 10, fontSize: 12, color: 'var(--purple)', fontWeight: 500 }}>
            {rules.filter(r=>r.active).length}/{rules.length} rules active
          </div>
        </Section>

        {/* Lot Size Calculator */}
        <Section title="Position Size Calculator" icon={Calculator}>
          {/* Pair selector grouped by category */}
          <div className="form-group">
            <label>Select Pair — pip value auto-fills</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {CATEGORIES.map(cat => (
                <div key={cat} style={{ width: '100%' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: CAT_COLOR[cat], letterSpacing: '0.05em', marginBottom: 5, marginTop: 4 }}>{cat.toUpperCase()}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {Object.entries(PAIR_PRESETS).filter(([,v]) => v.category === cat).map(([pair, preset]) => (
                      <button key={pair} onClick={() => setCalc(c => ({ ...c, pair, pipValue: preset.pipValuePerLot.toString() }))}
                        style={{
                          padding: '5px 11px', borderRadius: 100, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                          background: calc.pair === pair ? CAT_COLOR[cat] : 'rgba(255,255,255,0.65)',
                          color: calc.pair === pair ? '#fff' : 'var(--text-secondary)',
                          border: `1.5px solid ${calc.pair === pair ? CAT_COLOR[cat] : 'var(--border)'}`,
                          backdropFilter: 'blur(8px)',
                          boxShadow: calc.pair === pair ? `0 2px 10px ${CAT_COLOR[cat]}40` : 'none',
                          transition: 'all 0.15s',
                        }}>
                        {pair}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected pair info */}
          {calc.pair && PAIR_PRESETS[calc.pair] && (() => {
            const p = PAIR_PRESETS[calc.pair];
            return (
              <div style={{ borderRadius: 12, marginBottom: 14, overflow: 'hidden', border: `1px solid ${p.exact ? 'rgba(52,199,89,0.25)' : 'rgba(255,149,0,0.25)'}` }}>
                {/* Top row: pair + accuracy badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: p.exact ? 'rgba(52,199,89,0.06)' : 'rgba(255,149,0,0.06)', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--purple)', letterSpacing: '-0.02em' }}>{calc.pair}</span>
                  {p.exact ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 100, background: 'rgba(52,199,89,0.12)', color: 'var(--green)', fontSize: 11, fontWeight: 700, border: '1px solid rgba(52,199,89,0.25)' }}>
                      ✓ EXACT VALUE — mathematically fixed
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 100, background: 'rgba(255,149,0,0.1)', color: 'var(--orange)', fontSize: 11, fontWeight: 700, border: '1px solid rgba(255,149,0,0.25)' }}>
                      ≈ APPROXIMATE — changes with live exchange rates
                    </span>
                  )}
                  <span style={{ marginLeft: 'auto', fontSize: 12, color: p.exact ? 'var(--green)' : 'var(--orange)', fontWeight: 700 }}>
                    ${p.pipValuePerLot} / std lot
                  </span>
                </div>
                {/* Detail row */}
                <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.5)', display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>PIP SIZE</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{p.pipSize}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>HOW IT'S CALCULATED</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{p.formula}</div>
                  </div>
                </div>
                {/* Warning for non-exact */}
                {!p.exact && (
                  <div style={{ padding: '8px 14px', background: 'rgba(255,149,0,0.05)', borderTop: '1px solid rgba(255,149,0,0.15)', fontSize: 11, color: '#b36a00', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>⚠</span>
                    <span>{p.note} — <strong>always verify the exact pip value on your broker's trade ticket before placing a trade.</strong></span>
                  </div>
                )}
              </div>
            );
          })()}

          <div className="grid-2" style={{ marginBottom: 12 }}>
            <div className="form-group">
              <label>Entry Price</label>
              <input type="number" step="any" placeholder={PAIR_PRESETS[calc.pair]?.placeholder || '1.08500'} value={calc.entry} onChange={e=>setCalc(c=>({...c,entry:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label>Stop Loss Price</label>
              <input type="number" step="any" placeholder="e.g. 1.08200" value={calc.sl} onChange={e=>setCalc(c=>({...c,sl:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label>Pip Value $ / Std Lot <span style={{fontWeight:400,color:'var(--text-muted)'}}>(auto-filled, editable)</span></label>
              <input type="number" step="any" value={calc.pipValue} onChange={e=>setCalc(c=>({...c,pipValue:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label>Account Balance Override <span style={{fontWeight:400,color:'var(--text-muted)'}}>(optional)</span></label>
              <input type="number" placeholder={account.balance || 'Uses Account Settings'} value={calc.accountSize} onChange={e=>setCalc(c=>({...c,accountSize:e.target.value}))}/>
            </div>
          </div>

          <button className="btn-primary" onClick={calcLot} style={{ width: '100%', padding: 13, fontSize: 14 }}>
            Calculate Lot Size for {calc.pair || '—'}
          </button>

          {lotResult && (
            lotResult.error
              ? <div style={{ color: 'var(--red)', fontSize: 13, marginTop: 10, padding: '10px 14px', background: 'var(--red-dim)', borderRadius: 10 }}>⚠ {lotResult.error}</div>
              : <div style={{ marginTop: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                    {[
                      ['Risk Amount', `${account.currency} ${lotResult.riskAmt}`, 'var(--purple)', 'Based on your risk %'],
                      ['Stop Distance', `${lotResult.pips} pips`, 'var(--text-primary)', `Entry to SL in pips`],
                    ].map(([l,v,c,sub]) => (
                      <div key={l} style={{ background: 'rgba(124,92,191,0.05)', borderRadius: 12, padding: '14px 16px', border: '1px solid var(--border)' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 5 }}>{l}</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: c, letterSpacing: '-0.03em' }}>{v}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{sub}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: 'linear-gradient(135deg, rgba(52,199,89,0.08), rgba(124,92,191,0.06))', border: '1px solid rgba(52,199,89,0.2)', borderRadius: 12, padding: '16px' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>LOT SIZE BREAKDOWN</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                      {[
                        ['Standard Lots', lotResult.lots, '100,000 units'],
                        ['Mini Lots', lotResult.miniLots, '10,000 units'],
                        ['Micro Lots', lotResult.microLots, '1,000 units'],
                        ['Total Units', lotResult.units, 'raw units'],
                      ].map(([l,v,sub]) => (
                        <div key={l} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.7)', borderRadius: 10, padding: '12px 8px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>{l}</div>
                          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--green)', letterSpacing: '-0.03em' }}>{v}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{sub}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ marginTop: 10, borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(0,122,255,0.2)' }}>
                    <div style={{ padding: '10px 13px', background: 'rgba(0,122,255,0.06)', fontSize: 12, color: 'var(--blue)', lineHeight: 1.6 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>ⓘ Accuracy Notes</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, color: 'var(--text-secondary)' }}>
                        <div><span style={{ color: 'var(--green)', fontWeight: 700 }}>✓ Exact</span> — EUR/USD, GBP/USD, AUD/USD, NZD/USD are always exactly $10/pip (USD quote currency, fixed math)</div>
                        <div><span style={{ color: 'var(--orange)', fontWeight: 700 }}>≈ Approximate</span> — USD/JPY, USD/CAD, all cross pairs, metals, indices and crypto change with live rates</div>
                        <div><span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Best practice:</span> Check your broker's calculator or trade ticket for the live pip value before trading</div>
                      </div>
                    </div>
                  </div>
                </div>
          )}
        </Section>

        {/* R:R Calculator */}
        <Section title="Risk:Reward Calculator" icon={Target}>
          <div className="form-group"><label>Direction</label>
            <select value={rr.direction} onChange={e=>setRr(r=>({...r,direction:e.target.value}))}><option>LONG</option><option>SHORT</option></select>
          </div>
          <div className="grid-3" style={{ marginBottom: 12 }}>
            <div className="form-group"><label>Entry</label><input type="number" step="any" placeholder="1.0850" value={rr.entry} onChange={e=>setRr(r=>({...r,entry:e.target.value}))}/></div>
            <div className="form-group"><label>Stop Loss</label><input type="number" step="any" placeholder="1.0820" value={rr.sl} onChange={e=>setRr(r=>({...r,sl:e.target.value}))}/></div>
            <div className="form-group"><label>Take Profit</label><input type="number" step="any" placeholder="1.0920" value={rr.tp} onChange={e=>setRr(r=>({...r,tp:e.target.value}))}/></div>
          </div>
          <button className="btn-primary" onClick={calcRR} style={{ width: '100%' }}>Calculate R:R</button>
          {rrResult && (
            rrResult.error
              ? <div style={{ color: 'var(--red)', fontSize: 13, marginTop: 10, padding: '8px 12px', background: 'var(--red-dim)', borderRadius: 8 }}>⚠ {rrResult.error}</div>
              : <>
                  <div style={{ textAlign: 'center', margin: '16px 0 8px' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Risk : Reward</div>
                    <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-0.04em', color: parseFloat(rrResult.ratio)>=2?'var(--green)':parseFloat(rrResult.ratio)>=1?'var(--orange)':'var(--red)' }}>1 : {rrResult.ratio}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{parseFloat(rrResult.ratio)>=2?'✓ Good RR':parseFloat(rrResult.ratio)>=1?'△ Acceptable':'✗ Poor — reconsider'}</div>
                  </div>
                  <ResultBox items={[['Risk',rrResult.risk,'var(--red)'],['Reward',rrResult.reward,'var(--green)'],['Breakeven Win %',rrResult.be+'%','var(--purple)']]} />
                </>
          )}
        </Section>

        {/* Drawdown */}
        <Section title="Drawdown Tracker" icon={TrendingDown}>
          <div className="grid-3" style={{ marginBottom: 12 }}>
            <div className="form-group"><label>Start Balance</label><input type="number" placeholder="10000" value={dd.startBalance} onChange={e=>setDd(d=>({...d,startBalance:e.target.value}))}/></div>
            <div className="form-group"><label>Peak Balance</label><input type="number" placeholder="10500" value={dd.peakBalance} onChange={e=>setDd(d=>({...d,peakBalance:e.target.value}))}/></div>
            <div className="form-group"><label>Current Balance</label><input type="number" placeholder="9800" value={dd.currentBalance} onChange={e=>setDd(d=>({...d,currentBalance:e.target.value}))}/></div>
          </div>
          {ddCalc
            ? <ResultBox items={[['Drawdown from Peak',ddCalc.fromPeak+'%',parseFloat(ddCalc.fromPeak)>5?'var(--red)':'var(--orange)','from peak'],['Recovery Needed',ddCalc.needed+'%',parseFloat(ddCalc.needed)>10?'var(--red)':'var(--green)','to reach peak']]} />
            : <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>Enter balances above to calculate drawdown</div>
          }
        </Section>

        {/* Kelly */}
        <Section title="Kelly Criterion & Expected Value" icon={PercentIcon}>
          <div className="grid-3" style={{ marginBottom: 12 }}>
            <div className="form-group"><label>Win Rate %</label><input type="number" step="any" placeholder="55" value={kelly.winRate} onChange={e=>setKelly(k=>({...k,winRate:e.target.value}))}/></div>
            <div className="form-group"><label>Avg Win ($)</label><input type="number" step="any" placeholder="150" value={kelly.avgWin} onChange={e=>setKelly(k=>({...k,avgWin:e.target.value}))}/></div>
            <div className="form-group"><label>Avg Loss ($)</label><input type="number" step="any" placeholder="100" value={kelly.avgLoss} onChange={e=>setKelly(k=>({...k,avgLoss:e.target.value}))}/></div>
          </div>
          <button className="btn-primary" onClick={calcKelly} style={{ width: '100%' }}>Calculate</button>
          {kellyResult && (
            kellyResult.error
              ? <div style={{ color: 'var(--red)', fontSize: 13, marginTop: 10, padding: '8px 12px', background: 'var(--red-dim)', borderRadius: 8 }}>⚠ {kellyResult.error}</div>
              : <ResultBox items={[['Kelly %',kellyResult.kelly+'%',parseFloat(kellyResult.kelly)>0?'var(--green)':'var(--red)','optimal size'],['Half Kelly',kellyResult.half+'%','var(--purple)','conservative'],['Expected Value','$'+kellyResult.ev,kellyResult.pos?'var(--green)':'var(--red)',kellyResult.pos?'Positive Edge':'No Edge'],['Verdict',kellyResult.pos?'✓ Trade it':'✗ Fix it',kellyResult.pos?'var(--green)':'var(--red)']]} />
          )}
        </Section>

      </div>
    </div>
  );
}
