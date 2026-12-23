const $ = (id) => document.getElementById(id);

$('grid').innerHTML = Array.from({ length: 240 }, (_, i) => `<article class="card"><div class="thumb"></div><h3>作品 ${i + 1}</h3><p>說明文字</p></article>`).join('');
$('notes').innerHTML = Array.from({ length: 300 }, (_, i) => `<span>便條 ${i + 1}</span>`).join('');

const cards = [...document.querySelectorAll('.card')];

addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('progress').style.transform = `scaleX(${scrollY / max})`;
});

const band = Math.max(0, innerHeight / 2 - 200);
const io = new IntersectionObserver((es) => es.forEach((e) => { e.target.style.translate = e.isIntersecting ? '0 -2px' : ''; }), { rootMargin: `-${band}px 0px` });
cards.forEach((c) => io.observe(c));

$('menu-btn').onclick = () => $('drawer').classList.toggle('open');
$('faq-btn').onclick = () => $('faq').classList.toggle('open');
$('add').onclick = () => {
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1800);
};

let startX = null;
$('handle').onpointerdown = (e) => { startX = e.clientX; $('handle').setPointerCapture(e.pointerId); };
$('handle').onpointermove = (e) => { if (startX !== null) $('handle').style.transform = `translateX(${e.clientX - startX}px)`; };
$('handle').onpointerup = () => { startX = null; };
