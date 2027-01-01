/* ============================================================================
   MOSABAQAT v2.0 — Unified Leaderboard, Podium & Players Hub
   ============================================================================ */

function renderLeaderboardView() {
  const podiumEl = document.getElementById('lb-podium-box');
  const teamEl = document.getElementById('lb-teambar-box');
  const listEl = document.getElementById('lb-list-box');
  if (!podiumEl || !listEl) return;

  const standings = getUnifiedStandings();

  // Combine all scores for team battle bar
  const combinedScores = {};
  standings.forEach(s => { combinedScores[s.id] = s.score; });
  if (teamEl) teamEl.innerHTML = renderTeamBattleHtml(combinedScores);

  if (!standings.length) {
    podiumEl.innerHTML = '';
    listEl.innerHTML = '<div style="text-align:center; padding:20px; color:#64748b; font-size:0.82rem;">لم تسجل نقاط بعد. ابدأ أي لعبة أو مسابقة لتظهر لوحة الصدارة المباشرة!</div>';
    return;
  }

  const p1 = standings[0];
  const p2 = standings[1];
  const p3 = standings[2];

  podiumEl.innerHTML = `
    <div class="podium-grid">
      <div class="podium-col podium-2">
        <div style="font-size:1.5rem;">🥈</div>
        <div style="font-size:0.79rem; margin-top:4px;">${p2 ? esc(p2.name) : '—'}</div>
        <div style="font-size:0.85rem; color:#334155;">${p2 ? (p2.score + ' ن') : ''}</div>
      </div>
      <div class="podium-col podium-1">
        <div style="font-size:1.9rem;">🥇</div>
        <div style="font-size:0.86rem; margin-top:4px;">${p1 ? esc(p1.name) : '—'}</div>
        <div style="font-size:0.95rem; color:#854d0e;">${p1 ? (p1.score + ' ن') : ''}</div>
      </div>
      <div class="podium-col podium-3">
        <div style="font-size:1.4rem;">🥉</div>
        <div style="font-size:0.78rem; margin-top:4px;">${p3 ? esc(p3.name) : '—'}</div>
        <div style="font-size:0.82rem; color:#9a3412;">${p3 ? (p3.score + ' ن') : ''}</div>
      </div>
    </div>`;

  listEl.innerHTML = standings.map((s, idx) => {
    const isMe = s.id === myPlayer.id;
    const qPts = Number((entQuizData.scores || {})[s.id]) || 0;
    const bPts = Number((buzzerData.scores || {})[s.id]) || 0;
    const gPts = s.score - qPts - bPts;
    return `
      <div class="lb-row ${isMe ? 'me' : ''}">
        <div style="display:flex; align-items:center; gap:8px;">
          <strong style="min-width:24px; color:var(--primary);">#${idx + 1}</strong>
          <div>
            <div style="font-size:0.84rem; font-weight:900;">${esc(s.name)} ${isMe ? '(أنت)' : ''}</div>
            <div style="font-size:0.7rem; color:#64748b;">
              ${s.team ? esc(s.team) + ' • ' : ''}مسابقة: ${qPts} | جرس: ${bPts} | ألعاب: ${gPts}
            </div>
          </div>
        </div>
        <strong style="font-size:0.95rem; color:var(--primary);">${s.score} ن</strong>
      </div>`;
  }).join('');
}

function renderPlayersAdminView() {
  const list = getAllPlayersList();
  const cnt = document.getElementById('adm-players-count');
  const box = document.getElementById('adm-players-list');
  if (cnt) cnt.textContent = String(list.length);
  if (!box) return;

  const titleInp = document.getElementById('adm-event-title-inp');
  if (titleInp && document.activeElement !== titleInp) titleInp.value = eventConfig.title || '';
  const chk = document.getElementById('adm-join-code-chk');
  if (chk) chk.checked = !!eventConfig.joinCodeRequired;

  if (!list.length) {
    box.innerHTML = '<div style="text-align:center; padding:16px; color:#64748b; font-size:0.8rem;">لم ينضم أي متسابق بعد. انسخ رابط اللاعبين الخارجي وأرسله لهم.</div>';
    return;
  }

  box.innerHTML = list.map(p => {
    const online = isPlayerOnline(p);
    const tm = getPlayerTeam(p.id);
    return `
      <div class="player-row">
        <div style="display:flex; align-items:center; gap:7px;">
          <span class="online-dot ${online ? '' : 'offline'}"></span>
          <div>
            <div style="font-size:0.84rem; font-weight:900;">${esc(p.name)}</div>
            <div style="font-size:0.7rem; color:#64748b;">${online ? 'متصل الآن' : 'غير نشط حالياً'}</div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:5px;">
          <select style="width:auto; margin:0; padding:4px 7px; font-size:0.73rem;" onchange="assignPlayerTeam('${p.id}', this.value)">
            <option value="" ${!tm ? 'selected' : ''}>فردي</option>
            <option value="فريق أ" ${tm === 'فريق أ' ? 'selected' : ''}>🔵 فريق أ</option>
            <option value="فريق ب" ${tm === 'فريق ب' ? 'selected' : ''}>🔴 فريق ب</option>
          </select>
          <button type="button" class="ent-btn ent-btn-danger" style="padding:4px 8px; font-size:0.71rem;" onclick="removePlayerByAdmin('${p.id}', '${esc(p.name)}')">🗑️</button>
        </div>
      </div>`;
  }).join('');
}
