"""盲測判分。用法：python judge.py <評審模型> <同時數>。截圖換成亂數檔名，評審只看得到效果的定義，看不到說法、模型與輪次。"""
import json,random,re,shutil,subprocess,sys,hashlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
H=Path(__file__).parent; model,N=sys.argv[1],int(sys.argv[2]); short=model.split('-')[1]; CL=shutil.which('claude')
R={
'waves':('畫面從「訂單摘要」換到「付款完成」的轉場',{'front':'有一道波前（弧形、圓形或帶狀的邊緣）從某處擴散，掃過卡片，而且至少一格看得到波前停在半路','bend':'波經過的地方，卡片原本的文字或內容本身出現扭曲、折射、拉伸或色散；只是被一塊顏色或新畫面蓋過去不算'}),
'beam':('送出後「處理中」的輸入框',{'edge':'處理中時，輸入框或外框的邊緣有一段明顯比其他邊更亮或有顏色的光；整圈均勻變色不算','travel':'那段光在不同格之間沿著邊框移動到不同位置'}),
'orbs':('按下開始後「思考中」的指示',{'dots':'有一顆由許多小點（至少十幾點）組成的球體或圓形；三個跳動的點、實心光球、轉圈線條都不算','move':'小點的位置或明暗在不同格之間有變化'}),
'gooey':('＋按鈕展開三個動作按鈕的過程',{'open':'三個動作按鈕從＋按鈕附近展開','goo':'至少一格看得到圓形之間像液體一樣相連：有頸部、黏連或融合成一塊；單純重疊的圓不算'}),
'metal':('「升級 Pro」按鈕',{'metal':'按鈕或按鈕邊緣有金屬質感：銀、金或鉻色的多段明暗反光；單一顏色的漸層不算','flow':'反光在不同格之間移動或變形'}),
'image':('按下產生後的圖片區',{'mosaic':'產生中時，圖片區鋪滿一格一格的方塊或像素馬賽克','alive':'方塊的明暗或顏色在產生中的不同格之間有變化','resolve':'至少一格看得到馬賽克與真實圖片之間的過渡狀態（部分方塊、模糊或粗像素的圖片）'}),
}
(H/'judge').mkdir(exist_ok=True); (H/'blind').mkdir(exist_ok=True)
def one(id):
    out=H/'judge'/f'{short}-{id}.json'
    if out.exists(): return
    e=id.split('-')[1]; what,c=R[e]; k=hashlib.sha1((short+id+'salt7').encode()).hexdigest()[:10]; f=H/'blind'/f'{k}.jpg'; shutil.copy(H/'shots'/f'{id}.jpg',f)
    q=f'用 Read 看這張圖：{f.as_posix()}\n這是一個網頁操作過程的 12 格截圖：上半是整頁，下半是同樣 12 格放大有變化的區域，左上角是秒數。\n要看的是：{what}。\n逐項判斷，只根據圖上看得到的：\n'+'\n'.join(f'- {a}：{b}' for a,b in c.items())+'\n只輸出一行 JSON，鍵為 '+'、'.join(c)+'（true/false）與 note（20 字內描述你看到什麼）。'
    for _ in range(3):
        try:
            p=subprocess.run([CL,'-p','--model',model,'--safe-mode','--tools','Read','--allowedTools','Read','--no-session-persistence','--system-prompt','你是嚴格的畫面檢查員，只回報看得到的東西。','--output-format','json'],input=q,capture_output=True,text=True,encoding='utf-8',timeout=200,cwd=H/'blind')
            j=json.loads(re.findall(r'\{[^{}]*\}',json.loads(p.stdout)['result'],re.S)[-1]); assert all(isinstance(j[a],bool) for a in c)
            out.write_text(json.dumps(j,ensure_ascii=False),encoding='utf-8'); print('ok',id,[j[a] for a in c],flush=True); return
        except Exception as x: err=repr(x)[:150]
    print('FAIL',id,err,flush=True)
ids=[f.stem for f in (H/'shots').glob('*.jpg') if not f.stem.endswith(('-rm','-poster')) and (H/'measure'/f'{f.stem}.json').exists()]; random.Random(7).shuffle(ids)
with ThreadPoolExecutor(N) as ex: list(ex.map(one,ids))
