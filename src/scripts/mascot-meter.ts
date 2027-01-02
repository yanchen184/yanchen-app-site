/** 校正用的顯示：每次放手，在吉祥物旁邊寫這次算放下、丟還是飛出去，以及離「飛出畫面」的線多近，100 是線。只有網址帶 ?throw=1 才載入。 */
import { fieldOf, type Point } from './mascot-move';

export interface Meter {
  /** verdict 是這次的判定；score 是 1 就到線；speed 是放手速度 px／秒，swing 是這一甩的距離 px */
  show(verdict: string, score: number, speed: number, swing: number): void;
  follow(at: Point, size: { w: number; h: number }): void;
}

const GAP = 8;      // 離吉祥物與畫面邊緣多遠，px

export function createMeter(): Meter {
  const box = document.createElement('div'), total = document.createElement('strong'), detail = document.createElement('span');
  Object.assign(box.style, { position: 'fixed', left: '0', top: '0', zIndex: '60', pointerEvents: 'none', display: 'grid', padding: '6px 12px', borderRadius: '8px', background: '#111', color: '#fff', font: '12px/1.5 system-ui, sans-serif', whiteSpace: 'nowrap', visibility: 'hidden' });
  total.style.fontSize = '20px';
  box.dataset.throwMeter = '';
  box.append(total, detail);
  document.body.append(box);
  return {
    show: (verdict, score, speed, swing) => {
      total.textContent = `${verdict}・這次 ${Math.floor(score * 100)}／100`;
      detail.textContent = `速度 ${Math.round(speed)} px／秒・距離 ${Math.round(swing)} px`;
      box.style.visibility = 'visible';
    },
    follow: (at, size) => {
      const { left, right, top } = fieldOf(), { offsetWidth: w, offsetHeight: h } = box, beside = at.x - w - GAP;
      const x = Math.min(right - w - GAP, Math.max(left + GAP, beside > left + GAP ? beside : at.x + size.w + GAP)), y = Math.min(innerHeight - h - GAP, Math.max(top + GAP, at.y));
      box.style.translate = `${x}px ${y}px`;
    },
  };
}
