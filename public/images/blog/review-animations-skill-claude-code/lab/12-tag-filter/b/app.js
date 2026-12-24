const grid = document.querySelector('#grid');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for (let i = 1; i <= 60; i += 1) {
  const item = document.createElement('li');
  item.className = 'item';
  item.dataset.tag = i % 3 ? 'web' : 'ai';
  item.textContent = `文章 ${i}`;
  grid.append(item);
}

function setVisible(item, show, index) {
  if (show && !item.hidden) return;
  const hiddenStyle = { opacity: 0, transform: reduced.matches ? 'none' : 'translateY(8px)' };
  const shownStyle = { opacity: 1, transform: 'none' };
  if (show) {
    item.hidden = false;
    item.animate([hiddenStyle, shownStyle], {
      duration: 200, delay: index * 60, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards',
    });
    return;
  }
  const exit = item.animate([shownStyle, hiddenStyle], { duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  exit.onfinish = () => { item.hidden = true; };
}

function apply(tag) {
  [...grid.children].forEach((item, index) => setVisible(item, !tag || item.dataset.tag === tag, index));
}

document.querySelector('#ai').addEventListener('click', () => apply('ai'));
document.querySelector('#all').addEventListener('click', () => apply(null));
