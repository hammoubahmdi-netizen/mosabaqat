/* ============================================================================
   MOSABAQAT v2.0 — Enhanced Live Buzzer Race (Reaction Ms + Team Battle)
   ============================================================================ */

let buzzerData = {
  status: 'idle', mode: 'solo', prompt: '', roundNum: 1, armedAt: 0,
  winnerId: '', winnerName: '', winnerTeam: '', notice: '', buzzes: {}, scores: {}
};

function bzSetMode(modeVal) {
  if (!entIsAdmin()) return;
  entRef('buzzer/mode').set(modeVal === 'teams' ? 'teams' : 'solo');
}

function bzSavePrompt() {
  if (!entIsAdmin()) return;
  const val = entSanitizeText(document.getElementById('bz-admin-prompt').value, 220);
  entRef('buzzer/prompt').set(val).then(() => showToast('✓ تم تحديث سؤال الجولة'));
}

function bzArmRound() {
  if (!entIsAdmin()) return;
  SoundFX.click();
  const val = entSanitizeText(document.getElementById('bz-admin-prompt').value, 220);
  entRef('buzzer').update({
    status: 'armed',
    prompt: val,
    armedAt: entServerNow(),
    winnerId: '',
    winnerName: '',
    winnerTeam: '',
    notice: '⚡ الجرس مفتوح! أسرع متسابق يضغط أولاً!',
    buzzes: null
  });
}

function bzResetRoundKeepScores() {
  if (!entIsAdmin()) return;
  entRef('buzzer').update({
    status: 'idle',
    winnerId: '',
    winnerName: '',
    winnerTeam: '',
    notice: 'تم إيقاف الجرس مؤقتاً من المسؤول',
    buzzes: null
  });
}

function bzPressBuzzer() {
  const pid = myPlayer.id;
  const pname = myPlayer.name;
  if (!entIsValidPlayerId(pid) || !pname) return openPlayerEntryModal(false);
  if (buzzerData.status !== 'armed') return;

  const pressTs = entServerNow();
  const armedAt = Number(buzzerData.armedAt) || pressTs;
  const reactionMs = Math.max(0, Math.round(pressTs - armedAt));
  SoundFX.buzz();

  if (isLocalServerMode) {
    localPost('/api/buzzer-press', { pid, name: entSanitizeText(pname, 60), team: entSanitizeText(getPlayerTeam(pid) || '', 40) })
      .then(r => { if (r && r.committed) showToast('🔔 تم التقاط ضغطتك!'); })
      .catch(() => showToast('⚠️ تعذر الاتصال بالخادم المحلي'));
    return;
  }

  entRef('buzzer').transaction(cur => {
    if (!cur || cur.status !== 'armed') return;
    if (!cur.buzzes) cur.buzzes = {};
    if (cur.buzzes[pid]) return;
    cur.buzzes[pid] = { id: pid, name: entSanitizeText(pname, 60), ts: pressTs, reactionMs };
    if (!cur.winnerId) {
      cur.status = 'locked';
      cur.winnerId = pid;
      cur.winnerName = entSanitizeText(pname, 60);
      cur.winnerTeam = entSanitizeText(getPlayerTeam(pid) || '', 40);
      cur.notice = '🔔 الأسرع: ' + entSanitizeText(pname, 60) + ' (' + (reactionMs / 1000).toFixed(2) + ' ث)';
    }
    return cur;
  }, (err, committed) => {
    if (!err && committed) showToast('🔔 تم التقاط ضغطتك!');
  }, false);
}

function bzJudgeWinner(deltaPts, advanceRound) {
  if (!entIsAdmin()) return;
  const wId = buzzerData.winnerId;
  if (!wId || !entIsValidPlayerId(wId)) return;
  const curScores = Object.assign({}, buzzerData.scores || {});
  curScores[wId] = Math.max(-10000, Math.min(100000, (Number(curScores[wId]) || 0) + Number(deltaPts || 0)));

  if (deltaPts > 0) SoundFX.correct();
  else SoundFX.wrong();

  if (advanceRound) {
    entRef('buzzer').update({
      scores: curScores,
      status: 'idle',
      roundNum: (Number(buzzerData.roundNum) || 1) + 1,
      winnerId: '',
      winnerName: '',
      winnerTeam: '',
      notice: '✅ ' + (buzzerData.winnerName || '') + ' حصل على +' + deltaPts + ' نقطة!',
      buzzes: null
    });
  } else {
    entRef('buzzer').update({
      scores: curScores,
      status: 'armed',
      armedAt: entServerNow(),
      winnerId: '',
      winnerName: '',
      winnerTeam: '',
      notice: '🔄 إجابة خاطئة! الجرس أُعيد فتحه للجميع!',
      buzzes: null
    });
  }
}

function bzArchiveAndReset() {
  if (!entIsAdmin()) return;
  const sc = buzzerData.scores || {};
  const keys = Object.keys(sc).filter(entIsValidPlayerId);
  if (!keys.length) return showToast('لا توجد نقاط مسجلة للأرشفة');
  const res = keys.map(pid => ({
    id: pid,
    name: entSanitizeText(getPlayerName(pid), 60),
    team: buzzerData.mode === 'teams' ? entSanitizeText(getPlayerTeam(pid) || 'فريق أ', 40) : '-',
    score: Number(sc[pid]) || 0
  })).sort((a, b) => b.score - a.score);
  res.forEach((r, i) => { r.rank = i + 1; });

  SoundFX.win();
  launchConfetti();
  entRef('archive').push({
    date: new Date().toISOString().slice(0, 10),
    title: 'تحدي الجرس السريع — ' + entSanitizeText(eventConfig.title || '', 70),
    gameType: 'buzzer',
    mode: buzzerData.mode === 'teams' ? 'teams' : 'solo',
    ts: entServerNow(),
    results: res
  }).then(() => entRef('buzzer').update({
    status: 'idle',
    roundNum: 1,
    winnerId: '',
    winnerName: '',
    winnerTeam: '',
    notice: '🏁 تمت أرشفة الجولة وتصفير النقاط',
    buzzes: null,
    scores: null
  })).then(() => showToast('✅ تمت أرشفة نتائج الجرس السريع'));
}

function renderBuzzerView() {
  const modeSel = document.getElementById('bz-admin-mode');
  if (modeSel) modeSel.value = buzzerData.mode || 'solo';

  const teamBar = document.getElementById('bz-teambar');
  if (teamBar) {
    teamBar.innerHTML = buzzerData.mode === 'teams' ? renderTeamBattleHtml(buzzerData.scores) : '';
  }

  document.getElementById('bz-round-pill').textContent = 'الجولة ' + (Number(buzzerData.roundNum) || 1);
  const defaultBzPrompt = buzzerData.status === 'armed'
    ? '⚡ الجرس مفتوح الآن! أسرع بالضغط!'
    : (buzzerData.status === 'locked' ? ('🔔 المتسابق الأسرع: ' + (buzzerData.winnerName || '')) : 'بانتظار إشارة المسؤول...');
  document.getElementById('bz-prompt-display').textContent = buzzerData.prompt || defaultBzPrompt;

  const btn = document.getElementById('bz-main-btn');
  const icon = document.getElementById('bz-btn-icon');
  const lbl = document.getElementById('bz-btn-label');
  const stMsg = document.getElementById('bz-status-msg');
  const judgeBox = document.getElementById('bz-admin-judge-box');
  const judgeLbl = document.getElementById('bz-admin-judge-label');

  btn.className = 'buzzer-big-btn';
  if (buzzerData.status === 'armed') {
    btn.classList.add('armed');
    icon.textContent = '⚡';
    lbl.textContent = 'اضغط الآن!';
  } else if (buzzerData.status === 'locked') {
    const isMe = buzzerData.winnerId === myPlayer.id;
    btn.classList.add(isMe ? 'winner' : 'locked');
    icon.textContent = isMe ? '🏆' : '🔒';
    lbl.textContent = isMe ? 'أنت الأسرع!' : ('سبقك ' + (buzzerData.winnerName || 'متسابق'));
  } else {
    btn.classList.add('idle');
    icon.textContent = '⏳';
    lbl.textContent = 'بانتظار البدء';
  }
  stMsg.textContent = buzzerData.notice || '';

  if (judgeBox) {
    if (entIsAdmin() && buzzerData.status === 'locked' && buzzerData.winnerId) {
      judgeBox.style.display = 'block';
      judgeLbl.textContent = '🔔 المتسابق الأسرع: ' + (buzzerData.winnerName || '') + (buzzerData.winnerTeam ? ' (' + buzzerData.winnerTeam + ')' : '');
    } else {
      judgeBox.style.display = 'none';
    }
  }

  // Queue
  const buzzes = Object.values(buzzerData.buzzes || {}).filter(Boolean).sort((a, b) => Number(a.ts) - Number(b.ts));
  const qBox = document.getElementById('bz-queue-box');
  const qList = document.getElementById('bz-queue-list');
  if (buzzes.length) {
    qBox.style.display = 'block';
    qList.innerHTML = buzzes.map((b, i) => {
      const secStr = b.reactionMs !== undefined ? (' • ' + (Number(b.reactionMs) / 1000).toFixed(2) + ' ث') : '';
      return `<div style="display:flex; justify-content:space-between; font-size:0.79rem; font-weight:800; background:#f8fafc; padding:6px 9px; border-radius:8px; border:1px solid #e2e8f0;">
        <span>${i === 0 ? '⚡ 1.' : ((i + 1) + '.')} ${esc(b.name)}</span>
        <span style="color:#64748b;">${esc(secStr)}</span>
      </div>`;
    }).join('');
  } else {
    qBox.style.display = 'none';
  }

  // Scores
  const sc = buzzerData.scores || {};
  const list = Object.keys(sc).filter(entIsValidPlayerId).map(pid => ({
    id: pid, name: getPlayerName(pid), team: getPlayerTeam(pid), score: Number(sc[pid]) || 0
  })).sort((a, b) => b.score - a.score);
  document.getElementById('bz-scores-box').innerHTML = list.length
    ? list.map((s, i) => `<span class="ent-score-chip ${s.team === 'فريق أ' ? 'team-a' : (s.team === 'فريق ب' ? 'team-b' : '')}">${i === 0 ? '🥇' : '•'} ${esc(s.name)}: <strong>${s.score}</strong></span>`).join('')
    : '<span style="font-size:0.77rem; color:#64748b;">لا توجد نقاط مسجلة بعد.</span>';
}
