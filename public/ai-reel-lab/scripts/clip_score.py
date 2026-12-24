"""Zero-shot style classification with CLIP ViT-B/32, an independent second opinion that never saw the prompt.
Usage: python clip_score.py <styles.json> <out.json> <clip.mp4>=<true style> [...]"""
import json, sys
from pathlib import Path
import cv2, torch
from transformers import CLIPModel, CLIPProcessor
name="openai/clip-vit-base-patch32"; model=CLIPModel.from_pretrained(name).eval(); proc=CLIPProcessor.from_pretrained(name)
styles=json.loads(Path(sys.argv[1]).read_text("utf-8"))["styles"]; keys=list(styles); rows=[]
text=proc(text=[v[:200] for v in styles.values()],return_tensors="pt",padding=True,truncation=True)
for arg in sys.argv[3:]:
    path,true=arg.rsplit("=",1); cap=cv2.VideoCapture(path); frames=[]
    while (r:=cap.read())[0]: frames.append(cv2.cvtColor(r[1],cv2.COLOR_BGR2RGB))
    imgs=[frames[i] for i in (0,len(frames)//2,-1)]
    with torch.no_grad(): p=model(**text,**proc(images=imgs,return_tensors="pt")).logits_per_image.softmax(-1).mean(0)
    rows.append(dict(clip=Path(path).stem,true=true,style=keys[int(p.argmax())],p_true=round(float(p[keys.index(true)]),3),hit=keys[int(p.argmax())]==true))
Path(sys.argv[2]).write_text(json.dumps(rows,indent=1)); print("CLIP hits",sum(r["hit"] for r in rows),"/",len(rows))
