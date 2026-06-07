import { useState } from 'react';
import { Search, Upload, LogOut, Play, X } from 'lucide-react';

export default function TopNavbar({
  userToken, username,
  onLogout, onLoginClick, onRegisterClick, onProfileClick, onUploadClick, onSearch,
}) {
  const [query, setQuery] = useState('');
  const submit = () => { onSearch?.(query); };
  const clear  = () => { setQuery(''); onSearch?.(''); };

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 h-16 flex items-center px-5 gap-5"
      style={{
        background: 'rgba(10,10,18,0.92)',
        backdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 1px 0 rgba(255,255,255,0.03), 0 4px 24px rgba(0,0,0,0.4)',
      }}
    >
      {/* Brand */}
      <button
        onClick={() => { setQuery(''); onSearch?.(''); }}
        className="flex items-center gap-3 shrink-0"
        style={{ minWidth: 120, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
      >
        <span
          className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: 'linear-gradient(135deg,#6366f1,#4f46e5)',
            boxShadow: '0 0 20px rgba(99,102,241,0.4)',
          }}
        >
          <Play size={15} fill="white" color="white" style={{ marginLeft: 2 }} />
        </span>
        <span className="font-bold text-white text-[17px] tracking-tight">VTUBE</span>
      </button>

      {/* Search */}
      <div className="flex-1 hidden sm:flex items-center gap-2.5 max-w-2xl mx-auto">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="Search videos, titles…"
            className="neu-input w-full h-10 pl-10 pr-10 text-sm"
            style={{ borderRadius: '0.875rem' }}
          />
          {query && (
            <button onClick={clear} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition">
              <X size={13} />
            </button>
          )}
        </div>
        <button onClick={submit} className="btn-primary h-10 px-5 text-sm shrink-0" style={{ borderRadius: '0.875rem' }}>
          Search
        </button>
      </div>

      {/* Auth actions — only shown when logged in */}
      {userToken && (
        <div className="flex items-center gap-2.5 ml-auto">
          <button
            onClick={onUploadClick}
            className="hidden sm:flex items-center gap-2 upload-button text-sm font-semibold"
            style={{
              background: 'linear-gradient(135deg,rgba(99,102,241,0.18),rgba(79,70,229,0.12))',
              border: '1px solid rgba(99,102,241,0.3)',
              color: '#a5b4fc',
              boxShadow: '0 0 16px rgba(99,102,241,0.1)',
            }}
          >
            <Upload size={14} /> Upload
          </button>

          <button
            onClick={onProfileClick}
            className="flex items-center gap-2.5 h-9 px-3 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}
          >
            <span className="hidden sm:inline text-sm font-medium" style={{ color: 'rgba(255,255,255,0.75)' }}>
              {username || 'Profile'}
            </span>
          </button>

          <button onClick={onLogout} title="Sign out" className="h-9 w-9 flex items-center justify-center rounded-xl btn-ghost">
            <LogOut size={15} style={{ color: 'rgba(255,255,255,0.45)' }} />
          </button>
        </div>
      )}
    </header>
  );
}
