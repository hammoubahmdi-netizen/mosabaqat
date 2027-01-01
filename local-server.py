#!/usr/bin/env python3
"""
Mosabaqat Local Wi-Fi / Hotspot Server (Zero External Dependencies)
Run on Android (Termux) or PC:  python3 local-server.py
Players connect to your Wi-Fi Hotspot and open http://<YOUR-IP>:8080
"""

import json
import os
import queue
import socket
import sys
import threading
import time
import urllib.parse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_FILE = BASE_DIR / "local-data.json"
PORT = int(os.environ.get("PORT", sys.argv[1] if len(sys.argv) > 1 else 8080))

STATE_LOCK = threading.Lock()
SSE_CLIENTS = set()
SSE_LOCK = threading.Lock()
STATE_REV = 1

DEFAULT_STATE = {
    "config": {
        "title": "مسابقات — ساحة المسابقات (شبكة محلية)",
        "joinCodeRequired": False,
        "joinCodeHash": "",
        "adminConfigured": True,
        "updatedAt": int(time.time() * 1000),
    },
    "admin_auth": {},
    "players": {},
    "games": {
        "quiz": {
            "status": "hidden",
            "mode": "solo",
            "flow": "auto",
            "questionsPerCategory": 3,
            "durationSec": 15,
            "speedBonus": True,
            "streakBonus": True,
            "bankInitialized": False,
            "bank": [],
            "playlist": [],
            "scores": {},
            "streaks": {},
            "answers": {},
        },
        "buzzer": {"status": "idle", "mode": "solo", "prompt": "", "roundNum": 1, "buzzes": {}, "scores": {}},
        "millionaire": {"status": "idle", "level": 0, "lifelines": {"fifty": True, "audience": True, "skip": True}, "scores": {}},
        "wheel": {"status": "idle", "lastResult": "", "scores": {}},
        "wordguess": {"status": "idle", "word": "", "hint": "", "category": "", "guessed": [], "wrongCount": 0, "solvedBy": "", "scores": {}},
        "visual": {"status": "idle", "index": 0, "blur": 14, "revealed": False, "scores": {}},
        "archive": {},
    },
}


def load_state():
    if DATA_FILE.exists():
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, dict):
                    return data
        except Exception:
            pass
    return json.loads(json.dumps(DEFAULT_STATE))


STATE = load_state()


def save_state_locked():
    tmp = DATA_FILE.with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(STATE, f, ensure_ascii=False, indent=2)
    os.replace(tmp, DATA_FILE)


def get_local_ips():
    ips = []
    try:
        hostname = socket.gethostname()
        for info in socket.getaddrinfo(hostname, None, socket.AF_INET):
            ip = info[4][0]
            if ip != "127.0.0.1" and ip not in ips:
                ips.append(ip)
    except Exception:
        pass
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        if ip != "127.0.0.1" and ip not in ips:
            ips.append(ip)
        s.close()
    except Exception:
        pass
    if not ips:
        ips.append("192.168.43.1")
    return ips


def split_path(path_str):
    return [p for p in str(path_str or "").strip("/").split("/") if p]


def set_at_path(root, parts, value):
    if not parts:
        return
    cur = root
    for p in parts[:-1]:
        if p not in cur or not isinstance(cur[p], dict):
            cur[p] = {}
        cur = cur[p]
    last = parts[-1]
    if value is None:
        cur.pop(last, None)
    else:
        cur[last] = value


def update_at_path(root, parts, obj):
    cur = root
    for p in parts:
        if p not in cur or not isinstance(cur[p], dict):
            cur[p] = {}
        cur = cur[p]
    if isinstance(obj, dict):
        for k, v in obj.items():
            if v is None:
                cur.pop(k, None)
            else:
                cur[k] = v


def broadcast_state():
    global STATE_REV
    STATE_REV += 1
    payload = json.dumps({"rev": STATE_REV, "state": STATE}, ensure_ascii=False)
    msg = f"event: state\ndata: {payload}\n\n".encode("utf-8")
    with SSE_LOCK:
        dead = []
        for q in SSE_CLIENTS:
            try:
                q.put_nowait(msg)
            except Exception:
                dead.append(q)
        for q in dead:
            SSE_CLIENTS.discard(q)


class MosabaqatHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC_DIR), **kwargs)

    def log_message(self, format, *args):
        pass

    def _send_json(self, obj, status=200):
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/info":
            urls = [f"http://{ip}:{PORT}" for ip in get_local_ips()]
            return self._send_json({"ok": True, "mode": "local", "port": PORT, "urls": urls})

        if parsed.path == "/api/state":
            with STATE_LOCK:
                return self._send_json({"ok": True, "rev": STATE_REV, "nowMs": int(time.time() * 1000), "state": STATE})

        if parsed.path == "/api/stream":
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "keep-alive")
            self.end_headers()

            q = queue.Queue(maxsize=50)
            with SSE_LOCK:
                SSE_CLIENTS.add(q)
            try:
                with STATE_LOCK:
                    init_payload = json.dumps({"rev": STATE_REV, "state": STATE}, ensure_ascii=False)
                self.wfile.write(f"event: state\ndata: {init_payload}\n\n".encode("utf-8"))
                self.wfile.flush()
                while True:
                    try:
                        chunk = q.get(timeout=15)
                        self.wfile.write(chunk)
                        self.wfile.flush()
                    except queue.Empty:
                        self.wfile.write(b": ping\n\n")
                        self.wfile.flush()
            except Exception:
                pass
            finally:
                with SSE_LOCK:
                    SSE_CLIENTS.discard(q)
            return

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        try:
            body = self._read_json()
        except Exception:
            return self._send_json({"ok": False, "error": "Invalid JSON"}, 400)

        if parsed.path == "/api/set":
            parts = split_path(body.get("path", ""))
            with STATE_LOCK:
                set_at_path(STATE, parts, body.get("value"))
                save_state_locked()
                broadcast_state()
                return self._send_json({"ok": True, "rev": STATE_REV, "state": STATE})

        if parsed.path == "/api/update":
            parts = split_path(body.get("path", ""))
            with STATE_LOCK:
                update_at_path(STATE, parts, body.get("value") or {})
                save_state_locked()
                broadcast_state()
                return self._send_json({"ok": True, "rev": STATE_REV, "state": STATE})

        if parsed.path == "/api/push":
            parts = split_path(body.get("path", ""))
            key = f"l_{int(time.time() * 1000)}_{os.urandom(3).hex()}"
            with STATE_LOCK:
                set_at_path(STATE, parts + [key], body.get("value"))
                save_state_locked()
                broadcast_state()
                return self._send_json({"ok": True, "key": key, "rev": STATE_REV, "state": STATE})

        if parsed.path == "/api/remove":
            parts = split_path(body.get("path", ""))
            with STATE_LOCK:
                set_at_path(STATE, parts, None)
                save_state_locked()
                broadcast_state()
                return self._send_json({"ok": True, "rev": STATE_REV, "state": STATE})

        if parsed.path == "/api/buzzer-press":
            pid = str(body.get("pid", ""))
            name = str(body.get("name", "متسابق"))[:60]
            team = str(body.get("team", ""))[:40]
            with STATE_LOCK:
                bz = STATE.setdefault("games", {}).setdefault("buzzer", {})
                if bz.get("status") != "armed":
                    return self._send_json({"ok": True, "committed": False, "rev": STATE_REV, "state": STATE})
                buzzes = bz.setdefault("buzzes", {})
                if pid in buzzes:
                    return self._send_json({"ok": True, "committed": False, "rev": STATE_REV, "state": STATE})
                now_ms = int(time.time() * 1000)
                armed_at = int(bz.get("armedAt") or now_ms)
                reaction_ms = max(0, now_ms - armed_at)
                buzzes[pid] = {"id": pid, "name": name, "ts": now_ms, "reactionMs": reaction_ms}
                if not bz.get("winnerId"):
                    bz["status"] = "locked"
                    bz["winnerId"] = pid
                    bz["winnerName"] = name
                    bz["winnerTeam"] = team
                    bz["notice"] = f"🔔 الأسرع: {name} ({reaction_ms / 1000:.2f} ث)"
                save_state_locked()
                broadcast_state()
                return self._send_json({"ok": True, "committed": True, "rev": STATE_REV, "state": STATE})

        if parsed.path == "/api/quiz-answer":
            pid = str(body.get("pid", ""))
            name = str(body.get("name", "متسابق"))[:60]
            qi = int(body.get("qi", 0))
            opt = int(body.get("opt", -1))
            active_ids = body.get("activeIds") or []
            with STATE_LOCK:
                qz = STATE.setdefault("games", {}).setdefault("quiz", {})
                if qz.get("status") != "active" or qz.get("qLocked") or qz.get("choicesHidden"):
                    return self._send_json({"ok": True, "committed": False})
                if int(qz.get("qIndex", 0)) != qi:
                    return self._send_json({"ok": True, "committed": False})
                pl = qz.get("playlist") or []
                if qi < 0 or qi >= len(pl):
                    return self._send_json({"ok": True, "committed": False})
                q_obj = pl[qi]
                now_ms = int(time.time() * 1000)
                dur = int(qz.get("durationSec") or 15)
                start_ms = int(qz.get("qStartAt") or 0)
                if start_ms > 0 and (now_ms - start_ms) >= dur * 1000:
                    return self._send_json({"ok": True, "committed": False})
                answers = qz.setdefault("answers", {})
                q_ans = answers.setdefault(str(qi), {})
                if pid in q_ans:
                    return self._send_json({"ok": True, "committed": False})
                q_ans[pid] = opt
                scores = qz.setdefault("scores", {})
                streaks = qz.setdefault("streaks", {})
                was_correct = opt == int(q_obj.get("correct", -1))
                earned = 0
                if was_correct:
                    earned = 10
                    if qz.get("speedBonus", True) and start_ms > 0:
                        rem_ratio = max(0.0, 1.0 - (now_ms - start_ms) / (dur * 1000.0))
                        earned += round(rem_ratio * 5)
                    next_streak = int(streaks.get(pid, 0)) + 1
                    streaks[pid] = next_streak
                    if qz.get("streakBonus", True) and next_streak >= 2:
                        earned += 3
                    scores[pid] = int(scores.get(pid, 0)) + earned
                else:
                    streaks[pid] = 0
                qz["answeredByName"] = name
                flow = qz.get("flow", "auto")
                if flow == "buzzer":
                    if active_ids and all(aid in q_ans for aid in active_ids):
                        qz["qLocked"] = True
                        qz["buzzerAdminNotice"] = "اكتملت محاولات المتسابقين لهذا السؤال"
                        qz["autoAdvanceAt"] = now_ms + 2200
                elif flow == "auto":
                    qz["qLocked"] = True
                    qz["autoAdvanceAt"] = now_ms + 2000
                save_state_locked()
                broadcast_state()
            return self._send_json({"ok": True, "committed": True, "wasCorrect": was_correct, "earnedPts": earned})

        return self._send_json({"ok": False, "error": "Unknown endpoint"}, 404)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), MosabaqatHandler)
    print("\n========================================================")
    print("  مسابقات — الخادم المحلي لنقطة الاتصال / الوايفاي يعمل الآن!")
    print("========================================================")
    for ip in get_local_ips():
        print(f"  🔗 رابط المتسابقين:  http://{ip}:{PORT}")
    print(f"  🔐 رابط المسؤول:     http://localhost:{PORT}?admin=1")
    print("  💾 ملف البيانات:     local-data.json")
    print("========================================================\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nتم إيقاف الخادم المحلي.")
