/** /learn/<單元>/：已讀課數與「隱藏需要顯卡的課」。 */
import { onProgress } from './progress';

const lessons = [...document.querySelectorAll('.lessons li')];
const readCount = document.querySelector('#uread');
onProgress(() => {
  if (readCount) {
    readCount.textContent = `${lessons.filter((li) => li.classList.contains('done')).length} / ${lessons.length}`;
  }
});

const hideGpu = document.querySelector('#nogpu');
hideGpu?.addEventListener('click', () => {
  const on = hideGpu.getAttribute('aria-pressed') !== 'true';
  hideGpu.setAttribute('aria-pressed', String(on));
  document.querySelector('.lessons')?.classList.toggle('hidegpu', on);
});
