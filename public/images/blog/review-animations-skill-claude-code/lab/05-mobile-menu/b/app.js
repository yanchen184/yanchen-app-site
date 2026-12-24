const nav = document.querySelector('#nav');
const toggle = document.querySelector('#toggle');
toggle.addEventListener('click', () => {
  const opening = nav.hidden;
  toggle.setAttribute('aria-expanded', String(opening));
  if (opening) {
    nav.hidden = false;
    nav.getBoundingClientRect();
    nav.classList.add('open');
  } else {
    nav.classList.remove('open');
    nav.hidden = true;
  }
});
