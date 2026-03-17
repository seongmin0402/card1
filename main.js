/* ── 등고선(Topographic) 캔버스 배경 ── */
const canvas = document.getElementById('topo-canvas');
const ctx    = canvas.getContext('2d');

function resize() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// 산악 그룹 정의 (cx, cy = 화면 비율, rx/ry = 반경 비율, n = 등고선 수)
const mountains = [
  { cx: 0.12, cy: 0.20, rx: 0.24, ry: 0.15, n: 7, ph: 0.0 },
  { cx: 0.85, cy: 0.70, rx: 0.28, ry: 0.17, n: 8, ph: 1.2 },
  { cx: 0.50, cy: 0.88, rx: 0.32, ry: 0.11, n: 6, ph: 2.4 },
  { cx: 0.90, cy: 0.12, rx: 0.17, ry: 0.11, n: 5, ph: 3.6 },
  { cx: 0.05, cy: 0.80, rx: 0.20, ry: 0.14, n: 6, ph: 0.8 },
  { cx: 0.60, cy: 0.08, rx: 0.22, ry: 0.10, n: 5, ph: 1.8 },
];

let t = 0;

function drawTopo() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const W = canvas.width, H = canvas.height;

  mountains.forEach(m => {
    for (let i = m.n; i >= 1; i--) {
      const prog = i / m.n;
      const rx = (m.rx * prog + 0.007 * Math.sin(t * 0.35 + m.ph)) * W;
      const ry = (m.ry * prog + 0.005 * Math.cos(t * 0.28 + m.ph)) * H;
      const cx = m.cx * W;
      const cy = m.cy * H;

      ctx.beginPath();
      const steps = 90;
      for (let s = 0; s <= steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const d = 1
          + 0.10 * Math.sin(a * 3 + t * 0.45 + m.ph)
          + 0.05 * Math.sin(a * 6 - t * 0.25 + m.ph * 1.5)
          + 0.03 * Math.sin(a * 9 + t * 0.15);
        const x = cx + rx * Math.cos(a) * d;
        const y = cy + ry * Math.sin(a) * d;
        s === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();

      // 등고선 색: 정상부(진남색) → 하단(연남색)
      const alpha = 0.12 + (1 - prog) * 0.1;
      if (prog < 0.35) {
        ctx.strokeStyle = `rgba(15,45,90,${alpha})`;
      } else if (prog < 0.65) {
        ctx.strokeStyle = `rgba(30,58,138,${alpha * 0.85})`;
      } else {
        ctx.strokeStyle = `rgba(59,130,246,${alpha * 0.7})`;
      }
      ctx.lineWidth = prog < 0.35 ? 1.0 : 0.7;
      ctx.stroke();
    }
  });

  t += 0.007;
  requestAnimationFrame(drawTopo);
}
drawTopo();

/* ── 카드 3D 틸트 ── */
const card    = document.getElementById('card');
const wrapper = document.querySelector('.card-wrapper');

wrapper.addEventListener('mousemove', (e) => {
  const rect = card.getBoundingClientRect();
  const dx = (e.clientX - (rect.left + rect.width  / 2)) / (rect.width  / 2);
  const dy = (e.clientY - (rect.top  + rect.height / 2)) / (rect.height / 2);
  card.style.transform = `rotateY(${dx * 8}deg) rotateX(${-dy * 8}deg) scale(1.02)`;
});
wrapper.addEventListener('mouseleave', () => {
  card.style.transform = 'rotateY(0) rotateX(0) scale(1)';
});

/* ── 토스트 ── */
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

/* ── 전화번호 복사 ── */
document.getElementById('phone-item').addEventListener('click', () => {
  navigator.clipboard.writeText('010-2171-3044')
    .then(() => showToast('📋 번호가 복사되었습니다!'))
    .catch(() => showToast('복사 실패 — 직접 복사해 주세요.'));
});

/* ── vCard 저장 ── */
document.getElementById('save-btn').addEventListener('click', () => {
  const vcard = [
    'BEGIN:VCARD', 'VERSION:3.0',
    'N:곽;성민;;;', 'FN:곽성민',
    'ORG:국립공주대학교 지리학과', 'TITLE:학부생',
    'TEL;TYPE=CELL:010-2171-3044',
    'EMAIL:gwags9304@gmail.com',
    'END:VCARD'
  ].join('\r\n');
  const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = '곽성민.vcf'; a.click();
  URL.revokeObjectURL(url);
  showToast('✅ 연락처 파일이 저장됩니다!');
});
