"""同一段角色文字 × 三種條件 × 10 個 seed，SD1.5 + LCM-LoRA + IP-Adapter，全程 CPU。
models/ 內要有：sd15（diffusers 格式）、lcm15.safetensors、ipface.safetensors（ip-adapter-plus-face_sd15）、ipa/models/image_encoder。
ref_sheet.png 是設定表，ref_face.png 是裁下的正面臉。"""
import os; os.environ['USE_TF']='0'; os.environ['CUDA_VISIBLE_DEVICES']='-1'
import torch, time, sys; from pathlib import Path; from PIL import Image
torch.set_num_threads(14); M=Path('models'); DT=torch.float32
def seed(s): return torch.Generator('cpu').manual_seed(s)
from diffusers import StableDiffusionPipeline as P, LCMScheduler; from transformers import CLIPVisionModelWithProjection as V
enc=V.from_pretrained(M/'ipa/models/image_encoder',torch_dtype=DT)
p=P.from_pretrained(M/'sd15',variant='fp16',torch_dtype=DT,safety_checker=None,image_encoder=enc); p.load_lora_weights(str(M),weight_name='lcm15.safetensors',adapter_name='lcm'); p.fuse_lora(); p.unload_lora_weights()
p.scheduler=LCMScheduler.from_config(p.scheduler.config); p.set_progress_bar_config(disable=True); Path('out').mkdir(exist_ok=True)
CH="photo of a 28 year old Taiwanese woman, oval face, almond-shaped dark brown eyes, straight black chin-length bob hair with blunt bangs, mustard-yellow hooded raincoat, white t-shirt, small round silver pendant necklace"
SC="upper body, eating noodles at a Taipei night market, warm neon lights, sharp focus"
G=dict(num_inference_steps=7,guidance_scale=1.6,negative_prompt="deformed, blurry, extra fingers, cartoon",width=512,height=640)
def go(tag,**k):
    for s in range(1,11):
        f=Path(f'out/{tag}__{s}.png')
        if f.exists(): continue
        t=time.time(); p(f"{CH}, {SC}",generator=seed(s),**G,**k).images[0].save(f); print(f,round(time.time()-t),flush=True)
go('text')
p.load_ip_adapter(str(M),subfolder='',weight_name='ipface.safetensors',image_encoder_folder=None, local_files_only=True); p.set_ip_adapter_scale(.7)
go('sheet',ip_adapter_image=Image.open('ref_sheet.png').convert('RGB')); go('face',ip_adapter_image=Image.open('ref_face.png').convert('RGB'))
