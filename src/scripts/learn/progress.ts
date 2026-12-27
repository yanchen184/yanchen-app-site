/** 學習進度：存在讀者瀏覽器的 localStorage，已讀的課以文章 slug 為 key。 */
const KEY = 'yc-learn-v1';

export interface Progress {
  done: Record<string, string>;
  last?: string;
}

const EMPTY: Progress = { done: {} };

function load(): Progress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (typeof saved !== 'object' || saved === null) return EMPTY;
    const { done, last } = saved as Partial<Progress>;
    return {
      done: typeof done === 'object' && done !== null ? done : {},
      last: typeof last === 'string' ? last : undefined,
    };
  } catch {
    return EMPTY;
  }
}

let state = load();
const listeners = new Set<() => void>();

const paintChecks = (): void => {
  document.querySelectorAll<HTMLElement>('[data-slug][aria-pressed]').forEach((button) => {
    const done = isDone(button.dataset.slug ?? '');
    button.setAttribute('aria-pressed', String(done));
    button.closest('li')?.classList.toggle('done', done);
  });
};

const refresh = (): void => {
  paintChecks();
  listeners.forEach((listener) => listener());
};

export const getProgress = (): Progress => state;
export const isDone = (slug: string): boolean => Boolean(state.done[slug]);

export function setProgress(next: Progress): void {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 瀏覽器不允許寫入 localStorage 時，進度只留在目前這一頁。
  }
  refresh();
}

function toggle(slug: string): void {
  const { [slug]: wasDone, ...rest } = state.done;
  setProgress(
    wasDone
      ? { ...state, done: rest }
      : { done: { ...rest, [slug]: new Date().toISOString().slice(0, 10) }, last: slug },
  );
}

/** 進度改變時呼叫 listener；註冊當下也會先呼叫一次。 */
export function onProgress(listener: () => void): void {
  listeners.add(listener);
  listener();
}

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-slug][aria-pressed]');
  if (button?.dataset.slug) toggle(button.dataset.slug);
});
window.addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  state = load();
  refresh();
});
paintChecks();
