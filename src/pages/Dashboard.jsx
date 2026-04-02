import { useState, useEffect } from 'react';
import { getTrades, calcStats } from '../store';
import { TrendingUp, TrendingDown, Target, Award, BarChart2, Zap, Activity } from 'lucide-react';
import PnlCalendar from '../components/PnlCalendar';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell } from 'recharts';

function StatCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div className="card" style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>{label}</span>
        {Icon && <div style={{ width: 28, height: 28, borderRadius: 8, background: color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} color={color || 'var(--text-secondary)'} strokeWidth={2} />
        </div>}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: color || 'var(--text-primary)', letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(180,170,220,0.3)', borderRadius: 10, padding: '9px 13px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', backdropFilter: 'blur(20px)' }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: v >= 0 ? 'var(--green)' : 'var(--red)' }}>{v >= 0 ? '+' : ''}{typeof v === 'number' ? v.toFixed(2) : v}</div>
    </div>
  );
};

export default function Dashboard() {
  const [trades, setTrades] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    try { setTrades(getTrades()); } catch(e) { console.error(e); }
  }, []);

  const filtered = filter === 'all' ? trades : trades.filter(t => {
    const d = new Date(t.date), now = new Date();
    if (filter === 'week') { const w = new Date(); w.setDate(now.getDate() - 7); return d >= w; }
    if (filter === 'month') { const m = new Date(); m.setDate(now.getDate() - 30); return d >= m; }
    return true;
  });

  const stats = calcStats(filtered);
  const pnl = parseFloat(stats.totalPnl) || 0;

  const equityData = [];
  let running = 0;
  [...filtered].reverse().forEach((t, i) => {
    const p = parseFloat(t.pnl);
    if (!isNaN(p)) { running += p; equityData.push({ name: `T${i+1}`, pnl: running }); }
  });

  const barData = [...filtered].slice(0, 20).reverse().map((t, i) => ({ name: t.pair || `T${i+1}`, pnl: parseFloat(t.pnl) || 0 }));

  const dscore = Math.min(100, Math.max(0, stats.total === 0 ? 0 : Math.round((stats.winRate * 0.6) + (Math.min(parseFloat(stats.profitFactor) || 0, 3) / 3 * 40))));
  const dsColor = dscore >= 70 ? 'var(--green)' : dscore >= 40 ? 'var(--orange)' : 'var(--red)';

  const filters = [['all','All Time'],['week','7 Days'],['month','30 Days']];

  return (
    <div className="page-wrap">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Your trading performance at a glance</p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {filters.map(([k,l]) => (
            <button key={k} onClick={() => setFilter(k)} className={`pill ${filter === k ? 'pill-active' : 'pill-inactive'}`}>{l}</button>
          ))}
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 16 }}>
        <StatCard label="Total P&L" value={`${pnl >= 0 ? '+' : ''}${stats.totalPnl}`} color={pnl >= 0 ? 'var(--green)' : 'var(--red)'} sub={`${stats.total} closed trades`} icon={pnl >= 0 ? TrendingUp : TrendingDown} />
        <StatCard label="Win Rate" value={`${stats.winRate}%`} color={stats.winRate >= 50 ? 'var(--green)' : 'var(--red)'} sub={`${stats.wins}W / ${stats.losses}L`} icon={Target} />
        <StatCard label="Profit Factor" value={stats.profitFactor} color={parseFloat(stats.profitFactor) >= 1.5 ? 'var(--green)' : 'var(--text-primary)'} sub="Gross win / gross loss" icon={BarChart2} />
        <StatCard label="Discipline Score" value={`${dscore}/100`} color={dsColor} sub="Win rate + profit factor" icon={Award} />
      </div>

      <div className="grid-3" style={{ marginBottom: 16 }}>
        <StatCard label="Avg Win" value={`+${stats.avgWin}`} color="var(--green)" icon={Zap} />
        <StatCard label="Avg Loss" value={`-${stats.avgLoss}`} color="var(--red)" />
        <StatCard label="Best / Worst" value={`+${stats.bestTrade}`} color="var(--green)" sub={`Worst: ${stats.worstTrade}`} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14, marginBottom: 16 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={16} color="var(--purple)" />
              <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>Equity Curve</span>
            </div>
            <span className={`tag ${pnl >= 0 ? 'tag-green' : 'tag-red'}`}>{pnl >= 0 ? '+' : ''}{stats.totalPnl}</span>
          </div>
          {equityData.length > 1 ? (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={equityData}>
                <defs>
                  <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={pnl >= 0 ? '#34c759' : '#ff3b30'} stopOpacity={0.18}/>
                    <stop offset="95%" stopColor={pnl >= 0 ? '#34c759' : '#ff3b30'} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(180,170,220,0.15)" strokeDasharray="4 4" />
                <XAxis dataKey="name" stroke="#aeaeb2" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#aeaeb2" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<TT />} />
                <Area type="monotone" dataKey="pnl" stroke={pnl >= 0 ? 'var(--green)' : 'var(--red)'} strokeWidth={2.5} fill="url(#eg)" dot={false} activeDot={{ r: 5, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 210, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: 8 }}>
              <BarChart2 size={32} opacity={0.25} />
              <span style={{ fontSize: 13 }}>Add 2+ trades to see your equity curve</span>
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>P&L per Trade</div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={barData}>
                <CartesianGrid stroke="rgba(180,170,220,0.15)" strokeDasharray="4 4" />
                <XAxis dataKey="name" stroke="#aeaeb2" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#aeaeb2" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<TT />} />
                <Bar dataKey="pnl" radius={[4,4,0,0]}>
                  {barData.map((e, i) => <Cell key={i} fill={e.pnl >= 0 ? 'var(--green)' : 'var(--red)'} opacity={0.75} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>Recent Trades</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>· {Math.min(filtered.length, 10)} shown</span>
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            No trades yet — go to Journal to log your first trade
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'rgba(124,92,191,0.04)' }}>
                  {['Date','Pair','Dir','TF','P&L','Emotion','Notes'].map(h => (
                    <th key={h} style={{ padding: '9px 16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0,10).map(t => {
                  const p = parseFloat(t.pnl) || 0;
                  return (
                    <tr key={t.id} style={{ borderTop: '1px solid var(--border)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,92,191,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '11px 16px', color: 'var(--text-secondary)', fontSize: 12 }}>{t.date}</td>
                      <td style={{ padding: '11px 16px', fontWeight: 700, color: 'var(--purple)' }}>{t.pair || '—'}</td>
                      <td style={{ padding: '11px 16px' }}><span className={`tag ${t.direction === 'LONG' ? 'tag-green' : 'tag-red'}`}>{t.direction}</span></td>
                      <td style={{ padding: '11px 16px' }}><span className="tag tag-blue">{t.timeframe}</span></td>
                      <td style={{ padding: '11px 16px', fontWeight: 700, color: p >= 0 ? 'var(--green)' : 'var(--red)', fontVariantNumeric: 'tabular-nums' }}>{p >= 0 ? '+' : ''}{t.pnl}</td>
                      <td style={{ padding: '11px 16px', color: 'var(--text-secondary)' }}>{t.emotion || '—'}</td>
                      <td style={{ padding: '11px 16px', color: 'var(--text-muted)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.notes || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* P&L Calendar */}
      <div style={{ marginTop: 16 }}>
        <PnlCalendar trades={trades} />
      </div>
    </div>
  );
}
