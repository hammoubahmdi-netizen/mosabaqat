/* ============================================================================
   MOSABAQAT v2.0 — Enhanced Quiz Arena, 50+ Question Bank, Speed & Streak Bonus
   ============================================================================ */

const ENT_ALL_CATEGORIES = [
  { key: 'إيمانية', label: 'الفقرة الإيمانية', icon: '🕌' },
  { key: 'ثقافية', label: 'الفقرة الثقافية', icon: '📚' },
  { key: 'علمية', label: 'الفقرة العلمية', icon: '🔬' },
  { key: 'تاريخية', label: 'الفقرة التاريخية', icon: '🏛️' },
  { key: 'ترفيهية', label: 'الفقرة الترفيهية', icon: '🎯' }
];

const ENT_DEFAULT_BANK = [
  // إيمانية (10)
  { category: 'إيمانية', q: 'ما هي السورة التي تُعرف بقلب القرآن الكريم؟', options: ['سورة البقرة', 'سورة يس', 'سورة الكهف', 'سورة الملك'], correct: 1, selected: true },
  { category: 'إيمانية', q: 'كم عدد سور القرآن الكريم؟', options: ['110 سورة', '112 سورة', '114 سورة', '116 سورة'], correct: 2, selected: true },
  { category: 'إيمانية', q: 'ما هي السورة التي لا تبدأ بالبسملة؟', options: ['سورة الأنفال', 'سورة التوبة', 'سورة الحج', 'سورة النمل'], correct: 1, selected: true },
  { category: 'إيمانية', q: 'في أي شهر أُنزل القرآن الكريم؟', options: ['شعبان', 'رمضان', 'ذو الحجة', 'رجب'], correct: 1, selected: true },
  { category: 'إيمانية', q: 'من هو النبي الملقب بـ «كليم الله»؟', options: ['إبراهيم عليه السلام', 'موسى عليه السلام', 'عيسى عليه السلام', 'نوح عليه السلام'], correct: 1, selected: true },
  { category: 'إيمانية', q: 'ما هو الركن الثاني من أركان الإسلام؟', options: ['الزكاة', 'الصوم', 'إقام الصلاة', 'الحج'], correct: 2, selected: true },
  { category: 'إيمانية', q: 'ما اسم الغار الذي كان يتعبد فيه النبي ﷺ قبل البعثة؟', options: ['غار ثور', 'غار حراء', 'غار أحد', 'غار بدر'], correct: 1, selected: true },
  { category: 'إيمانية', q: 'كم عدد أولي العزم من الرسل؟', options: ['3', '4', '5', '6'], correct: 2, selected: true },
  { category: 'إيمانية', q: 'ما هي أطول آية في القرآن الكريم؟', options: ['آية الكرسي', 'آية الدين', 'آية الميراث', 'آية الصيام'], correct: 1, selected: true },
  { category: 'إيمانية', q: 'من هو الصحابي الملقب بـ «ذي النورين»؟', options: ['عمر بن الخطاب', 'عثمان بن عفان', 'علي بن أبي طالب', 'أبو بكر الصديق'], correct: 1, selected: true },

  // ثقافية (10)
  { category: 'ثقافية', q: 'ما هي أكبر قارة في العالم من حيث المساحة؟', options: ['أفريقيا', 'أوروبا', 'آسيا', 'أمريكا الشمالية'], correct: 2, selected: true },
  { category: 'ثقافية', q: 'كم عدد ألوان قوس قزح؟', options: ['5 ألوان', '6 ألوان', '7 ألوان', '8 ألوان'], correct: 2, selected: true },
  { category: 'ثقافية', q: 'ما هي عاصمة دولة الجزائر؟', options: ['وهران', 'قسنطينة', 'الجزائر', 'عنابة'], correct: 2, selected: true },
  { category: 'ثقافية', q: 'ما هي اللغة الرسمية في البرازيل؟', options: ['الإسبانية', 'البرتغالية', 'الفرنسية', 'الإنجليزية'], correct: 1, selected: true },
  { category: 'ثقافية', q: 'ما هو أطول نهر في قارة أفريقيا والعالم؟', options: ['نهر الكونغو', 'نهر النيل', 'نهر النيجر', 'نهر الزمبيزي'], correct: 1, selected: true },
  { category: 'ثقافية', q: 'كم عدد حروف اللغة العربية؟', options: ['26 حرفاً', '28 حرفاً', '29 حرفاً', '30 حرفاً'], correct: 1, selected: true },
  { category: 'ثقافية', q: 'ما هي عملة دولة اليابان؟', options: ['اليوان', 'الوون', 'الين', 'البيزو'], correct: 2, selected: true },
  { category: 'ثقافية', q: 'أي دولة تُعرف ببلاد الأرز؟', options: ['لبنان', 'الأردن', 'تونس', 'المغرب'], correct: 0, selected: true },
  { category: 'ثقافية', q: 'ما هو أوسع محيط على وجه الأرض؟', options: ['المحيط الأطلسي', 'المحيط الهندي', 'المحيط الهادئ', 'المحيط المتجمد'], correct: 2, selected: true },
  { category: 'ثقافية', q: 'من هو مؤلف كتاب «مقدمة ابن خلدون»؟', options: ['ابن سينا', 'عبد الرحمن بن خلدون', 'الفارابي', 'الجاحظ'], correct: 1, selected: true },

  // علمية (10)
  { category: 'علمية', q: 'ما هو الكوكب الأقرب إلى الشمس؟', options: ['الزهرة', 'عطارد', 'المريخ', 'الأرض'], correct: 1, selected: true },
  { category: 'علمية', q: 'ما هو الرمز الكيميائي للماء؟', options: ['CO2', 'O2', 'H2O', 'NaCl'], correct: 2, selected: true },
  { category: 'علمية', q: 'كم عدد عظام جسم الإنسان البالغ؟', options: ['186 عظمة', '206 عظمة', '226 عظمة', '250 عظمة'], correct: 1, selected: true },
  { category: 'علمية', q: 'ما هو الغاز الأكثر وفرة في الغلاف الجوي للأرض؟', options: ['الأكسجين', 'ثاني أكسيد الكربون', 'النيتروجين', 'الهيدروجين'], correct: 2, selected: true },
  { category: 'علمية', q: 'ما هي وحدة قياس شدة التيار الكهربائي؟', options: ['الفولت', 'الأمبير', 'الأوم', 'الواط'], correct: 1, selected: true },
  { category: 'علمية', q: 'أي عضو في جسم الإنسان يفرز الأنسولين؟', options: ['الكبد', 'البنكرياس', 'الطحال', 'الكلى'], correct: 1, selected: true },
  { category: 'علمية', q: 'ما هو أسرع حيوان بري في العالم؟', options: ['الأسد', 'الغزال', 'الفهد', 'الحصان'], correct: 2, selected: true },
  { category: 'علمية', q: 'كم تستغرق الأرض للدوران دورة كاملة حول الشمس؟', options: ['360 يوماً', '365.25 يوماً', '370 يوماً', '354 يوماً'], correct: 1, selected: true },
  { category: 'علمية', q: 'ما هو المعدن الذي يكون سائلاً في درجة حرارة الغرفة؟', options: ['الرصاص', 'الزئبق', 'الألمنيوم', 'النحاس'], correct: 1, selected: true },
  { category: 'علمية', q: 'ما اسم المجرة التي يقع فيها كوكب الأرض؟', options: ['أندروميدا', 'درب التبانة', 'المثلث', 'العنكبوت'], correct: 1, selected: true },

  // تاريخية (10)
  { category: 'تاريخية', q: 'في أي عام هجري وقعت غزوة بدر الكبرى؟', options: ['السنة الأولى للهجرة', 'السنة الثانية للهجرة', 'السنة الثالثة للهجرة', 'السنة الخامسة للهجرة'], correct: 1, selected: true },
  { category: 'تاريخية', q: 'من هو القائد المسلم الذي فتح الأندلس؟', options: ['صلاح الدين الأيوبي', 'طارق بن زياد', 'خالد بن الوليد', 'عمرو بن العاص'], correct: 1, selected: true },
  { category: 'تاريخية', q: 'في أي مدينة تأسست أول جامعة في التاريخ (جامعة القرويين)؟', options: ['بغداد', 'القاهرة', 'فاس', 'قرطبة'], correct: 2, selected: true },
  { category: 'تاريخية', q: 'من هو مؤسس الدولة الأموية؟', options: ['عمر بن عبد العزيز', 'معاوية بن أبي سفيان', 'هارون الرشيد', 'عبد الملك بن مروان'], correct: 1, selected: true },
  { category: 'تاريخية', q: 'في أي عام اندلعت الثورة التحريرية الجزائرية الكبرى؟', options: ['1945', '1954', '1958', '1962'], correct: 1, selected: true },
  { category: 'تاريخية', q: 'من هو فاتح القسطنطينية عام 1453م؟', options: ['سليمان القانوني', 'محمد الفاتح', 'بايزيد الأول', 'سليم الأول'], correct: 1, selected: true },
  { category: 'تاريخية', q: 'ما اسم المعركة التي انتصر فيها المسلمون بقيادة صلاح الدين وحرروا القدس؟', options: ['عين جالوت', 'حطين', 'اليرموك', 'القادسية'], correct: 1, selected: true },
  { category: 'تاريخية', q: 'من بنى مدينة بغداد وجعلها عاصمة للخلافة العباسية؟', options: ['أبو جعفر المنصور', 'هارون الرشيد', 'المأمون', 'السفاح'], correct: 0, selected: true },
  { category: 'تاريخية', q: 'كم سنة دامت الخلافة الراشدة تقريباً؟', options: ['20 سنة', '30 سنة', '40 سنة', '50 سنة'], correct: 1, selected: true },
  { category: 'تاريخية', q: 'ما اسم القائد الذي انتصر في معركة عين جالوت؟', options: ['الظاهر بيبرس', 'سيف الدين قطز', 'نور الدين زنكي', 'عقبة بن نافع'], correct: 1, selected: true },

  // ترفيهية (10)
  { category: 'ترفيهية', q: 'شيء تراه في الليل ثلاث مرات وفي النهار مرة واحدة، ما هو؟', options: ['القمر', 'حرف اللام', 'النجم', 'الظل'], correct: 1, selected: true },
  { category: 'ترفيهية', q: 'ما هو الشيء الذي كلما أخذت منه كَبُر؟', options: ['الجبل', 'الحفرة', 'البحر', 'الكتاب'], correct: 1, selected: true },
  { category: 'ترفيهية', q: 'كم عدد لاعبي فريق كرة القدم الأساسيين داخل الملعب؟', options: ['9 لاعبين', '10 لاعبين', '11 لاعباً', '12 لاعباً'], correct: 2, selected: true },
  { category: 'ترفيهية', q: 'ما هو الشيء الذي يمشي بلا أرجل ويبكي بلا عيون؟', options: ['الريح', 'السحاب', 'النهر', 'الظل'], correct: 1, selected: true },
  { category: 'ترفيهية', q: 'أي رياضة تُعرف بـ «اللعبة الملكية» وتُمارس على رقعة من 64 مربعاً؟', options: ['الداما', 'الشطرنج', 'البلياردو', 'التنس'], correct: 1, selected: true },
  { category: 'ترفيهية', q: 'بيت ليس فيه أبواب ولا نوافذ، ما هو؟', options: ['بيت الشعر', 'القلعة', 'الخيمة', 'الكهف'], correct: 0, selected: true },
  { category: 'ترفيهية', q: 'ما هو الشيء الذي له أسنان ولا يعض؟', options: ['المشط', 'المنشار', 'المفتاح', 'كل ما سبق'], correct: 3, selected: true },
  { category: 'ترفيهية', q: 'كم دقيقة في الشوط الواحد من مباراة كرة القدم؟', options: ['35 دقيقة', '40 دقيقة', '45 دقيقة', '50 دقيقة'], correct: 2, selected: true },
  { category: 'ترفيهية', q: 'إذا كان اليوم هو الأربعاء، فما هو اليوم بعد 10 أيام؟', options: ['الجمعة', 'السبت', 'الأحد', 'الإثنين'], correct: 1, selected: true },
  { category: 'ترفيهية', q: 'ما هو الشيء الذي تذبحه وتبكي عليه؟', options: ['البصل', 'الليمون', 'الفلفل', 'الثوم'], correct: 0, selected: true }
];

let entQuizData = {
  status: 'hidden', mode: 'solo', flow: 'auto', questionsPerCategory: 3, durationSec: 15,
  speedBonus: true, streakBonus: true,
  activeCategories: ['إيمانية', 'ثقافية', 'علمية', 'تاريخية', 'ترفيهية'],
  qIndex: 0, qStartAt: 0, choicesHidden: false, qLocked: false, autoAdvanceAt: 0,
  answeredByName: '', buzzerAdminNotice: '', winnerSummary: '', bankInitialized: false,
  bank: [], playlist: [], scores: {}, streaks: {}, teams: {}, answers: {}
};

let entQuizTimerInterval = null;
let entAutoAdvanceTimeout = null;
let entQuizLastShownQ = -1;
let entQuizLastTickSec = -1;
let entAnswerInFlightKey = '';
let entTransitionLocks = {};
let entLastAnsweredResultSound = '';

function entLoadCustomCategories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATS);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) { return []; }
}
function entSaveCustomCategories(list) {
  try { localStorage.setItem(STORAGE_KEYS.CUSTOM_CATS, JSON.stringify(list)); } catch (_) {}
}
function entRegisterCustomCategory(catName) {
  const clean = entSanitizeText(catName, 40);
  if (!clean || ENT_ALL_CATEGORIES.some(c => c.key === clean)) return;
  const custom = entLoadCustomCategories();
  if (!custom.some(c => c.key === clean)) {
    custom.push({ key: clean, label: clean, icon: '📌' });
    entSaveCustomCategories(custom);
  }
}
function entGetCategoryInfo(catKey) {
  const base = ENT_ALL_CATEGORIES.find(c => c.key === catKey);
  if (base) return base;
  const custom = entLoadCustomCategories().find(c => c.key === catKey);
  if (custom) return custom;
  return { key: catKey || 'عامة', label: catKey || 'فقرة متنوعة', icon: '📌' };
}
function entGetAllCategories() {
  const map = new Map();
  ENT_ALL_CATEGORIES.forEach(c => map.set(c.key, c));
  entLoadCustomCategories().forEach(c => { if (c && c.key && !map.has(c.key)) map.set(c.key, c); });
  entNormalizeArrayOrObj(entQuizData.bank).forEach(q => {
    if (q && q.category && !map.has(q.category)) map.set(q.category, { key: q.category, label: q.category, icon: '📌' });
  });
  return Array.from(map.values());
}

/* ---------- Excel & JSON Import / Export ---------- */
function entEnsureXlsxLoaded() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    s.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error('XLSX load failed'));
    s.onerror = () => reject(new Error('تعذر تحميل مكتبة Excel (تحقق من الإنترنت)'));
    document.head.appendChild(s);
  });
}

function entPickExcelCol(row, aliases) {
  const keys = Object.keys(row || {});
  for (const a of aliases) {
    if (row[a] !== undefined && String(row[a]).trim() !== '') return String(row[a]).trim();
    const norm = keys.find(k => k.trim().toLowerCase() === a.toLowerCase());
    if (norm && row[norm] !== undefined && String(row[norm]).trim() !== '') return String(row[norm]).trim();
  }
  return '';
}

function entDownloadExcelTemplate() {
  entEnsureXlsxLoaded().then(XLSX => {
    const rows = [
      { 'التصنيف': 'إيمانية', 'السؤال': 'ما هي أول سورة نزلت في القرآن الكريم؟', 'الخيار 1': 'الفاتحة', 'الخيار 2': 'العلق', 'الخيار 3': 'المدثر', 'الخيار 4': 'البقرة', 'الإجابة الصحيحة': 2 },
      { 'التصنيف': 'ثقافية', 'السؤال': 'ما هي عاصمة دولة الجزائر؟', 'الخيار 1': 'وهران', 'الخيار 2': 'قسنطينة', 'الخيار 3': 'الجزائر', 'الخيار 4': 'عنابة', 'الإجابة الصحيحة': 3 }
    ];
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'الأسئلة');
    XLSX.writeFile(wb, 'نموذج_أسئلة_مسابقات.xlsx');
    showToast('✅ تم تنزيل ملف النموذج');
  }).catch(e => showToast(e.message));
}

function entImportQuestionsFromExcel(evt) {
  const file = evt.target && evt.target.files && evt.target.files[0];
  evt.target.value = '';
  if (!file || !entIsAdmin()) return;
  entEnsureXlsxLoaded().then(XLSX => {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        const imported = [];
        rows.forEach(r => {
          const qText = entSanitizeText(entPickExcelCol(r, ['السؤال', 'question', 'q']), 240);
          const o1 = entSanitizeText(entPickExcelCol(r, ['الخيار 1', 'خيار 1', 'option1', 'a']), 120);
          const o2 = entSanitizeText(entPickExcelCol(r, ['الخيار 2', 'خيار 2', 'option2', 'b']), 120);
          const o3 = entSanitizeText(entPickExcelCol(r, ['الخيار 3', 'خيار 3', 'option3', 'c']), 120);
          const o4 = entSanitizeText(entPickExcelCol(r, ['الخيار 4', 'خيار 4', 'option4', 'd']), 120);
          const cat = entSanitizeText(entPickExcelCol(r, ['التصنيف', 'الفقرة', 'category']) || 'ثقافية', 40);
          const cRaw = entPickExcelCol(r, ['الإجابة الصحيحة', 'الصحيح', 'correct', 'answer']);
          let correctIdx = parseInt(cRaw, 10);
          if (!isNaN(correctIdx) && correctIdx >= 1 && correctIdx <= 4) correctIdx -= 1;
          else correctIdx = [o1, o2, o3, o4].findIndex(o => o === cRaw);
          if (qText && o1 && o2 && o3 && o4 && correctIdx >= 0 && correctIdx <= 3) {
            entRegisterCustomCategory(cat);
            imported.push({ id: 'q_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), category: cat, q: qText, options: [o1, o2, o3, o4], correct: correctIdx, selected: true });
          }
        });
        if (!imported.length) return showToast('⚠️ لم يتم العثور على أسئلة صالحة في الملف');
        const curBank = entNormalizeArrayOrObj(entQuizData.bank);
        entRef('quiz').update({ bank: curBank.concat(imported), bankInitialized: true }).then(() => {
          showToast('✅ تم استيراد ' + imported.length + ' سؤالاً');
          entRenderQuizBankModal();
        });
      } catch (_) { showToast('❌ تعذر قراءة ملف Excel'); }
    };
    reader.readAsArrayBuffer(file);
  }).catch(e => showToast(e.message));
}

function entExportBankJson() {
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  if (!bank.length) return showToast('البنك فارغ');
  const blob = new Blob([JSON.stringify(bank, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mosabaqat-questions-bank.json';
  a.click();
  showToast('✅ تم تصدير بنك الأسئلة بصيغة JSON');
}

function entImportBankJson(evt) {
  const file = evt.target && evt.target.files && evt.target.files[0];
  evt.target.value = '';
  if (!file || !entIsAdmin()) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!Array.isArray(parsed)) throw new Error();
      const valid = parsed.filter(x => x && x.q && Array.isArray(x.options) && x.options.length === 4 && x.correct >= 0 && x.correct <= 3).map(x => ({
        id: x.id || ('q_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
        category: entSanitizeText(x.category || 'ثقافية', 40),
        q: entSanitizeText(x.q, 240),
        options: x.options.map(o => entSanitizeText(o, 120)),
        correct: Number(x.correct),
        selected: x.selected !== false
      }));
      if (!valid.length) return showToast('⚠️ لا توجد أسئلة صالحة في الملف');
      const curBank = entNormalizeArrayOrObj(entQuizData.bank);
      entRef('quiz').update({ bank: curBank.concat(valid), bankInitialized: true }).then(() => {
        showToast('✅ تم استيراد ' + valid.length + ' سؤالاً من JSON');
        entRenderQuizBankModal();
      });
    } catch (_) { showToast('❌ ملف JSON غير صالح'); }
  };
  reader.readAsText(file);
}

/* ---------- Bank & Setup Modals ---------- */
function entOpenQuizBankModal() {
  if (!entIsAdmin()) return;
  entRenderQuizBankModal();
  openModal('ent-quiz-bank-modal');
}

function entRenderQuizBankModal() {
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  const cnt = document.getElementById('ent-bank-count');
  const box = document.getElementById('ent-bank-list-box');
  if (!box) return;
  const selectedCount = bank.filter(q => q && q.selected !== false).length;
  if (cnt) cnt.textContent = bank.length + ' سؤال (' + selectedCount + ' محدد)';
  if (!bank.length) {
    box.innerHTML = '<div style="text-align:center; padding:18px; color:#64748b; font-size:0.8rem;">بنك الأسئلة فارغ. أضف أسئلة يدوياً أو استعد الأسئلة الافتراضية (50 سؤالاً).</div>';
    return;
  }
  box.innerHTML = bank.map((q, idx) => {
    const ci = entGetCategoryInfo(q.category);
    const checked = q.selected !== false ? 'checked' : '';
    return `
      <div style="border:1px solid #cbd5e1; border-radius:10px; padding:9px; margin-bottom:7px; background:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
          <label style="display:flex; align-items:flex-start; gap:7px; margin:0; cursor:pointer; flex:1;">
            <input type="checkbox" ${checked} style="width:auto; margin-top:3px;" onchange="entToggleQuestionSelect(${idx}, this.checked)" />
            <div>
              <span class="ent-cat-pill" style="font-size:0.67rem; padding:2px 7px;">${ci.icon} ${esc(ci.label)}</span>
              <div style="font-size:0.82rem; font-weight:800; color:#0f172a; margin-top:4px;">${esc(q.q)}</div>
            </div>
          </label>
          <div style="display:flex; gap:4px; flex-shrink:0;">
            <button type="button" class="ent-btn ent-btn-outline" style="padding:4px 7px; font-size:0.71rem;" onclick="entOpenQuestionFormModal(${idx})">✏️</button>
            <button type="button" class="ent-btn ent-btn-danger" style="padding:4px 7px; font-size:0.71rem;" onclick="entDeleteQuestionFromBank(${idx})">🗑️</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

function entRestoreDefaultBank() {
  if (!entIsAdmin()) return;
  const curBank = entNormalizeArrayOrObj(entQuizData.bank);
  const existingQs = new Set(curBank.map(x => x.q));
  const additions = ENT_DEFAULT_BANK.filter(x => !existingQs.has(x.q)).map((q, i) => ({
    ...q, id: 'def_' + Date.now() + '_' + i
  }));
  if (!additions.length) return showToast('جميع الأسئلة الافتراضية موجودة بالفعل');
  entRef('quiz').update({ bank: curBank.concat(additions), bankInitialized: true }).then(() => {
    showToast('✅ تمت إضافة ' + additions.length + ' سؤالاً افتراضياً');
    entRenderQuizBankModal();
  });
}

function entToggleQuestionSelect(idx, checked) {
  if (!entIsAdmin()) return;
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  if (!bank[idx]) return;
  bank[idx].selected = !!checked;
  entRef('quiz/bank').set(bank);
}

function entPopulateQuestionFormCategories(selectedCat) {
  const sel = document.getElementById('ent-qf-cat');
  if (!sel) return;
  const cats = entGetAllCategories();
  sel.innerHTML = cats.map(c => `<option value="${esc(c.key)}">${c.icon} ${esc(c.label)}</option>`).join('');
  if (selectedCat && cats.some(c => c.key === selectedCat)) sel.value = selectedCat;
}
function entToggleNewCategoryBox(show) {
  const box = document.getElementById('ent-qf-newcat-box');
  if (box) box.style.display = show ? 'flex' : 'none';
}
function entAddNewCategoryManual() {
  const inp = document.getElementById('ent-qf-newcat-inp');
  const name = entSanitizeText(inp && inp.value, 40);
  if (!name) return showToast('اكتب اسم الفقرة الجديدة');
  entRegisterCustomCategory(name);
  entPopulateQuestionFormCategories(name);
  inp.value = '';
  entToggleNewCategoryBox(false);
  showToast('✓ تمت إضافة الفقرة');
}
function entOpenQuestionFormModal(idx) {
  if (!entIsAdmin()) return;
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  const q = (idx !== undefined && idx !== null && bank[idx]) ? bank[idx] : null;
  document.getElementById('ent-qf-idx').value = q ? String(idx) : '-1';
  document.getElementById('ent-qf-title').textContent = q ? '✏️ تعديل السؤال' : '➕ إضافة سؤال جديد';
  entPopulateQuestionFormCategories(q ? q.category : 'ثقافية');
  entToggleNewCategoryBox(false);
  document.getElementById('ent-qf-text').value = q ? q.q : '';
  document.getElementById('ent-qf-opt0').value = q ? (q.options[0] || '') : '';
  document.getElementById('ent-qf-opt1').value = q ? (q.options[1] || '') : '';
  document.getElementById('ent-qf-opt2').value = q ? (q.options[2] || '') : '';
  document.getElementById('ent-qf-opt3').value = q ? (q.options[3] || '') : '';
  document.getElementById('ent-qf-correct').value = q ? String(q.correct) : '0';
  openModal('ent-question-form-modal');
}
function entSaveQuestionForm() {
  if (!entIsAdmin()) return;
  const idx = parseInt(document.getElementById('ent-qf-idx').value, 10);
  const category = entSanitizeText(document.getElementById('ent-qf-cat').value, 40) || 'ثقافية';
  const qText = entSanitizeText(document.getElementById('ent-qf-text').value, 240);
  const opts = [0, 1, 2, 3].map(i => entSanitizeText(document.getElementById('ent-qf-opt' + i).value, 120));
  const correct = parseInt(document.getElementById('ent-qf-correct').value, 10);
  if (!qText || opts.some(o => !o)) return showToast('أكمل نص السؤال وجميع الخيارات الأربعة');
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  const item = { id: 'q_' + Date.now(), category, q: qText, options: opts, correct, selected: true };
  if (!isNaN(idx) && idx >= 0 && bank[idx]) bank[idx] = item;
  else bank.push(item);
  entRef('quiz').update({ bank, bankInitialized: true }).then(() => {
    closeModal('ent-question-form-modal');
    entRenderQuizBankModal();
    showToast('✅ تم حفظ السؤال');
  });
}
function entDeleteQuestionFromBank(idx) {
  if (!entIsAdmin()) return;
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  bank.splice(idx, 1);
  entRef('quiz/bank').set(bank).then(() => { entRenderQuizBankModal(); showToast('تم حذف السؤال'); });
}

function entOpenQuizSetupModal() {
  if (!entIsAdmin()) return;
  document.getElementById('ent-qs-mode').value = entQuizData.mode || 'solo';
  document.getElementById('ent-qs-flow').value = entQuizData.flow || 'auto';
  document.getElementById('ent-qs-percat').value = entQuizData.questionsPerCategory || 3;
  document.getElementById('ent-qs-dur').value = entQuizData.durationSec || 15;
  document.getElementById('ent-qs-speed').checked = entQuizData.speedBonus !== false;
  document.getElementById('ent-qs-streak').checked = entQuizData.streakBonus !== false;

  const active = entNormalizeArrayOrObj(entQuizData.activeCategories);
  const cats = entGetAllCategories();
  document.getElementById('ent-qs-cats-box').innerHTML = cats.map(c => {
    const chk = active.length ? active.includes(c.key) : true;
    return `<label style="display:flex; align-items:center; gap:5px; background:#fff; border:1px solid #cbd5e1; border-radius:9px; padding:6px 9px; margin:0; font-size:0.77rem; cursor:pointer;">
      <input type="checkbox" class="ent-qs-cat-chk" value="${esc(c.key)}" ${chk ? 'checked' : ''} style="width:auto; margin:0;" />
      <span>${c.icon} ${esc(c.label)}</span>
    </label>`;
  }).join('');
  renderSetupTeamsBox();
  openModal('ent-quiz-setup-modal');
}

function renderSetupTeamsBox() {
  const mode = document.getElementById('ent-qs-mode').value;
  const box = document.getElementById('ent-qs-teams-box');
  if (mode !== 'teams') { box.style.display = 'none'; return; }
  box.style.display = 'block';
  const list = getAllPlayersList();
  if (!list.length) {
    box.innerHTML = '<div style="font-size:0.77rem; color:#64748b;">لا يوجد لاعبون مسجلون بعد.</div>';
    return;
  }
  box.innerHTML = '<div style="font-size:0.77rem; font-weight:800; color:#1B365D; margin-bottom:6px;">توزيع الفرق (أ / ب):</div>' +
    list.map(p => {
      const tm = getPlayerTeam(p.id) || 'فريق أ';
      return `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px; background:#fff; padding:6px 8px; border-radius:8px; border:1px solid #e2e8f0;">
        <span style="font-size:0.78rem; font-weight:800;">${esc(p.name)}</span>
        <select style="width:auto; margin:0; padding:4px 7px; font-size:0.74rem;" onchange="assignPlayerTeam('${p.id}', this.value)">
          <option value="فريق أ" ${tm === 'فريق أ' ? 'selected' : ''}>🔵 فريق أ</option>
          <option value="فريق ب" ${tm === 'فريق ب' ? 'selected' : ''}>🔴 فريق ب</option>
        </select>
      </div>`;
    }).join('');
}

function entSaveQuizSetup() {
  if (!entIsAdmin()) return;
  const mode = document.getElementById('ent-qs-mode').value === 'teams' ? 'teams' : 'solo';
  const flowVal = document.getElementById('ent-qs-flow').value;
  const flow = (flowVal === 'manual' || flowVal === 'buzzer') ? flowVal : 'auto';
  const perCat = Math.max(1, Math.min(20, parseInt(document.getElementById('ent-qs-percat').value, 10) || 3));
  const dur = Math.max(5, Math.min(120, parseInt(document.getElementById('ent-qs-dur').value, 10) || 15));
  const speedBonus = document.getElementById('ent-qs-speed').checked;
  const streakBonus = document.getElementById('ent-qs-streak').checked;
  const cats = Array.from(document.querySelectorAll('.ent-qs-cat-chk:checked')).map(c => c.value);
  if (!cats.length) return showToast('اختر فقرة واحدة على الأقل');

  const teamsMap = {};
  if (mode === 'teams') {
    getAllPlayersList().forEach((p, i) => { teamsMap[p.id] = getPlayerTeam(p.id) || (i % 2 === 0 ? 'فريق أ' : 'فريق ب'); });
  }
  entRef('quiz').update({
    mode, flow, questionsPerCategory: perCat, durationSec: dur,
    speedBonus, streakBonus, activeCategories: cats, teams: teamsMap
  }).then(() => {
    closeModal('ent-quiz-setup-modal');
    showToast('✅ تم حفظ إعدادات المسابقة');
  });
}

/* ---------- Quiz Gameplay & Flow ---------- */
function entBuildPlaylist(sourceBank) {
  const bank = sourceBank !== undefined ? sourceBank : entNormalizeArrayOrObj(entQuizData.bank);
  const cats = entNormalizeArrayOrObj(entQuizData.activeCategories);
  const useCats = cats.length ? cats : ENT_ALL_CATEGORIES.map(c => c.key);
  const perCat = Math.max(1, Number(entQuizData.questionsPerCategory) || 3);
  const playlist = [];
  useCats.forEach(catKey => {
    const pool = bank.filter(q => q && q.selected !== false && q.category === catKey).slice().sort(() => Math.random() - 0.5);
    pool.slice(0, perCat).forEach(q => playlist.push({ category: q.category, q: q.q, options: q.options, correct: Number(q.correct) }));
  });
  return playlist;
}

function entIsTransitionBusy(key) {
  const now = Date.now();
  if (entTransitionLocks[key] && (now - entTransitionLocks[key]) < 2500) return true;
  entTransitionLocks[key] = now;
  return false;
}

function entActivateQuestionStageInternal(qIdx, isNewRound) {
  const pl = entNormalizeArrayOrObj(entQuizData.playlist);
  if (!pl.length || qIdx >= pl.length) return entShowQuizResultsNow();
  const isBuzzer = entQuizData.flow === 'buzzer';
  const isManual = entQuizData.flow === 'manual';
  const patch = {
    qIndex: qIdx, qLocked: false, answeredByName: '', buzzerAdminNotice: '', autoAdvanceAt: 0,
    choicesHidden: (isBuzzer || isManual)
  };
  if (isNewRound) {
    patch.status = 'round_intro';
    patch.qStartAt = entServerNow();
    if (entQuizData.flow === 'auto') patch.autoAdvanceAt = entServerNow() + 2600;
  } else {
    patch.status = 'active';
    patch.qStartAt = entServerNow();
  }
  entRef('quiz').update(patch);
}

function entTryAutoTransition(expectedQIdx, expectedStatus) {
  if (!entIsAdmin()) return;
  if (entIsTransitionBusy('auto_' + expectedStatus + '_' + expectedQIdx)) return;
  entRef('quiz').transaction(cur => {
    if (!cur || cur.status !== expectedStatus || Number(cur.qIndex) !== Number(expectedQIdx)) return;
    if (expectedStatus === 'round_intro') {
      cur.status = 'active';
      cur.qStartAt = entServerNow();
      cur.autoAdvanceAt = 0;
      return cur;
    }
    if (expectedStatus === 'active' && cur.qLocked) {
      const pl = entNormalizeArrayOrObj(cur.playlist);
      const nextIdx = Number(expectedQIdx) + 1;
      if (nextIdx >= pl.length) {
        cur.status = 'finished';
        cur.autoAdvanceAt = 0;
        return cur;
      }
      const prevCat = pl[expectedQIdx] && pl[expectedQIdx].category;
      const nextCat = pl[nextIdx] && pl[nextIdx].category;
      cur.qIndex = nextIdx;
      cur.qLocked = false;
      cur.answeredByName = '';
      cur.buzzerAdminNotice = '';
      cur.choicesHidden = (cur.flow === 'buzzer' || cur.flow === 'manual');
      cur.qStartAt = entServerNow();
      if (prevCat !== nextCat) {
        cur.status = 'round_intro';
        cur.autoAdvanceAt = cur.flow === 'auto' ? (entServerNow() + 2600) : 0;
      } else {
        cur.status = 'active';
        cur.autoAdvanceAt = 0;
      }
      return cur;
    }
  });
}

function entTryTimeoutLock(expectedQIdx) {
  if (entIsTransitionBusy('timeout_' + expectedQIdx)) return;
  entRef('quiz').transaction(cur => {
    if (!cur || cur.status !== 'active' || cur.qLocked || cur.choicesHidden) return;
    if (Number(cur.qIndex) !== Number(expectedQIdx)) return;
    const dur = Number(cur.durationSec) || 15;
    if ((entServerNow() - (Number(cur.qStartAt) || 0)) < dur * 1000) return;
    cur.qLocked = true;
    cur.buzzerAdminNotice = '⏰ انتهى وقت السؤال';
    if (cur.flow === 'auto' || cur.flow === 'buzzer') cur.autoAdvanceAt = entServerNow() + 2400;
    return cur;
  });
}

function entSyncAutoAdvanceTimer() {
  clearTimeout(entAutoAdvanceTimeout);
  if (!entIsAdmin()) return;
  const st = entQuizData.status;
  const qi = Number(entQuizData.qIndex) || 0;
  const targetAt = Number(entQuizData.autoAdvanceAt) || 0;
  if (!targetAt || (st !== 'round_intro' && !(st === 'active' && entQuizData.qLocked))) return;
  const delay = Math.max(80, targetAt - entServerNow());
  entAutoAdvanceTimeout = setTimeout(() => entTryAutoTransition(qi, st), delay);
}

function entRevealQuizChoicesNow() {
  if (!entIsAdmin()) return;
  SoundFX.click();
  entRef('quiz').update({ status: 'active', choicesHidden: false, qStartAt: entServerNow(), autoAdvanceAt: 0 });
}

function entStartQuizSession() {
  if (!entIsAdmin()) return;
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  if (!bank.length) return showToast('⚠️ أضف أسئلة أولاً إلى بنك الأسئلة');
  const playlist = entBuildPlaylist(bank);
  if (!playlist.length) return showToast('⚠️ لا توجد أسئلة محددة ضمن الفقرات المختارة');

  const isBuzzer = entQuizData.flow === 'buzzer';
  const isManual = entQuizData.flow === 'manual';
  const teamsMap = {};
  if (entQuizData.mode === 'teams') {
    getAllPlayersList().forEach((p, i) => { teamsMap[p.id] = getPlayerTeam(p.id) || (i % 2 === 0 ? 'فريق أ' : 'فريق ب'); });
  }
  SoundFX.win();
  entRef('quiz').update({
    status: 'round_intro',
    qIndex: 0,
    qStartAt: entServerNow(),
    autoAdvanceAt: entQuizData.flow === 'auto' ? (entServerNow() + 2600) : 0,
    choicesHidden: (isBuzzer || isManual),
    qLocked: false,
    answeredByName: '',
    buzzerAdminNotice: '',
    winnerSummary: '',
    playlist,
    scores: {},
    streaks: {},
    answers: {},
    teams: teamsMap
  }).then(() => showToast('🚀 بدأت المسابقة الثقافية!'));
}

function entNextQuizQuestion() {
  if (!entIsAdmin()) return;
  if (!entQuizData || entQuizData.status === 'hidden') return showToast('⚠️ اضغط «بدء المسابقة» أولاً');
  SoundFX.click();
  clearTimeout(entAutoAdvanceTimeout);
  const pl = entNormalizeArrayOrObj(entQuizData.playlist);
  if (entQuizData.status === 'round_intro') return entRef('quiz').update({ status: 'active', qStartAt: entServerNow(), autoAdvanceAt: 0 });
  const curIdx = Number(entQuizData.qIndex) || 0;
  const nextIdx = curIdx + 1;
  entActivateQuestionStageInternal(nextIdx, (pl[curIdx] && pl[curIdx].category) !== (pl[nextIdx] && pl[nextIdx].category));
}

function entAnswerQuiz(optIdx) {
  const pid = myPlayer.id;
  const fullName = myPlayer.name;
  if (!entIsValidPlayerId(pid) || !fullName) return openPlayerEntryModal(false);
  if (entQuizData.status !== 'active' || entQuizData.qLocked || entQuizData.choicesHidden) return;

  const qi = Number(entQuizData.qIndex) || 0;
  const dur = Number(entQuizData.durationSec) || 15;
  const elapsed = (entServerNow() - (entQuizData.qStartAt || entServerNow())) / 1000;
  if (elapsed >= dur) {
    entTryTimeoutLock(qi);
    return showToast('⏰ انتهى وقت السؤال');
  }
  const pl = entNormalizeArrayOrObj(entQuizData.playlist);
  if (!pl[qi]) return;
  const optNum = Number(optIdx);
  if (isNaN(optNum) || optNum < 0 || optNum > 3) return;
  if (((entQuizData.answers || {})[qi] || {})[pid] !== undefined) return;

  const clickKey = String(qi) + ':' + pid;
  if (entAnswerInFlightKey === clickKey) return;
  entAnswerInFlightKey = clickKey;
  document.querySelectorAll('#ent-v-quiz-options button').forEach(b => { b.disabled = true; });

  const activeIds = getAllPlayersList().filter(isPlayerOnline).map(p => p.id);

  if (isLocalServerMode) {
    localPost('/api/quiz-answer', { pid, name: fullName, qi, opt: optNum, activeIds })
      .then(r => {
        if (entAnswerInFlightKey === clickKey) entAnswerInFlightKey = '';
        if (r && r.committed) {
          if (r.wasCorrect) { SoundFX.correct(); showToast('✅ إجابة صحيحة! +' + (r.earnedPts || 10) + ' نقطة'); }
          else { SoundFX.wrong(); showToast('❌ إجابة خاطئة! حظاً أوفر في السؤال التالي'); }
        } else {
          renderAllViews();
        }
      })
      .catch(() => {
        if (entAnswerInFlightKey === clickKey) entAnswerInFlightKey = '';
        renderAllViews();
        showToast('⚠️ تعذر تسجيل الإجابة');
      });
    return;
  }

  let wasCorrect = false;
  let earnedPts = 0;

  entRef('quiz').transaction(cur => {
    if (!cur || cur.status !== 'active' || cur.qLocked || cur.choicesHidden) return;
    if (Number(cur.qIndex) !== qi) return;
    const curDur = Number(cur.durationSec) || 15;
    const curStart = Number(cur.qStartAt) || 0;
    const nowMs = entServerNow();
    if (curStart > 0 && (nowMs - curStart) >= curDur * 1000) return;
    const curQObj = entNormalizeArrayOrObj(cur.playlist)[qi];
    if (!curQObj) return;

    if (!cur.answers) cur.answers = {};
    if (!cur.answers[qi]) cur.answers[qi] = {};
    if (cur.answers[qi][pid] !== undefined) return;

    cur.answers[qi][pid] = optNum;
    if (!cur.scores) cur.scores = {};
    if (!cur.streaks) cur.streaks = {};

    if (optNum === Number(curQObj.correct)) {
      wasCorrect = true;
      let pts = 10;
      if (cur.speedBonus !== false && curStart > 0) {
        const remRatio = Math.max(0, 1 - (nowMs - curStart) / (curDur * 1000));
        pts += Math.round(remRatio * 5);
      }
      const nextStreak = (Number(cur.streaks[pid]) || 0) + 1;
      cur.streaks[pid] = nextStreak;
      if (cur.streakBonus !== false && nextStreak >= 2) {
        pts += 3;
      }
      earnedPts = pts;
      cur.scores[pid] = (Number(cur.scores[pid]) || 0) + pts;
    } else {
      cur.streaks[pid] = 0;
    }
    cur.answeredByName = fullName;

    if (cur.flow === 'buzzer') {
      if (activeIds.length > 0 && activeIds.every(id => cur.answers[qi][id] !== undefined)) {
        cur.qLocked = true;
        cur.buzzerAdminNotice = 'اكتملت محاولات المتسابقين لهذا السؤال';
        cur.autoAdvanceAt = entServerNow() + 2200;
      }
    } else if (cur.flow === 'auto') {
      cur.qLocked = true;
      cur.autoAdvanceAt = entServerNow() + 2000;
    }
    return cur;
  }, (err, committed) => {
    if (entAnswerInFlightKey === clickKey) entAnswerInFlightKey = '';
    if (err) { renderAllViews(); return showToast('⚠️ تعذر تسجيل الإجابة'); }
    if (committed) {
      if (wasCorrect) { SoundFX.correct(); showToast('✅ إجابة صحيحة! +' + earnedPts + ' نقطة'); }
      else { SoundFX.wrong(); showToast('❌ إجابة خاطئة! حظاً أوفر في السؤال التالي'); }
    } else {
      renderAllViews();
    }
  }, false);
}

function entShowQuizResultsNow() {
  if (!entIsAdmin()) return;
  clearTimeout(entAutoAdvanceTimeout);
  const sc = entQuizData.scores || {};
  const entries = Object.keys(sc).filter(entIsValidPlayerId).map(pid => ({ id: pid, name: getPlayerName(pid), score: Number(sc[pid]) || 0 })).sort((a, b) => b.score - a.score);
  const summary = entries.length ? ('🏆 الفائز: ' + entries[0].name + ' (' + entries[0].score + ' نقطة)') : 'انتهت المسابقة';
  SoundFX.win();
  launchConfetti();
  entRef('quiz').update({ status: 'finished', autoAdvanceAt: 0, winnerSummary: summary });
}

function entFinishAndArchiveQuiz() {
  if (!entIsAdmin()) return;
  const sc = entQuizData.scores || {};
  const keys = Object.keys(sc).filter(entIsValidPlayerId);
  const res = keys.map(pid => ({
    id: pid,
    name: entSanitizeText(getPlayerName(pid), 60),
    team: entQuizData.mode === 'teams' ? entSanitizeText(getPlayerTeam(pid) || 'فريق أ', 40) : '-',
    score: Number(sc[pid]) || 0
  })).sort((a, b) => b.score - a.score);
  res.forEach((r, i) => { r.rank = i + 1; });

  const finishReset = () => entRef('quiz').update({
    status: 'hidden', qIndex: 0, qStartAt: 0, autoAdvanceAt: 0, qLocked: false, choicesHidden: false,
    answeredByName: '', buzzerAdminNotice: '', winnerSummary: '', playlist: null, scores: null, streaks: null, answers: null
  }).then(() => showToast('🏁 تم إنهاء المسابقة' + (res.length ? ' وأرشفتها' : '')));

  if (res.length) {
    entRef('archive').push({
      date: new Date().toISOString().slice(0, 10),
      title: entSanitizeText(eventConfig.title || 'المسابقة الثقافية', 100),
      gameType: 'quiz',
      mode: entQuizData.mode === 'teams' ? 'teams' : 'solo',
      ts: entServerNow(),
      results: res
    }).then(finishReset);
  } else {
    finishReset();
  }
}

function renderQuizArenaView() {
  const hiddenCard = document.getElementById('ent-quiz-hidden-card');
  const arenaCard = document.getElementById('ent-quiz-arena-card');
  const bank = entNormalizeArrayOrObj(entQuizData.bank);
  const bankStatus = document.getElementById('ent-admin-bank-status');
  if (bankStatus) {
    const selCount = bank.filter(q => q && q.selected !== false).length;
    bankStatus.textContent = '📚 بنك الأسئلة: ' + bank.length + ' سؤال (' + selCount + ' محدد)';
  }

  const welcomeVisible = document.getElementById('setup-welcome-card') && document.getElementById('setup-welcome-card').style.display !== 'none';
  if (!entQuizData || entQuizData.status === 'hidden') {
    hiddenCard.style.display = welcomeVisible ? 'none' : 'block';
    arenaCard.style.display = 'none';
    clearInterval(entQuizTimerInterval);
    return;
  }

  hiddenCard.style.display = 'none';
  arenaCard.style.display = 'block';

  const pl = entNormalizeArrayOrObj(entQuizData.playlist);
  const qi = Number(entQuizData.qIndex) || 0;
  const qObj = pl[qi];
  const ci = entGetCategoryInfo(qObj && qObj.category);

  document.getElementById('ent-v-quiz-cat-badge').textContent = ci.icon + ' ' + ci.label;
  document.getElementById('ent-v-quiz-meta').textContent = 'السؤال ' + (qi + 1) + ' من ' + pl.length + (entQuizData.mode === 'teams' ? ' • نظام الفرق' : ' • فردي');

  const teamBarEl = document.getElementById('ent-v-quiz-teambar');
  if (teamBarEl) {
    teamBarEl.innerHTML = entQuizData.mode === 'teams' ? renderTeamBattleHtml(entQuizData.scores) : '';
  }

  const qArea = document.getElementById('ent-quiz-q-area');
  const roundBanner = document.getElementById('ent-v-quiz-round-banner');
  const finBanner = document.getElementById('ent-v-quiz-round-finished');
  const readingBox = document.getElementById('ent-v-quiz-reading-box');
  const expBox = document.getElementById('ent-v-quiz-expired-box');
  const optsBox = document.getElementById('ent-v-quiz-options');
  const ansBanner = document.getElementById('ent-v-quiz-answered-banner');
  const btnReveal = document.getElementById('ent-btn-reveal-choices');
  if (btnReveal) btnReveal.style.display = (entIsAdmin() && entQuizData.choicesHidden && entQuizData.status !== 'finished') ? 'inline-flex' : 'none';

  qArea.style.display = 'block';
  roundBanner.style.display = 'none';
  finBanner.style.display = 'none';
  readingBox.style.display = 'none';
  expBox.style.display = 'none';
  ansBanner.style.display = 'none';

  if (entQuizData.status === 'finished') {
    document.getElementById('ent-v-quiz-question').style.display = 'none';
    optsBox.innerHTML = '';
    document.getElementById('ent-v-quiz-timer').textContent = '🏁 انتهت';
    document.getElementById('ent-v-quiz-progress').style.width = '0%';
    finBanner.style.display = 'block';
    finBanner.innerHTML = '<div style="font-size:1.25rem; font-weight:900;">' + esc(entQuizData.winnerSummary || 'انتهت المسابقة!') + '</div>';
  } else if (entQuizData.status === 'round_intro') {
    document.getElementById('ent-v-quiz-question').style.display = 'none';
    optsBox.innerHTML = '';
    roundBanner.style.display = 'block';
    roundBanner.innerHTML = '<div style="font-size:2.2rem;">' + ci.icon + '</div><div style="font-size:1.15rem; font-weight:900; margin-top:6px;">استعدوا: ' + esc(ci.label) + '</div>';
  } else if (qObj) {
    document.getElementById('ent-v-quiz-question').style.display = 'block';
    document.getElementById('ent-v-quiz-question').textContent = qObj.q;

    if (entQuizData.choicesHidden) {
      readingBox.style.display = 'block';
      optsBox.innerHTML = '';
    } else {
      const myAns = ((entQuizData.answers || {})[qi] || {})[myPlayer.id];
      const hasAnswered = myAns !== undefined;
      const locked = !!entQuizData.qLocked || hasAnswered;
      const letters = ['أ', 'ب', 'ج', 'د'];
      optsBox.innerHTML = (qObj.options || []).map((opt, idx) => {
        let cls = 'ent-quiz-opt';
        if (hasAnswered || entQuizData.qLocked) {
          if (idx === Number(qObj.correct)) cls += ' correct';
          else if (hasAnswered && idx === Number(myAns)) cls += ' wrong';
        }
        return `<button type="button" class="${cls}" ${locked ? 'disabled' : ''} onclick="entAnswerQuiz(${idx})">
          <span class="opt-letter">${letters[idx] || (idx + 1)}</span>
          <span>${esc(opt)}</span>
        </button>`;
      }).join('');

      if (entQuizData.buzzerAdminNotice) {
        ansBanner.style.display = 'block';
        ansBanner.textContent = entQuizData.buzzerAdminNotice;
      } else if (entQuizData.answeredByName) {
        ansBanner.style.display = 'block';
        ansBanner.textContent = '⚡ أجاب: ' + entQuizData.answeredByName;
      }
    }
  }

  // Timer & Progress bar update
  clearInterval(entQuizTimerInterval);
  const updateTimer = () => {
    const tEl = document.getElementById('ent-v-quiz-timer');
    const pEl = document.getElementById('ent-v-quiz-progress');
    if (entQuizData.status !== 'active' || entQuizData.choicesHidden || entQuizData.qLocked) {
      if (tEl) {
        tEl.className = 'ent-timer-pill';
        tEl.textContent = entQuizData.qLocked ? '🔒 مغلق' : (entQuizData.choicesHidden ? '🎙️ قراءة' : '⏳');
      }
      if (pEl) { pEl.style.width = '100%'; pEl.className = 'progress-fill'; }
      return;
    }
    const dur = Number(entQuizData.durationSec) || 15;
    const elapsed = Math.max(0, (entServerNow() - (entQuizData.qStartAt || entServerNow())) / 1000);
    const rem = Math.max(0, Math.ceil(dur - elapsed));
    const pct = Math.max(0, Math.min(100, ((dur - elapsed) / dur) * 100));
    if (tEl) {
      tEl.textContent = '⏱️ ' + rem + ' ث';
      tEl.className = 'ent-timer-pill' + (rem <= 5 ? ' urgent' : '');
    }
    if (pEl) {
      pEl.style.width = pct + '%';
      pEl.className = 'progress-fill' + (rem <= 5 ? ' urgent' : '');
    }
    if (rem <= 5 && rem > 0 && entQuizLastTickSec !== rem) {
      entQuizLastTickSec = rem;
      SoundFX.tick();
    }
    if (elapsed >= dur && !entQuizData.qLocked) {
      entTryTimeoutLock(qi);
    }
  };
  updateTimer();
  entQuizTimerInterval = setInterval(updateTimer, 250);

  // Scores strip
  const sc = entQuizData.scores || {};
  const st = entQuizData.streaks || {};
  const scoresList = Object.keys(sc).filter(entIsValidPlayerId).map(pid => ({
    id: pid, name: getPlayerName(pid), team: getPlayerTeam(pid), score: Number(sc[pid]) || 0, streak: Number(st[pid]) || 0
  })).sort((a, b) => b.score - a.score);
  document.getElementById('ent-v-quiz-scores').innerHTML = scoresList.length
    ? scoresList.map((s, i) => `<span class="ent-score-chip ${s.team === 'فريق أ' ? 'team-a' : (s.team === 'فريق ب' ? 'team-b' : '')}">
        ${i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : '•'))} ${esc(s.name)}: <strong>${s.score}</strong>${s.streak >= 2 ? ' 🔥' + s.streak : ''}
      </span>`).join('')
    : '<span style="font-size:0.77rem; color:#64748b;">لا توجد نقاط مسجلة بعد.</span>';

  entSyncAutoAdvanceTimer();
}
