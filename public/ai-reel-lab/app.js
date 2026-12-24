const $ = (id) => document.getElementById(id);
const data = await (await fetch('data.json')).json();

function positive(id) {
  const value = Number($(id).value);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function row(cells) {
  const tr = document.createElement('tr');
  tr.append(...cells.map((text) => Object.assign(document.createElement('td'), { textContent: text })));
  return tr;
}

function showCost() {
  const seconds = positive('sec') * positive('num') * positive('take');
  const rate = positive('twd');
  $('cost').replaceChildren(...data.costs.map((c) => {
    const twd = c.usdPerSecond === undefined
      ? (seconds * c.whPerSecond / 1000) * data.twdPerKwh
      : seconds * c.usdPerSecond * rate;
    const hours = c.machineSecondsPerSecond === undefined ? '不占用自己的機器' : `${(seconds * c.machineSecondsPerSecond / 3600).toFixed(1)} 小時`;
    return row([c.name, `約 ${twd.toLocaleString('zh-TW', { maximumFractionDigits: twd < 100 ? 1 : 0 })} 元`, hours]);
  }));
}

function fill(style) {
  const slots = { who: $('who').value.trim(), props: $('props').value.trim(), place: $('place').value.trim() };
  const put = (text) => text.replace(/\{(who|props|place)\}/g, (_, slot, at) => {
    const needsArticle = slot === 'props' || at === 0 || /(of|like) $/.test(text.slice(0, at));
    return needsArticle ? slots[slot] : slots[slot].replace(/^(a|an|the) /i, '');
  });
  const sentence = (text) => `${text[0].toUpperCase()}${text.slice(1).replace(/[.\s]+$/, '')}.`;
  return [style.medium, put(style.who), put(style.props), put(style.place), $('action').value.trim() || 'Slow push-in camera', 'Vertical frame']
    .map(sentence).join(' ');
}

function showPrompt() {
  const style = data.styles.find((s) => s.key === $('style').value);
  $('prompt').value = fill(style);
  $('rate').textContent = `我們的實測：${style.runs} 支裡有 ${style.hits} 支真的做成「${style.name}」。`;
}

let current = null;
let score = { right: 0, total: 0 };

function nextQuestion() {
  const pool = data.quiz.filter((q) => q !== current);
  current = pool[Math.floor(Math.random() * pool.length)];
  $('clip').src = current.src;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $('clip').play().catch(() => {});
  $('verdict').textContent = '';
  $('choices').replaceChildren(...data.styles.map((s) => {
    const button = Object.assign(document.createElement('button'), { textContent: s.name });
    button.dataset.key = s.key;
    button.addEventListener('click', () => answer(s.key));
    return button;
  }));
}

function answer(key) {
  const right = key === current.style;
  score = { right: score.right + (right ? 1 : 0), total: score.total + 1 };
  for (const button of $('choices').children) {
    button.disabled = true;
    if (button.dataset.key === current.style) button.classList.add('right');
    else if (button.dataset.key === key) button.classList.add('wrong');
  }
  const name = data.styles.find((s) => s.key === current.style).name;
  $('verdict').textContent = `${right ? '答對了' : `正確答案是${name}`}。目前 ${score.total} 題對 ${score.right} 題。`;
}

$('style').replaceChildren(...data.styles.map((s) => new Option(s.name, s.key)));
$('files').replaceChildren(...data.files.map((f) => {
  const li = document.createElement('li');
  li.append(Object.assign(document.createElement('a'), { href: f.href, textContent: f.name }), `：${f.note}`);
  return li;
}));
for (const id of ['sec', 'num', 'take', 'twd']) $(id).addEventListener('input', showCost);
$('style').addEventListener('change', showPrompt);
for (const id of ['who', 'props', 'place', 'action']) $(id).addEventListener('input', showPrompt);
$('next').addEventListener('click', nextQuestion);
$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('prompt').value);
    $('copied').textContent = '已複製';
  } catch {
    $('prompt').select();
    $('copied').textContent = '瀏覽器不允許複製，已選取文字，請按 Ctrl+C';
  }
});
showCost();
showPrompt();
nextQuestion();
