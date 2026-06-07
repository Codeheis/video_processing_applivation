import { Home, Upload, User, LogIn, UserPlus, Sparkles } from 'lucide-react';

const NAV_MAIN  = [{ id: 'home',     label: 'Home',     Icon: Home     }];
const NAV_AUTH  = [{ id: 'upload',   label: 'Upload',   Icon: Upload   },
                   { id: 'profile',  label: 'Profile',  Icon: User     }];
const NAV_GUEST = [{ id: 'login',    label: 'Sign in',  Icon: LogIn    },
                   { id: 'register', label: 'Register', Icon: UserPlus }];

function NavItem({ id, label, Icon, active, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(id)}
      className={`sidebar-item${active ? ' active' : ''}`}
    >
      <Icon className="sidebar-icon" />
      {label}
    </button>
  );
}

export default function LeftSidebar({ page, setPage, userToken }) {
  const isAuth = !!userToken;

  return (
    <aside
      className="sidebar fixed left-0 top-16 bottom-0 z-30 flex flex-col"
      style={{
        background: 'rgba(10,10,18,0.95)',
        backdropFilter: 'blur(24px)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Nav buttons */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', paddingTop: 24 }}>

        {NAV_MAIN.map(({ id, label, Icon }) => (
          <NavItem key={id} id={id} label={label} Icon={Icon} active={page === id} onClick={setPage} />
        ))}

        {isAuth && (
          <>
            <div className="divider" style={{ margin: '8px 0' }} />
            {NAV_AUTH.map(({ id, label, Icon }) => (
              <NavItem key={id} id={id} label={label} Icon={Icon} active={page === id} onClick={setPage} />
            ))}
          </>
        )}

        {!isAuth && (
          <>
            <div className="divider" style={{ margin: '8px 0' }} />
            {NAV_GUEST.map(({ id, label, Icon }) => (
              <NavItem key={id} id={id} label={label} Icon={Icon} active={page === id} onClick={setPage} />
            ))}
          </>
        )}
      </nav>

      {/* Footer promo */}
      <div
        style={{
          borderRadius: 12,
          padding: '14px',
          background: 'linear-gradient(135deg,rgba(99,102,241,0.12),rgba(79,70,229,0.06))',
          border: '1px solid rgba(99,102,241,0.18)',
          marginTop: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Sparkles size={13} style={{ color: '#818cf8' }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: '#a5b4fc' }}>VTUBE</span>
        </div>
        <p style={{ fontSize: 11, lineHeight: 1.6, color: 'rgba(255,255,255,0.35)', margin: 0 }}>
          {isAuth ? 'Upload & share your videos with the world.' : 'Sign in to upload and manage your videos.'}
        </p>
        {!isAuth && (
          <button
            onClick={() => setPage('register')}
            className="btn-primary"
            style={{ marginTop: 10, width: '100%', fontSize: 12, padding: '6px 0', borderRadius: 8 }}
          >
            Get started
          </button>
        )}
      </div>
    </aside>
  );
}
