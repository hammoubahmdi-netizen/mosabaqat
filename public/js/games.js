/* ============================================================================
   MOSABAQAT v2.0 — 4 New Interactive Games:
   1. Millionaire Challenge  2. Spin Wheel  3. Arabic Word Guess  4. Visual Riddle
   ============================================================================ */

let activeSubGame = 'millionaire';

let millionaireData = { status: 'idle', level: 0, lifelines: { fifty: true, audience: true, skip: true }, eliminated: [], audienceHint: '', question: null, lastMsg: '', scores: {} };
let wheelData = { status: 'idle', angle: 0, spinning: false, lastResult: '', targetPid: '', scores: {} };
let wordguessData = { status: 'idle', word: '', hint: '', category: '', guessed: [], wrongCount: 0, solvedBy: '', scores: {} };
let visualData = { status: 'idle', index: 0, blur: 14, revealed: false, customImg: '', customAnswer: '', customHint: '', solvedBy: '', scores: {} };

function selectSubGame(name) {
  SoundFX.click();
  activeSubGame = name;
  document.querySelectorAll('.game-tile').forEach(el => {
    el.classList.toggle('active', el.getAttribute('data-game') === name);
  });
  document.querySelectorAll('.subgame-panel').forEach(p => {
    p.style.display = p.id === ('subgame-' + name) ? 'block' : 'none';
  });
  renderGamesHubView();
}

/* ==================== 1) MILLIONAIRE CHALLENGE ==================== */
const MIL_PRIZES = [100, 200, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 250000, 1000000];
const MIL_SAFE_LEVELS = [3, 7]; // 1,000 and 16,000
const MIL_QUESTIONS = [
  { q: 'كم عدد أركان الإسلام؟', options: ['4', '5', '6', '7'], correct: 1 },
  { q: 'ما هو اللون الناتج عن خلط الأزرق والأصفر؟', options: ['البرتقالي', 'الأخضر', 'البنفسجي', 'الوردي'], correct: 1 },
  { q: 'كم يوماً في السنة الكبيسة؟', options: ['364', '365', '366', '367'], correct: 2 },
  { q: 'ما هي عاصمة المملكة العربية السعودية؟', options: ['جدة', 'مكة', 'الرياض', 'الدمام'], correct: 2 },
  { q: 'أي كوكب يُعرف بالكوكب الأحمر؟', options: ['الزهرة', 'المريخ', 'زحل', 'المشتري'], correct: 1 },
  { q: 'من هو الصحابي الملقب بسيف الله المسلول؟', options: ['عمر بن الخطاب', 'خالد بن الوليد', 'سعد بن أبي وقاص', 'عمرو بن العاص'], correct: 1 },
  { q: 'ما هي أكبر دولة عربية من حيث المساحة؟', options: ['مصر', 'السعودية', 'الجزائر', 'السودان'], correct: 2 },
  { q: 'ما هو الغاز الذي تمتصه النباتات للقيام بعملية البناء الضوئي؟', options: ['الأكسجين', 'النيتروجين', 'ثاني أكسيد الكربون', 'الهيليوم'], correct: 2 },
  { q: 'في أي سنة ميلادية سقطت غرناطة آخر معاقل المسلمين في الأندلس؟', options: ['1453', '1492', '1517', '1258'], correct: 1 },
  { q: 'من هو العالم المسلم الذي وضع كتاب «القانون في الطب»؟', options: ['ابن رشد', 'الرازي', 'ابن سينا', 'البيروني'], correct: 2 },
  { q: 'ما هو العنصر الكيميائي الذي رمزه Au؟', options: ['الفضة', 'الذهب', 'الألمنيوم', 'النحاس'], correct: 1 },
  { q: 'كم عدد فقرات العمود الفقري عند الإنسان البالغ؟', options: ['24', '29', '33', '38'], correct: 2 },
  { q: 'ما هي أعمق نقطة معروفة في محيطات الأرض؟', options: ['خندق بورتوريكو', 'خندق ماريانا', 'خندق جاوة', 'خندق تونغا'], correct: 1 },
  { q: 'من هو مؤسس علم الجبر؟', options: ['ابن الهيثم', 'الخوارزمي', 'عمر الخيام', 'جابر بن حيان'], correct: 1 }
];

function milStartGame() {
  SoundFX.win();
  const q = MIL_QUESTIONS[0];
  entRef('millionaire').set({
    status: 'active',
    level: 0,
    lifelines: { fifty: true, audience: true, skip: true },
    eliminated: [],
    audienceHint: '',
    question: q,
    lastMsg: '💎 بدأت رحلة المليون! السؤال الأول بقيمة 100 نقطة',
    scores: millionaireData.scores || {}
  });
}

function milAnswer(idx) {
  if (millionaireData.status !== 'active' || !millionaireData.question) return;
  const pid = myPlayer.id || 'p_0000000000000000';
  const curLvl = Number(millionaireData.level) || 0;
  const q = millionaireData.question;

  if (Number(idx) === Number(q.correct)) {
    SoundFX.correct();
    const nextLvl = curLvl + 1;
    const prize = MIL_PRIZES[curLvl] || 100;
    const sc = Object.assign({}, millionaireData.scores || {});
    if (entIsValidPlayerId(pid)) sc[pid] = Math.min(100000, Math.round(prize / 10));

    if (nextLvl >= MIL_PRIZES.length) {
      launchConfetti();
      SoundFX.win();
      entRef('millionaire').update({
        status: 'won',
        level: nextLvl,
        scores: sc,
        lastMsg: '👑 مبروك! وصلت إلى المليون (1,000,000)!'
      });
    } else {
      const nextQ = MIL_QUESTIONS[nextLvl % MIL_QUESTIONS.length];
      entRef('millionaire').update({
        level: nextLvl,
        question: nextQ,
        eliminated: [],
        audienceHint: '',
        scores: sc,
        lastMsg: '✅ إجابة صحيحة! رصيدك الآن ' + prize.toLocaleString()
      });
    }
  } else {
    SoundFX.wrong();
    let safePrize = 0;
    for (const s of MIL_SAFE_LEVELS) {
      if (curLvl > s) safePrize = MIL_PRIZES[s];
    }
    entRef('millionaire').update({
      status: 'lost',
      lastMsg: '❌ إجابة خاطئة! الرصيد المضمون: ' + safePrize.toLocaleString()
    });
  }
}

function milCashOut() {
  if (millionaireData.status !== 'active') return;
  const curLvl = Number(millionaireData.level) || 0;
  const prize = curLvl > 0 ? MIL_PRIZES[curLvl - 1] : 0;
  SoundFX.win();
  launchConfetti();
  entRef('millionaire').update({
    status: 'won',
    lastMsg: '💰 تم الانسحاب الذكي والاحتفاظ بـ ' + prize.toLocaleString() + '!'
  });
}

function milUseLifeline(type) {
  if (millionaireData.status !== 'active' || !millionaireData.question) return;
  const ll = Object.assign({ fifty: true, audience: true, skip: true }, millionaireData.lifelines || {});
  if (!ll[type]) return;
  SoundFX.click();
  ll[type] = false;
  const q = millionaireData.question;

  if (type === 'fifty') {
    const wrongs = [0, 1, 2, 3].filter(i => i !== Number(q.correct)).sort(() => Math.random() - 0.5).slice(0, 2);
    entRef('millionaire').update({ lifelines: ll, eliminated: wrongs });
  } else if (type === 'audience') {
    const letters = ['أ', 'ب', 'ج', 'د'];
    const cPct = 58 + Math.floor(Math.random() * 20);
    entRef('millionaire').update({
      lifelines: ll,
      audienceHint: '👥 تصويت الجمهور يرجح الخيار (' + letters[q.correct] + ') بنسبة ' + cPct + '%'
    });
  } else if (type === 'skip') {
    const alt = MIL_QUESTIONS[Math.floor(Math.random() * MIL_QUESTIONS.length)];
    entRef('millionaire').update({ lifelines: ll, question: alt, eliminated: [], audienceHint: '' });
  }
}

function renderMillionaireView() {
  const ladderEl = document.getElementById('mil-ladder-box');
  const qBox = document.getElementById('mil-question-box');
  const optsEl = document.getElementById('mil-options-box');
  const msgEl = document.getElementById('mil-status-msg');
  const audEl = document.getElementById('mil-audience-hint');
  if (!ladderEl) return;

  const lvl = Number(millionaireData.level) || 0;
  ladderEl.innerHTML = MIL_PRIZES.map((p, i) => {
    const cls = i < lvl ? 'passed' : (i === lvl && millionaireData.status === 'active' ? 'current' : (MIL_SAFE_LEVELS.includes(i) ? 'safe' : ''));
    return `<div class="mil-step ${cls}">${i + 1}. ${p >= 1000 ? (p / 1000) + 'K' : p}</div>`;
  }).join('');

  if (msgEl) msgEl.textContent = millionaireData.lastMsg || 'اضغط «بدء جديد» للانطلاق!';
  if (audEl) {
    audEl.style.display = millionaireData.audienceHint ? 'block' : 'none';
    audEl.textContent = millionaireData.audienceHint || '';
  }

  const ll = millionaireData.lifelines || { fifty: true, audience: true, skip: true };
  ['fifty', 'audience', 'skip'].forEach(k => {
    const b = document.getElementById('mil-ll-' + k);
    if (b) b.disabled = (millionaireData.status !== 'active' || !ll[k]);
  });

  if (millionaireData.status === 'active' && millionaireData.question) {
    qBox.textContent = millionaireData.question.q;
    const elim = millionaireData.eliminated || [];
    const letters = ['أ', 'ب', 'ج', 'د'];
    optsEl.innerHTML = (millionaireData.question.options || []).map((o, i) => {
      const isElim = elim.includes(i);
      return `<button type="button" class="ent-quiz-opt ${isElim ? 'eliminated' : ''}" onclick="milAnswer(${i})">
        <span class="opt-letter">${letters[i]}</span>
        <span>${esc(o)}</span>
      </button>`;
    }).join('');
  } else {
    qBox.textContent = millionaireData.status === 'won' ? '🏆 مبروك الفوز في من سيربح المليون!' : (millionaireData.status === 'lost' ? 'انتهت المحاولة! جرب مرة أخرى' : 'جاهز لبدء تحدي من سيربح المليون؟');
    optsEl.innerHTML = '';
  }
}

/* ==================== 2) SPIN WHEEL ==================== */
const WHEEL_SLICES = [
  { label: '+50 نقطة', pts: 50, color: '#059669' },
  { label: '+10 نقاط', pts: 10, color: '#2563eb' },
  { label: 'تحدي سريع 🎯', pts: 15, color: '#7c3aed' },
  { label: 'خسارة -10', pts: -10, color: '#dc2626' },
  { label: '+30 نقطة', pts: 30, color: '#d97706' },
  { label: 'تدوير مجاني 🔄', pts: 0, color: '#0891b2' },
  { label: '+20 نقطة', pts: 20, color: '#4f46e5' },
  { label: 'الجائزة الكبرى +100 👑', pts: 100, color: '#ca8a04' }
];
let wheelCurrentRot = 0;
let wheelAnimId = null;

function drawWheelCanvas(rotRad) {
  const canvas = document.getElementById('wheel-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const r = cx - 6;
  const n = WHEEL_SLICES.length;
  const arc = (Math.PI * 2) / n;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  WHEEL_SLICES.forEach((sl, i) => {
    const a0 = rotRad + i * arc;
    const a1 = a0 + arc;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath();
    ctx.fillStyle = sl.color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a0 + arc / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Cairo, Tahoma, sans-serif';
    ctx.fillText(sl.label, r - 12, 4);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fillStyle = '#1B365D';
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function spinWheelNow() {
  if (wheelAnimId) return;
  const targetSel = document.getElementById('wheel-target-player');
  const targetPid = (targetSel && targetSel.value) || myPlayer.id;
  const extraSpins = 5 + Math.random() * 4;
  const finalDelta = extraSpins * Math.PI * 2;
  const startRot = wheelCurrentRot;
  const duration = 3600;
  const startTs = performance.now();
  let lastTickSlice = -1;

  function step(now) {
    const t = Math.min(1, (now - startTs) / duration);
    const ease = 1 - Math.pow(1 - t, 3);
    wheelCurrentRot = startRot + finalDelta * ease;
    drawWheelCanvas(wheelCurrentRot);

    const n = WHEEL_SLICES.length;
    const norm = (((-Math.PI / 2 - wheelCurrentRot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const sliceIdx = Math.floor(norm / ((Math.PI * 2) / n)) % n;
    if (sliceIdx !== lastTickSlice) {
      lastTickSlice = sliceIdx;
      SoundFX.spinTick();
    }

    if (t < 1) {
      wheelAnimId = requestAnimationFrame(step);
    } else {
      wheelAnimId = null;
      const chosen = WHEEL_SLICES[sliceIdx];
      const sc = Object.assign({}, wheelData.scores || {});
      if (entIsValidPlayerId(targetPid) && chosen.pts !== 0) {
        sc[targetPid] = Math.max(0, (Number(sc[targetPid]) || 0) + chosen.pts);
      }
      if (chosen.pts >= 50) { SoundFX.win(); launchConfetti(); }
      else if (chosen.pts > 0) SoundFX.correct();
      else if (chosen.pts < 0) SoundFX.wrong();

      const pName = entIsValidPlayerId(targetPid) ? getPlayerName(targetPid) : 'اللاعب';
      entRef('wheel').update({
        status: 'done',
        lastResult: '🎡 ' + pName + ' حصل على: ' + chosen.label,
        scores: sc
      });
      showToast('🎡 النتيجة: ' + chosen.label);
    }
  }
  wheelAnimId = requestAnimationFrame(step);
}

function renderWheelView() {
  drawWheelCanvas(wheelCurrentRot);
  const resEl = document.getElementById('wheel-result-msg');
  if (resEl) resEl.textContent = wheelData.lastResult || 'اضغط «تدوير العجلة» لتجربة حظك!';

  const sel = document.getElementById('wheel-target-player');
  if (sel) {
    const curVal = sel.value;
    const list = getAllPlayersList();
    sel.innerHTML = list.length
      ? list.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')
      : `<option value="${myPlayer.id}">${esc(myPlayer.name || 'أنت')}</option>`;
    if (curVal) sel.value = curVal;
  }
}

/* ==================== 3) ARABIC WORD GUESS ==================== */
const WG_BANK = [
  { word: 'الجزائر', category: 'دول عربية', hint: 'بلد المليون ونصف المليون شهيد' },
  { word: 'رمضان', category: 'إيمانيات', hint: 'شهر الصيام ونزول القرآن' },
  { word: 'الخوارزمي', category: 'علماء', hint: 'عالم مسلم مؤسس علم الجبر' },
  { word: 'الأندلس', category: 'تاريخ', hint: 'بلاد فتحها طارق بن زياد' },
  { word: 'الشطرنج', category: 'ألعاب', hint: 'لعبة الملوك على رقعة 64 مربعاً' },
  { word: 'القمر', category: 'فضاء', hint: 'يدور حول الأرض وينير الليل' },
  { word: 'القسطنطينية', category: 'تاريخ', hint: 'مدينة فتحها محمد الفاتح' },
  { word: 'الصحراء', category: 'جغرافيا', hint: 'مساحة شاسعة من الرمال' }
];
const AR_LETTERS = 'أابتثجحخدذرزسشصضطظعغفقكلمنهويىة'.split('');

function wgNormalizeChar(ch) {
  if (ch === 'إ' || ch === 'آ' || ch === 'أ') return 'ا';
  return ch;
}

function wgStartRandom() {
  SoundFX.click();
  const item = WG_BANK[Math.floor(Math.random() * WG_BANK.length)];
  entRef('wordguess').set({
    status: 'active',
    word: item.word,
    category: item.category,
    hint: item.hint,
    guessed: [],
    wrongCount: 0,
    solvedBy: '',
    scores: wordguessData.scores || {}
  });
}

function wgStartCustom() {
  const w = entSanitizeText(document.getElementById('wg-custom-word').value, 40);
  const h = entSanitizeText(document.getElementById('wg-custom-hint').value, 80) || 'كلمة سرية';
  if (w.length < 2) return showToast('اكتب كلمة من حرفين على الأقل');
  SoundFX.click();
  entRef('wordguess').set({
    status: 'active',
    word: w,
    category: 'مخصص',
    hint: h,
    guessed: [],
    wrongCount: 0,
    solvedBy: '',
    scores: wordguessData.scores || {}
  });
}

function wgGuessLetter(ch) {
  if (wordguessData.status !== 'active' || !wordguessData.word) return;
  const guessed = Array.isArray(wordguessData.guessed) ? wordguessData.guessed.slice() : [];
  const normCh = wgNormalizeChar(ch);
  if (guessed.includes(normCh)) return;
  guessed.push(normCh);

  const wordChars = wordguessData.word.split('').filter(c => c !== ' ');
  const hitCount = wordChars.filter(c => wgNormalizeChar(c) === normCh).length;
  let wrongCount = Number(wordguessData.wrongCount) || 0;
  const sc = Object.assign({}, wordguessData.scores || {});
  const pid = myPlayer.id;

  if (hitCount > 0) {
    SoundFX.correct();
    if (entIsValidPlayerId(pid)) sc[pid] = (Number(sc[pid]) || 0) + hitCount * 5;
  } else {
    SoundFX.wrong();
    wrongCount += 1;
  }

  const allSolved = wordChars.every(c => guessed.includes(wgNormalizeChar(c)));
  let status = 'active';
  let solvedBy = '';
  if (allSolved) {
    status = 'won';
    solvedBy = myPlayer.name || 'متسابق';
    if (entIsValidPlayerId(pid)) sc[pid] = (Number(sc[pid]) || 0) + 25;
    SoundFX.win();
    launchConfetti();
  } else if (wrongCount >= 6) {
    status = 'lost';
  }

  entRef('wordguess').update({ guessed, wrongCount, status, solvedBy, scores: sc });
}

function renderWordGuessView() {
  const tilesEl = document.getElementById('wg-tiles-box');
  const kbEl = document.getElementById('wg-keyboard-box');
  const metaEl = document.getElementById('wg-meta-box');
  if (!tilesEl) return;

  if (wordguessData.status === 'idle' || !wordguessData.word) {
    metaEl.textContent = 'اضغط «كلمة عشوائية» لبدء تحدي تخمين الكلمة!';
    tilesEl.innerHTML = '';
    kbEl.innerHTML = '';
    return;
  }

  const guessed = Array.isArray(wordguessData.guessed) ? wordguessData.guessed : [];
  const wrong = Number(wordguessData.wrongCount) || 0;
  metaEl.innerHTML = `📌 <strong>${esc(wordguessData.category)}</strong> — 💡 تلميح: ${esc(wordguessData.hint)} • ❤️ المحاولات المتبقية: <strong>${Math.max(0, 6 - wrong)}</strong>`;

  tilesEl.innerHTML = wordguessData.word.split('').map(ch => {
    if (ch === ' ') return '<span class="wg-tile space"></span>';
    const isRev = wordguessData.status !== 'active' || guessed.includes(wgNormalizeChar(ch));
    return `<span class="wg-tile ${isRev ? 'revealed' : ''}">${isRev ? esc(ch) : ''}</span>`;
  }).join('');

  if (wordguessData.status === 'won') {
    kbEl.innerHTML = `<div class="ent-winner-box" style="width:100%;">🎉 أحسنت! تم حل الكلمة بواسطة ${esc(wordguessData.solvedBy)} (+25 نقطة)</div>`;
  } else if (wordguessData.status === 'lost') {
    kbEl.innerHTML = `<div class="ent-answered-banner" style="width:100%; background:#fee2e2; color:#991b1b; border-color:#fca5a5;">انتهت المحاولات! الكلمة كانت: <strong>${esc(wordguessData.word)}</strong></div>`;
  } else {
    const wordNorms = wordguessData.word.split('').map(wgNormalizeChar);
    kbEl.innerHTML = AR_LETTERS.map(ch => {
      const nc = wgNormalizeChar(ch);
      const used = guessed.includes(nc);
      const cls = used ? (wordNorms.includes(nc) ? 'hit' : 'miss') : '';
      return `<button type="button" class="wg-key ${cls}" ${used ? 'disabled' : ''} onclick="wgGuessLetter('${ch}')">${ch}</button>`;
    }).join('');
  }
}

/* ==================== 4) VISUAL & EMOJI RIDDLE ==================== */
const VISUAL_RIDDLES = [
  { emoji: '🍎 📱', hint: 'شركة تقنية شهيرة', answer: 'آيفون', alts: ['ايفون', 'ابل', 'iphone', 'apple'] },
  { emoji: '🦁 👑', hint: 'فيلم كرتون شهير', answer: 'الأسد الملك', alts: ['الاسد الملك', 'سيمبا'] },
  { emoji: '🌙 ✨ 🕌', hint: 'شهر مبارك', answer: 'رمضان', alts: ['شهر رمضان'] },
  { emoji: '⚽ 🏆 🌍', hint: 'أكبر بطولة كرة قدم', answer: 'كأس العالم', alts: ['كاس العالم', 'المونديال'] },
  { emoji: '🔥 ⛰️', hint: 'ظاهرة طبيعية', answer: 'بركان', alts: ['البركان'] },
  { emoji: '🐝 🍯', hint: 'غذاء طبيعي حلو', answer: 'العسل', alts: ['عسل', 'نحل'] },
  { emoji: '🚀 🌕', hint: 'حدث تاريخي علمي', answer: 'الهبوط على القمر', alts: ['القمر', 'رحلة القمر'] },
  { emoji: '📚 🎓 🏛️', hint: 'مكان لطلب العلم العالي', answer: 'الجامعة', alts: ['جامعة'] }
];

function visStartNext(idx) {
  SoundFX.click();
  const nextIdx = idx !== undefined ? idx : Math.floor(Math.random() * VISUAL_RIDDLES.length);
  entRef('visual').set({
    status: 'active',
    index: nextIdx % VISUAL_RIDDLES.length,
    blur: 14,
    revealed: false,
    customImg: '',
    customAnswer: '',
    customHint: '',
    solvedBy: '',
    scores: visualData.scores || {}
  });
}

function visStartCustomImage() {
  const url = (document.getElementById('vis-custom-url').value || '').trim();
  const ans = entSanitizeText(document.getElementById('vis-custom-ans').value, 60);
  const hint = entSanitizeText(document.getElementById('vis-custom-hint').value, 80) || 'خمن الصورة!';
  if (!url.startsWith('https://') || !ans) return showToast('أدخل رابط صورة HTTPS صالحاً والإجابة');
  SoundFX.click();
  entRef('visual').set({
    status: 'active',
    index: 0,
    blur: 16,
    revealed: false,
    customImg: url,
    customAnswer: ans,
    customHint: hint,
    solvedBy: '',
    scores: visualData.scores || {}
  });
}

function visReduceBlur() {
  const nextBlur = Math.max(0, (Number(visualData.blur) || 0) - 6);
  entRef('visual/blur').set(nextBlur);
}

function visSubmitAnswer() {
  if (visualData.status !== 'active' || visualData.revealed) return;
  const inp = document.getElementById('vis-answer-inp');
  const guess = entSanitizeText(inp && inp.value, 60).toLowerCase();
  if (!guess) return;

  const riddle = VISUAL_RIDDLES[Number(visualData.index) || 0];
  const validAnswers = visualData.customImg
    ? [visualData.customAnswer.toLowerCase()]
    : [riddle.answer.toLowerCase()].concat((riddle.alts || []).map(a => a.toLowerCase()));

  if (validAnswers.some(a => guess.includes(a) || a.includes(guess) && guess.length >= 3)) {
    SoundFX.win();
    launchConfetti();
    const sc = Object.assign({}, visualData.scores || {});
    if (entIsValidPlayerId(myPlayer.id)) sc[myPlayer.id] = (Number(sc[myPlayer.id]) || 0) + 20;
    entRef('visual').update({
      revealed: true,
      blur: 0,
      solvedBy: myPlayer.name || 'متسابق',
      scores: sc
    });
    if (inp) inp.value = '';
    showToast('🎉 إجابة صحيحة! +20 نقطة');
  } else {
    SoundFX.wrong();
    showToast('❌ إجابة غير مطابقة، حاول مجدداً!');
  }
}

function renderVisualView() {
  const box = document.getElementById('vis-display-box');
  const hintEl = document.getElementById('vis-hint-text');
  const statusEl = document.getElementById('vis-status-msg');
  if (!box) return;

  if (visualData.status === 'idle') {
    box.innerHTML = '<div style="font-size:2rem;">🖼️</div><div style="font-size:0.84rem; color:#64748b; margin-top:6px;">اضغط «لغز جديد» للبدء!</div>';
    if (hintEl) hintEl.textContent = '';
    if (statusEl) statusEl.textContent = '';
    return;
  }

  const riddle = VISUAL_RIDDLES[Number(visualData.index) || 0];
  if (visualData.customImg) {
    box.innerHTML = `<img src="${esc(visualData.customImg)}" alt="لغز بصري" class="visual-img-frame" style="filter:blur(${Number(visualData.blur) || 0}px);" />`;
    if (hintEl) hintEl.textContent = '💡 تلميح: ' + visualData.customHint;
  } else {
    box.innerHTML = `<div class="visual-emoji-big">${esc(riddle.emoji)}</div>`;
    if (hintEl) hintEl.textContent = '💡 تلميح: ' + riddle.hint;
  }

  if (visualData.revealed) {
    const ans = visualData.customImg ? visualData.customAnswer : riddle.answer;
    statusEl.innerHTML = `<div class="ent-winner-box">🎉 الإجابة: <strong>${esc(ans)}</strong> — حلّها: ${esc(visualData.solvedBy)} (+20 نقطة)</div>`;
  } else {
    statusEl.innerHTML = '';
  }
}

function renderGamesHubView() {
  renderMillionaireView();
  renderWheelView();
  renderWordGuessView();
  renderVisualView();
}
