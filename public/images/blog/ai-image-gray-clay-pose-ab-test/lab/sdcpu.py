"""CPU 上的 SD1.5／InstructPix2Pix 共用載入器"""
import os; os.environ['USE_TF']='0'; os.environ['CUDA_VISIBLE_DEVICES']='-1'
import torch, time, sys; from pathlib import Path; from PIL import Image
torch.set_num_threads(14); M=Path('models'); DT=torch.float32
def seed(s): return torch.Generator('cpu').manual_seed(s)
