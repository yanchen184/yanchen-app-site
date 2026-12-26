"""把 9 支 detailed 成品打亂成 F1..F9，各輸出兩張每秒一格的拼圖（1-15 秒、16-30 秒），交給隔離的 Claude 評分。"""
import cv2, json, numpy as np, os, pathlib, random, shutil, subprocess, sys
RND = int(sys.argv[1]); OFF = {2: .15, 3: .9}[RND]
EXP = pathlib.Path('C:/Users/user/cinetic-lab/exp'); D = EXP / f'blind{RND}'; D.mkdir(exist_ok=True)
ids = [f'{a}-detailed-{i}' for a in 'NCH' for i in (1, 2, 3)]; random.Random(20261226 + RND).shuffle(ids)
(EXP / f'blind-map{RND}.json').write_text(json.dumps({f'F{i+1}': r for i, r in enumerate(ids)}, indent=1))
for i, r in enumerate(ids):
    c = cv2.VideoCapture(str(EXP / 'runs' / r / 'out.mp4')); fps = c.get(5); N = int(c.get(7)); fr = []
    for s in range(30):
        c.set(1, min(N - 1, round((s + OFF) * fps))); f = cv2.resize(c.read()[1], (800, 450), interpolation=cv2.INTER_AREA)
        cv2.putText(f, f'{s + OFF:.1f}s', (6, 444), 0, .6, (0, 0, 255), 2); fr.append(f)
    for k in (0, 15):
        cv2.imwrite(str(D / f'F{i+1}-{"a" if k == 0 else "b"}.jpg'), np.vstack([np.hstack(fr[j:j + 3]) for j in range(k, k + 15, 3)]), [1, 85])
P = '''這個資料夾有 9 支影片的截圖（F1 到 F9，每支兩張：a 是 0–15 秒、b 是 15–30 秒，每秒一格，格子左下角是秒數）。
9 支是同一份需求的不同成品，你不知道是誰做的。請用 Read 逐張看完全部 18 張，再評分。

需求：
1. 前 2 秒看得到收據和手機上的收據盒畫面。
2. 依序拍三張收據：早餐店 NT$85、加油站 NT$1,200、文具行 NT$315。
3. 每張拍完都變成帳本裡的一筆，店名和金額要對。
4. 三筆都進帳本後，總額顯示 NT$1,600。
5. 出現一句「月底不用再翻抽屜」。
6. 結尾出現「收據盒」和標語「拍一張，帳就記好」。
7. 文字沒有被其他東西蓋住，也沒有超出畫面（只算停住不動時的遮擋和裁切；淡入淡出、數字滾動、物件飛行途中的重疊都不算）。

另外給兩個 1–10 分：design（版面、配色、質感）、story（只看畫面就懂產品在做什麼、節奏不拖）。
瑕疵只寫看得到的事實，附秒數。把結果寫進 scores.json，格式：
{"F1": {"req": [true, true, true, true, true, true, true], "design": 7, "story": 7, "defects": ["12.6s：…"], "empty_seconds": ["幾乎空白的秒數"]}, ...}
並在 "ranking" 欄位給整體由好到差的 9 個編號。'''
env = {k: v for k, v in os.environ.items() if not k.startswith(('ORCA', 'CLAUDE'))}
o = subprocess.run([shutil.which('claude'), '-p', '--model', 'claude-opus-5-5', '--setting-sources', 'project', '--strict-mcp-config', '--dangerously-skip-permissions', '--output-format', 'json'],
                   cwd=D, env=env, input=P.encode('utf8'), capture_output=True)
(EXP / f'blind-result{RND}.json').write_bytes(o.stdout); r = json.loads(o.stdout); r = r[-1] if isinstance(r, list) else r
print(r.get('total_cost_usd'), (D / 'scores.json').exists())
