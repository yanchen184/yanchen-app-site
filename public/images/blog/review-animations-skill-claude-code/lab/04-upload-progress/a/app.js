const bar = document.querySelector('#bar');
document.querySelector('#start').addEventListener('click', () => {
  let percent = 0;
  const timer = setInterval(() => {
    percent = Math.min(100, percent + 10);
    bar.style.width = `${percent}%`;
    if (percent === 100) clearInterval(timer);
  }, 200);
});
