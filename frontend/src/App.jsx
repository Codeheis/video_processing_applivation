import { useEffect, useMemo, useState } from 'react';
import TopNavbar from './components/Layout/TopNavbar';
import LeftSidebar from './components/Layout/LeftSidebar';
import { getTokenFromLocalStorage, setTokenInLocalStorage } from './utils/auth';
import LoginView from './components/Auth/LoginView';
import RegisterView from './components/Auth/RegisterView';
import HomeFeedView from './components/Home/HomeFeedView';
import UploadView from './components/Upload/UploadView';
import { Lock, LogOut, AtSign, Mail, Film, Loader2, AlertCircle, Video, Calendar, Trash2, RefreshCw } from 'lucide-react';
import { VideoBookCard, VideoModal } from './components/shared/VideoBookCard';

function VideoPatchModal({ video, onClose, userToken, onPatchSubmitted }) {
  const [startTime, setStartTime] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!video) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a video snippet to upload.');
      return;
    }
    if (startTime === '') {
      setError('Please enter a start timestamp.');
      return;
    }
    const start = parseFloat(startTime);
    if (isNaN(start) || start < 0) {
      setError('Please enter a valid start timestamp (must be 0 or greater).');
      return;
    }

    setBusy(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('start_time', start);
    formData.append('video', file);

    try {
      const res = await fetch(`http://localhost/api/upload/videos/${video.id}/patch`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Server returned ${res.status}`);
      }

      setSuccess('Patch task successfully queued! The video will be updated shortly.');
      setTimeout(() => {
        onPatchSubmitted();
        onClose();
      }, 2500);
    } catch (err) {
      setError(err.message || 'An error occurred while submitting the patch.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(5, 5, 12, 0.88)', backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #131324, #0b0b14)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '24px', width: '100%', maxWidth: '520px',
          padding: '36px', boxShadow: '0 25px 60px rgba(0, 0, 0, 0.75)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}
      >
        <div>
          <h3 className="text-xl font-bold text-white mb-2 tracking-tight">Replace Video Segment</h3>
          <p className="text-xs leading-relaxed" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
            Specify the start time from which you want the new snippet to overwrite your old video. The old video segment will be replaced for the exact duration of the new snippet.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-xl px-4 py-3 text-xs"
            style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.22)', color: '#fca5a5' }}>
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span className="leading-normal">{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-xl px-4 py-3 text-xs"
            style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.22)', color: '#a7f3d0' }}>
            <Loader2 size={16} className="animate-spin shrink-0 mt-0.5" />
            <span className="leading-normal">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'rgba(255, 255, 255, 0.45)' }}>
              Target Start Time
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="number"
                step="any"
                min="0"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                placeholder="e.g. 75.5 (in seconds)"
                disabled={busy}
                className="w-full rounded-xl px-4 py-3 text-sm bg-black/45 border border-white/10 focus:border-indigo-500 focus:outline-none transition-colors"
                style={{ color: '#fff', paddingRight: '70px' }}
              />
              <span style={{
                position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
                color: 'rgba(255,255,255,0.3)', fontSize: '11px', fontWeight: 'bold'
              }}>
                SECONDS
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'rgba(255, 255, 255, 0.45)' }}>
              Replacement Snippet File
            </label>
            <div
              style={{
                border: '2px dashed rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
                background: 'rgba(255, 255, 255, 0.01)',
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              <input
                type="file"
                accept="video/mp4,video/x-matroska,video/quicktime"
                onChange={e => setFile(e.target.files?.[0] || null)}
                disabled={busy}
                style={{
                  position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer'
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <Film size={28} style={{ color: file ? '#6366f1' : 'rgba(255, 255, 255, 0.3)' }} />
                <span className="text-xs font-semibold text-white/80">
                  {file ? file.name : 'Select or drag snippet file'}
                </span>
                <span className="text-[10px]" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                  Supports MP4, MKV, MOV (Max 100MB)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.6)',
                padding: '10px 20px',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              style={{
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                border: 'none',
                color: '#fff',
                padding: '10px 24px',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(99, 102, 241, 0.35)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}
            >
              {busy ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Submitting...
                </>
              ) : (
                'Submit Patch'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


function ProfilePage({ userToken, userMeta, onLogout, onLogin }) {
  const [videos, setVideos] = useState([]);
  const [busy, setBusy]     = useState(false);
  const [error, setError]   = useState('');
  const [active, setActive] = useState(null);
  const [deleting, setDeleting] = useState(null); // video id being deleted
  const [patchingVideo, setPatchingVideo] = useState(null);

  useEffect(() => {
    if (!userToken || !userMeta.id) return;
    let cancelled = false;
    setBusy(true); setError('');
    fetch(`http://localhost/api/catalog/videos?uploader_id=${userMeta.id}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    })
      .then(r => r.ok ? r.json() : Promise.reject(`Failed (${r.status})`))
      .then(data => { if (!cancelled) setVideos(Array.isArray(data) ? data : data?.videos || []); })
      .catch(e  => { if (!cancelled) setError(String(e)); })
      .finally(() => { if (!cancelled) setBusy(false); });
    return () => { cancelled = true; };
  }, [userToken, userMeta.id]);

  if (!userToken) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center max-w-sm mx-auto">
          <span
            className="h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-5"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
          >
            <Lock size={32} style={{ color: 'rgba(99,102,241,0.6)' }} />
          </span>
          <h2 className="text-xl font-bold text-white mb-2">Sign in required</h2>
          <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Sign in to view your profile and manage your uploaded videos.
          </p>
          <button onClick={onLogin} className="btn-primary px-8 py-2.5 text-sm">Sign in</button>
        </div>
      </div>
    );
  }

  const initial = userMeta.username ? userMeta.username[0].toUpperCase() : '?';
  const joinDate = userMeta.created_at ? new Date(userMeta.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : null;

  const deleteVideo = async (videoId) => {
    if (!window.confirm('Delete this video? This cannot be undone.')) return;
    setDeleting(videoId);
    try {
      const res = await fetch(`http://localhost/api/catalog/videos/${videoId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      setVideos(v => v.filter(vid => vid.id !== videoId));
    } catch (e) {
      setError(String(e));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">

      {/* Hero banner */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg,#13131f,#1a1a2e)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
        }}
      >
        {/* Gradient top strip */}
        <div style={{ height: 80, background: 'linear-gradient(135deg,rgba(99,102,241,0.3),rgba(79,70,229,0.15),rgba(139,92,246,0.2))', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />
        </div>

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between gap-4" style={{ marginTop: -32 }}>
            <div className="flex items-end gap-4">
              {/* Avatar */}
              <span
                className="h-20 w-20 rounded-2xl flex items-center justify-center text-2xl font-black text-white shrink-0"
                style={{
                  background: 'linear-gradient(135deg,#6366f1,#4f46e5)',
                  border: '3px solid #0a0a12',
                  boxShadow: '0 0 24px rgba(99,102,241,0.4)',
                }}
              >
                {initial}
              </span>
              <div className="pb-1">
                <h2 className="text-xl font-bold text-white leading-tight">{userMeta.username || '—'}</h2>
                <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{userMeta.email || '—'}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="btn-danger flex items-center gap-2 px-4 py-2 text-sm font-medium mb-1"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-5 mt-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
              <Video size={12} /> {videos.length} video{videos.length !== 1 ? 's' : ''}
            </span>
            {joinDate && (
              <span className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                <Calendar size={12} /> Joined {joinDate}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Username', value: userMeta.username || '—', Icon: AtSign, accent: '#34d399' },
          { label: 'Email',    value: userMeta.email    || '—', Icon: Mail,   accent: '#fbbf24' },
        ].map(({ label, value, Icon, accent }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center gap-2 mb-2.5">
              <span
                className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${accent}18`, border: `1px solid ${accent}30` }}
              >
                <Icon size={13} style={{ color: accent }} />
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</p>
            </div>
            <p className="text-white font-semibold text-sm truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* My Videos */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-white">My Videos</h3>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>{videos.length} uploaded</p>
          </div>
          {busy && <Loader2 size={16} className="animate-spin" style={{ color: 'rgba(255,255,255,0.3)' }} />}
        </div>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm mb-4"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', color: '#fca5a5' }}>
            <AlertCircle size={15} className="shrink-0" /> {error}
          </div>
        )}

        {!busy && videos.length === 0 && !error && (
          <div
            className="flex flex-col items-center justify-center py-20 rounded-2xl text-center"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)' }}
          >
            <span
              className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <Film size={24} style={{ color: 'rgba(255,255,255,0.15)' }} />
            </span>
            <p className="font-semibold text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>No videos yet</p>
            <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.2)' }}>Upload your first video to see it here</p>
          </div>
        )}

        {videos.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
            {videos.map(video => (
              <div key={video.id} style={{ position: 'relative' }}>
                <VideoBookCard video={video} />
                <button
                  onClick={() => deleteVideo(video.id)}
                  disabled={deleting === video.id}
                  title="Delete video"
                  style={{
                    position: 'absolute', top: 8, left: 18, zIndex: 10,
                    height: 28, width: 28, borderRadius: '50%', border: 'none',
                    background: 'rgba(239,68,68,0.75)', backdropFilter: 'blur(6px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: deleting === video.id ? 'not-allowed' : 'pointer',
                    opacity: deleting === video.id ? 0.5 : 1,
                  }}
                >
                  {deleting === video.id
                    ? <Loader2 size={13} color="white" className="animate-spin" />
                    : <Trash2 size={13} color="white" />
                  }
                </button>
                {video.status === 'READY' && (
                  <button
                    onClick={() => setPatchingVideo(video)}
                    title="Replace Segment"
                    style={{
                      position: 'absolute', top: 8, left: 52, zIndex: 10,
                      height: 28, width: 28, borderRadius: '50%', border: 'none',
                      background: 'rgba(99,102,241,0.85)', backdropFilter: 'blur(6px)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <RefreshCw size={13} color="white" />
                  </button>
                )}
                {video.status !== 'READY' && (
                  <div
                    style={{
                      position: 'absolute', inset: 0, zIndex: 5,
                      background: 'rgba(10,10,18,0.75)', borderRadius: '12px',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      textAlign: 'center', padding: '10px'
                    }}
                  >
                    <Loader2 size={20} className="animate-spin mb-2" style={{ color: '#6366f1' }} />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-white/70">
                      {video.status === 'PROCESSING_PATCH' ? 'Applying Patch...' : 'Processing...'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <VideoModal video={active} onClose={() => setActive(null)} />
      {patchingVideo && (
        <VideoPatchModal
          video={patchingVideo}
          userToken={userToken}
          onClose={() => setPatchingVideo(null)}
          onPatchSubmitted={() => {
            fetch(`http://localhost/api/catalog/videos?uploader_id=${userMeta.id}`, {
              headers: { Authorization: `Bearer ${userToken}` },
            })
              .then(r => r.ok ? r.json() : Promise.reject())
              .then(data => setVideos(Array.isArray(data) ? data : data?.videos || []))
              .catch(e => console.error(e));
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  const [page,        setPage]        = useState('home');
  const [userToken,   setUserToken]   = useState(() => getTokenFromLocalStorage());
  const [userMeta,    setUserMeta]    = useState({ id: null, username: '', email: '', bio: '' });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!userToken) { setUserMeta({ id: null, username: '', email: '', bio: '' }); return; }
    let cancelled = false;
    fetch('http://localhost/api/auth/verify', { headers: { Authorization: `Bearer ${userToken}` } })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        if (cancelled) return;
        const u = data?.user || data?.current_user || data;
        setUserMeta({ id: u?.id ?? null, username: u?.username ?? '', email: u?.email ?? '', bio: u?.bio ?? '' });
      })
      .catch(() => { if (!cancelled) { setTokenInLocalStorage(''); setUserToken(''); } });
    return () => { cancelled = true; };
  }, [userToken]);

  const logout = () => {
    setTokenInLocalStorage(''); setUserToken('');
    setUserMeta({ id: null, username: '', email: '', bio: '' });
    setPage('home');
  };

  const handleSearch = (q) => { setSearchQuery(q); setPage('home'); };

  const navProps = useMemo(() => ({
    userToken,
    username: userMeta.username,
    onLogout: logout,
    onLoginClick:    () => setPage('login'),
    onRegisterClick: () => setPage('register'),
    onProfileClick:  () => setPage('profile'),
    onUploadClick:   () => setPage('upload'),
    onSearch: handleSearch,
  }), [userToken, userMeta.username]);

  return (
    <div className="min-h-screen" style={{ background: '#0a0a12', color: '#fff' }}>
      <TopNavbar {...navProps} />
      <LeftSidebar page={page} setPage={setPage} userToken={userToken} />

      <main className="pt-16" style={{ paddingLeft: 260 }}>
        <div className="mx-auto max-w-[1400px] px-8 py-8">

          {page === 'home' && (
            <>
              {/* Home hero strip */}
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white tracking-tight">
                    {searchQuery ? `Search: "${searchQuery}"` : 'Latest Videos'}
                  </h1>
                  <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    {searchQuery ? 'Showing search results' : 'Discover the newest uploads from the community'}
                  </p>
                </div>
                {userToken && (
                  <button
                    onClick={() => setPage('upload')}
                    className="btn-primary hidden sm:flex items-center gap-2 px-5 py-2.5 text-sm"
                  >
                    + Upload Video
                  </button>
                )}
              </div>
              <HomeFeedView userToken={userToken} searchQuery={searchQuery} />
            </>
          )}

          {page === 'login' && (
            <LoginView
              onSuccessToken={token => { setTokenInLocalStorage(token); setUserToken(token); }}
              onNavigateHome={() => setPage('home')}
              onNavigateToRegister={() => setPage('register')}
            />
          )}

          {page === 'register' && (
            <RegisterView onSuccessTokenOrNavigateLogin={() => setPage('login')} />
          )}

          {page === 'upload' && userToken && (
            <UploadView userToken={userToken} onUploaded={() => setPage('home')} />
          )}

          {page === 'upload' && !userToken && (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
              <div className="text-center max-w-sm mx-auto">
                <span
                  className="h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-5"
                  style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
                >
                  <Lock size={32} style={{ color: 'rgba(99,102,241,0.6)' }} />
                </span>
                <h2 className="text-xl font-bold text-white mb-2">Sign in to upload</h2>
                <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  Create an account or sign in to start uploading your videos.
                </p>
                <div className="flex items-center gap-3 justify-center">
                  <button onClick={() => setPage('login')} className="btn-ghost px-6 py-2.5 text-sm">Sign in</button>
                  <button onClick={() => setPage('register')} className="btn-primary px-6 py-2.5 text-sm">Create account</button>
                </div>
              </div>
            </div>
          )}

          {page === 'profile' && (
            <ProfilePage
              userToken={userToken}
              userMeta={userMeta}
              onLogout={logout}
              onLogin={() => setPage('login')}
            />
          )}

        </div>
      </main>
    </div>
  );
}
