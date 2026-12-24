const palette = document.querySelector('#palette');
document.addEventListener('keydown', (event) => {
  if (event.ctrlKey && event.key === 'k') {
    event.preventDefault();
    if (palette.classList.toggle('open')) palette.querySelector('input').focus();
  }
});
