import { useRef, useState } from 'react';
import { UploadCloud, Film, AlertCircle, CheckCircle2, Loader2, X, FileVideo, Info } from 'lucide-react';

const ACCEPTED = ['video/mp4', 'video/x-matroska', 'video/quicktime'];
const MAX_MB   = 100;

export default function UploadView({ userToken, onUploaded }) {
  const [file,        setFile]        = useState(null);
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [progress,    setProgress]    = useState(0);
  const [busy,        setBusy]        = useState(false);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState(false);
  const [dragOver,    setDragOver]    = useState(false);
  const inputRef = useRef();

  const pickFile = (f) => {
    setError(''); setSuccess(false);
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) { setError('Only MP4, MKV, or MOV files are accepted.'); return; }
    if (f.size > MAX_MB * 1024 * 1024) { setError(`File must be under ${MAX_MB} MB.`); return; }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file)         { setError('Please select a video file.'); return; }
    if (!title.trim()) { setError('Title is required.'); return; }
    setBusy(true); setError(''); setProgress(0);
    const form = new FormData();
    form.append('video', file);
    form.append('title', title.trim());
    if (description.trim()) form.append('description', description.trim());
    try {
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'http://localhost/api/upload/');
        xhr.setRequestHeader('Authorization', `Bearer ${userToken}`);
        xhr.upload.onprogress = ev => {
          if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else {
            let msg = `Upload failed (${xhr.status})`;
            try { msg = JSON.parse(xhr.responseText)?.detail || msg; } catch { /* ignore */ }
            reject(new Error(msg));
          }
        };
        xhr.onerror = () => reject(new Error('Network error during upload.'));
        xhr.send(form);
      });
      setSuccess(true); setFile(null); setTitle(''); setDescription(''); setProgress(0);
      setTimeout(() => onUploaded?.(), 1800);
    } catch (err) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">

      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <span
            className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)', boxShadow: '0 0 20px rgba(99,102,241,0.35)' }}
          >
            <UploadCloud size={17} color="white" />
          </span>
          <h1 className="text-2xl font-bold text-white tracking-tight">Upload Video</h1>
        </div>
        <p className="text-sm ml-12" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Share your content · MP4, MKV, MOV · max {MAX_MB} MB
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Left — drop zone */}
          <div className="lg:col-span-2">
            <div
              onDrop={e => { e.preventDefault(); setDragOver(false); pickFile(e.dataTransfer.files?.[0]); }}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => !busy && inputRef.current?.click()}
              className="rounded-2xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center text-center"
              style={{
                minHeight: 280,
                borderColor: dragOver ? '#6366f1' : file ? 'rgba(99,102,241,0.45)' : 'rgba(255,255,255,0.09)',
                background: dragOver
                  ? 'rgba(99,102,241,0.1)'
                  : file
                    ? 'rgba(99,102,241,0.06)'
                    : 'rgba(255,255,255,0.02)',
                boxShadow: dragOver ? '0 0 32px rgba(99,102,241,0.15)' : 'none',
                transition: 'border-color 0.2s, background 0.2s, box-shadow 0.2s',
              }}
            >
              <input ref={inputRef} type="file" accept={ACCEPTED.join(',')} className="hidden"
                onChange={e => pickFile(e.target.files?.[0])} />

              {file ? (
                <div className="px-6 py-8 w-full">
                  <span
                    className="h-14 w-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}
                  >
                    <FileVideo size={26} style={{ color: '#818cf8' }} />
                  </span>
                  <p className="text-white font-semibold text-sm mb-1 truncate px-2">{file.name}</p>
                  <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    {(file.size / 1024 / 1024).toFixed(1)} MB
                  </p>
                  <div
                    className="rounded-lg px-3 py-2 text-xs mb-3 flex items-center gap-2"
                    style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc' }}
                  >
                    <CheckCircle2 size={13} /> Ready to upload
                  </div>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setFile(null); setTitle(''); }}
                    className="flex items-center gap-1.5 mx-auto text-xs transition"
                    style={{ color: 'rgba(255,255,255,0.3)' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
                  >
                    <X size={12} /> Remove file
                  </button>
                </div>
              ) : (
                <div className="px-6 py-10">
                  <span
                    className="h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <UploadCloud size={28} style={{ color: 'rgba(255,255,255,0.2)' }} />
                  </span>
                  <p className="font-semibold text-sm mb-1.5" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    {dragOver ? 'Drop it here!' : 'Drop video here'}
                  </p>
                  <p className="text-xs mb-5" style={{ color: 'rgba(255,255,255,0.25)' }}>or click to browse files</p>
                  <div
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.3)' }}
                  >
                    <Info size={11} /> MP4 · MKV · MOV · max {MAX_MB} MB
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right — form fields */}
          <div className="lg:col-span-3 flex flex-col gap-5">

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Title <span style={{ color: '#818cf8' }}>*</span>
              </label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="neu-input w-full px-4 text-sm"
                style={{ height: 80 }}
                placeholder="Give your video a great title…"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Description
                <span className="ml-2 normal-case font-normal" style={{ color: 'rgba(255,255,255,0.2)' }}>(optional)</span>
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={8}
                className="neu-input w-full px-4 py-3 text-sm resize-none"
                placeholder="Tell viewers what your video is about…"
              />
            </div>

            {/* Progress */}
            {busy && (
              <div
                className="rounded-xl p-4"
                style={{ background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.18)' }}
              >
                <div className="flex items-center justify-between text-xs mb-2.5" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  <span className="flex items-center gap-2">
                    <Loader2 size={12} className="animate-spin" style={{ color: '#818cf8' }} />
                    Uploading to server…
                  </span>
                  <span className="font-semibold" style={{ color: '#a5b4fc' }}>{progress}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${progress}%`, background: 'linear-gradient(90deg,#6366f1,#818cf8)', transition: 'width 0.3s ease' }}
                  />
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-start gap-3 rounded-xl px-4 py-3.5 text-sm"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', color: '#fca5a5' }}>
                <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="flex items-start gap-3 rounded-xl px-4 py-3.5 text-sm"
                style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.22)', color: '#6ee7b7' }}>
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Upload successful!</p>
                  <p className="text-xs mt-0.5" style={{ color: 'rgba(110,231,183,0.7)' }}>
                    Transcoding is queued — your video will appear as READY shortly.
                  </p>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={busy || !file}
              className="btn-primary w-full py-3 text-sm mt-auto"
            >
              {busy
                ? <span className="flex items-center justify-center gap-2">
                    <Loader2 size={15} className="animate-spin" /> Uploading…
                  </span>
                : <span className="flex items-center justify-center gap-2">
                    <UploadCloud size={15} /> Upload Video
                  </span>
              }
            </button>

            {/* Info note */}
            <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.2)' }}>
              Videos are automatically transcoded to H.264/AAC after upload
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
