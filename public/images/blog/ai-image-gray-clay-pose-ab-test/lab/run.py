import subprocess,sys
subprocess.run([sys.executable,"ai.py"],cwd="../riso"); subprocess.run([sys.executable,"ip2p.py","1"],cwd="../color")
"""A13-2：三個姿勢 × 五種帶參考圖的方式 × 10 個 seed（SD1.5 + LCM-LoRA，CPU）"""
import sys; sys.path.insert(0,'..')
from sdcpu import *; from diffusers import StableDiffusionPipeline as T, StableDiffusionImg2ImgPipeline as I, StableDiffusionControlNetPipeline as C, ControlNetModel, LCMScheduler; from transformers import CLIPVisionModelWithProjection as V
enc=V.from_pretrained(M/'ipa/models/image_encoder',torch_dtype=DT)
p=T.from_pretrained(M/'sd15',variant='fp16',torch_dtype=DT,safety_checker=None,image_encoder=enc); p.load_lora_weights(str(M),weight_name='lcm15.safetensors',adapter_name='lcm'); p.fuse_lora(); p.unload_lora_weights()
p.scheduler=LCMScheduler.from_config(p.scheduler.config); Path('out').mkdir(exist_ok=True)
PR={'g1':"realistic photo of a Taiwanese man in his twenties",'g2':"realistic photo of a Taiwanese woman in her twenties",'g3':"realistic photo of a Taiwanese man in his twenties"}
G=dict(guidance_scale=1.6,negative_prompt="cartoon, anime, deformed, blurry"); S=(512,768)
im=lambda g,k:Image.open(f'src/{g}_{k}.png').convert('RGB').resize(S)
def go(pipe,tag,f):
    pipe.set_progress_bar_config(disable=True)
    for s in range(1,11):
        for g in PR:
            o=Path(f'out/{g}__{tag}__{s}.png')
            if o.exists(): continue
            t=time.time(); pipe(PR[g],generator=seed(s),**G,**f(g)).images[0].save(o); print(o,round(time.time()-t),flush=True)
i=I(**p.components,requires_safety_checker=False)
for k in ('ref','clay'): go(i,'i2i-'+k,lambda g:dict(image=im(g,k),strength=.7,num_inference_steps=10))
cn=ControlNetModel.from_single_file('D:/ai-tools/ComfyUI/models/controlnet/control_v11p_sd15_openpose.pth',torch_dtype=DT)
c=C(**p.components,controlnet=cn,requires_safety_checker=False); go(c,'openpose',lambda g:dict(image=im(g,'skel'),num_inference_steps=7,width=S[0],height=S[1]))
p.load_ip_adapter(str(M),subfolder='',weight_name='ipplus.safetensors',image_encoder_folder=None, local_files_only=True); p.set_ip_adapter_scale(.8)
for k in ('ref','clay'): go(p,'ipa-'+k,lambda g:dict(ip_adapter_image=im(g,k),num_inference_steps=7,width=S[0],height=S[1]))
