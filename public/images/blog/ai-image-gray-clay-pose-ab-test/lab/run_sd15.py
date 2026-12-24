"""SD1.5：三個姿勢 × 十種帶參考圖的方式 × 20 個 seed。
用法：python run_sd15.py <模型資料夾> <openpose ControlNet .pth>
提示詞、seed、步數在每一種方式都相同，只換參考圖的給法。"""
import os, sys, time
os.environ['USE_TF'] = '0'
from pathlib import Path
import torch
from PIL import Image
from diffusers import (ControlNetModel, DPMSolverMultistepScheduler, StableDiffusionControlNetPipeline,
                       StableDiffusionImg2ImgPipeline, StableDiffusionPipeline)
from transformers import CLIPVisionModelWithProjection

M, CN, HERE = Path(sys.argv[1]), sys.argv[2], Path(__file__).parent
SEEDS, SIZE, DT = range(1, 21), (512, 768), torch.float16
PROMPT = {
    'g1': "RAW photo, realistic photograph of a young Taiwanese man in a long red hooded raincoat standing on a rooftop, hand on the railing, head turned, low angle shot, sunset sky",
    'g2': "RAW photo, realistic photograph of a young Taiwanese woman with teal hair in a white jacket crouching on a wet crosswalk, reaching one hand toward the camera, high angle shot, neon night",
    'g3': "RAW photo, realistic photograph of a young Taiwanese man in a yellow jacket and grey pants with a black backpack leaping between rooftops, legs wide apart, blue evening city",
}
NEG = "cartoon, anime, illustration, drawing, painting, deformed, extra limbs, blurry"
COMMON = dict(guidance_scale=7.0, negative_prompt=NEG)

def picture(g, kind):
    return Image.open(HERE / f'src/{g}_{kind}.png').convert('RGB').resize(SIZE, Image.LANCZOS)

def go(pipe, tag, extra):
    pipe.set_progress_bar_config(disable=True)
    start = time.time()
    for g in PROMPT:
        kw = extra(g)
        for s in SEEDS:
            out = HERE / f'out/{g}__{tag}__{s}.png'
            if not out.exists():
                pipe(PROMPT[g], generator=torch.Generator('cuda').manual_seed(s), **COMMON, **kw).images[0].save(out)
    print(tag, round(time.time() - start), 's', flush=True)

encoder = CLIPVisionModelWithProjection.from_pretrained(M / 'ipa/models/image_encoder', torch_dtype=DT)
base = StableDiffusionPipeline.from_pretrained(M / 'sd15', variant='fp16', torch_dtype=DT, safety_checker=None,
                                               image_encoder=encoder, requires_safety_checker=False).to('cuda')
base.scheduler = DPMSolverMultistepScheduler.from_config(base.scheduler.config, use_karras_sigmas=True, algorithm_type='dpmsolver++')
parts = dict(base.components)
wh = dict(width=SIZE[0], height=SIZE[1], num_inference_steps=25)

go(base, 'text', lambda g: wh)
i2i = StableDiffusionImg2ImgPipeline(**parts, requires_safety_checker=False)
for kind in ('ref', 'clay'):
    for strength in (0.5, 0.7, 0.85):
        # 實際執行步數 = num_inference_steps × strength，這裡補成每種強度都跑 25 步
        steps = round(25 / strength)
        go(i2i, f'i2i-{kind}-{strength}', lambda g: dict(image=picture(g, kind), strength=strength, num_inference_steps=steps))
net = ControlNetModel.from_single_file(CN, torch_dtype=DT).to('cuda')
control = StableDiffusionControlNetPipeline(**parts, controlnet=net, requires_safety_checker=False)
go(control, 'openpose', lambda g: dict(image=picture(g, 'skel'), **wh))
base.load_ip_adapter(str(M), subfolder='', weight_name='ipplus.safetensors', image_encoder_folder=None, local_files_only=True)
base.set_ip_adapter_scale(0.8)
for kind in ('ref', 'clay'):
    go(base, f'ipa-{kind}', lambda g: dict(ip_adapter_image=picture(g, kind), **wh))
print('ALL-DONE')
