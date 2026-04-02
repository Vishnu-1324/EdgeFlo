import { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCw, Globe, Info } from 'lucide-react';

// NOTE: This is MOCK/DEMO data. For real data, integrate:
// - ForexFactory API (unofficial scraping)
// - Investing.com calendar
// - TradingEconomics API (paid)
// - FXSTREET economic calendar
const generateNews = () => {
  const fmt = (d) => d.toISOString().split('T')[0];
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  return [
    { id: 1, date: fmt(yesterday), time: '12:30', currency: 'USD', impact: 'High', event: 'Non-Farm Payrolls', actual: '206K', forecast: '190K', previous: '175K', outcome: 'beat' },
    { id: 2, date: fmt(yesterday), time: '14:00', currency: 'USD', impact: 'High', event: 'ISM Manufacturing PMI', actual: '48.7', forecast: '49.0', previous: '48.5', outcome: 'miss' },
    { id: 3, date: fmt(yesterday), time: '09:00', currency: 'EUR', impact: 'Medium', event: 'German CPI m/m', actual: '0.4%', forecast: '0.3%', previous: '0.2%', outcome: 'beat' },
    { id: 4, date: fmt(today), time: '08:30', currency: 'GBP', impact: 'High', event: 'CPI y/y', actual: null, forecast: '2.8%', previous: '3.2%', outcome: null },
    { id: 5, date: fmt(today), time: '10:00', currency: 'EUR', impact: 'Medium', event: 'ECB President Speech', actual: null, forecast: null, previous: null, outcome: null },
    { id: 6, date: fmt(today), time: '14:30', currency: 'USD', impact: 'High', event: 'Core PCE Price Index m/m', actual: null, forecast: '0.3%', previous: '0.3%', outcome: null },
    { id: 7, date: fmt(today), time: '15:00', currency: 'USD', impact: 'Medium', event: 'CB Consumer Confidence', actual: null, forecast: '103.5', previous: '104.7', outcome: null },
    { id: 8, date: fmt(today), time: '18:00', currency: 'USD', impact: 'High', event: 'FOMC Member Speech', actual: null, forecast: null, previous: null, outcome: null },
    { id: 9, date: fmt(tomorrow), time: '00:30', currency: 'AUD', impact: 'High', event: 'Cash Rate Decision', actual: null, forecast: '4.35%', previous: '4.35%', outcome: null },
    { id: 10, date: fmt(tomorrow), time: '09:00', currency: 'EUR', impact: 'High', event: 'German Ifo Business Climate', actual: null, forecast: '87.5', previous: '87.3', outcome: null },
    { id: 11, date: fmt(tomorrow), time: '13:30', currency: 'CAD', impact: 'High', event: 'Employment Change', actual: null, forecast: '20.0K', previous: '14.5K', outcome: null },
    { id: 12, date: fmt(tomorrow), time: '15:00', currency: 'USD', impact: 'High', event: 'FOMC Meeting Minutes', actual: null, forecast: null, previous: null, outcome: null },
  ];
};

const FLAG = { USD:'🇺🇸',EUR:'🇪🇺',GBP:'🇬🇧',JPY:'🇯🇵',AUD:'🇦🇺',CAD:'🇨🇦',NZD:'🇳🇿',CHF:'🇨🇭' };

export default function News() {
  const [news, setNews] = useState([]);
  const [filter, setFilter] = useState('today');
  const [currFilter, setCurrFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const reload = () => { setLoading(true); setTimeout(() => { setNews(generateNews()); setLoading(false); }, 400); };
  useEffect(() => { reload(); }, []);

  const filtered = news.filter(n => {
    if (filter === 'today' && n.date !== today) return false;
    if (filter === 'tomorrow' && n.date !== tomorrowStr) return false;
    if (filter === 'high' && n.impact !== 'High') return false;
    if (currFilter !== 'all' && n.currency !== currFilter) return false;
    return true;
  });

  const grouped = {};
  filtered.forEach(n => { if (!grouped[n.date]) grouped[n.date] = []; grouped[n.date].push(n); });

  const dateLabel = (d) => {
    if (d === today) return 'Today';
    if (d === yesterdayStr) return 'Yesterday';
    if (d === tomorrowStr) return 'Tomorrow';
    return new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  const impactConfig = {
    High: { color: 'var(--red)', bg: 'var(--red-dim)', dot: '●' },
    Medium: { color: 'var(--orange)', bg: 'var(--orange-dim)', dot: '◑' },
    Low: { color: 'var(--text-muted)', bg: 'rgba(110,110,115,0.06)', dot: '○' },
  };

  return (
    <div className="page-wrap">
      <h1 className="page-title">Economic Calendar</h1>
      <p className="page-sub">Market-moving events · Track high-impact news for your pairs</p>

      {/* Mock data notice */}
      <div style={{ background: 'rgba(0,122,255,0.07)', border: '1px solid rgba(0,122,255,0.2)', borderRadius: 12, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <Info size={15} color="var(--blue)" style={{ flexShrink: 0, marginTop: 1 }} />
        <div style={{ fontSize: 13, color: 'var(--blue)' }}>
          <strong>Demo data</strong> — This calendar shows sample events for UI preview. For live economic data, connect a real API such as <strong>ForexFactory</strong>, <strong>TradingEconomics</strong>, or <strong>Investing.com</strong>. See README for integration guide.
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['all','All'],['today','Today'],['tomorrow','Tomorrow'],['high','High Impact']].map(([k,l]) => (
            <button key={k} onClick={() => setFilter(k)} className={`pill ${filter === k ? 'pill-active' : 'pill-inactive'}`} style={{ padding: '6px 14px' }}>{l}</button>
          ))}
        </div>
        <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
        <div style={{ display: 'flex', gap: 5 }}>
          {['all','USD','EUR','GBP','AUD','JPY'].map(c => (
            <button key={c} onClick={() => setCurrFilter(c)} style={{ padding: '5px 12px', borderRadius: 100, fontSize: 12, fontWeight: 500, background: currFilter === c ? 'var(--purple-dim)' : 'rgba(255,255,255,0.6)', color: currFilter === c ? 'var(--purple)' : 'var(--text-secondary)', border: `1px solid ${currFilter === c ? 'rgba(124,92,191,0.3)' : 'var(--border)'}`, backdropFilter: 'blur(8px)', cursor: 'pointer' }}>
              {c === 'all' ? 'All' : (FLAG[c] || '') + ' ' + c}
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={reload} style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '7px 14px', borderRadius: 100, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, backdropFilter: 'blur(8px)', cursor: 'pointer' }}>
          <RefreshCw size={12} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
        </button>
      </div>

      {Object.entries(grouped).sort().map(([date, items]) => (
        <div key={date} style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{dateLabel(date)}</h2>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{date}</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            {items.filter(i => i.impact === 'High').length > 0 && (
              <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={11} /> {items.filter(i => i.impact === 'High').length} high-impact
              </span>
            )}
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'rgba(124,92,191,0.04)' }}>
                  {['Time','Currency','Impact','Event','Actual','Forecast','Previous'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.sort((a,b) => a.time.localeCompare(b.time)).map(n => {
                  const ic = impactConfig[n.impact];
                  return (
                    <tr key={n.id} style={{ borderTop: '1px solid var(--border)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,92,191,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '13px 16px', color: 'var(--text-secondary)', fontSize: 12 }}>{n.time}</td>
                      <td style={{ padding: '13px 16px', fontWeight: 700, color: 'var(--purple)' }}>{FLAG[n.currency]} {n.currency}</td>
                      <td style={{ padding: '13px 16px' }}>
                        <span style={{ display:'inline-flex',alignItems:'center',gap:5,padding:'3px 10px',borderRadius:100,fontSize:11,fontWeight:600,background:ic.bg,color:ic.color }}>{ic.dot} {n.impact}</span>
                      </td>
                      <td style={{ padding: '13px 16px', fontWeight: 500 }}>{n.event}</td>
                      <td style={{ padding: '13px 16px', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: n.outcome === 'beat' ? 'var(--green)' : n.outcome === 'miss' ? 'var(--red)' : 'var(--text-muted)' }}>
                        {n.actual ? `${n.actual} ${n.outcome === 'beat' ? '▲' : n.outcome === 'miss' ? '▼' : ''}` : '—'}
                      </td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{n.forecast || '—'}</td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{n.previous || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {Object.keys(grouped).length === 0 && !loading && (
        <div className="card" style={{ textAlign: 'center', padding: '52px', color: 'var(--text-muted)' }}>
          <Globe size={32} style={{ marginBottom: 12, opacity: 0.3 }} />
          <div style={{ fontSize: 14 }}>No events match the current filter</div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
