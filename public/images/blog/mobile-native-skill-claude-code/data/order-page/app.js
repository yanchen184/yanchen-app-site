let n = 0;
document.querySelectorAll('.add').forEach((b) => b.addEventListener('click', () => { n += 1; document.getElementById('pay').textContent = `結帳 ${n} 項`; }));
const carousel = document.getElementById('carousel'), track = document.getElementById('track');
let start = null, index = 0;
const go = (x) => { track.style.transform = `translateX(${x}px)`; };
carousel.addEventListener('pointerdown', (e) => { start = e.clientX; });
carousel.addEventListener('pointermove', (e) => { if (start !== null) go(-index * carousel.clientWidth + e.clientX - start); });
addEventListener('pointerup', (e) => {
  if (start === null) return;
  const d = e.clientX - start; start = null;
  if (Math.abs(d) > 60) index = Math.min(2, Math.max(0, index - Math.sign(d)));
  go(-index * carousel.clientWidth);
});
