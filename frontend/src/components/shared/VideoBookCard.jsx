import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Square, Loader2, AlertCircle, X, Volume2, VolumeX, Heart, Eye } from 'lucide-react';
import { thumbUrl } from '../../utils/media';
import { hasViewed, markViewed } from '../../utils/auth';

const STATUS_STYLES = {
  READY:      { color: '#34d399', glow: 'rgba(52,211,153,0.6)'  },
  PROCESSING: { color: '#fbbf24', glow: 'rgba(251,191,36,0.6)'  },
  PENDING:    { color: '#818cf8', glow: 'rgba(99,102,241,0.6)'  },
  FAILED:     { color: '#f87171', glow: 'rgba(239,68,68,0.6)'   },
};

function fmt(secs) {
  if (!secs || isNaN(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function fmtCount(n) {
  if (!n) return '0';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

/* ─── Player Modal ─────────────────────────────────────────────────── */
function PlayerModal({ video, streamUrl, onClose }) {
  const videoRef = useRef(null);
  const [playing, setPlaying]   = useState(false);
  const [muted,   setMuted]     = useState(false);
  const [current, setCurrent]   = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, [streamUrl]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.paused ? v.play() : v.pause();
  };

  const handleStop = () => {
    const v = videoRef.current;
    if (v) { v.pause(); v.currentTime = 0; }
    onClose();
  };

  const handleSeek = (e) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    setCurrent(v.currentTime);
    if (v.buffered.length > 0) setBuffered(v.buffered.end(v.buffered.length - 1));
  };

  const pct    = duration ? (current  / duration) * 100 : 0;
  const bufPct = duration ? (buffered / duration) * 100 : 0;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(16px)',
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
      role="dialog" aria-modal="true"
    >
      <div style={{
        width: '100%', maxWidth: 960, borderRadius: 16, overflow: 'hidden',
        background: '#0f0f17', border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <p style={{ color: '#fff', fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
            {video.title}
          </p>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8, height: 30, width: 30, cursor: 'pointer', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: 12,
          }}>
            <X size={14} />
          </button>
        </div>

        {/* Video */}
        <div style={{ background: '#000' }}>
          <video
            ref={videoRef}
            src={streamUrl}
            muted={muted}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => { setPlaying(false); onClose(); }}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
            style={{ width: '100%', maxHeight: '65vh', display: 'block' }}
          />
        </div>

        {/* Controls */}
        <div style={{ padding: '10px 16px 14px', background: '#0f0f17' }}>
          {/* Progress */}
          <div onClick={handleSeek} style={{
            height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.1)',
            cursor: 'pointer', position: 'relative', marginBottom: 10,
          }}>
            <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', borderRadius: 4, background: 'rgba(255,255,255,0.2)', width: `${bufPct}%` }} />
            <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', borderRadius: 4, background: 'linear-gradient(90deg,#6366f1,#818cf8)', width: `${pct}%` }} />
            <div style={{ position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)', left: `${pct}%`, height: 12, width: 12, borderRadius: '50%', background: '#818cf8', boxShadow: '0 0 6px rgba(99,102,241,0.8)' }} />
          </div>
          {/* Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={togglePlay} style={{ height: 36, width: 36, borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#6366f1,#4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 12px rgba(99,102,241,0.4)' }}>
              {playing ? <Pause size={16} fill="white" color="white" /> : <Play size={16} fill="white" color="white" style={{ marginLeft: 2 }} />}
            </button>
            <button onClick={handleStop} style={{ height: 32, width: 32, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Square size={12} fill="white" color="white" />
            </button>
            <button onClick={() => setMuted(m => !m)} style={{ height: 32, width: 32, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginLeft: 4 }}>
              {fmt(current)} / {fmt(duration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Video Book Card ───────────────────────────────────────────────── */
// showLike=true  → home page (like button + views/likes below card)
// showLike=false → profile page (views/likes below card, no like button)
export function VideoBookCard({ video: initialVideo, userToken, showLike = false }) {
  const [video,     setVideo]     = useState(initialVideo);
  const [streamUrl, setStreamUrl] = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [liking,    setLiking]    = useState(false);

  const CARD_W = 450;
  const CARD_H = 360;

  const status  = (video?.status || '').toUpperCase();
  const isReady = status === 'READY';
  const thumb   = thumbUrl(video?.thumbnail_path);
  const st      = STATUS_STYLES[status] || { color: 'rgba(255,255,255,0.2)', glow: 'rgba(255,255,255,0.1)' };

  // Fetch stream URL — increments view_count only on first watch per user
  const handleClick = async () => {
    if (!isReady || loading) return;
    if (streamUrl) return;
    setLoading(true); setError('');

    // Decode user id from JWT (null for guests)
    let userId = null;
    try {
      if (userToken) userId = JSON.parse(atob(userToken.split('.')[1])).sub;
    } catch { /* ignore */ }

    const alreadyViewed = hasViewed(video.id, userId);

    try {
      // /stream increments view_count — only call it on first watch
      // On repeat plays, fetch the presigned URL via /stream but tell backend not to count
      // Since backend always increments on /stream, we use a query param to skip
      const url = alreadyViewed
        ? `http://localhost/api/catalog/videos/${video.id}/stream?no_count=1`
        : `http://localhost/api/catalog/videos/${video.id}/stream`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      if (!data?.url) throw new Error('No stream URL');
      setStreamUrl(data.url);

      // Only increment locally and mark as viewed on first watch
      if (!alreadyViewed) {
        setVideo(v => ({ ...v, view_count: (v.view_count || 0) + 1 }));
        markViewed(video.id, userId);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Like toggle — only available on home page (showLike=true)
  const handleLike = async (e) => {
    e.stopPropagation();
    if (!userToken || liking) return;
    // Decode user id from JWT
    let userId;
    try {
      userId = JSON.parse(atob(userToken.split('.')[1])).sub;
    } catch { return; }
    setLiking(true);
    try {
      const res = await fetch(`http://localhost/api/catalog/videos/${video.id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: parseInt(userId) }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setVideo(v => ({ ...v, like_count: data.like_count }));
    } catch { /* ignore */ } finally {
      setLiking(false);
    }
  };

  return (
    <div style={{ width: CARD_W, flexShrink: 0 }}>
      {/* Card */}
      <div
        onClick={handleClick}
        title={isReady ? 'Click to play' : video.title}
        style={{
          cursor: isReady ? 'pointer' : 'default',
          position: 'relative',
          width: CARD_W, height: CARD_H,
          borderRadius: '8px 14px 14px 8px',
          overflow: 'hidden',
          background: '#13131f',
          boxShadow: '-8px 8px 28px rgba(0,0,0,0.6), -3px 3px 8px rgba(0,0,0,0.4), inset -4px 0 10px rgba(0,0,0,0.5)',
        }}
      >
        {/* Spine */}
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 14, zIndex: 5, background: 'linear-gradient(to right,rgba(0,0,0,0.75),rgba(0,0,0,0.15))', borderRight: '1px solid rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

        {/* Thumbnail */}
        {thumb
          ? <img src={thumb} alt={video.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} onError={e => { e.target.style.display = 'none'; }} />
          : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#1a1a2e,#13131f)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Play size={32} style={{ color: 'rgba(255,255,255,0.08)' }} /></div>
        }

        {/* Bottom gradient */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', background: 'linear-gradient(to top,rgba(0,0,0,0.88) 0%,rgba(0,0,0,0.15) 45%,transparent 70%)' }} />

        {/* Centre overlay */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          {loading
            ? <span style={{ height: 44, width: 44, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 size={20} color="white" className="animate-spin" /></span>
            : error
              ? <span style={{ height: 44, width: 44, borderRadius: '50%', background: 'rgba(239,68,68,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><AlertCircle size={20} color="white" /></span>
              : isReady
                ? <span style={{ height: 44, width: 44, borderRadius: '50%', background: 'rgba(99,102,241,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(99,102,241,0.5)' }}><Play size={16} fill="white" color="white" style={{ marginLeft: 2 }} /></span>
                : null
          }
        </div>

        {/* Status dot */}
        <span style={{ position: 'absolute', top: 8, right: 8, zIndex: 4, pointerEvents: 'none', height: 8, width: 8, borderRadius: '50%', background: st.color, boxShadow: `0 0 8px ${st.glow}` }} />

        {/* Title */}
        <div style={{ position: 'absolute', bottom: 0, left: 14, right: 0, zIndex: 4, padding: '10px 12px 14px', pointerEvents: 'none' }}>
          <p style={{ color: '#fff', fontSize: 14, fontWeight: 600, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>
            {video.title || 'Untitled'}
          </p>
        </div>
      </div>

      {/* Below card — views, likes, like button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingLeft: 12, paddingRight: 4 }}>
        {/* Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
            <Eye size={12} />
            {fmtCount(video.view_count || 0)}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
            <Heart size={12} />
            {fmtCount(video.like_count || 0)}
          </span>
        </div>

        {/* Like button — home page only */}
        {showLike && (
          <button
            onClick={handleLike}
            disabled={liking || !userToken}
            title={userToken ? 'Like' : 'Sign in to like'}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              height: 28, padding: '0 10px', borderRadius: 8, border: 'none',
              background: 'rgba(239,68,68,0.12)',
              cursor: userToken ? 'pointer' : 'not-allowed',
              opacity: liking ? 0.5 : 1,
            }}
          >
            <Heart size={13} style={{ color: '#f87171' }} fill={liking ? '#f87171' : 'none'} />
            <span style={{ fontSize: 11, fontWeight: 600, color: '#f87171' }}>Like</span>
          </button>
        )}
      </div>

      {/* Player modal */}
      {streamUrl && (
        <PlayerModal video={video} streamUrl={streamUrl} onClose={() => setStreamUrl(null)} />
      )}
    </div>
  );
}

/* ─── VideoModal (profile page) ────────────────────────────────────── */
export function VideoModal({ video, onClose }) {
  const [streamUrl, setStreamUrl] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  useEffect(() => {
    if (!video) return;
    fetch(`http://localhost/api/catalog/videos/${video.id}/stream`)
      .then(r => r.ok ? r.json() : Promise.reject(`${r.status}`))
      .then(d => { if (d?.url) setStreamUrl(d.url); else throw new Error('No URL'); })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  }, [video]);

  if (!video) return null;

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(14px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
      role="dialog" aria-modal="true"
    >
      {loading
        ? <Loader2 size={32} color="white" className="animate-spin" />
        : error
          ? <div style={{ color: '#fca5a5', textAlign: 'center' }}><AlertCircle size={32} style={{ margin: '0 auto 8px' }} /><p>Could not load video: {error}</p></div>
          : <PlayerModal video={video} streamUrl={streamUrl} onClose={onClose} />
      }
    </div>
  );
}
