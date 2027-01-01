/* ============================================================================
   MOSABAQAT v2.0 — Core, SoundFX, Confetti, Identity & Firebase / Demo Store
   ============================================================================ */

let GAMES_RULES_JSON = '';
fetch('./database.rules.json').then(r => r.ok ? r.text() : '').then(t => { if (t) GAMES_RULES_JSON = t; }).catch(() => {});

const STORAGE_KEYS = {
  DB_URL: 'mosabaqat_db_url',
  PLAYER_ID: 'mosabaqat_player_id',
  PLAYER_SECRET: 'mosabaqat_player_secret',
  PLAYER_NAME: 'mosabaqat_player_name',
  ADMIN_PIN_VERIFIED: 'mosabaqat_admin_pin_ok',
  ADMIN_SESSION_SECRET: 'mosabaqat_admin_secret',
  SOUND_MUTED: 'mosabaqat_sound_muted',
  CUSTOM_CATS: 'mosabaqat_custom_cats_v1',
  QUIZ_SHOWN: 'mosabaqat_quiz_shown_v1'
};

/* ---------- Sound Effects Engine (Web Audio API, Zero External Files) ---------- */
const SoundFX = {
  ctx: null,
  muted: localStorage.getItem(STORAGE_KEYS.SOUND_MUTED) === '1',
  _ensure() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch (_) { return null; }
  },
  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem(STORAGE_KEYS.SOUND_MUTED, this.muted ? '1' : '0');
    const btn = document.getElementById('btn-hdr-sound');
    if (btn) btn.textContent = this.muted ? '🔇' : '🔊';
    showToast(this.muted ? '🔇 تم كتم المؤثرات الصوتية' : '🔊 تم تفعيل المؤثرات الصوتية');
  },
  _tone(freq, dur, type, vol, delay) {
    const c = this._ensure();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol || 0.14, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },
  click() { this._tone(520, 0.05, 'triangle', 0.08, 0); },
  tick() { this._tone(880, 0.04, 'square', 0.05, 0); },
  spinTick() { this._tone(640, 0.03, 'triangle', 0.09, 0); },
  correct() {
    this._tone(523.25, 0.12, 'triangle', 0.16, 0);
    this._tone(659.25, 0.12, 'triangle', 0.16, 0.09);
    this._tone(783.99, 0.22, 'triangle', 0.18, 0.18);
  },
  wrong() {
    this._tone(240, 0.18, 'sawtooth', 0.13, 0);
    this._tone(175, 0.28, 'sawtooth', 0.13, 0.14);
  },
  buzz() {
    this._tone(440, 0.09, 'sawtooth', 0.18, 0);
    this._tone(880, 0.22, 'square', 0.16, 0.07);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.22, 'triangle', 0.18, i * 0.11));
  }
};

/* ---------- Confetti Engine ---------- */
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#eab308', '#10b981', '#3b82f6', '#f43f5e', '#a855f7', '#ffffff'];
  const parts = Array.from({ length: 95 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 6,
    vx: (Math.random() - 0.5) * 4,
    vy: 3 + Math.random() * 4.5,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.2,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frames = 0;
  function frame() {
    frames++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (frames < 130) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(frame);
}

/* ---------- Sanitization & Security Helpers ---------- */
function esc(str) {
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function entSanitizeText(str, maxLen) {
  let s = String(str === undefined || str === null ? '' : str)
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (maxLen && s.length > maxLen) s = s.slice(0, maxLen).trim();
  return s;
}

function entHasDisallowedUrl(str) {
  return /(https?:\/\/|www\.)/i.test(String(str || ''));
}

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById('toast-box');
  if (!box) return;
  box.textContent = msg;
  box.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.style.display = 'none'; }, 3100);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'flex';
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function randomHex(byteLen) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(str) {
  const buf = new TextEncoder().encode(String(str || ''));
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

function validateStrictDbUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let val = String(raw).replace(/[\[\]]/g, '').trim();
  try {
    if (val.startsWith('http') && val.includes('?')) {
      const uWrap = new URL(val);
      const p = uWrap.searchParams.get('db') || uWrap.searchParams.get('url');
      if (p) val = p;
    } else if (val.startsWith('?')) {
      const sp = new URLSearchParams(val.slice(1));
      const p = sp.get('db') || sp.get('url');
      if (p) val = p;
    }
  } catch (_) {}
  if (!/^https?:\/\//i.test(val) && /^[A-Za-z0-9_-]{12,}$/.test(val)) {
    try {
      let b64 = val.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const dec = atob(b64).trim();
      if (/^https?:\/\//i.test(dec)) val = dec;
    } catch (_) {}
  }
  try {
    const u = new URL(val);
    if (u.protocol !== 'https:') return '';
    if (u.username || u.password || u.port || u.search || u.hash) return '';
    const host = u.hostname.toLowerCase();
    const isIo = host.endsWith('.firebaseio.com') && host.length > '.firebaseio.com'.length;
    const isApp = host.endsWith('.firebasedatabase.app') && host.length > '.firebasedatabase.app'.length;
    if (!isIo && !isApp) return '';
    return u.origin;
  } catch (_) { return ''; }
}

function encodeB64Url(str) {
  return btoa(String(str || '')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/* ---------- Persistent Device Player Identity ---------- */
function readCookie(name) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
}
function writeCookie(name, val) {
  const maxAge = 60 * 60 * 24 * 365;
  const sec = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = name + '=' + encodeURIComponent(val) + '; path=/; max-age=' + maxAge + '; SameSite=Lax' + sec;
}
function idbBackupRead(key) {
  return new Promise(resolve => {
    try {
      const req = indexedDB.open('mosabaqat_id_store', 1);
      req.onupgradeneeded = () => { req.result.createObjectStore('kv'); };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction('kv', 'readonly');
          const g = tx.objectStore('kv').get(key);
          g.onsuccess = () => resolve(g.result || '');
          g.onerror = () => resolve('');
        } catch (_) { resolve(''); }
      };
      req.onerror = () => resolve('');
    } catch (_) { resolve(''); }
  });
}
function idbBackupWrite(key, val) {
  try {
    const req = indexedDB.open('mosabaqat_id_store', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('kv'); };
    req.onsuccess = () => {
      try {
        const tx = req.result.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(val, key);
      } catch (_) {}
    };
  } catch (_) {}
}

async function ensureDevicePlayerIdentity() {
  let pid = localStorage.getItem(STORAGE_KEYS.PLAYER_ID) || readCookie('tg_pid') || (await idbBackupRead('pid')) || '';
  let psec = localStorage.getItem(STORAGE_KEYS.PLAYER_SECRET) || readCookie('tg_psec') || (await idbBackupRead('psec')) || '';
  let pname = localStorage.getItem(STORAGE_KEYS.PLAYER_NAME) || readCookie('tg_pname') || (await idbBackupRead('pname')) || '';

  if (!/^p_[0-9a-f]{16,32}$/.test(pid)) pid = 'p_' + randomHex(10);
  if (!/^[0-9a-f]{32,64}$/.test(psec)) psec = randomHex(24);

  saveDeviceIdentityLocally(pid, psec, pname);
  return { id: pid, secret: psec, name: pname };
}

function saveDeviceIdentityLocally(pid, psec, pname) {
  try {
    localStorage.setItem(STORAGE_KEYS.PLAYER_ID, pid);
    localStorage.setItem(STORAGE_KEYS.PLAYER_SECRET, psec);
    if (pname) localStorage.setItem(STORAGE_KEYS.PLAYER_NAME, pname);
  } catch (_) {}
  writeCookie('tg_pid', pid);
  writeCookie('tg_psec', psec);
  if (pname) writeCookie('tg_pname', pname);
  idbBackupWrite('pid', pid);
  idbBackupWrite('psec', psec);
  if (pname) idbBackupWrite('pname', pname);
}

/* ---------- Global App State ---------- */
let db = null;
let isDemoMode = false;
let isLocalServerMode = false;
let localBaseUrl = '';
let localServerInfo = { urls: [], port: 8080 };
let localStateCache = {};
let activeDbUrl = '';
let isAdminSession = false;
let isStageMode = false;
let myPlayer = { id: '', secret: '', name: '', team: '' };
let eventConfig = { title: 'مسابقات — ساحة المسابقات', joinCodeRequired: false, joinCodeHash: '', adminConfigured: false };
let playersMap = {};
let entServerOffsetMs = 0;
let heartbeatTimer = null;

/* ---------- Local Wi-Fi Server Store (SSE + REST) ---------- */
const localListeners = [];
function localGetAt(pathParts) {
  let cur = localStateCache;
  for (const p of pathParts) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[p];
  }
  return cur;
}
function notifyLocalListeners() {
  localListeners.forEach(item => {
    const val = localGetAt(item.parts);
    item.cb({ val: () => (val === undefined ? null : JSON.parse(JSON.stringify(val))) });
  });
}
async function localPost(endpoint, payload) {
  const res = await fetch((localBaseUrl || '') + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload || {})
  });
  const data = await res.json();
  if (data && data.state) {
    localStateCache = data.state;
    notifyLocalListeners();
  }
  return data;
}
function makeLocalRef(pathParts) {
  const pathStr = pathParts.join('/');
  return {
    child: sub => makeLocalRef(pathParts.concat(String(sub).split('/').filter(Boolean))),
    on: (ev, cb) => {
      if (ev === 'value') {
        localListeners.push({ parts: pathParts, cb });
        const val = localGetAt(pathParts);
        setTimeout(() => cb({ val: () => (val === undefined ? null : JSON.parse(JSON.stringify(val))) }), 10);
      }
    },
    once: async () => {
      const val = localGetAt(pathParts);
      return { val: () => (val === undefined ? null : JSON.parse(JSON.stringify(val))) };
    },
    set: async val => { await localPost('/api/set', { path: pathStr, value: val }); },
    update: async obj => { await localPost('/api/update', { path: pathStr, value: obj }); },
    remove: async () => { await localPost('/api/remove', { path: pathStr }); },
    push: async val => { return localPost('/api/push', { path: pathStr, value: val }); },
    transaction: (fn, cb) => {
      const cur = localGetAt(pathParts);
      const clone = cur === undefined ? null : JSON.parse(JSON.stringify(cur));
      const res = fn(clone);
      if (res === undefined) { if (cb) cb(null, false, { val: () => cur }); return; }
      localPost('/api/set', { path: pathStr, value: res })
        .then(() => { if (cb) cb(null, true, { val: () => res }); })
        .catch(err => { if (cb) cb(err, false); });
    }
  };
}

/* ---------- In-Memory Demo Store (Allows full offline/local preview) ---------- */
const DEMO_STATE = {
  config: { title: 'مسابقات — وضع العرض التجريبي', joinCodeRequired: false, joinCodeHash: '', adminConfigured: true },
  players: {},
  games: {
    quiz: { status: 'hidden', mode: 'solo', flow: 'auto', questionsPerCategory: 3, durationSec: 15, speedBonus: true, streakBonus: true, bank: [], playlist: [], scores: {}, streaks: {}, answers: {} },
    buzzer: { status: 'idle', mode: 'solo', prompt: '', roundNum: 1, buzzes: {}, scores: {} },
    millionaire: { status: 'idle', level: 0, lifelines: { fifty: true, audience: true, skip: true }, scores: {} },
    wheel: { status: 'idle', angle: 0, spinning: false, lastResult: '', targetPid: '', scores: {}, slices: [] },
    wordguess: { status: 'idle', word: '', hint: '', category: '', guessed: [], solvedBy: '', scores: {} },
    visual: { status: 'idle', riddles: [], index: 0, blur: 16, revealed: false, scores: {} },
    archive: {}
  }
};

function demoGetAt(pathParts) {
  let cur = DEMO_STATE;
  for (const p of pathParts) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[p];
  }
  return cur;
}
function demoSetAt(pathParts, val) {
  let cur = DEMO_STATE;
  for (let i = 0; i < pathParts.length - 1; i++) {
    const p = pathParts[i];
    if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
    cur = cur[p];
  }
  const last = pathParts[pathParts.length - 1];
  if (val === null || val === undefined) delete cur[last];
  else cur[last] = JSON.parse(JSON.stringify(val));
  notifyDemoListeners();
}
function demoUpdateAt(pathParts, obj) {
  let cur = DEMO_STATE;
  for (const p of pathParts) {
    if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
    cur = cur[p];
  }
  Object.keys(obj || {}).forEach(k => {
    if (obj[k] === null || obj[k] === undefined) delete cur[k];
    else cur[k] = JSON.parse(JSON.stringify(obj[k]));
  });
  notifyDemoListeners();
}

const demoListeners = [];
function notifyDemoListeners() {
  demoListeners.forEach(item => {
    const val = demoGetAt(item.parts);
    item.cb({ val: () => (val === undefined ? null : JSON.parse(JSON.stringify(val))) });
  });
}

function makeDemoRef(pathParts) {
  return {
    child: sub => makeDemoRef(pathParts.concat(String(sub).split('/').filter(Boolean))),
    on: (ev, cb) => {
      if (ev === 'value') {
        demoListeners.push({ parts: pathParts, cb });
        const val = demoGetAt(pathParts);
        setTimeout(() => cb({ val: () => (val === undefined ? null : JSON.parse(JSON.stringify(val))) }), 10);
      }
    },
    once: async () => {
      const val = demoGetAt(pathParts);
      return { val: () => (val === undefined ? null : JSON.parse(JSON.stringify(val))) };
    },
    set: async val => { demoSetAt(pathParts, val); },
    update: async obj => { demoUpdateAt(pathParts, obj); },
    remove: async () => { demoSetAt(pathParts, null); },
    push: async val => {
      const key = 'd_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      demoSetAt(pathParts.concat([key]), val);
      return { key };
    },
    transaction: (fn, cb) => {
      const cur = demoGetAt(pathParts);
      const clone = cur === undefined ? null : JSON.parse(JSON.stringify(cur));
      const res = fn(clone);
      if (res === undefined) {
        if (cb) cb(null, false, { val: () => cur });
        return;
      }
      demoSetAt(pathParts, res);
      if (cb) cb(null, true, { val: () => res });
    }
  };
}

function entIsAdmin() { return isAdminSession; }
function entIsValidPlayerId(id) { return /^p_[0-9a-f]{16,32}$/.test(String(id || '')); }
function entServerNow() { return Date.now() + (entServerOffsetMs || 0); }

function entRef(subPath) {
  if (isLocalServerMode) {
    const clean = String(subPath || '').split('/').filter(Boolean);
    return makeLocalRef(['games'].concat(clean));
  }
  if (isDemoMode) {
    const clean = String(subPath || '').split('/').filter(Boolean);
    return makeDemoRef(['games'].concat(clean));
  }
  const base = db.ref('games');
  return subPath ? base.child(subPath) : base;
}

function rootRef(path) {
  if (isLocalServerMode) {
    return makeLocalRef(String(path || '').split('/').filter(Boolean));
  }
  if (isDemoMode) {
    return makeDemoRef(String(path || '').split('/').filter(Boolean));
  }
  return db.ref(path);
}

function entNormalizeArrayOrObj(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === 'object') {
    return Object.keys(val)
      .sort((a, b) => Number(a) - Number(b))
      .map(k => val[k])
      .filter(Boolean);
  }
  return [];
}

/* ---------- Navigation & Stage Mode ---------- */
function switchPane(name, navBtn) {
  SoundFX.click();
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('pane-' + name);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  if (navBtn) navBtn.classList.add('active');
  else {
    const nb = document.getElementById('nav-' + name);
    if (nb) nb.classList.add('active');
  }
  if (typeof renderAllViews === 'function') renderAllViews();
}

function toggleStageMode() {
  isStageMode = !isStageMode;
  document.body.classList.toggle('stage-mode', isStageMode);
  const btn = document.getElementById('btn-hdr-stage');
  if (btn) btn.classList.toggle('active-toggle', isStageMode);
  SoundFX.click();
  showToast(isStageMode ? '📺 تم تفعيل وضع شاشة الجمهور' : '📱 تم العودة للوضع العادي');
}

function updateHeaderUI() {
  const t = document.getElementById('hdr-event-title');
  if (t) t.textContent = eventConfig.title || 'مسابقات — ساحة المسابقات';

  const pn = document.getElementById('hdr-player-name');
  if (pn) pn.textContent = myPlayer.name || (isAdminSession ? 'المسؤول' : 'غير مسجل');

  const rp = document.getElementById('hdr-role-pill');
  if (rp) {
    if (isLocalServerMode) {
      rp.textContent = isAdminSession ? 'مسؤول (وايفاي محلي)' : 'متسابق (وايفاي محلي)';
      rp.className = isAdminSession ? 'role-pill admin' : 'role-pill';
    } else if (isDemoMode) {
      rp.textContent = isAdminSession ? 'مسؤول (عرض)' : 'متسابق (عرض)';
      rp.className = 'role-pill demo';
    } else if (isAdminSession) {
      rp.textContent = 'المسؤول';
      rp.className = 'role-pill admin';
    } else {
      rp.textContent = 'متسابق';
      rp.className = 'role-pill';
    }
  }

  const tp = document.getElementById('hdr-team-pill');
  const myTeam = getPlayerTeam(myPlayer.id);
  if (tp) {
    if (myTeam) {
      tp.style.display = 'inline-flex';
      tp.textContent = myTeam;
    } else {
      tp.style.display = 'none';
    }
  }

  const btnProf = document.getElementById('btn-hdr-profile');
  if (btnProf) btnProf.style.display = (activeDbUrl || isDemoMode || isLocalServerMode) ? 'inline-flex' : 'none';

  const navPlayers = document.getElementById('nav-players');
  if (navPlayers) navPlayers.style.display = isAdminSession ? 'flex' : 'none';

  ['admin-quiz-bar', 'admin-buzzer-bar', 'admin-games-bar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = isAdminSession ? 'block' : 'none';
  });

  const hsBanner = document.getElementById('admin-hotspot-banner');
  const hsUrlEl = document.getElementById('admin-hotspot-url');
  if (hsBanner) {
    if (isAdminSession && isLocalServerMode) {
      hsBanner.style.display = 'block';
      if (hsUrlEl) {
        const urls = (localServerInfo && localServerInfo.urls && localServerInfo.urls.length) ? localServerInfo.urls : [location.origin];
        hsUrlEl.textContent = urls[0];
      }
    } else {
      hsBanner.style.display = 'none';
    }
  }
}

/* ---------- Demo Mode Launcher ---------- */
async function startDemoMode() {
  isDemoMode = true;
  isAdminSession = true;
  activeDbUrl = 'demo://local';
  document.getElementById('setup-welcome-card').style.display = 'none';

  if (!myPlayer.name) myPlayer.name = 'أحمد';
  saveDeviceIdentityLocally(myPlayer.id, myPlayer.secret, myPlayer.name);

  // Seed realistic demo players
  const now = Date.now();
  DEMO_STATE.players = {
    [myPlayer.id]: { id: myPlayer.id, name: myPlayer.name, tokenHash: '0'.repeat(64), joinedAt: now, lastSeenAt: now, team: 'فريق أ' },
    'p_1111111111111111': { id: 'p_1111111111111111', name: 'سارة محمد', tokenHash: '1'.repeat(64), joinedAt: now, lastSeenAt: now, team: 'فريق ب' },
    'p_2222222222222222': { id: 'p_2222222222222222', name: 'عمر خالد', tokenHash: '2'.repeat(64), joinedAt: now, lastSeenAt: now, team: 'فريق أ' },
    'p_3333333333333333': { id: 'p_3333333333333333', name: 'ليلى حسن', tokenHash: '3'.repeat(64), joinedAt: now, lastSeenAt: now, team: 'فريق ب' }
  };

  startFirebaseListeners();
  updateHeaderUI();
  showToast('🎮 تم تفعيل وضع العرض التجريبي بصلاحيات المسؤول!');
}

/* ---------- Admin & DB Setup ---------- */
function openPasteDbLinkModal() { openModal('modal-paste-db'); }
function applyPastedDbLink() {
  const val = document.getElementById('paste-db-inp').value.trim();
  const clean = validateStrictDbUrl(val);
  if (!clean) return showToast('⚠️ الرابط المدخل غير صالح لقاعدة Firebase RTDB');
  localStorage.setItem(STORAGE_KEYS.DB_URL, clean);
  location.href = location.pathname + '?db=' + encodeB64Url(clean);
}

function openAdminAuthModal() {
  if (isDemoMode || isLocalServerMode) {
    isAdminSession = !isAdminSession;
    updateHeaderUI();
    renderAllViews();
    return showToast(isAdminSession ? '🎛️ وضع المسؤول مفعّل' : '👤 تم التبديل لعرض المتسابق');
  }
  if (!activeDbUrl) return openAdminSetupModal();
  const st = document.getElementById('adm-auth-status');
  const err = document.getElementById('adm-auth-err');
  if (err) err.style.display = 'none';
  if (isAdminSession) {
    if (confirm('هل تريد الخروج من وضع المسؤول والعودة لوضع المتسابق؟')) {
      isAdminSession = false;
      localStorage.removeItem(STORAGE_KEYS.ADMIN_PIN_VERIFIED);
      updateHeaderUI();
      switchPane('quiz');
      showToast('تم الخروج من وضع المسؤول');
    }
    return;
  }
  if (st) st.textContent = 'أدخل رمز المسؤول الذي أنشأته عند تهيئة قاعدة المسابقات.';
  openModal('modal-admin-auth');
}

async function submitAdminPinLogin() {
  const pin = (document.getElementById('adm-pin-inp').value || '').trim();
  const err = document.getElementById('adm-auth-err');
  if (err) err.style.display = 'none';
  if (!pin || pin.length < 4) {
    if (err) { err.textContent = 'أدخل رمز مسؤول صحيحاً (4 أحرف على الأقل).'; err.style.display = 'block'; }
    return;
  }
  try {
    const saltSnap = await db.ref('admin_auth/salt').once('value');
    const salt = saltSnap.val();
    if (!salt) {
      if (err) { err.textContent = 'لم يتم تهيئة رمز المسؤول بعد. استخدم «تهيئة القاعدة».'; err.style.display = 'block'; }
      return;
    }
    const h = await sha256Hex(salt + ':' + pin);
    const pinHash = 'sha256:' + salt + ':' + h;
    const sessKey = 's_' + randomHex(10);
    await db.ref('admin_auth/verify/' + sessKey).set(pinHash);
    await db.ref('admin_auth/verify/' + sessKey).remove().catch(() => {});

    isAdminSession = true;
    localStorage.setItem(STORAGE_KEYS.ADMIN_PIN_VERIFIED, pinHash);
    closeModal('modal-admin-auth');
    updateHeaderUI();
    renderAllViews();
    showToast('✅ تم تفعيل وضع المسؤول');
  } catch (_) {
    if (err) { err.textContent = '❌ رمز المسؤول غير صحيح أو تعذر التحقق.'; err.style.display = 'block'; }
  }
}

function openAdminSetupModal() {
  closeModal('modal-admin-auth');
  if (activeDbUrl && activeDbUrl.startsWith('https://')) document.getElementById('setup-db-url').value = activeDbUrl;
  const err = document.getElementById('setup-err-msg');
  if (err) err.style.display = 'none';
  openModal('modal-admin-setup');
}

async function runAdminDbSetup() {
  const rawUrl = document.getElementById('setup-db-url').value.trim();
  const secret = document.getElementById('setup-db-secret').value.trim();
  const title = entSanitizeText(document.getElementById('setup-event-title').value, 80) || 'مسابقات — ساحة المسابقات';
  const pin = document.getElementById('setup-admin-pin').value.trim();
  const err = document.getElementById('setup-err-msg');
  const btn = document.getElementById('btn-run-setup');
  err.style.display = 'none';

  const cleanUrl = validateStrictDbUrl(rawUrl);
  if (!cleanUrl) {
    err.textContent = '❌ رابط قاعدة البيانات غير صالح. يجب أن ينتهي بـ .firebaseio.com أو .firebasedatabase.app';
    err.style.display = 'block';
    return;
  }
  if (!pin || pin.length < 4) {
    err.textContent = '❌ أنشئ رمز مسؤول من 4 أحرف/أرقام على الأقل.';
    err.style.display = 'block';
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ جارٍ التجهيز...';

  try {
    if (secret && GAMES_RULES_JSON) {
      const rulesRes = await fetch(cleanUrl + '/.settings/rules.json?auth=' + encodeURIComponent(secret), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: GAMES_RULES_JSON
      });
      if (!rulesRes.ok) throw new Error('فشل نشر قواعد الأمان (' + rulesRes.status + ') — تأكد من Database Auth Secret');
    }

    const salt = randomHex(8);
    const h = await sha256Hex(salt + ':' + pin);
    const pinHash = 'sha256:' + salt + ':' + h;

    localStorage.setItem(STORAGE_KEYS.DB_URL, cleanUrl);
    localStorage.setItem(STORAGE_KEYS.ADMIN_PIN_VERIFIED, pinHash);
    if (secret) sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION_SECRET, secret);

    const authQ = secret ? ('?auth=' + encodeURIComponent(secret)) : '';
    const checkSalt = await fetch(cleanUrl + '/admin_auth/salt.json' + authQ).then(r => r.json()).catch(() => null);
    if (!checkSalt) {
      await fetch(cleanUrl + '/admin_auth/salt.json' + authQ, { method: 'PUT', body: JSON.stringify(salt) });
      await fetch(cleanUrl + '/admin_auth/pinHash.json' + authQ, { method: 'PUT', body: JSON.stringify(pinHash) });
    }
    await fetch(cleanUrl + '/config.json' + authQ, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, adminConfigured: true, updatedAt: Date.now() })
    });

    showToast('✅ تم تجهيز القاعدة ونشر قواعد الأمان بنجاح!');
    setTimeout(() => { location.href = location.pathname + '?db=' + encodeB64Url(cleanUrl); }, 700);
  } catch (e) {
    err.textContent = '❌ ' + (e.message || 'تعذر الاتصال بقاعدة Firebase');
    err.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.textContent = '🚀 حفظ ونشر قواعد الأمان';
  }
}

/* ---------- Player Entry & Management ---------- */
function openPlayerEntryModal(allowCancel) {
  const badge = document.getElementById('pe-device-badge');
  const inp = document.getElementById('pe-name-inp');
  const codeWrap = document.getElementById('pe-code-wrap');
  const cancelBtn = document.getElementById('pe-cancel-btn');
  const err = document.getElementById('pe-err-msg');
  if (err) err.style.display = 'none';
  if (badge) badge.textContent = '📱 معرّف جهازك الدائم: ' + myPlayer.id.slice(0, 10) + '...';
  if (inp) inp.value = myPlayer.name || '';
  if (codeWrap) codeWrap.style.display = (!isAdminSession && eventConfig.joinCodeRequired) ? 'block' : 'none';
  if (cancelBtn) cancelBtn.style.display = allowCancel ? 'inline-flex' : 'none';
  openModal('modal-player-entry');
}

async function submitPlayerEntry() {
  const rawName = document.getElementById('pe-name-inp').value;
  const cleanName = entSanitizeText(rawName, 50);
  const err = document.getElementById('pe-err-msg');
  if (err) err.style.display = 'none';

  if (cleanName.length < 2 || entHasDisallowedUrl(cleanName)) {
    err.textContent = '❌ اكتب اسماً صحيحاً (من حرفين إلى 50 حرفاً وبدون روابط).';
    err.style.display = 'block';
    return;
  }

  if (!isAdminSession && eventConfig.joinCodeRequired && eventConfig.joinCodeHash) {
    const code = (document.getElementById('pe-code-inp').value || '').trim();
    const h = await sha256Hex(code);
    if (h !== eventConfig.joinCodeHash) {
      err.textContent = '❌ كود الدخول غير صحيح. اطلبه من المسؤول.';
      err.style.display = 'block';
      return;
    }
  }

  myPlayer.name = cleanName;
  saveDeviceIdentityLocally(myPlayer.id, myPlayer.secret, cleanName);
  await registerOrRefreshPlayerInRtdb(cleanName);
  closeModal('modal-player-entry');
  updateHeaderUI();
  renderAllViews();
  showToast('👋 أهلاً بك يا ' + cleanName);
}

async function registerOrRefreshPlayerInRtdb(displayName) {
  if ((!db && !isDemoMode && !isLocalServerMode) || !entIsValidPlayerId(myPlayer.id) || !displayName) return;
  const tokenHash = await sha256Hex(myPlayer.secret);
  const existing = playersMap[myPlayer.id];
  const pRef = rootRef('players/' + myPlayer.id);
  if (!existing) {
    await pRef.set({
      id: myPlayer.id,
      name: displayName,
      tokenHash,
      joinedAt: entServerNow(),
      lastSeenAt: entServerNow(),
      team: ''
    });
  } else {
    await pRef.update({
      name: displayName,
      lastSeenAt: entServerNow()
    });
  }
}

function startPlayerHeartbeat() {
  clearInterval(heartbeatTimer);
  heartbeatTimer = setInterval(() => {
    if ((db || isDemoMode || isLocalServerMode) && entIsValidPlayerId(myPlayer.id) && myPlayer.name && playersMap[myPlayer.id]) {
      rootRef('players/' + myPlayer.id + '/lastSeenAt').set(entServerNow()).catch(() => {});
    }
  }, 25000);
}

function getAllPlayersList() {
  return Object.keys(playersMap || {})
    .filter(entIsValidPlayerId)
    .map(id => playersMap[id])
    .filter(p => p && p.name);
}
function getPlayerName(pid) {
  if (pid === myPlayer.id && myPlayer.name) return myPlayer.name;
  return (playersMap[pid] && playersMap[pid].name) ? playersMap[pid].name : 'متسابق';
}
function getPlayerTeam(pid) {
  const t = (playersMap[pid] && playersMap[pid].team) || '';
  return (t === 'فريق أ' || t === 'فريق ب') ? t : '';
}
function isPlayerOnline(p) {
  return p && p.lastSeenAt && (entServerNow() - Number(p.lastSeenAt)) < 90000;
}

function assignPlayerTeam(pid, teamVal) {
  if (!isAdminSession || (!db && !isDemoMode && !isLocalServerMode) || !entIsValidPlayerId(pid)) return;
  const safeTeam = (teamVal === 'فريق أ' || teamVal === 'فريق ب') ? teamVal : '';
  rootRef('players/' + pid + '/team').set(safeTeam)
    .then(() => {
      if (entQuizData && entQuizData.status !== 'hidden') {
        entRef('quiz/teams/' + pid).set(safeTeam || null);
      }
      showToast('✓ تم تحديث الفريق');
    });
}

function autoBalanceTeams() {
  if (!isAdminSession || (!db && !isDemoMode && !isLocalServerMode)) return;
  const list = getAllPlayersList().slice().sort(() => Math.random() - 0.5);
  if (!list.length) return showToast('لا يوجد لاعبون مسجلون');
  const updates = {};
  list.forEach((p, idx) => {
    const tm = idx % 2 === 0 ? 'فريق أ' : 'فريق ب';
    updates['players/' + p.id + '/team'] = tm;
    if (entQuizData && entQuizData.status !== 'hidden') {
      updates['games/quiz/teams/' + p.id] = tm;
    }
  });
  if (isDemoMode) {
    list.forEach((p, idx) => {
      DEMO_STATE.players[p.id].team = idx % 2 === 0 ? 'فريق أ' : 'فريق ب';
    });
    notifyDemoListeners();
    showToast('🎲 تم توزيع اللاعبين عشوائياً على فريق أ وفريق ب');
  } else if (isLocalServerMode) {
    localPost('/api/update', { path: '', value: updates }).then(() => showToast('🎲 تم توزيع اللاعبين عشوائياً على فريق أ وفريق ب'));
  } else {
    db.ref().update(updates).then(() => showToast('🎲 تم توزيع اللاعبين عشوائياً على فريق أ وفريق ب'));
  }
}

function removePlayerByAdmin(pid, pName) {
  if (!isAdminSession || (!db && !isDemoMode && !isLocalServerMode) || !entIsValidPlayerId(pid)) return;
  if (!confirm('حذف المشارك "' + pName + '" من الجلسة؟')) return;
  rootRef('players/' + pid).remove().then(() => showToast('تم حذف المشارك'));
}

function toggleJoinCodeSetting() {
  const chk = document.getElementById('adm-join-code-chk').checked;
  document.getElementById('adm-join-code-inp').disabled = !chk;
}

async function saveEventConfig() {
  if (!isAdminSession || (!db && !isDemoMode && !isLocalServerMode)) return;
  const title = entSanitizeText(document.getElementById('adm-event-title-inp').value, 80) || 'مسابقات — ساحة المسابقات';
  const req = document.getElementById('adm-join-code-chk').checked;
  const code = (document.getElementById('adm-join-code-inp').value || '').trim();
  const patch = { title, joinCodeRequired: req, updatedAt: entServerNow() };
  if (req && code) patch.joinCodeHash = await sha256Hex(code);
  else if (!req) patch.joinCodeHash = '';
  await rootRef('config').update(patch);
  showToast('✅ تم حفظ إعدادات الفعالية');
}

function copyGuestInviteLink() {
  if (isLocalServerMode) {
    const localUrl = (localServerInfo.urls && localServerInfo.urls[0]) || location.origin;
    return copyTextFallback(localUrl, '📋 تم نسخ رابط الشبكة المحلية! شاركه مع المتصلين بالوايفاي.');
  }
  if (!activeDbUrl || isDemoMode) return showToast('اربط قاعدة Firebase أولاً لمشاركة رابط خارجي');
  const url = location.origin + location.pathname + '?db=' + encodeB64Url(activeDbUrl);
  copyTextFallback(url, '📋 تم نسخ رابط اللاعبين الخارجي! أرسله للمتسابقين.');
}
function copyAdminAccessLink() {
  if (isLocalServerMode) {
    const localUrl = ((localServerInfo.urls && localServerInfo.urls[0]) || location.origin) + '?admin=1';
    return copyTextFallback(localUrl, '🔐 تم نسخ رابط المسؤول المحلي.');
  }
  if (!activeDbUrl || isDemoMode) return showToast('اربط قاعدة Firebase أولاً');
  const url = location.origin + location.pathname + '?db=' + encodeB64Url(activeDbUrl) + '&admin=1';
  copyTextFallback(url, '🔐 تم نسخ رابط دخول المسؤول.');
}
function copyTextFallback(text, okMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => prompt('انسخ الرابط:', text));
  } else {
    prompt('انسخ الرابط:', text);
  }
}

/* ---------- Unified Scoreboard & Team Battle Helper ---------- */
function getUnifiedStandings() {
  const totals = {};
  const addMap = (mapObj, weight = 1) => {
    Object.keys(mapObj || {}).forEach(pid => {
      if (!entIsValidPlayerId(pid)) return;
      totals[pid] = (totals[pid] || 0) + (Number(mapObj[pid]) || 0) * weight;
    });
  };
  addMap(entQuizData && entQuizData.scores);
  addMap(buzzerData && buzzerData.scores);
  addMap(millionaireData && millionaireData.scores);
  addMap(wheelData && wheelData.scores);
  addMap(wordguessData && wordguessData.scores);
  addMap(visualData && visualData.scores);

  getAllPlayersList().forEach(p => {
    if (totals[p.id] === undefined) totals[p.id] = 0;
  });

  return Object.keys(totals).map(pid => ({
    id: pid,
    name: getPlayerName(pid),
    team: getPlayerTeam(pid),
    score: Math.round(totals[pid])
  })).sort((a, b) => b.score - a.score);
}

function renderTeamBattleHtml(scoreMap) {
  let teamA = 0, teamB = 0;
  Object.keys(scoreMap || {}).forEach(pid => {
    if (!entIsValidPlayerId(pid)) return;
    const t = getPlayerTeam(pid);
    const val = Number(scoreMap[pid]) || 0;
    if (t === 'فريق أ') teamA += val;
    else if (t === 'فريق ب') teamB += val;
  });
  const sum = Math.max(1, Math.max(0, teamA) + Math.max(0, teamB));
  const pctA = (teamA <= 0 && teamB <= 0) ? 50 : Math.round((Math.max(0, teamA) / sum) * 100);
  const pctB = 100 - pctA;
  return `
    <div class="team-battle-bar">
      <div class="team-battle-labels">
        <span style="color:var(--team-a);">🔵 فريق أ: ${teamA} نقطة</span>
        <span style="color:var(--team-b);">🔴 فريق ب: ${teamB} نقطة</span>
      </div>
      <div class="team-battle-track">
        <div class="team-battle-a" style="width:${pctA}%"></div>
        <div class="team-battle-b" style="width:${pctB}%"></div>
      </div>
    </div>`;
}
