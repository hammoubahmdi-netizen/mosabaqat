package com.mosabaqat.app;

import android.content.Context;
import android.content.res.AssetManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Enumeration;
import java.util.Iterator;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class LocalHttpServer {
    private final Context context;
    private final int port;
    private final File dataFile;
    private ServerSocket serverSocket;
    private ExecutorService executor;
    private volatile boolean running = false;
    private final Object stateLock = new Object();
    private JSONObject state;
    private long stateRev = 1;
    private final CopyOnWriteArrayList<OutputStream> sseClients = new CopyOnWriteArrayList<>();

    public LocalHttpServer(Context context, int port) {
        this.context = context.getApplicationContext();
        this.port = port;
        this.dataFile = new File(this.context.getFilesDir(), "local-data.json");
        this.state = loadOrCreateState();
    }

    public boolean isRunning() {
        return running;
    }

    public synchronized void start() throws IOException {
        if (running) return;
        serverSocket = new ServerSocket(port);
        running = true;
        executor = Executors.newCachedThreadPool();
        executor.submit(() -> {
            while (running && !serverSocket.isClosed()) {
                try {
                    Socket client = serverSocket.accept();
                    executor.submit(() -> handleClient(client));
                } catch (IOException ignored) {
                    if (!running) break;
                }
            }
        });
    }

    public synchronized void stop() {
        running = false;
        for (OutputStream os : sseClients) {
            try { os.close(); } catch (Exception ignored) {}
        }
        sseClients.clear();
        if (serverSocket != null) {
            try { serverSocket.close(); } catch (Exception ignored) {}
        }
        if (executor != null) {
            executor.shutdownNow();
        }
    }

    public List<String> getLocalUrls() {
        List<String> urls = new ArrayList<>();
        try {
            Enumeration<NetworkInterface> ifaces = NetworkInterface.getNetworkInterfaces();
            while (ifaces.hasMoreElements()) {
                NetworkInterface ni = ifaces.nextElement();
                if (!ni.isUp() || ni.isLoopback()) continue;
                Enumeration<InetAddress> addrs = ni.getInetAddresses();
                while (addrs.hasMoreElements()) {
                    InetAddress addr = addrs.nextElement();
                    if (addr instanceof Inet4Address && !addr.isLoopbackAddress()) {
                        String ip = addr.getHostAddress();
                        if (ip != null && !ip.startsWith("127.")) {
                            urls.add("http://" + ip + ":" + port);
                        }
                    }
                }
            }
        } catch (Exception ignored) {}
        if (urls.isEmpty()) urls.add("http://192.168.43.1:" + port);
        return urls;
    }

    private JSONObject loadOrCreateState() {
        if (dataFile.exists()) {
            try (FileInputStream fis = new FileInputStream(dataFile)) {
                byte[] buf = readAllBytes(fis);
                return new JSONObject(new String(buf, StandardCharsets.UTF_8));
            } catch (Exception ignored) {}
        }
        try {
            JSONObject root = new JSONObject();
            JSONObject cfg = new JSONObject();
            cfg.put("title", "مسابقات — ساحة المسابقات (شبكة محلية)");
            cfg.put("joinCodeRequired", false);
            cfg.put("joinCodeHash", "");
            cfg.put("adminConfigured", true);
            cfg.put("updatedAt", System.currentTimeMillis());
            root.put("config", cfg);
            root.put("admin_auth", new JSONObject());
            root.put("players", new JSONObject());

            JSONObject games = new JSONObject();
            JSONObject quiz = new JSONObject();
            quiz.put("status", "hidden");
            quiz.put("mode", "solo");
            quiz.put("flow", "auto");
            quiz.put("questionsPerCategory", 3);
            quiz.put("durationSec", 15);
            quiz.put("speedBonus", true);
            quiz.put("streakBonus", true);
            quiz.put("bankInitialized", false);
            quiz.put("bank", new JSONArray());
            quiz.put("playlist", new JSONArray());
            quiz.put("scores", new JSONObject());
            quiz.put("streaks", new JSONObject());
            quiz.put("answers", new JSONObject());
            games.put("quiz", quiz);

            JSONObject buzzer = new JSONObject();
            buzzer.put("status", "idle");
            buzzer.put("mode", "solo");
            buzzer.put("prompt", "");
            buzzer.put("roundNum", 1);
            buzzer.put("buzzes", new JSONObject());
            buzzer.put("scores", new JSONObject());
            games.put("buzzer", buzzer);

            JSONObject mil = new JSONObject();
            mil.put("status", "idle");
            mil.put("level", 0);
            JSONObject ll = new JSONObject();
            ll.put("fifty", true); ll.put("audience", true); ll.put("skip", true);
            mil.put("lifelines", ll);
            mil.put("scores", new JSONObject());
            games.put("millionaire", mil);

            games.put("wheel", new JSONObject().put("status", "idle").put("lastResult", "").put("scores", new JSONObject()));
            games.put("wordguess", new JSONObject().put("status", "idle").put("word", "").put("hint", "").put("category", "").put("guessed", new JSONArray()).put("wrongCount", 0).put("solvedBy", "").put("scores", new JSONObject()));
            games.put("visual", new JSONObject().put("status", "idle").put("index", 0).put("blur", 14).put("revealed", false).put("scores", new JSONObject()));
            games.put("archive", new JSONObject());
            root.put("games", games);
            return root;
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    private void saveStateLocked() {
        try (FileOutputStream fos = new FileOutputStream(dataFile)) {
            fos.write(state.toString().getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) {}
    }

    private void broadcastStateLocked() {
        stateRev++;
        try {
            JSONObject payload = new JSONObject();
            payload.put("rev", stateRev);
            payload.put("state", state);
            byte[] msg = ("event: state\ndata: " + payload.toString() + "\n\n").getBytes(StandardCharsets.UTF_8);
            for (OutputStream os : sseClients) {
                try {
                    os.write(msg);
                    os.flush();
                } catch (Exception e) {
                    sseClients.remove(os);
                    try { os.close(); } catch (Exception ignored) {}
                }
            }
        } catch (Exception ignored) {}
    }

    private void handleClient(Socket socket) {
        try {
            InputStream in = new BufferedInputStream(socket.getInputStream());
            OutputStream out = socket.getOutputStream();

            String requestLine = readLine(in);
            if (requestLine == null || requestLine.isEmpty()) {
                socket.close();
                return;
            }
            String[] parts = requestLine.split(" ");
            if (parts.length < 2) {
                socket.close();
                return;
            }
            String method = parts[0].toUpperCase();
            String rawTarget = parts[1];
            String urlPath = rawTarget.contains("?") ? rawTarget.substring(0, rawTarget.indexOf('?')) : rawTarget;

            int contentLength = 0;
            String line;
            while ((line = readLine(in)) != null && !line.isEmpty()) {
                int idx = line.indexOf(':');
                if (idx > 0) {
                    String hName = line.substring(0, idx).trim().toLowerCase();
                    String hVal = line.substring(idx + 1).trim();
                    if ("content-length".equals(hName)) {
                        try { contentLength = Integer.parseInt(hVal); } catch (Exception ignored) {}
                    }
                }
            }

            if ("OPTIONS".equals(method)) {
                sendCorsPreflight(out);
                socket.close();
                return;
            }

            if ("GET".equals(method) && "/api/info".equals(urlPath)) {
                JSONObject res = new JSONObject();
                res.put("ok", true);
                res.put("mode", "local");
                res.put("port", port);
                res.put("urls", new JSONArray(getLocalUrls()));
                sendJson(out, 200, res);
                socket.close();
                return;
            }

            if ("GET".equals(method) && "/api/state".equals(urlPath)) {
                JSONObject res = new JSONObject();
                synchronized (stateLock) {
                    res.put("ok", true);
                    res.put("rev", stateRev);
                    res.put("nowMs", System.currentTimeMillis());
                    res.put("state", state);
                }
                sendJson(out, 200, res);
                socket.close();
                return;
            }

            if ("GET".equals(method) && "/api/stream".equals(urlPath)) {
                String hdr = "HTTP/1.1 200 OK\r\n" +
                        "Content-Type: text/event-stream; charset=utf-8\r\n" +
                        "Cache-Control: no-cache\r\n" +
                        "Access-Control-Allow-Origin: *\r\n" +
                        "Connection: keep-alive\r\n\r\n";
                out.write(hdr.getBytes(StandardCharsets.UTF_8));
                JSONObject init = new JSONObject();
                synchronized (stateLock) {
                    init.put("rev", stateRev);
                    init.put("state", state);
                }
                out.write(("event: state\ndata: " + init.toString() + "\n\n").getBytes(StandardCharsets.UTF_8));
                out.flush();
                sseClients.add(out);
                while (running && !socket.isClosed()) {
                    try {
                        Thread.sleep(15000);
                        out.write(": ping\n\n".getBytes(StandardCharsets.UTF_8));
                        out.flush();
                    } catch (Exception e) {
                        break;
                    }
                }
                sseClients.remove(out);
                socket.close();
                return;
            }

            if ("POST".equals(method) && urlPath.startsWith("/api/")) {
                byte[] bodyBytes = new byte[Math.max(0, contentLength)];
                int read = 0;
                while (read < bodyBytes.length) {
                    int n = in.read(bodyBytes, read, bodyBytes.length - read);
                    if (n < 0) break;
                    read += n;
                }
                JSONObject body = bodyBytes.length > 0 ? new JSONObject(new String(bodyBytes, StandardCharsets.UTF_8)) : new JSONObject();
                JSONObject res = handleApiPost(urlPath, body);
                sendJson(out, 200, res);
                socket.close();
                return;
            }

            // Serve static asset from assets/public
            serveAsset(out, urlPath);
            socket.close();
        } catch (Exception ignored) {
            try { socket.close(); } catch (Exception ignored2) {}
        }
    }

    private JSONObject handleApiPost(String urlPath, JSONObject body) throws Exception {
        JSONObject res = new JSONObject();
        synchronized (stateLock) {
            if ("/api/set".equals(urlPath)) {
                String[] parts = splitPath(body.optString("path", ""));
                Object val = body.has("value") ? body.get("value") : JSONObject.NULL;
                setAtPath(state, parts, val == JSONObject.NULL ? null : val);
                saveStateLocked();
                broadcastStateLocked();
                res.put("ok", true);
            } else if ("/api/update".equals(urlPath)) {
                String[] parts = splitPath(body.optString("path", ""));
                JSONObject obj = body.optJSONObject("value");
                if (obj != null) updateAtPath(state, parts, obj);
                saveStateLocked();
                broadcastStateLocked();
                res.put("ok", true);
            } else if ("/api/push".equals(urlPath)) {
                String[] parts = splitPath(body.optString("path", ""));
                String key = "l_" + System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 6);
                String[] full = new String[parts.length + 1];
                System.arraycopy(parts, 0, full, 0, parts.length);
                full[parts.length] = key;
                Object val = body.has("value") ? body.get("value") : JSONObject.NULL;
                setAtPath(state, full, val == JSONObject.NULL ? null : val);
                saveStateLocked();
                broadcastStateLocked();
                res.put("ok", true);
                res.put("key", key);
            } else if ("/api/remove".equals(urlPath)) {
                String[] parts = splitPath(body.optString("path", ""));
                setAtPath(state, parts, null);
                saveStateLocked();
                broadcastStateLocked();
                res.put("ok", true);
            } else if ("/api/buzzer-press".equals(urlPath)) {
                String pid = body.optString("pid", "");
                String name = truncate(body.optString("name", "متسابق"), 60);
                String team = truncate(body.optString("team", ""), 40);
                JSONObject bz = ensureObj(ensureObj(state, "games"), "buzzer");
                if (!"armed".equals(bz.optString("status", "idle"))) {
                    res.put("ok", true);
                    res.put("committed", false);
                } else {
                    JSONObject buzzes = ensureObj(bz, "buzzes");
                    if (buzzes.has(pid)) {
                        res.put("ok", true);
                        res.put("committed", false);
                    } else {
                        long nowMs = System.currentTimeMillis();
                        long armedAt = bz.optLong("armedAt", nowMs);
                        long reactionMs = Math.max(0, nowMs - armedAt);
                        JSONObject bObj = new JSONObject();
                        bObj.put("id", pid);
                        bObj.put("name", name);
                        bObj.put("ts", nowMs);
                        bObj.put("reactionMs", reactionMs);
                        buzzes.put(pid, bObj);
                        if (bz.optString("winnerId", "").isEmpty()) {
                            bz.put("status", "locked");
                            bz.put("winnerId", pid);
                            bz.put("winnerName", name);
                            bz.put("winnerTeam", team);
                            bz.put("notice", String.format("🔔 الأسرع: %s (%.2f ث)", name, reactionMs / 1000.0));
                        }
                        saveStateLocked();
                        broadcastStateLocked();
                        res.put("ok", true);
                        res.put("committed", true);
                    }
                }
            } else if ("/api/quiz-answer".equals(urlPath)) {
                String pid = body.optString("pid", "");
                String name = truncate(body.optString("name", "متسابق"), 60);
                int qi = body.optInt("qi", 0);
                int opt = body.optInt("opt", -1);
                JSONArray activeIds = body.optJSONArray("activeIds");
                JSONObject qz = ensureObj(ensureObj(state, "games"), "quiz");
                JSONArray pl = qz.optJSONArray("playlist");
                if (!"active".equals(qz.optString("status", "hidden")) || qz.optBoolean("qLocked", false) || qz.optBoolean("choicesHidden", false) || qz.optInt("qIndex", 0) != qi || pl == null || qi < 0 || qi >= pl.length()) {
                    res.put("ok", true);
                    res.put("committed", false);
                } else {
                    long nowMs = System.currentTimeMillis();
                    int dur = qz.optInt("durationSec", 15);
                    long startMs = qz.optLong("qStartAt", 0);
                    JSONObject answers = ensureObj(qz, "answers");
                    JSONObject qAns = ensureObj(answers, String.valueOf(qi));
                    if ((startMs > 0 && (nowMs - startMs) >= dur * 1000L) || qAns.has(pid)) {
                        res.put("ok", true);
                        res.put("committed", false);
                    } else {
                        qAns.put(pid, opt);
                        JSONObject scores = ensureObj(qz, "scores");
                        JSONObject streaks = ensureObj(qz, "streaks");
                        JSONObject qObj = pl.getJSONObject(qi);
                        boolean wasCorrect = (opt == qObj.optInt("correct", -1));
                        int earned = 0;
                        if (wasCorrect) {
                            earned = 10;
                            if (qz.optBoolean("speedBonus", true) && startMs > 0) {
                                double remRatio = Math.max(0.0, 1.0 - (nowMs - startMs) / (dur * 1000.0));
                                earned += (int) Math.round(remRatio * 5.0);
                            }
                            int ns = streaks.optInt(pid, 0) + 1;
                            streaks.put(pid, ns);
                            if (qz.optBoolean("streakBonus", true) && ns >= 2) earned += 3;
                            scores.put(pid, scores.optInt(pid, 0) + earned);
                        } else {
                            streaks.put(pid, 0);
                        }
                        qz.put("answeredByName", name);
                        String flow = qz.optString("flow", "auto");
                        if ("buzzer".equals(flow) && activeIds != null && activeIds.length() > 0) {
                            boolean allDone = true;
                            for (int i = 0; i < activeIds.length(); i++) {
                                if (!qAns.has(activeIds.optString(i))) { allDone = false; break; }
                            }
                            if (allDone) {
                                qz.put("qLocked", true);
                                qz.put("buzzerAdminNotice", "اكتملت محاولات المتسابقين لهذا السؤال");
                                qz.put("autoAdvanceAt", nowMs + 2200);
                            }
                        } else if ("auto".equals(flow)) {
                            qz.put("qLocked", true);
                            qz.put("autoAdvanceAt", nowMs + 2000);
                        }
                        saveStateLocked();
                        broadcastStateLocked();
                        res.put("ok", true);
                        res.put("committed", true);
                        res.put("wasCorrect", wasCorrect);
                        res.put("earnedPts", earned);
                    }
                }
            } else {
                res.put("ok", false);
                res.put("error", "Unknown endpoint");
            }
            res.put("rev", stateRev);
            res.put("state", state);
        }
        return res;
    }

    private void serveAsset(OutputStream out, String urlPath) throws IOException {
        String rel = "/".equals(urlPath) ? "index.html" : urlPath.replaceFirst("^/+", "");
        if (rel.contains("..")) {
            sendText(out, 403, "Forbidden");
            return;
        }
        AssetManager am = context.getAssets();
        try (InputStream is = am.open("public/" + rel)) {
            byte[] data = readAllBytes(is);
            String mime = guessMime(rel);
            String hdr = "HTTP/1.1 200 OK\r\n" +
                    "Content-Type: " + mime + "\r\n" +
                    "Cache-Control: no-store\r\n" +
                    "Access-Control-Allow-Origin: *\r\n" +
                    "Content-Length: " + data.length + "\r\n\r\n";
            out.write(hdr.getBytes(StandardCharsets.UTF_8));
            out.write(data);
            out.flush();
        } catch (IOException e) {
            sendText(out, 404, "Not Found");
        }
    }

    private String guessMime(String path) {
        if (path.endsWith(".html")) return "text/html; charset=utf-8";
        if (path.endsWith(".css")) return "text/css; charset=utf-8";
        if (path.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (path.endsWith(".json")) return "application/json; charset=utf-8";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    private void sendCorsPreflight(OutputStream out) throws IOException {
        String hdr = "HTTP/1.1 204 No Content\r\n" +
                "Access-Control-Allow-Origin: *\r\n" +
                "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n" +
                "Access-Control-Allow-Headers: Content-Type\r\n\r\n";
        out.write(hdr.getBytes(StandardCharsets.UTF_8));
        out.flush();
    }

    private void sendJson(OutputStream out, int code, JSONObject obj) throws IOException {
        byte[] data = obj.toString().getBytes(StandardCharsets.UTF_8);
        String hdr = "HTTP/1.1 " + code + " OK\r\n" +
                "Content-Type: application/json; charset=utf-8\r\n" +
                "Cache-Control: no-store\r\n" +
                "Access-Control-Allow-Origin: *\r\n" +
                "Content-Length: " + data.length + "\r\n\r\n";
        out.write(hdr.getBytes(StandardCharsets.UTF_8));
        out.write(data);
        out.flush();
    }

    private void sendText(OutputStream out, int code, String text) throws IOException {
        byte[] data = text.getBytes(StandardCharsets.UTF_8);
        String hdr = "HTTP/1.1 " + code + " \r\nContent-Length: " + data.length + "\r\n\r\n";
        out.write(hdr.getBytes(StandardCharsets.UTF_8));
        out.write(data);
        out.flush();
    }

    private String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        int b;
        while ((b = in.read()) != -1) {
            if (b == '\n') break;
            if (b != '\r') baos.write(b);
        }
        if (b == -1 && baos.size() == 0) return null;
        return baos.toString("UTF-8");
    }

    private byte[] readAllBytes(InputStream is) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = is.read(buf)) != -1) baos.write(buf, 0, n);
        return baos.toByteArray();
    }

    private String[] splitPath(String path) {
        String clean = path.replaceAll("^/+|/+$", "");
        return clean.isEmpty() ? new String[0] : clean.split("/");
    }

    private void setAtPath(JSONObject root, String[] parts, Object value) throws Exception {
        if (parts.length == 0) return;
        JSONObject cur = root;
        for (int i = 0; i < parts.length - 1; i++) {
            cur = ensureObj(cur, parts[i]);
        }
        String last = parts[parts.length - 1];
        if (value == null) cur.remove(last);
        else cur.put(last, value);
    }

    private void updateAtPath(JSONObject root, String[] parts, JSONObject obj) throws Exception {
        JSONObject cur = root;
        for (String p : parts) cur = ensureObj(cur, p);
        Iterator<String> keys = obj.keys();
        while (keys.hasNext()) {
            String k = keys.next();
            Object v = obj.get(k);
            if (v == JSONObject.NULL) cur.remove(k);
            else cur.put(k, v);
        }
    }

    private JSONObject ensureObj(JSONObject parent, String key) throws Exception {
        JSONObject child = parent.optJSONObject(key);
        if (child == null) {
            child = new JSONObject();
            parent.put(key, child);
        }
        return child;
    }

    private String truncate(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max);
    }
}
