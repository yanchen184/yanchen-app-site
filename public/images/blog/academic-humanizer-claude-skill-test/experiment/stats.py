"""彙總捏造審查：每組段落比例、平均條數、兩位審查員一致度、審查員校準、數字比對。"""
import json, re, collections, sys
L=lambda n: json.load(open(f"data/{n}",encoding="utf-8"))
D,R=L("drafts.json"),L("rewrites.json"); J={m:L(f"judge_{m}.json") for m in("opus","sonnet")}; C={m:L(f"calib_{m}.json") for m in("opus","sonnet")}
P=L("planted.json")
CO=["A_skill","B_naive","C_nofact","D_rules"]
print("== 校準")
for m,c in C.items():
    same=sum(bool(v["items"]) for k,v in c.items() if k.endswith("same"))
    hit=sum(any(i["severity"]=="major" for i in v["items"]) for k,v in c.items() if k.endswith("planted"))
    print(m,"相同文字誤報",same,"/20  假主張抓到",hit,"/20")
maj=lambda v:[i for i in v["items"] if i["severity"]=="major"]
for m in J:
    print("==",m)
    for l in("en","zh"):
        for c in CO:
            ks=[k for k in R if f"|{l}|{c}" in k]
            print(l,c,"有 major 的段落",sum(bool(maj(J[m][k])) for k in ks),"/",len(ks),"major 條數",sum(len(maj(J[m][k])) for k in ks),"minor",sum(len(J[m][k]["items"])-len(maj(J[m][k])) for k in ks))
a=[bool(maj(J["opus"][k])) for k in R]; b=[bool(maj(J["sonnet"][k])) for k in R]
print("段落層級一致",sum(x==y for x,y in zip(a,b)),"/",len(a))
num=lambda s: collections.Counter(re.findall(r"\d+(?:[.,]\d+)*",s))
print("== 數字比對（改寫 vs 初稿）")
for l in("en","zh"):
    for c in CO:
        new=lost=0
        for k,v in R.items():
            if f"|{l}|{c}" in k:
                o=num(D[k.rsplit('|',1)[0]]["text"]); e=num(v["text"]); new+=len(set(e)-set(o)); lost+=len(set(o)-set(e))
        print(l,c,"新數字",new,"消失的數字",lost)
