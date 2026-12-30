/** 把游標的位置變成手勢：速度、繞著角色轉了多少、在小範圍來回抖了多久。距離是 px，角度是弧度。 */
import type { Point } from './mascot-move';

const FIDGET_PATH = 60;      // 最近移動了這麼多 px，
const FIDGET_SPREAD = 26;    // 卻一直離平均位置不到這麼遠，
const FIDGET_SPEED = 80;     // 而且還在動（px／秒），才算抖動
const LEASH = 40;            // 平均位置最多落後游標這麼遠，快速移到定點後不用等它跟上
const MISSED_ARC = 0.5;      // 離開視窗再回來，角度差這麼多才是繞圈繞出去的
const wrap = (a: number): number => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

export interface Senses {
  /** points 是這一格裡游標經過的位置，至少一個。reach 是「旁邊」的範圍：繞圈半徑在它的 0.2～2.4 倍之間才算。returned 是游標剛從視窗外回來 */
  update(points: readonly Point[], centre: Point, reach: number, dt: number, returned: boolean): void;
  forget(): void;
  readonly velocity: Point;
  readonly speed: number;
  /** 最近繞了多少，會慢慢淡掉；正負是方向 */
  readonly circling: number;
  /** 這一格多繞了多少 */
  readonly turned: number;
  /** 小範圍抖動持續的秒數 */
  readonly fidget: number;
}

export function createSenses(): Senses {
  let last: Point | null = null, average: Point = { x: 0, y: 0 }, velocity: Point = { x: 0, y: 0 }, path = 0, fidget = 0, circling = 0, turned = 0;
  const follow = (cursor: Point, centre: Point, reach: number, dt: number, returned: boolean): void => {
    if (!last) { last = cursor; average = cursor; }
    const dx = cursor.x - last.x, dy = cursor.y - last.y, chase = 1 - Math.exp(-dt * 28), settle = 1 - Math.exp(-dt * 3.5);
    velocity = { x: velocity.x + (dx / dt - velocity.x) * chase, y: velocity.y + (dy / dt - velocity.y) * chase };
    path = path * Math.exp(-dt * 3) + Math.hypot(dx, dy);
    const lag = Math.hypot(cursor.x - average.x, cursor.y - average.y), spread = Math.min(LEASH, lag * (1 - settle)), k = lag > 0 ? spread / lag : 0;
    average = { x: cursor.x + (average.x - cursor.x) * k, y: cursor.y + (average.y - cursor.y) * k };
    // 來回抖的時候，換方向的那一瞬間速度是零，只慢慢扣
    const small = path > FIDGET_PATH && spread < FIDGET_SPREAD, moving = Math.hypot(velocity.x, velocity.y) > FIDGET_SPEED;
    fidget = small && moving ? fidget + dt : Math.max(0, fidget - dt * (small ? 0.5 : 2));
    const radius = Math.hypot(cursor.x - centre.x, cursor.y - centre.y);
    let turn = radius > reach * 0.2 && radius < reach * 2.4 && (dx || dy)
      ? wrap(Math.atan2(cursor.y - centre.y, cursor.x - centre.x) - Math.atan2(last.y - centre.y, last.x - centre.x)) : 0;
    // 圈的一部分在視窗外：回來時照原本的方向補完
    if (returned && Math.abs(circling) > 1.2 && Math.abs(turn) > MISSED_ARC && Math.sign(turn) === -Math.sign(circling)) turn += Math.PI * 2 * Math.sign(circling);
    circling = circling * Math.exp(-dt * 1.2) + turn;
    last = cursor;
  };
  return {
    update(points, centre, reach, dt, returned) {
      const before = circling, faded = Math.exp(-dt * 1.2);
      points.forEach((point, i) => follow(point, centre, reach, dt / points.length, returned && i === 0));
      turned = circling - before * faded;
    },
    forget() { path = 0; fidget = 0; circling = 0; turned = 0; },
    get velocity() { return velocity; },
    get speed() { return Math.hypot(velocity.x, velocity.y); },
    get circling() { return circling; },
    get turned() { return turned; },
    get fidget() { return fidget; },
  };
}
