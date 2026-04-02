import { useState, useEffect, useRef } from 'react';
import { Plus, Check, Trash2, Edit3, X, ChevronDown } from 'lucide-react';
import {
  getAccounts, getActiveAccountId, setActiveAccountId,
  addAccount, deleteAccount, updateAccount
} from '../store';

const ACCOUNT_TYPES = [
  { value: 'personal',  label: 'Personal',       emoji: '👤', color: '#7c5cbf' },
  { value: 'demo',      label: 'Demo / Practice', emoji: '🎯', color: '#007aff' },
  { value: 'funded',    label: 'Funded',          emoji: '💰', color: '#34c759' },
  { value: 'prop',      label: 'Prop Firm',       emoji: '🏦', color: '#ff9500' },
  { value: 'challenge', label: 'Challenge',       emoji: '⚡', color: '#ff3b30' },
  { value: 'custom',    label: 'Custom',          emoji: '📁', color: '#aeaeb2' },
];

function AccountForm({ onClose, onSave, existing }) {
  const [form, setForm] = useState(existing || { name: '', type: 'personal', emoji: '👤', color: '#7c5cbf' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleTypeChange = (type) => {
    const preset = ACCOUNT_TYPES.find(t => t.value === type);
    set('type', type);
    if (!existing) { set('emoji', preset.emoji); set('color', preset.color); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
            {existing ? 'Edit Account' : 'New Account'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', color: 'var(--text-muted)' }}><X size={18} /></button>
        </div>

        <div className="form-group">
          <label>Account Name</label>
          <input placeholder="e.g. FTMO Challenge, My Live Account..." value={form.name} onChange={e => set('name', e.target.value)} autoFocus />
        </div>

        <div className="form-group">
          <label>Account Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {ACCOUNT_TYPES.map(t => (
              <button key={t.value} onClick={() => handleTypeChange(t.value)} style={{
                padding: '10px 12px', borderRadius: 10, border: `1.5px solid ${form.type === t.value ? t.color : 'var(--border)'}`,
                background: form.type === t.value ? t.color + '12' : 'rgba(255,255,255,0.6)',
                display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all 0.15s',
                backdropFilter: 'blur(8px)',
              }}>
                <span style={{ fontSize: 18 }}>{t.emoji}</span>
                <span style={{ fontSize: 13, fontWeight: form.type === t.value ? 700 : 500, color: form.type === t.value ? t.color : 'var(--text-secondary)' }}>
                  {t.label}
                </span>
                {form.type === t.value && <Check size={13} color={t.color} style={{ marginLeft: 'auto' }} />}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => {
            if (!form.name.trim()) return alert('Enter an account name');
            const preset = ACCOUNT_TYPES.find(t => t.value === form.type);
            onSave({ ...form, emoji: preset.emoji, color: preset.color });
            onClose();
          }}>
            {existing ? 'Save Changes' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AccountSwitcher({ onAccountChange }) {
  const [accounts, setAccounts] = useState([]);
  const [activeId, setActiveId] = useState('');
  const [open, setOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editAcc, setEditAcc] = useState(null);
  const dropRef = useRef();

  const reload = () => {
    setAccounts(getAccounts());
    setActiveId(getActiveAccountId());
  };

  useEffect(() => {
    reload();
    const handleClick = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const switchTo = (id) => {
    setActiveAccountId(id);
    setActiveId(id);
    setOpen(false);
    onAccountChange && onAccountChange(id);
  };

  const active = accounts.find(a => a.id === activeId) || accounts[0];

  return (
    <>
      <div ref={dropRef} style={{ position: 'relative' }}>
        {/* Trigger button */}
        <button onClick={() => setOpen(o => !o)} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '7px 12px', borderRadius: 10,
          background: open ? 'rgba(124,92,191,0.1)' : 'rgba(255,255,255,0.7)',
          border: `1.5px solid ${open ? 'rgba(124,92,191,0.35)' : 'var(--border)'}`,
          backdropFilter: 'blur(12px)', cursor: 'pointer', transition: 'all 0.15s',
          boxShadow: open ? '0 0 0 3px rgba(124,92,191,0.1)' : 'var(--shadow-sm)',
          minWidth: 180,
        }}>
          {active && (
            <>
              <span style={{ fontSize: 16 }}>{active.emoji}</span>
              <div style={{ textAlign: 'left', flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: active.color || 'var(--text-primary)', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120 }}>{active.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize', marginTop: 1 }}>{active.type}</div>
              </div>
              <ChevronDown size={13} color="var(--text-muted)" style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0 }} />
            </>
          )}
        </button>

        {/* Dropdown */}
        {open && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 6px)', right: 0,
            width: 260, zIndex: 200,
            background: 'rgba(255,255,255,0.96)',
            backdropFilter: 'blur(24px) saturate(200%)',
            WebkitBackdropFilter: 'blur(24px) saturate(200%)',
            border: '1px solid var(--border)',
            borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.04)',
            overflow: 'hidden',
            animation: 'slideUp 0.15s ease',
          }}>
            <div style={{ padding: '10px 12px 6px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Switch Account</div>
            </div>

            <div style={{ padding: '6px', maxHeight: 280, overflowY: 'auto' }}>
              {accounts.map(acc => (
                <div key={acc.id} style={{
                  display: 'flex', alignItems: 'center', gap: 9, padding: '9px 10px',
                  borderRadius: 9, marginBottom: 2, cursor: 'pointer', transition: 'all 0.12s',
                  background: acc.id === activeId ? acc.color + '10' : 'transparent',
                  border: `1px solid ${acc.id === activeId ? acc.color + '30' : 'transparent'}`,
                }}>
                  <div onClick={() => switchTo(acc.id)} style={{ display: 'flex', alignItems: 'center', gap: 9, flex: 1 }}
                    onMouseEnter={e => { if (acc.id !== activeId) e.currentTarget.parentElement.style.background = 'rgba(124,92,191,0.04)'; }}
                    onMouseLeave={e => { if (acc.id !== activeId) e.currentTarget.parentElement.style.background = 'transparent'; }}>
                    <div style={{ width: 32, height: 32, borderRadius: 9, background: acc.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1.5px solid ${acc.color}30` }}>
                      <span style={{ fontSize: 16 }}>{acc.emoji}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: acc.id === activeId ? acc.color : 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{acc.name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize', marginTop: 1 }}>{acc.type}</div>
                    </div>
                    {acc.id === activeId && <Check size={14} color={acc.color} style={{ flexShrink: 0 }} />}
                  </div>
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button onClick={() => { setEditAcc(acc); setOpen(false); setShowForm(true); }}
                      style={{ background: 'none', color: 'var(--text-muted)', padding: '3px 4px', borderRadius: 5, display: 'flex', alignItems: 'center' }}>
                      <Edit3 size={12} />
                    </button>
                    {accounts.length > 1 && (
                      <button onClick={() => { if (window.confirm(`Delete "${acc.name}"? All its data will remain in storage but won't be visible.`)) { deleteAccount(acc.id); reload(); } }}
                        style={{ background: 'none', color: 'var(--red)', padding: '3px 4px', borderRadius: 5, display: 'flex', alignItems: 'center' }}>
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: '6px', borderTop: '1px solid var(--border)' }}>
              <button onClick={() => { setOpen(false); setEditAcc(null); setShowForm(true); }}
                style={{ width: '100%', padding: '9px 12px', borderRadius: 9, background: 'var(--purple-dim)', color: 'var(--purple)', border: '1px dashed rgba(124,92,191,0.3)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                <Plus size={14} /> Add New Account
              </button>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <AccountForm
          existing={editAcc}
          onClose={() => { setShowForm(false); setEditAcc(null); }}
          onSave={(form) => {
            if (editAcc) { updateAccount(editAcc.id, form); }
            else { const newAcc = addAccount(form); switchTo(newAcc.id); }
            reload();
          }}
        />
      )}
    </>
  );
}
