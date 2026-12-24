"""FLUX.2 klein 4B（看得懂圖的編輯模型）：直接生 對 先轉灰模再生，三個姿勢 × 20 個 seed。
用法：python run_klein.py <模型資料夾>
direct       原圖 + 「改成真實照片」
clay         灰模 + 同一句（跟 Codex 那組一樣，不補顏色）
claycolor    灰模 + 同一句 + 每件衣服、髮色、背景時段
directcolor  原圖 + 同一句 + 同一段顏色描述（分開「灰模」和「多寫描述」兩個因素）
selfclay     用 klein 自己把原圖轉灰模（seed 1），再生成"""
import gc, sys, time
from pathlib import Path
import torch
from PIL import Image
from diffusers import Flux2KleinPipeline
HERE, SEEDS = Path(__file__).parent, range(1, 21)
OUT = HERE / 'out_klein'; OUT.mkdir(exist_ok=True)
WHO = {'g1': 'young Taiwanese man', 'g2': 'young Taiwanese woman', 'g3': 'young Taiwanese man'}
COLOR = {
    'g1': "He has black hair and wears a long red hooded raincoat over a black shirt and dark olive trousers. Purple and orange sunset clouds, old concrete apartment buildings.",
    'g2': "She has teal bob hair and wears a white hooded jacket over a black T-shirt, black cargo trousers and black boots. Night, wet crosswalk reflecting pink and cyan neon.",
    'g3': "He has black hair and wears a yellow hooded jacket, grey trousers, black sneakers and a black backpack. Blue evening, city skyline with lit windows.",
}
def ask(g): return f"Turn this image into a realistic photograph of a {WHO[g]}. Keep exactly the same pose, body direction, hand and foot positions, camera angle, framing and composition."
CLAY = ("Turn this image into a grey clay 3D model render. Keep the pose, body direction, hand positions, camera angle, framing, and the position and size of the person "
        "exactly the same. All materials become matte neutral grey with no color and no texture.")
pipe = Flux2KleinPipeline.from_pretrained(sys.argv[1], torch_dtype=torch.bfloat16); pipe.set_progress_bar_config(disable=True)
# 文字編碼器只用一次：先把所有句子編碼好就移出顯卡，後面只留生圖模型
texts = [CLAY] + [ask(g) for g in WHO] + [f'{ask(g)} {COLOR[g]}' for g in WHO]
pipe.text_encoder.to('cuda')
with torch.no_grad(): EMB = {t: pipe.encode_prompt(prompt=t, device='cuda')[0] for t in texts}
pipe.text_encoder = None; gc.collect(); torch.cuda.empty_cache()
pipe.transformer.to('cuda'); pipe.vae.to('cuda')
def make(image, text, seed, out):
    if out.exists(): return
    pipe(prompt_embeds=EMB[text], image=image, width=832, height=1248, num_inference_steps=4, guidance_scale=1.0,
         generator=torch.Generator('cpu').manual_seed(seed)).images[0].save(out)
pic = lambda p: Image.open(p).convert('RGB').resize((832, 1248), Image.LANCZOS)
t = time.time()
for g in WHO: make(pic(HERE / f'src/{g}_ref.png'), CLAY, 1, HERE / f'src/{g}_kleinclay.png')
for s in SEEDS:
    for g in WHO:
        ref, clay, own = (pic(HERE / f'src/{g}_{k}.png') for k in ('ref', 'clay', 'kleinclay'))
        for tag, image, text in (('direct', ref, ask(g)), ('clay', clay, ask(g)), ('directcolor', ref, f'{ask(g)} {COLOR[g]}'),
                                 ('claycolor', clay, f'{ask(g)} {COLOR[g]}'), ('selfclay', own, ask(g))):
            make(image, text, s, OUT / f'{g}__{tag}__{s}.png')
    print('seed', s, round(time.time() - t), 's', flush=True)
print('ALL-DONE')
