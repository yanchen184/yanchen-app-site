"""四個開源 AI 文字偵測器，全部用 CPU 跑，輸出每段文字的「AI 機率」。
用法：python detect.py desklib|hc3_en|openai_2019|hc3_zh 1|2   （1＝真實摘要組，2＝空話稿組）"""
import os; os.environ["CUDA_VISIBLE_DEVICES"]="-1"
import json, glob, pathlib, sys, torch, torch.nn as nn
from huggingface_hub import snapshot_download
from transformers import AutoTokenizer, AutoModel, AutoConfig, AutoModelForSequenceClassification
torch.set_num_threads(6)
L=lambda n: json.load(open(f"data/{n}",encoding="utf-8"))
T={}
SET=sys.argv[2]
if SET=="1":
    for h in L("human.json"): T[f"{h['id']}|en|human"]=h["human"]
    for k,v in L("drafts.json").items(): T[f"{k}|draft"]=v["text"]
    for k,v in L("rewrites.json").items(): T[k]=v["text"]
else:
    for k,v in L("hype.json").items(): T[f"{k}|hype"]=v["text"]
    for k,v in L("rewrites2.json").items():
        if k.endswith("|sonnet"): T[k]=v["text"]
class Desklib(nn.Module):
    def __init__(s, path):
        super().__init__(); from safetensors.torch import load_file
        s.model=AutoModel.from_config(AutoConfig.from_pretrained(path)); s.classifier=nn.Linear(s.model.config.hidden_size,1)
        print(s.load_state_dict(load_file(glob.glob(path+"/*.safetensors")[0]), strict=False))
    def forward(s, input_ids, attention_mask, **_):
        h=s.model(input_ids,attention_mask=attention_mask)[0]; m=attention_mask.unsqueeze(-1).float()
        return torch.sigmoid(s.classifier((h*m).sum(1)/m.sum(1))).squeeze(-1)
snap=lambda r: snapshot_download(r)
out={}
def go(name, repo, lang, ai_idx=None):
    p=snap(repo); tok=AutoTokenizer.from_pretrained(p)
    m=(Desklib(p) if ai_idx is None else AutoModelForSequenceClassification.from_pretrained(p)).eval()
    if ai_idx is not None: print(name, m.config.id2label)
    ks=[k for k in T if f"|{lang}|" in k]
    for i in range(0,len(ks),16):
        b=tok([T[k] for k in ks[i:i+16]],return_tensors="pt",padding=True,truncation=True,max_length=512)
        with torch.no_grad(): s=m(**b) if ai_idx is None else m(**b).logits.softmax(-1)[:,ai_idx]
        for k,x in zip(ks[i:i+16],s.tolist()): out.setdefault(k,{})[name]=round(x,4)
A={"desklib":("desklib/ai-text-detector-v1.01","en",None),"hc3_en":("Hello-SimpleAI/chatgpt-detector-roberta","en",1),"openai_2019":("openai-community/roberta-base-openai-detector","en",0),"hc3_zh":("Hello-SimpleAI/chatgpt-detector-roberta-chinese","zh",1)}
W=sys.argv[1]; go(W,*A[W])
json.dump(out,open(f"data/detect{'' if SET=='1' else '2'}_{W}.json","w",encoding="utf-8"),indent=1)
import statistics as st
for d,l in ((W,A[W][1]),):
    for c in ("human","draft","hype","A_skill","B_naive","C_nofact","D_rules"):
        v=[out[k][d] for k in out if f"|{l}|{c}" in k]
        if v: print(d,c,"中位數",round(st.median(v),3),">=0.5:",sum(x>=.5 for x in v),"/",len(v))
