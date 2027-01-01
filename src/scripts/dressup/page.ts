/** 換裝頁的操作：衣櫃、顏色、動作、上一步、存圖、連結。 */
import { KINDS, PRESETS, blockedIn, decode, encode, partOf, sameLook, settle, shuffle, swatches, type Kind, type Look, type Slot } from './look';
import { createStage } from './stage.js';
import { wearCode, wornCode } from './worn';

const HISTORY = 60;
const TOAST_MS = 3200;
const SLOW_MS = 250;
const FILE = 'yanchen-dressup.png';

const need = <T extends Element>(selector: string, root: ParentNode = document): T => {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`換裝頁少了 ${selector}`);
  return found;
};
const all = <T extends Element>(selector: string, root: ParentNode = document): T[] => [...root.querySelectorAll<T>(selector)];

const app = need<HTMLElement>('#dressup');
const canvas = need<HTMLCanvasElement>('#doll');
const wait = need<HTMLElement>('#wait');
const toast = need<HTMLElement>('#toast');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const tool = (name: string): HTMLButtonElement => need(`[data-tool="${name}"]`);

const shared = decode(location.hash);
const mine = decode(wornCode() ?? '');
const broken = location.hash.length > 1 && !shared;
/** 「重來」回到這一套：最近選的整套造型，或打開這一頁時的造型 */
let base: Look = shared ?? mine ?? PRESETS[0].style;
let look: Look = base;
let past: Look[] = [];

const stage = createStage(canvas, {
  base: app.dataset.parts ?? '',
  engine: app.dataset.engine ?? '',
  still: () => calm.matches,
  onAct: (name: string) => all('[data-act]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-act') === name))),
});

let toastTimer = 0;
const say = (text: string): void => {
  if (text) toast.textContent = text;
  toast.classList.toggle('is-on', text !== '');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-on'), TOAST_MS);
};

const colorName = (hex: string): string => `色號 ${hex.slice(1).toUpperCase()}`;

/** 一個顏色欄位：名字、色票、自己選 */
function colorRow(slot: Slot, label: string): HTMLElement {
  const row = document.createElement('div');
  const now = look.colors[slot];
  row.className = 'dressup-color';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', label);
  const title = document.createElement('p');
  title.textContent = label;
  const list = document.createElement('div');
  list.className = 'dressup-swatches';
  for (const hex of swatches(slot)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.slot = slot;
    b.dataset.hex = hex;
    b.style.setProperty('--tone', hex);
    b.setAttribute('aria-pressed', String(hex === now));
    b.setAttribute('aria-label', `${label} ${colorName(hex)}`);
    b.addEventListener('click', () => change({ ...look, colors: { ...look.colors, [slot]: hex } }));
    list.append(b);
  }
  const own = document.createElement('label');
  own.className = 'dressup-own';
  own.classList.toggle('is-on', !swatches(slot).includes(now));
  const text = document.createElement('span');
  text.textContent = '自己選';
  const input = document.createElement('input');
  input.type = 'color';
  input.value = now;
  input.dataset.slot = slot;
  input.setAttribute('aria-label', `${label}：自己選顏色`);
  let before: Look | null = null;
  input.addEventListener('input', () => {
    before ??= look;
    wear({ ...look, colors: { ...look.colors, [slot]: input.value } });
  });
  input.addEventListener('change', () => {
    if (before) remember(before);
    before = null;
  });
  own.append(input, text);
  list.append(own);
  row.append(title, list);
  return row;
}

const slotsOf = (group: string): [Slot, string][] => (group === 'skin' ? [['skin', '膚色']] : (partOf(group as Kind, look[group as Kind])?.colors ?? []));

/** 顏色欄位跟著零件換；欄位沒變時只更新選到哪一格，鍵盤焦點才不會掉 */
function paintColors(): void {
  for (const box of all<HTMLElement>('[data-colors]')) {
    const slots = slotsOf(box.dataset.colors ?? '');
    const key = slots.flat().join();
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      box.replaceChildren(...slots.map(([slot, label]) => colorRow(slot, label)));
      continue;
    }
    all<HTMLButtonElement>('button[data-slot]', box).forEach((b) => b.setAttribute('aria-pressed', String(look.colors[b.dataset.slot as Slot] === b.dataset.hex)));
    all<HTMLInputElement>('input[data-slot]', box).forEach((i) => {
      const slot = i.dataset.slot as Slot;
      i.value = look.colors[slot];
      i.parentElement?.classList.toggle('is-on', !swatches(slot).includes(look.colors[slot]));
    });
  }
}

function paintParts(): void {
  for (const kind of KINDS) {
    const off = blockedIn(kind, look);
    all<HTMLInputElement>(`input[name="${kind}"]`).forEach((i) => {
      i.checked = i.value === look[kind];
      i.disabled = off.has(i.value);
    });
    const why = need<HTMLElement>(`[data-why="${kind}"]`);
    const names = [...off.keys()].map((id) => partOf(kind, id)?.name).join('、');
    why.hidden = off.size === 0;
    why.textContent = off.size ? `${[...off.values()][0]}，所以${names}現在不能戴。` : '';
  }
  const now = encode(look);
  all('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-look') === now)));
}

const describe = (): string => `Q 版角色：${KINDS.map((k) => partOf(k, look[k])).filter((p) => p && p.id !== 'none').map((p) => p?.name).join('、')}`;

/** 這套有沒有穿在網站的吉祥物身上，以及可以做什麼 */
function paintWorn(): void {
  const worn = wornCode(), on = worn === encode(look), button = need<HTMLButtonElement>('#worn-button');
  need('#worn').toggleAttribute('data-on', on);
  need('#worn-text').textContent = on ? '已穿上，回網站就看得到' : worn && decode(worn) ? '你穿的是另一套，這套只是看看' : shared && sameLook(look, shared) ? '這套只是看看，還沒穿上' : '換一套，網站上的小人就跟著穿';
  button.textContent = on ? '換回原本的樣子' : '穿上這套';
}

/** 瀏覽器不准存的時候，造型只在這一頁看得到 */
function cannotKeep(): void {
  need('#worn-text').textContent = '這個瀏覽器不讓網站記住造型，只能在這一頁看';
  need<HTMLButtonElement>('#worn-button').hidden = true;
}

/** 訪客自己換的：更新畫面，也穿到網站的吉祥物身上。不記進上一步 */
function wear(next: Look): void {
  const kept = wearCode(encode(next));
  show(next);
  if (!kept) cannotKeep();
}

/** 網站的吉祥物換回原本的樣子。上一步可以再穿回來 */
function takeOff(): void {
  remember(look);
  wearCode(null);
  base = PRESETS[0].style;
  show(base);
  say('網站上的小人換回原本的樣子了');
}

/** 換成這套造型並更新畫面，不記進上一步，也不穿到網站的吉祥物身上 */
function show(next: Look): void {
  look = next;
  paintParts();
  paintColors();
  paintWorn();
  canvas.setAttribute('aria-label', describe());
  history.replaceState(null, '', `#${encode(look)}`);
  tool('undo').disabled = past.length === 0;
  tool('reset').disabled = sameLook(look, base);
  const slow = window.setTimeout(() => { wait.hidden = false; }, SLOW_MS);
  stage.wear(look)
    .then(ready, (error: unknown) => {
      wait.hidden = false;
      wait.textContent = canvas.getContext('webgl') ? '零件沒有載入成功，請檢查網路後再選一次。' : '這個瀏覽器不支援 WebGL，沒辦法顯示角色。';
      console.error(error);
    })
    .finally(() => clearTimeout(slow));
}

function ready(): void {
  wait.hidden = true;
  tool('save').disabled = false;
}

function remember(before: Look): void {
  past = [...past, before].slice(-HISTORY);
  tool('undo').disabled = false;
}

function change(next: Look, note = ''): void {
  if (sameLook(next, look)) return;
  remember(look);
  wear(next);
  say(note);
}

function wearPreset(id: string): void {
  const preset = PRESETS.find((p) => p.id === id);
  if (!preset) return;
  base = preset.style;
  change(preset.style);
  tool('reset').disabled = sameLook(look, base);
}

async function save(): Promise<void> {
  const url = URL.createObjectURL(await stage.photo());
  const a = Object.assign(document.createElement('a'), { href: url, download: FILE });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  say('存好了，背景是透明的');
}

async function share(): Promise<void> {
  const box = need<HTMLElement>('#link');
  try {
    await navigator.clipboard.writeText(location.href);
    box.hidden = true;
    say('連結複製好了，打開就是這一套');
  } catch {
    const input = need<HTMLInputElement>('#link-text');
    input.value = location.href;
    box.hidden = false;
    input.focus();
    input.select();
  }
}

const TOOLS: Record<string, () => void | Promise<void>> = {
  shuffle: () => change(shuffle()),
  undo: () => {
    const before = past.at(-1);
    if (!before) return;
    past = past.slice(0, -1);
    wear(before);
  },
  reset: () => change(base),
  save,
  share,
};

function openTab(tab: HTMLElement, focus: boolean): void {
  for (const other of all<HTMLElement>('[role="tab"]')) {
    const on = other === tab;
    other.setAttribute('aria-selected', String(on));
    other.tabIndex = on ? 0 : -1;
    need<HTMLElement>(`#${other.getAttribute('aria-controls')}`).hidden = !on;
  }
  if (focus) tab.focus({ preventScroll: true });
  center(tab);
  const chosen = document.querySelector<HTMLElement>(`#${tab.getAttribute('aria-controls')} :is(:checked, [data-preset][aria-pressed="true"])`);
  if (chosen) center(chosen.closest<HTMLElement>('label, button') ?? chosen);
}

/** 橫向捲動的列裡，把這一格捲到看得到的地方。只動左右，不動整頁 */
function center(item: HTMLElement): void {
  const row = item.parentElement;
  if (!row || row.scrollWidth <= row.clientWidth) return;
  row.scrollTo({ left: item.offsetLeft - row.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
}

function bind(): void {
  const tabs = all<HTMLElement>('[role="tab"]');
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => openTab(tab, false));
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      openTab(tabs[(to + tabs.length) % tabs.length], true);
    });
  });
  for (const kind of KINDS) {
    for (const input of all<HTMLInputElement>(`input[name="${kind}"]`)) {
      const fetchPart = (): void => { if (input.value !== 'none' && !input.disabled) stage.preload(`${kind}-${input.value}`); };
      input.addEventListener('change', () => {
        const { look: next, note } = settle({ ...look, [kind]: input.value }, kind);
        change(next, note);
        const tile = input.closest('label');
        if (tile) center(tile);
      });
      input.closest('label')?.addEventListener('pointerenter', fetchPart);
      input.closest('label')?.addEventListener('pointerdown', fetchPart);
    }
  }
  all<HTMLButtonElement>('[data-preset]').forEach((b) => b.addEventListener('click', () => wearPreset(b.dataset.preset ?? '')));
  all<HTMLButtonElement>('[data-act]').forEach((b) => b.addEventListener('click', () => {
    stage.play(b.dataset.act ?? 'idle');
    b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });      // 被固定的角色區蓋住一部分時，捲到整顆看得到
  }));
  all<HTMLButtonElement>('[data-tool]').forEach((b) => b.addEventListener('click', () => {
    Promise.resolve(TOOLS[b.dataset.tool ?? '']()).catch((error: unknown) => {
      console.error(error);
      say('這次沒有成功，請再試一次');
    });
  }));
  need('#worn-button').addEventListener('click', () => { if (wornCode() === encode(look)) takeOff(); else wear(look); });
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') stage.poke(e.clientX, e.clientY); });
  canvas.addEventListener('click', (e) => { if ((e as PointerEvent).pointerType !== 'mouse') stage.poke(e.clientX, e.clientY); });
  addEventListener('hashchange', () => {
    const next = decode(location.hash);
    if (!next || sameLook(next, look)) return;
    remember(look);
    show(next);
  });
}

bind();
['shuffle', 'share'].forEach((name) => { tool(name).disabled = false; });
show(look);
if (broken) say('這個連結的造型讀不出來，先給你這一套');
