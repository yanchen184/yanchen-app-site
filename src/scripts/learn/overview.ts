/** /learn/ 總覽：進度捲尺、接著讀、搜尋與篩選。 */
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
const unitByNo = new Map(units.map((unit) => [String(unit.no), unit]));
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
    const segment = document.querySelector<HTMLElement>(`.tape a[data-unit="${unit.no}"]`);
    segment?.style.setProperty('--p', String(share));
    segment?.classList.toggle('full', share === 1);
    const label = document.querySelector(`[data-prog="${unit.no}"]`);
    if (label) label.textContent = read.length ? `已讀 ${read.length}` : '';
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
    findAll('.mini i[data-slug]').forEach((tick) => tick.classList.toggle('done', isDone(tick.dataset.slug ?? '')));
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

function setupTape(): void {
  const info = find('#tapeinfo');
  const tape = find('.tape');
  const idle = info.textContent;
  const show = (event: Event): void => {
    const unit = unitByNo.get((event.target as Element).closest<HTMLElement>('a')?.dataset.unit ?? '');
    if (unit) info.textContent = `第 ${unit.no} 單元：${unit.name}，${unit.lessons.length} 課，${unit.minutes} 分鐘`;
  };
  const hide = (): void => {
    info.textContent = idle;
  };
  tape.addEventListener('pointerover', show);
  tape.addEventListener('focusin', show);
  tape.addEventListener('pointerleave', hide);
  tape.addEventListener('focusout', hide);
}

function renderHit(lesson: OverviewLesson): HTMLLIElement {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = withBase(`/blog/${lesson.slug}`);
  link.textContent = lesson.title;
  const meta = document.createElement('span');
  meta.textContent = `${lesson.levelLabel}　${lesson.minutes} 分`;
  item.append(link, meta);
  return item;
}

function setupSearch(): void {
  const input = find<HTMLInputElement>('#q');
  const chips = findAll('.chips button');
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
    let total = 0;
    findAll('.stage').forEach((stage) => {
      const rows = findAll('li[data-unit]', stage);
      rows.forEach((row) => {
        const hits = active
          ? (unitByNo.get(row.dataset.unit ?? '')?.lessons ?? []).filter((lesson) => matches(lesson, words))
          : [];
        const list = find('.hits', row);
        list.replaceChildren(...hits.map(renderHit));
        list.hidden = !hits.length;
        row.hidden = active && !hits.length;
        total += hits.length;
      });
      stage.hidden = rows.every((row) => row.hidden);
    });
    find('#count').textContent = active ? `找到 ${total} 課` : '';
    find('.none').hidden = !active || total > 0;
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
}

setupProgress();
setupTape();
setupSearch();
