let cachedFingerprint: string | null = null;

function getCanvasSignature(): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'no-canvas';
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 240, 60);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText('hiace-doctor-fp-v1', 8, 10);
    ctx.fillStyle = '#10b981';
    ctx.fillText('YE-773143897', 12, 32);
    return canvas.toDataURL();
  } catch {
    return 'canvas-err';
  }
}

function getWebGlSignature(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl || !('getExtension' in gl)) return 'no-webgl';
    const webgl = gl as WebGLRenderingContext;
    const dbg = webgl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return 'webgl-basic';
    const vendor = webgl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || '';
    const renderer = webgl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '';
    return `${vendor}|${renderer}`;
  } catch {
    return 'webgl-err';
  }
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function getDeviceFingerprint(): Promise<string> {
  if (cachedFingerprint) return cachedFingerprint;

  const tz = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown-tz';
    } catch {
      return 'unknown-tz';
    }
  })();

  const rawSignals = [
    navigator.userAgent || '',
    navigator.platform || '',
    navigator.language || '',
    String(screen.width || 0),
    String(screen.height || 0),
    String(screen.colorDepth || 0),
    String(navigator.hardwareConcurrency || 0),
    String(navigator.maxTouchPoints || 0),
    tz,
    getCanvasSignature(),
    getWebGlSignature(),
  ].join('||');

  try {
    const hex = await sha256Hex(rawSignals);
    cachedFingerprint = hex;
    return hex;
  } catch {
    // Deterministic fallback hash if subtle crypto unavailable
    let h1 = 0x811c9dc5;
    for (let i = 0; i < rawSignals.length; i++) {
      h1 ^= rawSignals.charCodeAt(i);
      h1 = Math.imul(h1, 0x01000193);
    }
    const fallback = `${(h1 >>> 0).toString(16).padStart(8, '0')}`.repeat(4);
    cachedFingerprint = fallback;
    return fallback;
  }
}
