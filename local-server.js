#!/usr/bin/env node
/**
 * Mosabaqat Local Wi-Fi / Hotspot Server (Zero External Dependencies)
 * Run on Android (Termux) or PC:  node local-server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const BASE_DIR = __dirname;
const PUBLIC_DIR = path.join(BASE_DIR, 'public');
const DATA_FILE = path.join(BASE_DIR, 'local-data.json');
const PORT = Number(process.env.PORT || process.argv[2] || 8080);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

let stateRev = 1;
const sseClients = new Set();

const DEFAULT_STATE = {
  config: { title: 'مسابقات — ساحة المسابقات (شبكة محلية)', joinCodeRequired: false, joinCodeHash: '', adminConfigured: true, updatedAt: Date.now() },
  admin_auth: {},
  players: {},
  games: {
    quiz: { status: 'hidden', mode: 'solo', flow: 'auto', questionsPerCategory: 3, durationSec: 15, speedBonus: true, streakBonus: true, bankInitialized: false, bank: [], playlist: [], scores: {}, streaks: {}, answers: {} },
    buzzer: { status: 'idle', mode: 'solo', prompt: '', roundNum: 1, buzzes: {}, scores: {} },
    millionaire: { status: 'idle', level: 0, lifelines: { fifty: true, audience: true, skip: true }, scores: {} },
    wheel: { status: 'idle', lastResult: '', scores: {} },
    wordguess: { status: 'idle', word: '', hint: '', category: '', guessed: [], wrongCount: 0, solvedBy: '', scores: {} },
    visual: { status: 'idle', index: 0, blur: 14, revealed: false, scores: {} },
    archive: {}
  }
};

const IS_CLOUD_RUN = !!process.env.K_SERVICE;
const FS_PROJECT = 'macro-student-m61wv';
const FS_DB = 'mosabaqat-db';
const FS_DOC_URL = `https://firestore.googleapis.com/v1/projects/${FS_PROJECT}/databases/${FS_DB}/documents/mosabaqat/state`;

async function getGcpToken() {
  try {
    const r = await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token', {
      headers: { 'Metadata-Flavor': 'Google' }
    });
    if (!r.ok) return '';
    const d = await r.json();
    return d.access_token || '';
  } catch (_) { return ''; }
}

async function loadStateFromFirestore() {
  if (!IS_CLOUD_RUN) return null;
  try {
    const tok = await getGcpToken();
    if (!tok) return null;
    const r = await fetch(FS_DOC_URL, { headers: { Authorization: `Bearer ${tok}` } });
    if (!r.ok) return null;
    const doc = await r.json();
    const raw = doc && doc.fields && doc.fields.json && doc.fields.json.stringValue;
    return raw ? JSON.parse(raw) : null;
  } catch (_) { return null; }
}

let fsSaveTimer = null;
function scheduleFirestoreSave() {
  if (!IS_CLOUD_RUN) return;
  clearTimeout(fsSaveTimer);
  fsSaveTimer = setTimeout(async () => {
    try {
      const tok = await getGcpToken();
      if (!tok) return;
      await fetch(`${FS_DOC_URL}?updateMask.fieldPaths=json&updateMask.fieldPaths=updatedAt`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            json: { stringValue: JSON.stringify(STATE) },
            updatedAt: { integerValue: String(Date.now()) }
          }
        })
      });
    } catch (_) {}
  }, 400);
}

function loadState() {
  try {
    if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (_) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

let STATE = loadState();
if (IS_CLOUD_RUN) {
  loadStateFromFirestore().then(remote => {
    if (remote && typeof remote === 'object') {
      STATE = remote;
      broadcastState();
    }
  });
}

function saveState() {
  try {
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(STATE, null, 2), 'utf8');
    fs.renameSync(tmp, DATA_FILE);
  } catch (_) {}
  scheduleFirestoreSave();
}

function getLocalIps() {
  const ips = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) ips.push(net.address);
    }
  }
  return ips.length ? ips : ['192.168.43.1'];
}

function splitPath(p) {
  return String(p || '').split('/').filter(Boolean);
}

function setAtPath(root, parts, val) {
  if (!parts.length) return;
  let cur = root;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  const last = parts[parts.length - 1];
  if (val === null || val === undefined) delete cur[last];
  else cur[last] = val;
}

function updateAtPath(root, parts, obj) {
  let cur = root;
  for (const p of parts) {
    if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
    cur = cur[p];
  }
  Object.keys(obj || {}).forEach(k => {
    if (obj[k] === null || obj[k] === undefined) delete cur[k];
    else cur[k] = obj[k];
  });
}

function broadcastState() {
  stateRev++;
  const msg = `event: state\ndata: ${JSON.stringify({ rev: stateRev, state: STATE })}\n\n`;
  for (const res of sseClients) {
    try { res.write(msg); } catch (_) { sseClients.delete(res); }
  }
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); }
    });
  });
}

function sendJson(res, obj, status = 200) {
  const raw = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Length': raw.length
  });
  res.end(raw);
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  if (req.method === 'GET' && urlPath === '/api/info') {
    const urls = getLocalIps().map(ip => `http://${ip}:${PORT}`);
    return sendJson(res, { ok: true, mode: 'local', isCloud: IS_CLOUD_RUN, port: PORT, urls });
  }
  if (req.method === 'GET' && urlPath === '/api/state') {
    return sendJson(res, { ok: true, rev: stateRev, nowMs: Date.now(), state: STATE });
  }
  if (req.method === 'GET' && urlPath === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
      'Connection': 'keep-alive'
    });
    sseClients.add(res);
    res.write(`event: state\ndata: ${JSON.stringify({ rev: stateRev, state: STATE })}\n\n`);
    const iv = setInterval(() => { try { res.write(': ping\n\n'); } catch (_) {} }, 15000);
    req.on('close', () => { clearInterval(iv); sseClients.delete(res); });
    return;
  }

  if (req.method === 'POST' && urlPath.startsWith('/api/')) {
    let body;
    try { body = await readJson(req); } catch (_) { return sendJson(res, { ok: false }, 400); }

    if (urlPath === '/api/set') {
      setAtPath(STATE, splitPath(body.path), body.value);
      saveState(); broadcastState();
      return sendJson(res, { ok: true });
    }
    if (urlPath === '/api/update') {
      updateAtPath(STATE, splitPath(body.path), body.value || {});
      saveState(); broadcastState();
      return sendJson(res, { ok: true });
    }
    if (urlPath === '/api/push') {
      const key = 'l_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex');
      setAtPath(STATE, splitPath(body.path).concat([key]), body.value);
      saveState(); broadcastState();
      return sendJson(res, { ok: true, key });
    }
    if (urlPath === '/api/remove') {
      setAtPath(STATE, splitPath(body.path), null);
      saveState(); broadcastState();
      return sendJson(res, { ok: true });
    }
    if (urlPath === '/api/buzzer-press') {
      const bz = STATE.games.buzzer;
      if (bz.status !== 'armed') return sendJson(res, { ok: true, committed: false });
      bz.buzzes = bz.buzzes || {};
      if (bz.buzzes[body.pid]) return sendJson(res, { ok: true, committed: false });
      const nowMs = Date.now();
      const reactionMs = Math.max(0, nowMs - Number(bz.armedAt || nowMs));
      bz.buzzes[body.pid] = { id: body.pid, name: String(body.name || 'متسابق').slice(0, 60), ts: nowMs, reactionMs };
      if (!bz.winnerId) {
        bz.status = 'locked';
        bz.winnerId = body.pid;
        bz.winnerName = String(body.name || 'متسابق').slice(0, 60);
        bz.winnerTeam = String(body.team || '').slice(0, 40);
        bz.notice = `🔔 الأسرع: ${bz.winnerName} (${(reactionMs / 1000).toFixed(2)} ث)`;
      }
      saveState(); broadcastState();
      return sendJson(res, { ok: true, committed: true });
    }
    if (urlPath === '/api/quiz-answer') {
      const qz = STATE.games.quiz;
      const qi = Number(body.qi || 0);
      if (qz.status !== 'active' || qz.qLocked || qz.choicesHidden || Number(qz.qIndex) !== qi) return sendJson(res, { ok: true, committed: false });
      const qObj = (qz.playlist || [])[qi];
      if (!qObj) return sendJson(res, { ok: true, committed: false });
      qz.answers = qz.answers || {};
      qz.answers[qi] = qz.answers[qi] || {};
      if (qz.answers[qi][body.pid] !== undefined) return sendJson(res, { ok: true, committed: false });
      const nowMs = Date.now();
      const dur = Number(qz.durationSec || 15);
      const startMs = Number(qz.qStartAt || 0);
      if (startMs > 0 && (nowMs - startMs) >= dur * 1000) return sendJson(res, { ok: true, committed: false });
      qz.answers[qi][body.pid] = Number(body.opt);
      qz.scores = qz.scores || {};
      qz.streaks = qz.streaks || {};
      const wasCorrect = Number(body.opt) === Number(qObj.correct);
      let earnedPts = 0;
      if (wasCorrect) {
        earnedPts = 10;
        if (qz.speedBonus !== false && startMs > 0) earnedPts += Math.round(Math.max(0, 1 - (nowMs - startMs) / (dur * 1000)) * 5);
        const ns = (Number(qz.streaks[body.pid]) || 0) + 1;
        qz.streaks[body.pid] = ns;
        if (qz.streakBonus !== false && ns >= 2) earnedPts += 3;
        qz.scores[body.pid] = (Number(qz.scores[body.pid]) || 0) + earnedPts;
      } else {
        qz.streaks[body.pid] = 0;
      }
      qz.answeredByName = String(body.name || 'متسابق').slice(0, 60);
      const activeIds = Array.isArray(body.activeIds) ? body.activeIds : [];
      if (qz.flow === 'buzzer' && activeIds.length && activeIds.every(id => qz.answers[qi][id] !== undefined)) {
        qz.qLocked = true; qz.buzzerAdminNotice = 'اكتملت محاولات المتسابقين لهذا السؤال'; qz.autoAdvanceAt = nowMs + 2200;
      } else if (qz.flow === 'auto') {
        qz.qLocked = true; qz.autoAdvanceAt = nowMs + 2000;
      }
      saveState(); broadcastState();
      return sendJson(res, { ok: true, committed: true, wasCorrect, earnedPts });
    }
    return sendJson(res, { ok: false }, 404);
  }

  // Static files
  const safePath = path.normalize(urlPath === '/' ? '/index.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safePath);
  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404); return res.end('Not Found');
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n========================================================');
  console.log('  مسابقات — الخادم المحلي لنقطة الاتصال / الوايفاي يعمل الآن!');
  console.log('========================================================');
  getLocalIps().forEach(ip => console.log(`  🔗 رابط المتسابقين:  http://${ip}:${PORT}`));
  console.log(`  🔐 رابط المسؤول:     http://localhost:${PORT}?admin=1`);
  console.log('========================================================\n');
});
