/* ============================================================================
   MOSABAQAT v2.0 — Archive & Canvas-to-JPEG PDF Generator
   ============================================================================ */

let entArchiveList = [];

function buildJpegPdfBlob(canvases) {
  const enc = new TextEncoder();
  const chunks = [];
  let offset = 0;
  const pushStr = s => {
    const b = enc.encode(s);
    chunks.push(b);
    offset += b.length;
  };
  const pushBin = b => {
    chunks.push(b);
    offset += b.length;
  };
  const offsets = [0];
  const n = canvases.length;
  const pageIds = canvases.map((_, i) => 3 + i * 3);
  pushStr('%PDF-1.4\n');
  offsets[1] = offset;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  offsets[2] = offset;
  pushStr('2 0 obj\n<< /Type /Pages /Kids [' + pageIds.map(id => id + ' 0 R').join(' ') + '] /Count ' + n + ' >>\nendobj\n');

  canvases.forEach((cv, i) => {
    const dataUrl = cv.toDataURL('image/jpeg', 0.92);
    const binStr = atob(dataUrl.split(',')[1]);
    const jpgBytes = new Uint8Array(binStr.length);
    for (let k = 0; k < binStr.length; k++) jpgBytes[k] = binStr.charCodeAt(k);
    const pId = 3 + i * 3;
    const cId = 4 + i * 3;
    const imId = 5 + i * 3;
    const w = 595, h = 842;
    const content = 'q\n' + w + ' 0 0 ' + h + ' 0 0 cm\n/Im' + i + ' Do\nQ\n';
    offsets[pId] = offset;
    pushStr(pId + ' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h + '] /Resources << /XObject << /Im' + i + ' ' + imId + ' 0 R >> >> /Contents ' + cId + ' 0 R >>\nendobj\n');
    offsets[cId] = offset;
    pushStr(cId + ' 0 obj\n<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream\nendobj\n');
    offsets[imId] = offset;
    pushStr(imId + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpgBytes.length + ' >>\nstream\n');
    pushBin(jpgBytes);
    pushStr('\nendstream\nendobj\n');
  });

  const xrefPos = offset;
  const totalObjs = 3 + n * 3;
  pushStr('xref\n0 ' + totalObjs + '\n0000000000 65535 f \n');
  for (let i = 1; i < totalObjs; i++) {
    pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  }
  pushStr('trailer\n<< /Size ' + totalObjs + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF');
  return new Blob(chunks, { type: 'application/pdf' });
}

function entDownloadQuizPdf() {
  if (!entArchiveList.length) return showToast('لا توجد نتائج مؤرشفة بعد');
  const cv = document.createElement('canvas');
  cv.width = 1190;
  cv.height = 1684;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, cv.width, cv.height);

  ctx.fillStyle = '#1B365D';
  ctx.fillRect(0, 0, cv.width, 150);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.font = 'bold 42px Cairo, Tahoma, sans-serif';
  ctx.fillText('سجل أرشيف المسابقات — ' + (eventConfig.title || 'مسابقات'), 1130, 75);
  ctx.font = '24px Cairo, Tahoma, sans-serif';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('تاريخ التصدير: ' + new Date().toLocaleDateString('ar-DZ'), 1130, 120);

  let y = 210;
  entArchiveList.slice(0, 8).forEach(arch => {
    if (y > 1520) return;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(60, y, 1070, 48);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 26px Cairo, Tahoma, sans-serif';
    ctx.fillText((arch.date || '') + ' — ' + (arch.title || ''), 1110, y + 33);
    y += 64;
    (arch.results || []).slice(0, 5).forEach((r, idx) => {
      ctx.fillStyle = idx === 0 ? '#854d0e' : '#334155';
      ctx.font = '22px Cairo, Tahoma, sans-serif';
      ctx.fillText((idx + 1) + '. ' + (r.name || '') + ' — ' + (r.score || 0) + ' نقطة', 1090, y);
      y += 34;
    });
    y += 22;
  });

  const blob = buildJpegPdfBlob([cv]);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mosabaqat-archive.pdf';
  a.click();
  showToast('📥 تم تنزيل ملف PDF للأرشيف');
}

function renderArchiveView() {
  const box = document.getElementById('ent-v-archive-list');
  if (!box) return;
  if (!entArchiveList.length) {
    box.innerHTML = '<div style="text-align:center; padding:20px; color:#64748b; font-size:0.82rem;">لا توجد مسابقات مؤرشفة بعد.</div>';
    return;
  }
  const typeLabels = { quiz: '🏆 مسابقة ثقافية', buzzer: '🔔 الجرس السريع', millionaire: '💎 المليون', wheel: '🎡 العجلة', wordguess: '🔤 تخمين الكلمة', visual: '🖼️ الألغاز' };
  box.innerHTML = entArchiveList.map(a => {
    const top = (a.results || []).slice(0, 3).map((r, i) => `${i === 0 ? '🥇' : (i === 1 ? '🥈' : '🥉')} ${esc(r.name)} (${r.score})`).join(' • ');
    return `<div style="border:1px solid var(--border); border-radius:11px; padding:10px; margin-bottom:8px; background:#fff;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
        <strong style="font-size:0.85rem; color:var(--primary);">${esc(a.title)}</strong>
        <span class="ent-cat-pill" style="font-size:0.68rem;">${typeLabels[a.gameType] || '🏆 مسابقة'} • ${esc(a.date)}</span>
      </div>
      <div style="font-size:0.78rem; color:#334155; margin-top:6px; font-weight:700;">${top || 'لا توجد نتائج'}</div>
    </div>`;
  }).join('');
}
