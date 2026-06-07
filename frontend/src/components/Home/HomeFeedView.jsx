import { useEffect, useMemo, useState } from 'react';
import { Monitor, AlertCircle } from 'lucide-react';
import { VideoBookCard } from '../shared/VideoBookCard';

export default function HomeFeedView({ userToken, searchQuery = '' }) {
  const [videos, setVideos] = useState([]);
  const [busy, setBusy]     = useState(false);
  const [error, setError]   = useState('');

  const headers = useMemo(() => userToken ? { Authorization: `Bearer ${userToken}` } : {}, [userToken]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setBusy(true); setError('');
      try {
        const url = searchQuery.trim()
          ? `http://localhost/api/catalog/videos?status=READY&search=${encodeURIComponent(searchQuery.trim())}`
          : 'http://localhost/api/catalog/videos?status=READY';
        const res = await fetch(url, { headers });
        if (!res.ok) throw new Error(`Failed to load videos (${res.status})`);
        const data = await res.json();
        if (!cancelled) setVideos(Array.isArray(data) ? data : data?.videos || []);
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Failed to load videos.');
      } finally {
        if (!cancelled) setBusy(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, [headers, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Error */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
          <AlertCircle size={15} className="shrink-0" /> {error}
        </div>
      )}

      {/* Skeleton */}
      {busy && videos.length === 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{
              width: 450, height: 360, borderRadius: '8px 14px 14px 8px',
              background: '#13131f', boxShadow: '-8px 8px 28px rgba(0,0,0,0.5)',
              animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
            }} />
          ))}
        </div>
      )}

      {/* Empty */}
      {!busy && videos.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="h-16 w-16 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Monitor size={28} className="text-white/20" />
          </span>
          <p className="text-white/40 font-medium">No videos found</p>
          <p className="text-white/20 text-sm mt-1">Upload a video to get started</p>
        </div>
      )}

      {/* Book shelf */}
      {videos.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          {videos.map(video => (
            <VideoBookCard key={video.id} video={video} userToken={userToken} showLike={true} />
          ))}
        </div>
      )}
    </div>
  );
}
