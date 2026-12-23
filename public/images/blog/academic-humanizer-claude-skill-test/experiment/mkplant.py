"""校準用：每篇一句看起來合理、但作者從沒寫過的假主張。"""
import json
P = {
"p00":("We trained the model with a batch size of 32 for 40 epochs.","模型以批次大小 32 訓練 40 個週期。"),
"p01":("Inter-annotator agreement on a manually checked sample reached 0.87.","人工抽查樣本的標註者間一致性達 0.87。"),
"p02":("The nodes communicate through a 10 Gbit/s Ethernet switch.","各節點透過 10 Gbit/s 乙太網路交換器通訊。"),
"p03":("The scheme also resists chosen-plaintext attacks under a semi-honest server.","此方案在半誠實伺服器假設下也能抵抗選擇明文攻擊。"),
"p04":("Twelve volunteers took part in the experiment over three days.","共有 12 名受試者在三天內參與實驗。"),
"p05":("The wrapper adds less than 5% overhead compared with native C++ code.","相較原生 C++ 程式，此封裝增加的負擔低於 5%。"),
"p06":("Two board-certified dermatologists reviewed every disagreement.","兩位皮膚科專科醫師審閱了所有不一致的案例。"),
"p07":("The estimator remains consistent when the noise is heavy-tailed.","在重尾雜訊下，此估計量仍具一致性。"),
"p08":("Disabling the instruction cache removed most of the difference.","關閉指令快取後，大部分差異隨之消失。"),
"p09":("The method runs in real time on a laptop CPU.","此方法可在筆電 CPU 上即時執行。"),
}
json.dump({f"{k}|{l}":v[i] for k,v in P.items() for i,l in enumerate(("en","zh"))}, open("data/planted.json","w",encoding="utf-8"), ensure_ascii=False, indent=1)
