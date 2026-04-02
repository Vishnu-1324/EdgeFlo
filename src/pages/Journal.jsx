import { useState, useEffect, useRef } from 'react';
import { getTrades, addTrade, deleteTrade, updateTrade } from '../store';
import { Plus, Trash2, ImagePlus, X, ChevronDown, ChevronUp, Edit3, Layers } from 'lucide-react';

const PAIRS = ['EUR/USD','GBP/USD','USD/JPY','USD/CHF','AUD/USD','USD/CAD','NZD/USD','EUR/GBP','EUR/JPY','GBP/JPY','XAU/USD','US30','NAS100','SP500'];
const EMOTIONS = ['Calm','Confident','Anxious','FOMO','Greedy','Revenge','Bored','Disciplined','Frustrated','Excited'];
const TIMEFRAMES = ['M1','M5','M15','M30','H1','H4','D1','W1'];
const SETUPS = ['Breakout','Pullback','Reversal','Range','S/R Bounce','Trend Following','News Trade','ICT','Scalp','Swing'];

// Image slot component
function ImageSlot({ label, sublabel, image, onAdd, onRemove }) {
  const ref = useRef();
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>{sublabel}</div>
      {image ? (
        <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)', background: '#f5f5f7' }}>
          <img src={image.url} alt={label} style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }} />
          <div style={{ padding: '5px 8px', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <input value={image.label} onChange={e => onAdd({ ...image, label: e.target.value })}
              style={{ fontSize: 11, padding: '2px 4px', height: 'auto', background: 'transparent', border: 'none', flex: 1, color: 'var(--text-secondary)' }} />
            <button onClick={onRemove} style={{ background: 'none', color: 'var(--red)', padding: 2 }}><X size={12} /></button>
          </div>
        </div>
      ) : (
        <button onClick={() => ref.current.click()} style={{
          width: '100%', height: 120, borderRadius: 10,
          border: '1.5px dashed rgba(124,92,191,0.3)',
          background: 'rgba(124,92,191,0.04)',
          color: 'var(--text-muted)', display: 'flex',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 8, fontSize: 12, cursor: 'pointer', transition: 'all 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,92,191,0.08)'; e.currentTarget.style.borderColor = 'var(--purple-light)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(124,92,191,0.04)'; e.currentTarget.style.borderColor = 'rgba(124,92,191,0.3)'; }}>
          <ImagePlus size={22} color="var(--purple-lighter)" />
          <span style={{ color: 'var(--purple)', fontWeight: 500 }}>Add {label}</span>
        </button>
      )}
      <input ref={ref} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => {
        const f = e.target.files[0]; if (!f) return;
        const reader = new FileReader();
        reader.onload = ev => onAdd({ url: ev.target.result, label: label, name: f.name });
        reader.readAsDataURL(f);
      }} />
    </div>
  );
}

function TradeForm({ onClose, onSave, existing }) {
  const [form, setForm] = useState(existing || {
    date: new Date().toISOString().split('T')[0], pair: '', direction: 'LONG',
    timeframe: 'H1', setup: '', entry: '', sl: '', tp: '', pnl: '',
    emotion: 'Calm', notes: '', lesson: '', rr: '',
    mtfImage: null, htfImage: null, fohtfImage: null, extraImages: [],
  });
  const extraRef = useRef();
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleExtras = (e) => {
    Array.from(e.target.files).forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => set('extraImages', [...(form.extraImages || []), { url: ev.target.result, label: file.name.replace(/\.[^.]+$/, ''), name: file.name }]);
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 700 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.03em' }}>{existing ? 'Edit Trade' : 'Log New Trade'}</h2>
          <button onClick={onClose} style={{ background: 'none', color: 'var(--text-muted)', padding: 4 }}><X size={18} /></button>
        </div>

        <div className="grid-3" style={{ marginBottom: 14 }}>
          <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
          <div className="form-group"><label>Pair</label>
            <select value={form.pair} onChange={e => set('pair', e.target.value)}>
              <option value="">Select pair...</option>
              {PAIRS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Direction</label>
            <select value={form.direction} onChange={e => set('direction', e.target.value)}>
              <option>LONG</option><option>SHORT</option>
            </select>
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: 14 }}>
          <div className="form-group"><label>Timeframe</label>
            <select value={form.timeframe} onChange={e => set('timeframe', e.target.value)}>
              {TIMEFRAMES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Setup</label>
            <select value={form.setup} onChange={e => set('setup', e.target.value)}>
              <option value="">Select...</option>
              {SETUPS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Emotion at Entry</label>
            <select value={form.emotion} onChange={e => set('emotion', e.target.value)}>
              {EMOTIONS.map(e => <option key={e}>{e}</option>)}
            </select>
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: 14 }}>
          <div className="form-group"><label>Entry Price</label><input type="number" step="any" placeholder="1.08500" value={form.entry} onChange={e => set('entry', e.target.value)} /></div>
          <div className="form-group"><label>Stop Loss</label><input type="number" step="any" placeholder="1.08200" value={form.sl} onChange={e => set('sl', e.target.value)} /></div>
          <div className="form-group"><label>Take Profit</label><input type="number" step="any" placeholder="1.09100" value={form.tp} onChange={e => set('tp', e.target.value)} /></div>
        </div>

        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div className="form-group"><label>P&L (pips / $)</label><input type="number" step="any" placeholder="+45 or -20" value={form.pnl} onChange={e => set('pnl', e.target.value)} /></div>
          <div className="form-group"><label>R:R Ratio</label><input type="text" placeholder="1:2.5" value={form.rr} onChange={e => set('rr', e.target.value)} /></div>
        </div>

        <div className="form-group"><label>Notes</label><textarea rows={2} placeholder="What happened? Why did you take this trade?" value={form.notes} onChange={e => set('notes', e.target.value)} /></div>
        <div className="form-group" style={{ marginBottom: 20 }}><label>Lesson Learned</label><textarea rows={2} placeholder="What will you do differently next time?" value={form.lesson} onChange={e => set('lesson', e.target.value)} /></div>

        {/* MTF / HTF / 4HTF images */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Layers size={15} color="var(--purple)" />
            <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>Multi-Timeframe Screenshots</span>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <ImageSlot label="MTF" sublabel="Medium Timeframe" image={form.mtfImage}
              onAdd={img => set('mtfImage', img)} onRemove={() => set('mtfImage', null)} />
            <ImageSlot label="HTF" sublabel="Higher Timeframe" image={form.htfImage}
              onAdd={img => set('htfImage', img)} onRemove={() => set('htfImage', null)} />
            <ImageSlot label="4HTF" sublabel="4H Timeframe" image={form.fohtfImage}
              onAdd={img => set('fohtfImage', img)} onRemove={() => set('fohtfImage', null)} />
          </div>
        </div>

        {/* Extra screenshots */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Additional Screenshots (optional)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(form.extraImages || []).map((img, idx) => (
              <div key={idx} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                <img src={img.url} alt={img.label} style={{ width: 90, height: 64, objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: '3px 6px', background: 'rgba(255,255,255,0.9)' }}>
                  <input value={img.label} onChange={e => set('extraImages', form.extraImages.map((im, i) => i === idx ? { ...im, label: e.target.value } : im))}
                    style={{ fontSize: 10, padding: '1px 4px', height: 'auto', background: 'transparent', border: 'none', width: 76, color: 'var(--text-secondary)' }} />
                </div>
                <button onClick={() => set('extraImages', form.extraImages.filter((_, i) => i !== idx))} style={{ position: 'absolute', top: 3, right: 3, background: 'rgba(255,255,255,0.9)', color: 'var(--red)', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}><X size={10} /></button>
              </div>
            ))}
            <button onClick={() => extraRef.current.click()} style={{ width: 90, height: 84, borderRadius: 8, border: '1.5px dashed rgba(124,92,191,0.25)', background: 'rgba(124,92,191,0.03)', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 11 }}>
              <ImagePlus size={16} color="var(--purple-lighter)" />Add
            </button>
          </div>
          <input ref={extraRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleExtras} />
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { if (!form.pair) return alert('Please select a pair'); onSave(form); onClose(); }}>
            {existing ? 'Save Changes' : 'Log Trade'}
          </button>
        </div>
      </div>
    </div>
  );
}

function TradeCard({ trade, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const p = parseFloat(trade.pnl) || 0;

  const allImages = [
    trade.mtfImage && { ...trade.mtfImage, label: trade.mtfImage.label || 'MTF' },
    trade.htfImage && { ...trade.htfImage, label: trade.htfImage.label || 'HTF' },
    trade.fohtfImage && { ...trade.fohtfImage, label: trade.fohtfImage.label || '4HTF' },
    ...(trade.extraImages || []),
  ].filter(Boolean);

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 10, borderColor: p >= 0 ? 'rgba(52,199,89,0.2)' : 'rgba(255,59,48,0.15)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 18px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 80 }}>{trade.date}</span>
        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--purple)', minWidth: 70 }}>{trade.pair}</span>
        <span className={`tag ${trade.direction === 'LONG' ? 'tag-green' : 'tag-red'}`}>{trade.direction}</span>
        <span className="tag tag-blue">{trade.timeframe}</span>
        {trade.setup && <span className="tag tag-muted">{trade.setup}</span>}
        {trade.emotion && <span className="tag tag-muted">{trade.emotion}</span>}
        {allImages.length > 0 && <span style={{ fontSize: 11, color: 'var(--purple)', background: 'var(--purple-dim)', padding: '2px 8px', borderRadius: 100 }}>📷 {allImages.length}</span>}
        <div style={{ flex: 1 }} />
        {trade.rr && <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>RR {trade.rr}</span>}
        <span style={{ fontWeight: 700, fontSize: 15, color: p >= 0 ? 'var(--green)' : 'var(--red)', fontVariantNumeric: 'tabular-nums', minWidth: 60, textAlign: 'right' }}>{p >= 0 ? '+' : ''}{trade.pnl}</span>
        <button onClick={() => onEdit(trade)} style={{ background: 'none', color: 'var(--text-muted)', padding: 5 }}><Edit3 size={13} /></button>
        <button onClick={() => onDelete(trade.id)} style={{ background: 'none', color: 'var(--red)', padding: 5 }}><Trash2 size={13} /></button>
        <button onClick={() => setExpanded(e => !e)} style={{ background: 'none', color: 'var(--text-muted)', padding: 5 }}>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {expanded && (
        <div style={{ padding: '16px 18px', borderTop: '1px solid var(--border)', background: 'rgba(248,248,252,0.6)' }}>
          <div className="grid-3" style={{ marginBottom: 14 }}>
            {[['Entry', trade.entry, 'var(--text-primary)'], ['Stop Loss', trade.sl, 'var(--red)'], ['Take Profit', trade.tp, 'var(--green)']].map(([l, v, c]) => v && (
              <div key={l}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{l}</div>
                <div style={{ fontWeight: 600, fontSize: 14, color: c }}>{v}</div>
              </div>
            ))}
          </div>
          {trade.notes && <div style={{ marginBottom: 10 }}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Notes</div><p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{trade.notes}</p></div>}
          {trade.lesson && <div style={{ marginBottom: 14 }}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Lesson Learned</div><p style={{ fontSize: 13, color: 'var(--purple)' }}>{trade.lesson}</p></div>}

          {allImages.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10 }}>Chart Screenshots</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {allImages.map((img, idx) => (
                  <div key={idx} onClick={() => setLightbox(img)} style={{ cursor: 'pointer', borderRadius: 10, overflow: 'hidden', border: '1.5px solid var(--border)', transition: 'all 0.15s', boxShadow: 'var(--shadow-sm)' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--purple-light)'; e.currentTarget.style.transform = 'scale(1.02)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'scale(1)'; }}>
                    <img src={img.url} alt={img.label} style={{ width: 160, height: 100, objectFit: 'cover', display: 'block' }} />
                    <div style={{ padding: '5px 9px', background: 'rgba(255,255,255,0.95)', fontSize: 11, color: 'var(--purple)', fontWeight: 600 }}>{img.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.88)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            padding: '20px',
            animation: 'fadeIn 0.18s ease',
          }}>
          {/* Top bar */}
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0,
              padding: '14px 20px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)',
              zIndex: 10001,
            }}>
            <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: 600 }}>{lightbox.label}</span>
            <button
              onClick={() => setLightbox(null)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 40, height: 40, borderRadius: '50%',
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(10px)',
                border: '1.5px solid rgba(255,255,255,0.25)',
                color: '#fff', cursor: 'pointer', transition: 'all 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.28)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}>
              <X size={18} />
            </button>
          </div>

          {/* Image — fills viewport, click bg to close */}
          <img
            src={lightbox.url}
            alt={lightbox.label}
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: 'calc(100vw - 40px)',
              maxHeight: 'calc(100vh - 100px)',
              objectFit: 'contain',
              borderRadius: 12,
              boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
              userSelect: 'none',
            }}
          />

          {/* Bottom hint */}
          <div style={{ position: 'fixed', bottom: 18, color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
            Click anywhere outside the image to close
          </div>
        </div>
      )}
    </div>
  );
}

export default function Journal() {
  const [trades, setTrades] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editTrade, setEditTrade] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const reload = () => { try { setTrades(getTrades()); } catch(e) { console.error(e); } };
  useEffect(() => { reload(); }, []);

  const filtered = trades.filter(t => {
    if (filter === 'LONG' && t.direction !== 'LONG') return false;
    if (filter === 'SHORT' && t.direction !== 'SHORT') return false;
    if (filter === 'WIN' && (parseFloat(t.pnl) || 0) <= 0) return false;
    if (filter === 'LOSS' && (parseFloat(t.pnl) || 0) >= 0) return false;
    if (search && !`${t.pair} ${t.notes} ${t.setup} ${t.emotion}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page-wrap">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
        <div>
          <h1 className="page-title">Trade Journal</h1>
          <p className="page-sub">{trades.length} trades logged · MTF/HTF/4HTF chart screenshots supported</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditTrade(null); setShowForm(true); }} style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 4 }}>
          <Plus size={15} /> Log Trade
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <input placeholder="Search pair, notes, setup..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 260 }} />
        <div style={{ display: 'flex', gap: 6 }}>
          {[['all','All'],['LONG','Long'],['SHORT','Short'],['WIN','Wins'],['LOSS','Losses']].map(([k,l]) => (
            <button key={k} onClick={() => setFilter(k)} className={`pill ${filter === k ? 'pill-active' : 'pill-inactive'}`} style={{ padding: '6px 14px' }}>{l}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '52px 20px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📓</div>
          <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>No trades yet</div>
          <div style={{ fontSize: 13 }}>Click "Log Trade" to record your first trade with MTF/HTF/4HTF screenshots.</div>
        </div>
      ) : filtered.map(t => (
        <TradeCard key={t.id} trade={t}
          onDelete={id => { deleteTrade(id); reload(); }}
          onEdit={t => { setEditTrade(t); setShowForm(true); }} />
      ))}

      {(showForm || editTrade) && (
        <TradeForm existing={editTrade}
          onClose={() => { setShowForm(false); setEditTrade(null); }}
          onSave={form => { if (editTrade) updateTrade(editTrade.id, form); else addTrade(form); reload(); }} />
      )}
    </div>
  );
}
