const list = document.querySelector('#toasts');
document.querySelector('#save').addEventListener('click', () => {
  const item = document.createElement('li');
  item.className = 'toast';
  item.textContent = '已儲存';
  list.append(item);
  setTimeout(() => item.remove(), 3000);
});
