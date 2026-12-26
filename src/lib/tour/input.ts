/** 鍵盤、手機搖桿、陀螺儀。 */
interface Look { yaw: number; pitch: number }

export function bindKeys(onMove: () => void): { forward: () => number; strafe: () => number } {
  const down = new Set<string>();
  const used = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!used.includes(k) || e.ctrlKey || e.metaKey || e.target instanceof HTMLSelectElement) return;
    down.add(k);
    onMove();
    if (k.startsWith('arrow')) e.preventDefault();
  });
  addEventListener('keyup', (e) => down.delete(e.key.toLowerCase()));
  addEventListener('blur', () => down.clear());
  const axis = (plus: string[], minus: string[]): number => Number(plus.some((k) => down.has(k))) - Number(minus.some((k) => down.has(k)));
  return { forward: () => axis(['w', 'arrowup'], ['s', 'arrowdown']), strafe: () => axis(['d', 'arrowright'], ['a', 'arrowleft']) };
}

export function bindStick(pad: HTMLElement, onMove: () => void): { forward: number; strafe: number } {
  const knob = pad.querySelector('i')!;
  const value = { forward: 0, strafe: 0 };
  const set = (x: number, y: number, radius: number): void => {
    const length = Math.hypot(x, y);
    const k = length > radius ? radius / length : 1;
    knob.style.transform = `translate(${x * k}px, ${y * k}px)`;
    Object.assign(value, { strafe: (x * k) / radius, forward: (-y * k) / radius });
  };
  const track = (e: PointerEvent): void => {
    const r = pad.getBoundingClientRect();
    set(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, r.width / 2 - 14);
  };
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); onMove(); track(e); });
  pad.addEventListener('pointermove', (e) => { if (pad.hasPointerCapture(e.pointerId)) track(e); });
  for (const type of ['pointerup', 'pointercancel'] as const) pad.addEventListener(type, () => set(0, 0, 1));
  return value;
}

type PermissionedOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };
const NO_SIGNAL_MS = 1500;

/** 以開啟當下的手機方向為基準，手機轉多少、視角就轉多少。 */
export function bindGyro(look: Look, clampPitch: (p: number) => number, notify: (active: boolean, message?: string) => void) {
  const rad = Math.PI / 180;
  let active = false;
  let base: { alpha: number; tilt: number; yaw: number; pitch: number } | null = null;
  let latest: { alpha: number; tilt: number } | null = null;

  addEventListener('deviceorientation', (e) => {
    if (!active || e.alpha === null || e.beta === null || e.gamma === null) return;
    const angle = screen.orientation?.angle ?? 0;
    const tilt = angle === 90 ? -e.gamma : angle === 270 ? e.gamma : angle === 180 ? -e.beta : e.beta;
    latest = { alpha: e.alpha, tilt };
    base ??= { ...latest, yaw: look.yaw, pitch: look.pitch };
    const turn = ((e.alpha - base.alpha + 540) % 360) - 180;
    look.yaw = base.yaw + turn * rad;
    look.pitch = clampPitch(base.pitch + (tilt - base.tilt) * rad);
  });

  const stop = (message?: string): void => { if (!active && !message) return; active = false; base = null; notify(false, message); };
  return {
    get active() { return active; },
    stop: () => stop(),
    /** 用手指轉過頭之後，從新的視角繼續。 */
    rebase: () => { if (active && latest) base = { ...latest, yaw: look.yaw, pitch: look.pitch }; },
    async toggle(): Promise<void> {
      if (active) { stop(); return; }
      if (typeof DeviceOrientationEvent === 'undefined') { stop('這台裝置沒有陀螺儀'); return; }
      const request = (DeviceOrientationEvent as PermissionedOrientation).requestPermission;
      if (request) {
        const result = await request.call(DeviceOrientationEvent).catch(() => 'denied' as const);
        if (result !== 'granted') { stop('沒有取得動作感應權限，請在瀏覽器設定允許後再試'); return; }
      }
      active = true;
      base = null;
      latest = null;
      notify(true, '拿著手機轉動，畫面會跟著轉');
      setTimeout(() => { if (active && !latest) stop('收不到陀螺儀訊號，請確認用 https 開啟'); }, NO_SIGNAL_MS);
    },
  };
}
