const rows = [...document.querySelectorAll('.row')];
let index = 0;
document.querySelector('#mail').addEventListener('keydown', (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  rows[index].classList.remove('active');
  index = Math.max(0, Math.min(rows.length - 1, index + step));
  rows[index].classList.add('active');
});
