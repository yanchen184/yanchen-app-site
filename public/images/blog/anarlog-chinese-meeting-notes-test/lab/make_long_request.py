"""把 93 秒會議的逐字稿放在開頭或結尾，其餘用其他議題（合計約 25 分鐘）補滿，做成長會議請求。"""
import json,copy
r=json.load(open('req_gpu.json',encoding='utf8')); u=r['messages'][1]['content']
head,tr=u.split('# Transcript',1); core=tr.strip()
T=["教育訓練的教室","辦公室搬遷","年度健康檢查","客服工單","新人報到","廠商合約","會員問卷","行銷素材","發票格式","備品採購","門市巡檢","簡訊模板"]
P=["{t}這一項目前進度正常，負責的同仁上週交了第{n}版清單，內容我看過，格式一致，只剩幾個欄位要補。",
"我補充{t}的狀況，現場回報有{n}件，大部分是小問題，已經分類好放在共用資料夾，大家有空再看。",
"{t}的費用還在跟對方確認，報價單有{n}個項目，等對方回覆之後我再整理一份比較表給大家參考。",
"關於{t}，上次有人提到流程太長，我把步驟從{n}步列出來，先收集意見，今天不做結論。",
"{t}的文件我放在內部網站，目前有{n}個人看過，有意見直接留言就好，不用另外開會。"]
fill=["You: "+p.format(t=t,n=3+(i*5+j*7)%29) for j,p in enumerate(P) for i,t in enumerate(T)]
k=lambda n:(fill*9)[:n]
for name,n in (('long',200),):
    pad='\n'.join(k(n)); print(name,'chars',len(core),len(pad))
    for pos,t in (('front',core+'\n'+pad),('end',pad+'\n'+core)):
        q=copy.deepcopy(r); q['messages'][1]['content']=head+'# Transcript\n\n\n'+t+'\n'; json.dump(q,open(f'req_long_{pos}.json','w',encoding='utf8'),ensure_ascii=False)
