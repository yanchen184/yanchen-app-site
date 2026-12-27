/** /courses/：切換 1、2、3 小時版、上課方式、不用境外雲端版。 */
const MODE_TEXT: Record<string, string> = {
  online: '講師分享畫面示範，練習在共用文件上完成。',
  onsite: '在你們的場地上課，練習可以分組進行。',
};

const press = (buttons: Iterable<Element>, active: Element): void => {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
};

const minutesAt = (element: HTMLElement, version: number): number =>
  Number(element.dataset.m?.split(',')[version] ?? 0);

function setLength(course: HTMLElement, version: number): void {
  const total = (version + 1) * 60;
  course.querySelectorAll<HTMLElement>('.ctape i').forEach((segment) => {
    const minutes = minutesAt(segment, version);
    segment.style.width = `${(minutes / total) * 100}%`;
    segment.classList.toggle('zero', minutes === 0);
  });
  course.querySelectorAll<HTMLElement>('.cls > li').forEach((lesson) => {
    const minutes = minutesAt(lesson, version);
    const label = lesson.querySelector<HTMLElement>('.lm')!;
    lesson.classList.toggle('off', minutes === 0);
    label.textContent = minutes ? `${minutes} 分` : (label.dataset.note ?? '');
  });
  course.querySelector<HTMLElement>('.ctape')!.style.setProperty('--t', String((version + 1) / 3));
  course.querySelector('output')!.textContent = `${total} 分`;
}

document.querySelectorAll<HTMLElement>('.course').forEach((course) => {
  const lengths = course.querySelectorAll<HTMLElement>('[data-len]');
  lengths.forEach((button) =>
    button.addEventListener('click', () => {
      press(lengths, button);
      setLength(course, Number(button.dataset.len));
    }),
  );

  const modes = course.querySelectorAll<HTMLElement>('[data-mode]');
  modes.forEach((button) =>
    button.addEventListener('click', () => {
      press(modes, button);
      course.querySelector('.mode')!.textContent = MODE_TEXT[button.dataset.mode ?? ''] ?? '';
    }),
  );

  const local = course.querySelector<HTMLElement>('.gvb')!;
  local.addEventListener('click', () => {
    const on = local.getAttribute('aria-pressed') !== 'true';
    local.setAttribute('aria-pressed', String(on));
    course.classList.toggle('gov', on);
    course.querySelector<HTMLElement>('.gvn')!.hidden = !on;
  });
});
