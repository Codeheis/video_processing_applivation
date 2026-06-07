export function getTokenFromLocalStorage() {
  return localStorage.getItem('userToken') || '';
}

export function setTokenInLocalStorage(token) {
  if (token) localStorage.setItem('userToken', token);
  else localStorage.removeItem('userToken');
}

// ── View tracking ──────────────────────────────────────────────────────
// Stores a Set of video IDs already viewed, keyed by user id (or 'guest').
// This ensures view_count increments only once per user per video per browser.

function viewKey(userId) {
  return `vtube_viewed_${userId || 'guest'}`;
}

export function hasViewed(videoId, userId) {
  try {
    const raw = localStorage.getItem(viewKey(userId));
    if (!raw) return false;
    return JSON.parse(raw).includes(String(videoId));
  } catch { return false; }
}

export function markViewed(videoId, userId) {
  try {
    const key = viewKey(userId);
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    if (!list.includes(String(videoId))) {
      list.push(String(videoId));
      localStorage.setItem(key, JSON.stringify(list));
    }
  } catch { /* ignore */ }
}
