import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Calendar } from 'lucide-react';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function PnlCalendar({ trades = [] }) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-indexed
  const [selected, setSelected] = useState(null); // selected date string YYYY-MM-DD

  // Build a map: date string -> { pnl, trades[] }
  const dayMap = useMemo(() => {
    const map = {};
    trades.forEach(t => {
      if (!t.date || t.pnl === '' || t.pnl === undefined) return;
      const pnl = parseFloat(t.pnl);
      if (isNaN(pnl)) return;
      if (!map[t.date]) map[t.date] = { pnl: 0, trades: [], wins: 0, losses: 0 };
      map[t.date].pnl += pnl;
      map[t.date].trades.push(t);
      if (pnl >= 0) map[t.date].wins++;
      else map[t.date].losses++;
    });
    // Round pnl
    Object.keys(map).forEach(k => { map[k].pnl = parseFloat(map[k].pnl.toFixed(2)); });
    return map;
  }, [trades]);

  // Monthly stats
  const monthStats = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    const days = Object.entries(dayMap).filter(([d]) => d.startsWith(prefix));
    const totalPnl = days.reduce((a, [, v]) => a + v.pnl, 0);
    const tradingDays = days.length;
    const winDays = days.filter(([, v]) => v.pnl >= 0).length;
    const lossDays = days.filter(([, v]) => v.pnl < 0).length;
    const totalTrades = days.reduce((a, [, v]) => a + v.trades.length, 0);
    const bestDay = days.length ? days.reduce((a, b) => b[1].pnl > a[1].pnl ? b : a, days[0]) : null;
    const worstDay = days.length ? days.reduce((a, b) => b[1].pnl < a[1].pnl ? b : a, days[0]) : null;
    return { totalPnl: parseFloat(totalPnl.toFixed(2)), tradingDays, winDays, lossDays, totalTrades, bestDay, worstDay };
  }, [dayMap, viewMonth, viewYear]);

  // Get max abs pnl for intensity scaling
  const maxAbs = useMemo(() => {
    const vals = Object.values(dayMap).map(v => Math.abs(v.pnl));
    return vals.length ? Math.max(...vals) : 1;
  }, [dayMap]);

  // Calendar grid
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

  const cells = [];
  // Leading empty cells from prev month
  for (let i = 0; i < firstDay; i++) {
    cells.push({ day: prevMonthDays - firstDay + 1 + i, type: 'prev' });
  }
  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const data = dayMap[dateStr] || null;
    const isToday = dateStr === today.toISOString().split('T')[0];
    const isSelected = dateStr === selected;
    cells.push({ day: d, type: 'current', dateStr, data, isToday, isSelected });
  }
  // Trailing cells
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) cells.push({ day: i, type: 'next' });

  const navigate = (dir) => {
    let m = viewMonth + dir, y = viewYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setViewMonth(m); setViewYear(y);
    setSelected(null);
  };

  const getIntensity = (pnl) => {
    if (!pnl || maxAbs === 0) return 0;
    return Math.min(1, Math.abs(pnl) / maxAbs);
  };

  const getCellBg = (data, intensity) => {
    if (!data) return 'transparent';
    if (data.pnl >= 0) return `rgba(52,199,89,${0.08 + intensity * 0.55})`;
    return `rgba(255,59,48,${0.08 + intensity * 0.55})`;
  };

  const getCellBorder = (data, isToday, isSelected) => {
    if (isSelected) return '2px solid var(--purple)';
    if (isToday) return '2px solid var(--purple-lighter)';
    if (!data) return '1px solid transparent';
    if (data.pnl >= 0) return `1px solid rgba(52,199,89,${0.2 + getIntensity(data.pnl) * 0.5})`;
    return `1px solid rgba(255,59,48,${0.2 + getIntensity(data.pnl) * 0.5})`;
  };

  const selectedData = selected ? dayMap[selected] : null;

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '18px 22px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--purple-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Calendar size={15} color="var(--purple)" />
        </div>
        <span style={{ fontWeight: 700, fontSize: 15 }}>P&L Calendar</span>
        <div style={{ flex: 1 }} />

        {/* Monthly total badge */}
        {monthStats.tradingDays > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{MONTHS[viewMonth].slice(0,3)} total:</span>
            <span style={{ fontWeight: 800, fontSize: 15, color: monthStats.totalPnl >= 0 ? 'var(--green)' : 'var(--red)', fontVariantNumeric: 'tabular-nums' }}>
              {monthStats.totalPnl >= 0 ? '+' : ''}{monthStats.totalPnl}
            </span>
          </div>
        )}

        {/* Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button onClick={() => navigate(-1)} style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid var(--border)', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(8px)' }}>
            <ChevronLeft size={14} color="var(--text-secondary)" />
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, minWidth: 130, textAlign: 'center', color: 'var(--text-primary)' }}>
            {MONTHS[viewMonth]} {viewYear}
          </span>
          <button onClick={() => navigate(1)} style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid var(--border)', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(8px)' }}>
            <ChevronRight size={14} color="var(--text-secondary)" />
          </button>
          <button onClick={() => { setViewMonth(today.getMonth()); setViewYear(today.getFullYear()); setSelected(null); }}
            style={{ background: 'var(--purple-dim)', border: '1px solid rgba(124,92,191,0.2)', borderRadius: 8, padding: '5px 10px', fontSize: 11, fontWeight: 600, color: 'var(--purple)', cursor: 'pointer', marginLeft: 4 }}>
            Today
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto' }}>
        {/* Calendar */}
        <div style={{ padding: '14px 16px' }}>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3, marginBottom: 6 }}>
            {DAYS.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, color: d === 'Sun' || d === 'Sat' ? 'var(--text-muted)' : 'var(--text-secondary)', padding: '3px 0' }}>{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
            {cells.map((cell, i) => {
              if (cell.type !== 'current') {
                return (
                  <div key={i} style={{ aspectRatio: '1', padding: '4px', borderRadius: 10, opacity: 0.25 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right', paddingRight: 4 }}>{cell.day}</div>
                  </div>
                );
              }
              const { day, dateStr, data, isToday, isSelected } = cell;
              const intensity = data ? getIntensity(data.pnl) : 0;
              const pnl = data?.pnl;

              return (
                <div key={dateStr} onClick={() => setSelected(isSelected ? null : dateStr)}
                  style={{
                    aspectRatio: '1', padding: '5px 6px', borderRadius: 10, cursor: data ? 'pointer' : 'default',
                    background: getCellBg(data, intensity),
                    border: getCellBorder(data, isToday, isSelected),
                    transition: 'all 0.15s', position: 'relative',
                    boxShadow: isSelected ? '0 0 0 3px rgba(124,92,191,0.2)' : 'none',
                  }}
                  onMouseEnter={e => { if (data) e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}>

                  {/* Day number */}
                  <div style={{ fontSize: 11, fontWeight: isToday ? 800 : data ? 600 : 400, color: isToday ? 'var(--purple)' : data ? 'var(--text-primary)' : 'var(--text-secondary)', textAlign: 'right', lineHeight: 1 }}>
                    {day}
                  </div>

                  {/* P&L value */}
                  {pnl !== undefined && (
                    <div style={{ marginTop: 3, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: pnl >= 0 ? (intensity > 0.5 ? '#1a7a3a' : 'var(--green)') : (intensity > 0.5 ? '#b52020' : 'var(--red)'), lineHeight: 1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {pnl >= 0 ? '+' : ''}{Math.abs(pnl) >= 1000 ? (pnl / 1000).toFixed(1) + 'k' : pnl}
                      </div>
                      {data.trades.length > 1 && (
                        <div style={{ fontSize: 9, color: pnl >= 0 ? 'rgba(52,199,89,0.7)' : 'rgba(255,59,48,0.7)', marginTop: 1 }}>{data.trades.length}t</div>
                      )}
                    </div>
                  )}

                  {/* Trade dot */}
                  {data && (
                    <div style={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 2 }}>
                      {data.wins > 0 && <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--green)', opacity: 0.8 }} />}
                      {data.losses > 0 && <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--red)', opacity: 0.8 }} />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Intensity = P&L size</span>
            <div style={{ display: 'flex', align: 'center', gap: 4, alignItems: 'center' }}>
              {[0.12, 0.3, 0.55, 0.75, 0.9].map((o, i) => (
                <div key={i} style={{ width: 16, height: 16, borderRadius: 4, background: `rgba(52,199,89,${o})` }} />
              ))}
              <span style={{ fontSize: 11, color: 'var(--green)', marginLeft: 4, fontWeight: 600 }}>Profit</span>
            </div>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              {[0.12, 0.3, 0.55, 0.75, 0.9].map((o, i) => (
                <div key={i} style={{ width: 16, height: 16, borderRadius: 4, background: `rgba(255,59,48,${o})` }} />
              ))}
              <span style={{ fontSize: 11, color: 'var(--red)', marginLeft: 4, fontWeight: 600 }}>Loss</span>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Win</span>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--red)' }} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Loss trade</span>
            </div>
          </div>
        </div>

        {/* Right panel — monthly stats + selected day */}
        <div style={{ width: 200, borderLeft: '1px solid var(--border)', padding: '16px 14px', background: 'rgba(248,248,252,0.5)' }}>
          {/* Monthly summary */}
          <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 10, letterSpacing: '0.03em' }}>{MONTHS[viewMonth].toUpperCase()}</div>
            {monthStats.tradingDays === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '10px 0' }}>No trades this month</div>
            ) : (
              <>
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Total P&L</div>
                  <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em', color: monthStats.totalPnl >= 0 ? 'var(--green)' : 'var(--red)', fontVariantNumeric: 'tabular-nums' }}>
                    {monthStats.totalPnl >= 0 ? '+' : ''}{monthStats.totalPnl}
                  </div>
                </div>
                {[
                  ['Trading Days', monthStats.tradingDays],
                  ['Trades', monthStats.totalTrades],
                  ['Win Days', `${monthStats.winDays} / ${monthStats.tradingDays}`],
                  ['Loss Days', monthStats.lossDays],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{v}</span>
                  </div>
                ))}
                {monthStats.bestDay && (
                  <div style={{ marginTop: 8, padding: '7px 10px', background: 'rgba(52,199,89,0.08)', borderRadius: 8, border: '1px solid rgba(52,199,89,0.15)' }}>
                    <div style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 2 }}>BEST DAY</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>+{monthStats.bestDay[1].pnl}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{monthStats.bestDay[0].slice(5)}</div>
                  </div>
                )}
                {monthStats.worstDay && monthStats.worstDay[1].pnl < 0 && (
                  <div style={{ marginTop: 6, padding: '7px 10px', background: 'rgba(255,59,48,0.07)', borderRadius: 8, border: '1px solid rgba(255,59,48,0.15)' }}>
                    <div style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 2 }}>WORST DAY</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--red)' }}>{monthStats.worstDay[1].pnl}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{monthStats.worstDay[0].slice(5)}</div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Selected day detail */}
          {selected && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple)', marginBottom: 8 }}>
                {new Date(selected + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </div>
              {selectedData ? (
                <>
                  <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em', color: selectedData.pnl >= 0 ? 'var(--green)' : 'var(--red)', marginBottom: 8, fontVariantNumeric: 'tabular-nums' }}>
                    {selectedData.pnl >= 0 ? '+' : ''}{selectedData.pnl}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>{selectedData.trades.length} trade{selectedData.trades.length !== 1 ? 's' : ''} · {selectedData.wins}W {selectedData.losses}L</div>
                  {selectedData.trades.map((t, i) => {
                    const p = parseFloat(t.pnl) || 0;
                    return (
                      <div key={i} style={{ padding: '7px 9px', background: p >= 0 ? 'rgba(52,199,89,0.07)' : 'rgba(255,59,48,0.07)', borderRadius: 8, marginBottom: 5, border: `1px solid ${p >= 0 ? 'rgba(52,199,89,0.15)' : 'rgba(255,59,48,0.15)'}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--purple)' }}>{t.pair}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: p >= 0 ? 'var(--green)' : 'var(--red)', fontVariantNumeric: 'tabular-nums' }}>{p >= 0 ? '+' : ''}{t.pnl}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <span className={`tag ${t.direction === 'LONG' ? 'tag-green' : 'tag-red'}`} style={{ fontSize: 9, padding: '1px 6px' }}>{t.direction}</span>
                          <span className="tag tag-blue" style={{ fontSize: 9, padding: '1px 6px' }}>{t.timeframe}</span>
                        </div>
                        {t.notes && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{t.notes}</div>}
                      </div>
                    );
                  })}
                </>
              ) : (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '10px 0' }}>No trades on this day</div>
              )}
            </div>
          )}

          {!selected && (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>Click any day with trades to see details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
