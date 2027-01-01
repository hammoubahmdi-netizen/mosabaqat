/* ============================================================================
   MOSABAQAT v2.0 — App Bootstrap, Local Wi-Fi SSE & Firebase Listeners
   ============================================================================ */

function renderAllViews() {
  renderQuizArenaView();
  renderBuzzerView();
  renderGamesHubView();
  renderLeaderboardView();
  renderPlayersAdminView();
  renderArchiveView();
}

function startFirebaseListeners() {
  if (!isDemoMode && !isLocalServerMode && db) {
    db.ref('.info/serverTimeOffset').on('value', s => {
      entServerOffsetMs = Number(s.val()) || 0;
    });
  }

  rootRef('config').on('value', snap => {
    const val = snap.val() || {};
    eventConfig = {
      title: val.title || 'مسابقات — ساحة المسابقات',
      joinCodeRequired: !!val.joinCodeRequired,
      joinCodeHash: val.joinCodeHash || '',
      adminConfigured: !!val.adminConfigured
    };
    updateHeaderUI();
    renderPlayersAdminView();
  });

  rootRef('players').on('value', snap => {
    playersMap = snap.val() || {};
    if (myPlayer.id && playersMap[myPlayer.id] && playersMap[myPlayer.id].name) {
      myPlayer.name = playersMap[myPlayer.id].name;
      myPlayer.team = playersMap[myPlayer.id].team || '';
      saveDeviceIdentityLocally(myPlayer.id, myPlayer.secret, myPlayer.name);
    }
    updateHeaderUI();
    renderAllViews();
  });

  entRef('quiz').on('value', snap => {
    const val = snap.val();
    if (val) {
      entQuizData = Object.assign({}, entQuizData, val);
    }
    if (entIsAdmin() && (!val || (!val.bankInitialized && entNormalizeArrayOrObj(val.bank).length === 0))) {
      const defBank = ENT_DEFAULT_BANK.map((q, i) => ({ ...q, id: 'def_' + i }));
      entRef('quiz').update({ bank: defBank, bankInitialized: true });
    }
    renderQuizArenaView();
    renderLeaderboardView();
  });

  entRef('buzzer').on('value', snap => {
    const val = snap.val();
    if (val) buzzerData = Object.assign({}, buzzerData, val);
    renderBuzzerView();
    renderLeaderboardView();
  });

  entRef('millionaire').on('value', snap => {
    const val = snap.val();
    if (val) millionaireData = Object.assign({}, millionaireData, val);
    renderMillionaireView();
    renderLeaderboardView();
  });

  entRef('wheel').on('value', snap => {
    const val = snap.val();
    if (val) wheelData = Object.assign({}, wheelData, val);
    renderWheelView();
    renderLeaderboardView();
  });

  entRef('wordguess').on('value', snap => {
    const val = snap.val();
    if (val) wordguessData = Object.assign({}, wordguessData, val);
    renderWordGuessView();
    renderLeaderboardView();
  });

  entRef('visual').on('value', snap => {
    const val = snap.val();
    if (val) visualData = Object.assign({}, visualData, val);
    renderVisualView();
    renderLeaderboardView();
  });

  entRef('archive').on('value', snap => {
    const raw = snap.val() || {};
    entArchiveList = Object.keys(raw).map(k => ({ id: k, ...raw[k] })).sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
    renderArchiveView();
  });

  startPlayerHeartbeat();
}

async function detectLocalServer(baseUrl) {
  try {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 900);
    const res = await fetch((baseUrl || '') + '/api/info', { signal: ctrl.signal, cache: 'no-store' });
    clearTimeout(tid);
    if (!res.ok) return null;
    const data = await res.json();
    return (data && data.ok && data.mode === 'local') ? data : null;
  } catch (_) {
    return null;
  }
}

async function connectToLocalServer(baseUrl, localInfo, asAdmin) {
  isLocalServerMode = true;
  localBaseUrl = baseUrl || '';
  localServerInfo = localInfo;
  document.getElementById('setup-welcome-card').style.display = 'none';

  const stRes = await fetch(localBaseUrl + '/api/state', { cache: 'no-store' }).then(r => r.json()).catch(() => null);
  if (stRes && stRes.state) {
    localStateCache = stRes.state;
    if (stRes.nowMs) entServerOffsetMs = Number(stRes.nowMs) - Date.now();
  }
  if (asAdmin || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    isAdminSession = true;
  }

  let lastLocalRev = (stRes && stRes.rev) || 0;
  const es = new EventSource(localBaseUrl + '/api/stream');
  es.addEventListener('state', ev => {
    try {
      const parsed = JSON.parse(ev.data);
      if (parsed && parsed.state) {
        lastLocalRev = parsed.rev || lastLocalRev;
        localStateCache = parsed.state;
        notifyLocalListeners();
      }
    } catch (_) {}
  });
  setInterval(() => {
    fetch(localBaseUrl + '/api/state', { cache: 'no-store' }).then(r => r.json()).then(d => {
      if (d && d.ok && d.rev !== lastLocalRev && d.state) {
        lastLocalRev = d.rev;
        localStateCache = d.state;
        notifyLocalListeners();
      }
    }).catch(() => {});
  }, 1500);

  startFirebaseListeners();
  updateHeaderUI();

  if (!myPlayer.name && !isAdminSession) {
    openPlayerEntryModal(false);
  } else if (myPlayer.name) {
    registerOrRefreshPlayerInRtdb(myPlayer.name);
  }
  const firstUrl = (localInfo.urls && localInfo.urls[0]) || '';
  showToast('📡 خادم الوايفاي يعمل' + (firstUrl ? (' — ' + firstUrl) : ''));
}

const CLOUD_RUN_URL = 'https://mosabaqat-290793007521.europe-west1.run.app';

async function connectToCloudServer() {
  try {
    showToast('☁️ جارٍ الاتصال بالقاعدة السحابية...');
    const info = await detectLocalServer(CLOUD_RUN_URL);
    if (!info) return showToast('❌ تعذر الوصول للخادم السحابي — تحقق من الإنترنت');
    await connectToLocalServer(CLOUD_RUN_URL, { ok: true, mode: 'cloud', isCloud: true, urls: [CLOUD_RUN_URL] }, true);
  } catch (_) {
    showToast('❌ تعذر الاتصال بالخادم السحابي');
  }
}

async function startNativeHotspotServer() {
  try {
    const cap = window.Capacitor;
    if (!cap || !cap.Plugins || !cap.Plugins.LocalServer) {
      return showToast('⚠️ هذه الميزة متوفرة داخل تطبيق أندرويد APK');
    }
    const res = await cap.Plugins.LocalServer.start({ port: 8080 });
    if (res && res.ok) {
      await connectToLocalServer('http://127.0.0.1:8080', res, true);
    }
  } catch (e) {
    showToast('❌ تعذر تشغيل الخادم المحلي: ' + (e.message || ''));
  }
}

let deferredPwaPrompt = null;

function isRunningStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isIosSafari() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent || '') && !window.MSStream;
}

async function triggerPwaInstall() {
  if (deferredPwaPrompt) {
    deferredPwaPrompt.prompt();
    const res = await deferredPwaPrompt.userChoice.catch(() => null);
    deferredPwaPrompt = null;
    const btn = document.getElementById('btn-hdr-install');
    if (btn && res && res.outcome === 'accepted') btn.style.display = 'none';
    return;
  }
  if (isIosSafari()) {
    showToast('📲 للتثبيت على آيفون: اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية»');
  } else {
    showToast('📲 من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة للشاشة الرئيسية»');
  }
}

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPwaPrompt = e;
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const btn = document.getElementById('btn-hdr-install');
  if (btn && !isNative && !isRunningStandalone()) {
    btn.style.display = 'inline-flex';
  }
});

window.addEventListener('appinstalled', () => {
  deferredPwaPrompt = null;
  const btn = document.getElementById('btn-hdr-install');
  if (btn) btn.style.display = 'none';
  showToast('✅ تم تثبيت تطبيق مسابقات على جهازك!');
});

window.addEventListener('DOMContentLoaded', async () => {
  myPlayer = await ensureDevicePlayerIdentity();
  const btnSound = document.getElementById('btn-hdr-sound');
  if (btnSound) btnSound.textContent = SoundFX.muted ? '🔇' : '🔊';

  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const btnHotspot = document.getElementById('btn-native-hotspot');
  if (btnHotspot && isNative) btnHotspot.style.display = 'inline-flex';

  // Register Service Worker for browser PWA installability
  if (!isNative && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  // Show install button on iOS Safari when not yet installed
  const btnInstall = document.getElementById('btn-hdr-install');
  if (btnInstall && !isNative && !isRunningStandalone() && isIosSafari()) {
    btnInstall.style.display = 'inline-flex';
  }

  const sp = new URLSearchParams(location.search);
  const urlDbParam = sp.get('db') || sp.get('url') || '';
  const wantAdmin = sp.get('admin') === '1';

  // 1) Auto-detect Local Wi-Fi / Hotspot Server if no explicit ?db= is provided
  if (!urlDbParam && !isNative) {
    const localInfo = await detectLocalServer('');
    if (localInfo) {
      await connectToLocalServer('', localInfo, wantAdmin);
      return;
    }
  }

  // 2) Firebase RTDB Mode
  let resolvedDb = validateStrictDbUrl(urlDbParam) || validateStrictDbUrl(localStorage.getItem(STORAGE_KEYS.DB_URL) || '');
  if (!resolvedDb) {
    document.getElementById('setup-welcome-card').style.display = 'block';
    const qh = document.getElementById('ent-quiz-hidden-card');
    if (qh) qh.style.display = 'none';
    updateHeaderUI();
    return;
  }

  activeDbUrl = resolvedDb;
  localStorage.setItem(STORAGE_KEYS.DB_URL, resolvedDb);

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp({ databaseURL: resolvedDb });
    }
    db = firebase.database();
  } catch (e) {
    showToast('❌ تعذر تهيئة اتصال Firebase');
    document.getElementById('setup-welcome-card').style.display = 'block';
    return;
  }

  const savedPinHash = localStorage.getItem(STORAGE_KEYS.ADMIN_PIN_VERIFIED) || '';
  if (savedPinHash) {
    try {
      const sessKey = 's_' + randomHex(8);
      await db.ref('admin_auth/verify/' + sessKey).set(savedPinHash);
      await db.ref('admin_auth/verify/' + sessKey).remove().catch(() => {});
      isAdminSession = true;
    } catch (_) {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_PIN_VERIFIED);
    }
  }

  startFirebaseListeners();
  updateHeaderUI();

  if (wantAdmin && !isAdminSession) {
    openAdminAuthModal();
  } else if (!myPlayer.name && !isAdminSession) {
    openPlayerEntryModal(false);
  } else if (myPlayer.name) {
    registerOrRefreshPlayerInRtdb(myPlayer.name);
  }
});
