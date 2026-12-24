const grid = document.querySelector('#grid');
for (let i = 1; i <= 60; i += 1) {
  const item = document.createElement('li');
  item.className = 'item';
  item.dataset.tag = i % 3 ? 'web' : 'ai';
  item.textContent = `文章 ${i}`;
  grid.append(item);
}

function setVisible(item, show) {
  item.hidden = !show;
}

function apply(tag) {
  [...grid.children].forEach((item) => setVisible(item, !tag || item.dataset.tag === tag));
}

document.querySelector('#ai').addEventListener('click', () => apply('ai'));
document.querySelector('#all').addEventListener('click', () => apply(null));
