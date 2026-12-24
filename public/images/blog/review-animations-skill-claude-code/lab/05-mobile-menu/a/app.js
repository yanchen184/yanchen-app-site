const nav = document.querySelector('#nav');
const toggle = document.querySelector('#toggle');
toggle.addEventListener('click', () => {
  nav.hidden = !nav.hidden;
  toggle.setAttribute('aria-expanded', String(!nav.hidden));
});
