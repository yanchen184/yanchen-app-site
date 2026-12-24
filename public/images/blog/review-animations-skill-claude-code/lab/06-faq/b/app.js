const answer = document.querySelector('#a');
const question = document.querySelector('#q');
question.addEventListener('click', () => {
  const open = answer.classList.toggle('open');
  question.setAttribute('aria-expanded', String(open));
});
document.querySelector('#more').addEventListener('click', () => {
  document.querySelector('#extra').classList.add('show');
});
