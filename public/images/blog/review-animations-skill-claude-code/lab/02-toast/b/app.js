const list = document.querySelector('#toasts');
const EXIT_MS = 150;

function dismiss(item) {
  item.classList.add('leaving');
  setTimeout(() => item.remove(), EXIT_MS);
}

document.querySelector('#save').addEventListener('click', () => {
  const item = document.createElement('li');
  item.className = 'toast';
  item.textContent = '已儲存';
  list.append(item);
  setTimeout(() => dismiss(item), 3000);
});
