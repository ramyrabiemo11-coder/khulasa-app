export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function detectFileKind(file) {
  if (!file) return 'unknown';
  const name = (file.name || '').toLowerCase();
  const type = (file.type || '').toLowerCase();
  if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|flac)$/.test(name)) return 'audio';
  if (type.startsWith('video/') || /\.(mp4|mov|webm|mkv|m4v)$/.test(name)) return 'video';
  return 'unknown';
}

export function safeLoadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function safeSaveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently
  }
}

/**
 * Extracts 3 preview keyframe thumbnails + metadata from a user-uploaded reference video
 * purely client-side using HTML5 video + canvas.
 */
export async function extractVideoReferenceMeta(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    const cleanup = () => {
      URL.revokeObjectURL(url);
    };

    const fallbackResult = () => {
      cleanup();
      resolve({
        fileName: file.name,
        durationSec: 0,
        width: 0,
        height: 0,
        thumbnails: [],
        dominantHex: '#0F6B6E'
      });
    };

    video.onerror = fallbackResult;

    video.onloadedmetadata = async () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;
      const timestamps =
        duration > 2 ? [duration * 0.15, duration * 0.5, duration * 0.82] : [0];
      const thumbnails = [];

      const canvas = document.createElement('canvas');
      const targetW = 320;
      const targetH = height && width ? Math.round((height / width) * targetW) : 180;
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');

      for (const t of timestamps) {
        try {
          await new Promise((resSeek) => {
            const timer = setTimeout(resSeek, 1500);
            video.onseeked = () => {
              clearTimeout(timer);
              resSeek();
            };
            video.currentTime = Math.min(Math.max(t, 0), Math.max(duration - 0.1, 0));
          });
          ctx.drawImage(video, 0, 0, targetW, targetH);
          thumbnails.push(canvas.toDataURL('image/jpeg', 0.72));
        } catch {
          // Ignore individual frame failure
        }
      }

      cleanup();
      resolve({
        fileName: file.name,
        durationSec: duration,
        width,
        height,
        thumbnails
      });
    };
  });
}

export function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
