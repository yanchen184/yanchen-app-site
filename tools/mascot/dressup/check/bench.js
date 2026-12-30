// 檢查腳本用的頁面：指定搭配、動作、第幾格，拍下透明 PNG。
import { createActor } from '/src/engine/actor.js';
import { ACTS } from '/src/engine/acts.js';
import { createRig } from '/src/engine/rig.js';
import { createWardrobe } from '/src/doll.js';

const canvas = document.getElementById('c'), wardrobe = createWardrobe('/parts/'), FRAME = 1 / 30;
let rig = null;
window.BENCH = {
  ACTS,
  /** jobs 是 [[動作, 第幾格, 朝向?, 表情?], …]，同一個動作要照格數由小到大。only 只畫名字相符的部件 */
  async shots(style, jobs, { size, view, only, blink } = {}) {
    [canvas.width, canvas.height] = size.map((v) => v * 2);       // 畫兩倍大再縮小，線條才不會鋸齒
    rig?.dispose();
    rig = createRig(canvas, await wardrobe.assemble(style));
    rig.setView(view);
    const out = [], filter = only && ((m) => new RegExp(only).test(m.name));
    let actor = null, clip = '', at = -1;
    for (const [name, frame, facing = 1, mood = 'auto'] of jobs) {
      const key = `${name}/${facing}/${mood}`;
      if (key !== clip) { actor = createActor(rig); actor.play(name, { facing, mood }); clip = key; at = -1; }
      while (at < frame) { at++; actor.pose(at * FRAME, FRAME); }
      if (blink !== undefined) { actor.st.eyeOpen = blink; actor.st.show.happy = 0; }
      rig.draw(actor.st, filter);
      const flat = new OffscreenCanvas(...size), g = flat.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(canvas, 0, 0, ...size);
      const bytes = new Uint8Array(await (await flat.convertToBlob({ type: 'image/png' })).arrayBuffer());
      let text = '';
      for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
      out.push(btoa(text));
    }
    return out;
  },
};
document.title = 'ready';
