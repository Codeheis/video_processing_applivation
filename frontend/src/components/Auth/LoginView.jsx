import { useState } from 'react';
import { Eye, EyeOff, Play, AlertCircle, Loader2 } from 'lucide-react';

export default function LoginView({ onSuccessToken, onNavigateHome, onNavigateToRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [busy, setBusy]         = useState(false);
  const [error, setError]       = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) { setError('Username and password are required.'); return; }
    setBusy(true);
    try {
      const res = await fetch('http://localhost/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username: username.trim(), password }),
      });
      if (!res.ok) {
        let msg = `Login failed (${res.status})`;
        try { const j = await res.json(); msg = j?.detail || msg; } catch { /* ignore */ }
        throw new Error(msg);
      }
      let token;
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const j = await res.json();
        token = j?.access_token || j?.token || '';
      } else {
        token = (await res.text()).trim();
      }
      if (!token) throw new Error('Empty token returned by server.');
      onSuccessToken(token);
      onNavigateHome();
    } catch (err) {
      setError(err?.message || 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 4rem)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
      <div style={{ width: '100%', maxWidth: 560 }}>

        {/* Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 36 }}>
          <span style={{
            height: 64, width: 64, borderRadius: 18,
            background: 'linear-gradient(135deg,#6366f1,#4f46e5)',
            boxShadow: '0 0 32px rgba(99,102,241,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20,
          }}>
            <Play size={26} fill="white" color="white" style={{ marginLeft: 3 }} />
          </span>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', margin: 0 }}>Welcome back</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15, marginTop: 8 }}>Sign in to your VTUBE account</p>
        </div>

        {/* Card */}
        <div style={{
          background: '#11111c',
          border: '1.5px solid rgba(99,102,241,0.25)',
          borderRadius: 20,
          padding: '40px 44px',
          boxShadow: '0 0 0 1px rgba(255,255,255,0.03) inset, 0 8px 48px rgba(0,0,0,0.5), 0 0 40px rgba(99,102,241,0.07)',
        }}>
          <form onSubmit={handleLogin}>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                Username
              </label>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="neu-input"
                style={{ width: '100%', padding: '14px 16px', fontSize: 15, borderRadius: 12, boxSizing: 'border-box' }}
                placeholder="your_username"
                autoComplete="username"
              />
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  type={showPw ? 'text' : 'password'}
                  className="neu-input"
                  style={{ width: '100%', padding: '14px 48px 14px 16px', fontSize: 15, borderRadius: 12, boxSizing: 'border-box' }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  tabIndex={-1}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', padding: 0 }}
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderRadius: 12, padding: '12px 16px', marginBottom: 20, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', fontSize: 14 }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} /> {error}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 15, borderRadius: 12 }}>
              {busy
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Loader2 size={16} className="animate-spin" /> Signing in…</span>
                : 'Sign in'}
            </button>
          </form>

          <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.07)', textAlign: 'center', fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>
            Don't have an account?{' '}
            <button
              onClick={onNavigateToRegister}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#818cf8', fontWeight: 600, fontSize: 14 }}
              onMouseEnter={e => e.target.style.color = '#a5b4fc'}
              onMouseLeave={e => e.target.style.color = '#818cf8'}
            >
              Create one
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
