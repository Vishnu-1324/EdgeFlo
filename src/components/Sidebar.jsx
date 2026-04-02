import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, FileText, Newspaper, Wind, ShieldAlert } from 'lucide-react';
import AccountSwitcher from './AccountSwitcher';

const nav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/journal', icon: BookOpen, label: 'Journal' },
  { to: '/risk', icon: ShieldAlert, label: 'Risk Mgmt' },
  { to: '/plan', icon: FileText, label: 'Plan & Notes' },
  { to: '/news', icon: Newspaper, label: 'News' },
  { to: '/sanctuary', icon: Wind, label: 'Sanctuary' },
];

export default function Sidebar({ onAccountChange }) {
  return (
    <aside style={{
      width: 230,
      minHeight: '100vh',
      background: 'rgba(248,248,252,0.88)',
      backdropFilter: 'blur(24px) saturate(200%)',
      WebkitBackdropFilter: 'blur(24px) saturate(200%)',
      borderRight: '1px solid rgba(180,170,220,0.2)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      zIndex: 50,
      boxShadow: '2px 0 20px rgba(0,0,0,0.04)',
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid rgba(180,170,220,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 14 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 11,
            background: 'linear-gradient(135deg, #8b6cd4 0%, #6e4bbf 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(124,92,191,0.35)', flexShrink: 0,
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M3 17l5-8 4 5 3-4 6 7" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: '#1d1d1f', letterSpacing: '-0.03em', lineHeight: 1.1 }}>EdgeFlo</div>
            <div style={{ fontSize: 10, color: '#aeaeb2', fontWeight: 500, marginTop: 1 }}>Trading System</div>
          </div>
        </div>
        {/* Account switcher sits right in the sidebar header */}
        <AccountSwitcher onAccountChange={onAccountChange} />
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px' }}>
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 10, marginBottom: 2,
            textDecoration: 'none', fontSize: 14, fontWeight: isActive ? 600 : 500,
            transition: 'all 0.15s',
            background: isActive ? 'linear-gradient(135deg, rgba(139,108,212,0.14), rgba(110,75,191,0.1))' : 'transparent',
            color: isActive ? 'var(--purple)' : '#6e6e73',
          })}>
            {({ isActive }) => (
              <>
                <div style={{
                  width: 30, height: 30, borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  background: isActive ? 'linear-gradient(135deg, #8b6cd4, #6e4bbf)' : 'transparent',
                  boxShadow: isActive ? '0 2px 8px rgba(124,92,191,0.3)' : 'none',
                  transition: 'all 0.15s',
                }}>
                  <Icon size={15} color={isActive ? '#fff' : '#aeaeb2'} strokeWidth={isActive ? 2 : 1.5} />
                </div>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '12px 14px', borderTop: '1px solid rgba(180,170,220,0.15)' }}>
        <div style={{ background: 'rgba(124,92,191,0.07)', borderRadius: 10, padding: '9px 12px', border: '1px solid rgba(124,92,191,0.12)' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--purple)', marginBottom: 1 }}>Local Storage</div>
          <div style={{ fontSize: 10, color: '#aeaeb2' }}>Data stays on your device · per account</div>
        </div>
      </div>
    </aside>
  );
}
