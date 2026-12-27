/** /learn/ 總覽：路線圖上的進度、接著讀、搜尋與篩選。 */
import { withBase } from '../../lib/url';
import { getProgress, isDone, onProgress, setProgress, type Progress } from './progress';

export interface OverviewLesson {
  slug: string;
  title: string;
  learn: string;
  level: 1 | 2 | 3;
  levelLabel: string;
  minutes: number;
  handsOn: boolean;
  needsGpu: boolean;
}
export interface OverviewUnit {
  no: number;
  slug: string;
  name: string;
  minutes: number;
  lessons: OverviewLesson[];
}

const find = <T extends HTMLElement>(selector: string, root: ParentNode = document): T =>
  root.querySelector<T>(selector)!;
const findAll = <T extends HTMLElement>(selector: string, root: ParentNode = document): T[] => [
  ...root.querySelectorAll<T>(selector),
];

const units = JSON.parse(find('#learn-data').textContent ?? '[]') as OverviewUnit[];
const lessons = units.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, unit })));

function setupProgress(): void {
  const summary = find('#prog');
  const reset = find('#reset');
  const resume = find<HTMLAnchorElement>('[data-continue]');
  const resumeDefault = { text: resume.textContent, href: resume.href };
  let undo: Progress | null = null;

  const paintUnit = (unit: OverviewUnit): void => {
    const read = unit.lessons.filter((lesson) => isDone(lesson.slug));
    const minutes = read.reduce((sum, lesson) => sum + lesson.minutes, 0);
    const share = unit.minutes ? minutes / unit.minutes : 0;
    const station = find(`.station[data-unit="${unit.no}"]`);
    station.style.setProperty('--p', String(share));
    station.classList.toggle('full', share === 1);
    find(`[data-prog="${unit.no}"]`).textContent = read.length ? `已讀 ${read.length}` : '';
  };

  const paintResume = (readCount: number): void => {
    const last = lessons.findIndex((lesson) => lesson.slug === getProgress().last);
    const unread = (lesson: OverviewLesson): boolean => !isDone(lesson.slug);
    const next = lessons.slice(last + 1).find(unread) ?? lessons.find(unread);
    resume.textContent = readCount && next ? `接著讀：${next.title}` : resumeDefault.text;
    resume.href = readCount && next ? withBase(`/blog/${next.slug}`) : resumeDefault.href;
  };

  onProgress(() => {
    units.forEach(paintUnit);
    const readCount = lessons.filter((lesson) => isDone(lesson.slug)).length;
    if (readCount && undo) {
      undo = null;
      reset.textContent = '清除進度';
    }
    summary.hidden = !readCount && !undo;
    find('#pd').textContent = `已讀 ${readCount} / ${lessons.length} 課`;
    paintResume(readCount);
  });

  reset.addEventListener('click', () => {
    if (undo) {
      setProgress(undo);
      return;
    }
    undo = getProgress();
    reset.textContent = '復原';
    setProgress({ done: {} });
  });
}

function renderHit({ unit, ...lesson }: OverviewLesson & { unit: OverviewUnit }): HTMLLIElement {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = withBase(`/blog/${lesson.slug}`);
  link.textContent = lesson.title;
  const meta = document.createElement('span');
  meta.textContent = `${unit.no}. ${unit.name}　${lesson.levelLabel}　${lesson.minutes} 分`;
  item.append(link, meta);
  return item;
}

function setupSearch(): void {
  const input = find<HTMLInputElement>('#q');
  const chips = findAll('.chips button');
  const stations = findAll('.station').map((station) => {
    const facts = find('.facts', station);
    return { station, facts, idle: facts.textContent, unitNo: Number(station.dataset.unit) };
  });
  const filters = new Set<string>();

  const matches = (lesson: OverviewLesson, words: string[]): boolean => {
    const text = `${lesson.title} ${lesson.learn}`.toLowerCase();
    const levels = ['lv1', 'lv2', 'lv3'].filter((key) => filters.has(key));
    return (
      words.every((word) => text.includes(word)) &&
      (!levels.length || levels.includes(`lv${lesson.level}`)) &&
      (!filters.has('hands-on') || lesson.handsOn) &&
      (!filters.has('no-gpu') || !lesson.needsGpu) &&
      (!filters.has('unread') || !isDone(lesson.slug))
    );
  };

  const run = (): void => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const active = words.length > 0 || filters.size > 0;
    const hits = active ? lessons.filter((lesson) => matches(lesson, words)) : [];

    stations.forEach(({ station, facts, idle, unitNo }) => {
      const count = hits.filter((lesson) => lesson.unit.no === unitNo).length;
      station.classList.toggle('miss', active && count === 0);
      facts.textContent = count ? `符合 ${count} 課` : idle;
    });
    find('#found').hidden = !active;
    find('#count').textContent = active ? (hits.length ? `找到 ${hits.length} 課` : '沒有符合的課') : '';
    find('#to-results').hidden = hits.length === 0;
    find('#results').hidden = hits.length === 0;
    find('#results ol').replaceChildren(...hits.map(renderHit));
  };

  input.addEventListener('input', run);
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      const key = chip.dataset.filter ?? '';
      if (!filters.delete(key)) filters.add(key);
      chip.setAttribute('aria-pressed', String(filters.has(key)));
      run();
    }),
  );
  find('#clear').addEventListener('click', () => {
    input.value = '';
    filters.clear();
    chips.forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
    run();
    input.focus();
  });
  onProgress(() => {
    if (filters.has('unread')) run();
  });
}

setupProgress();
setupSearch();
