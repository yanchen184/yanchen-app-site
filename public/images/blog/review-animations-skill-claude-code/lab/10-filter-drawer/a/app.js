const drawer = document.querySelector('#drawer');
document.querySelector('#open').addEventListener('click', () => drawer.classList.add('open'));
document.querySelector('#close').addEventListener('click', () => drawer.classList.remove('open'));
