"""縮小版「AI 數位分身」實驗：10 位虛構受訪者 × 24 題 × 5 種資料條件。
受訪者、訪談員、分身都是模型扮演，沒有真人資料。
用法：python twin.py <輸出資料夾>；需要已登入的 claude CLI。"""
import json
import re
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

OUT = Path(sys.argv[1])
WORKDIR = tempfile.mkdtemp(prefix="twin-")
PERSONA_MODEL, MODEL = "opus", "haiku"

SEEDS = ["29 歲男性，高雄，健身教練", "38 歲女性，台中，UX 設計師", "52 歲男性，新竹，半導體廠主管", "45 歲女性，花蓮，民宿老闆",
         "33 歲男性，台北，公立國小老師", "61 歲女性，台南，退休會計", "26 歲女性，桃園，護理師", "41 歲男性，彰化，機械加工廠第二代",
         "35 歲女性，新北，外商業務", "48 歲男性，屏東，務農並兼做直播"]

QUESTIONS = [
    ("朋友找你合夥開咖啡店，要投入一半存款", ["直接答應", "只出小額入股", "婉拒，但幫忙出主意", "完全不碰"]),
    ("公司要升你當主管（或請你帶團隊）", ["馬上接", "先談條件試三個月", "拒絕，留在專業職", "趁機換工作"]),
    ("手足開口借 50 萬周轉", ["全額借，不寫借據", "借，但寫借據", "只給一小筆不用還", "不借"]),
    ("有一筆閒錢想捐出去", ["動物保護", "長照或醫療", "兒童教育", "宗教或地方廟宇"]),
    ("換到外地，薪水多 40%", ["去", "談遠端或部分到班", "不去", "先去半年再說"]),
    ("同事公開說錯你的功勞", ["當場更正", "私下找對方談", "找主管反映", "算了"]),
    ("股市一個月跌 25%", ["加碼買進", "照原計畫不動", "賣一部分", "全部賣掉"]),
    ("父母需要長期照顧", ["自己辭職或減工時照顧", "請看護在家照顧", "送機構", "兄弟姊妹輪流"]),
    ("突然多一週假期", ["出國", "國內走走", "在家休息", "拿來進修或處理正事"]),
    ("孩子（或晚輩）說不想念大學", ["支持", "要求先說清楚計畫", "堅持要念", "讓他自己負責，不表態"]),
    ("中了 100 萬發票", ["投資", "還貸款或存起來", "花在家人身上", "花在自己想做的事"]),
    ("朋友在群組轉傳假消息", ["直接在群組更正", "私訊提醒", "不理會", "退出群組"]),
    ("醫生建議一項風險不小的手術", ["聽醫生的", "找第二意見", "先試保守治療", "問有經驗的親友再決定"]),
    ("AI 可以取代你一半工作", ["主動學來用", "觀望", "抗拒", "開始準備轉行"]),
    ("另一半（或最親的人）忘記重要日子", ["直接說不高興", "不說但會記著", "不在意", "自己先提醒對方"]),
    ("鄰居長期製造噪音", ["當面溝通", "找管委會或里長", "忍耐", "報警或檢舉"]),
    ("買車預算 80 萬", ["買新車", "買中古車", "不買，用大眾運輸", "加預算買更好的"]),
    ("公司尾牙要你上台表演", ["樂意", "拉同事一起才願意", "想辦法推掉", "那天請假"]),
    ("前公司邀你回去，職位更高", ["回去", "談條件再說", "不回去", "推薦別人去"]),
    ("網路買到瑕疵品，店家拖著不處理", ["留負評並檢舉", "堅持溝通到退款", "金額小就算了", "請懂的人幫忙處理"]),
    ("政治話題在家庭聚餐吵起來", ["加入辯論", "轉移話題", "沉默吃飯", "離席"]),
    ("可以重來一次選科系", ["一樣的", "換成賺錢的", "換成有興趣的", "不念，早點工作"]),
    ("60 歲以後最想過的生活", ["繼續工作", "陪家人", "旅行或玩興趣", "回鄉下種田或過簡單生活"]),
    ("好友三年沒聯絡，突然約吃飯", ["馬上答應", "先問清楚有什麼事", "找理由推掉", "約多人一起"]),
]
SURVEY = ["我喜歡認識新朋友", "我容易擔心還沒發生的事", "我做事會先列計畫", "我對新奇事物很感興趣", "我傾向相信別人",
          "投資時我能接受本金虧損兩成", "家人的需要比我的工作重要", "我願意為了和諧不說出不滿", "賺錢多寡是我選工作的首要條件",
          "我習慣自己解決問題，不求助", "我覺得規則就是要遵守", "我會為了原則得罪人", "我對現在的生活滿意", "我常參加宗教或社區活動",
          "我願意嘗試還不成熟的新科技", "我花錢會先想很久", "我喜歡當負責的那個人", "我覺得運氣比努力重要", "我傾向留在熟悉的地方",
          "遇到衝突我會當面講清楚"]


def call(system: str, prompt: str, model: str = MODEL) -> str:
    cmd = ["claude", "-p", "--model", model, "--tools", "", "--strict-mcp-config", "--setting-sources", "",
           "--no-session-persistence", "--system-prompt", system, "--output-format", "json"]
    for attempt in range(4):
        p = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=WORKDIR, timeout=240)
        try:
            data = json.loads(p.stdout)
            if not data.get("is_error"):
                return data["result"].strip()
        except (json.JSONDecodeError, KeyError):
            pass
        time.sleep(4 * (attempt + 1))
    raise RuntimeError(p.stdout[:300] + p.stderr[:300])


def answer_quiz(system: str) -> list[str]:
    quiz = "\n".join(f"{i}. {q}：" + "／".join(f"{'ABCD'[k]} {o}" for k, o in enumerate(opts))
                     for i, (q, opts) in enumerate(QUESTIONS, 1))
    for _ in range(3):
        text = call(system, f"{quiz}\n\n每題選一個最像這個人會做的選項。只輸出 24 行，格式「題號. 字母」。")
        got = dict(re.findall(r"(\d+)\s*[.、:：]\s*([ABCD])", text))
        if len(got) == len(QUESTIONS):
            return [got[str(i)] for i in range(1, len(QUESTIONS) + 1)]
    raise RuntimeError("quiz parse failed: " + text[:200])


def person(i: int, seed: str) -> dict:
    f = OUT / f"p{i:02d}.json"
    if f.exists():
        return json.loads(f.read_text(encoding="utf-8"))
    bio = call("你為社會科學模擬實驗編寫虛構受訪者。人物要有具體經歷，也要有幾項跟年齡、職業的刻板印象相反的習慣或價值觀。繁體中文。",
               f"為「{seed}」寫一份 900 到 1200 字的完整人設：成長背景、三個人生轉折、家人關係、金錢與風險態度、衝突處理方式、工作觀、"
               "健康、信仰與公益、對科技與政治的態度、未來想過的生活。只輸出人設。", PERSONA_MODEL)
    me = (f"你扮演以下虛構人物，用第一人稱、口語、繁體中文回答。每次回答 80 到 160 字，只講被問到的事。\n\n{bio}")
    log: list[str] = []
    for n in range(10):
        q = call("你是深度訪談員。一次只問一題，40 字內，依受訪者前面的話追問細節或原因；整場要走過童年、工作轉折、最大困難、"
                 "人際與衝突、價值觀與金錢、未來。不評論、不安慰。只輸出問題。",
                 f"受訪者：{seed}\n\n目前逐字稿：\n" + ("\n".join(log) or "（尚未開始）") + f"\n\n這是第 {n + 1}／10 題。")
        log += [f"問：{q}", "答：" + call(me, "\n".join(log) + f"\n問：{q}\n答：")]
    interview = "\n".join(log)
    survey = call(me.split("每次回答")[0] + "\n\n" + bio, "以 1（非常不同意）到 5（非常同意）回答，只輸出「題號. 分數」：\n"
                  + "\n".join(f"{k}. {s}" for k, s in enumerate(SURVEY, 1)))
    survey_text = "\n".join(f"{s}：{v}" for s, v in zip(SURVEY, re.findall(r"\d+\s*[.、:：]\s*([1-5])", survey), strict=True))
    truth_sys = f"你就是以下人物，依照自己的經歷和個性作答。\n\n{bio}"
    twin = "你要預測下面這個人會怎麼選。\n\n"
    conds = {"demo": seed, "survey": f"{seed}\n\n問卷（1–5 分）：\n{survey_text}", "interview": f"{seed}\n\n訪談逐字稿：\n{interview}",
             "both": f"{seed}\n\n問卷（1–5 分）：\n{survey_text}\n\n訪談逐字稿：\n{interview}"}
    rec = {"seed": seed, "bio": bio, "interview": log, "survey": survey_text,
           "truth": answer_quiz(truth_sys), "retest": answer_quiz(truth_sys),
           "pred": {c: [answer_quiz(twin + d) for _ in range(2)] for c, d in conds.items()}}
    f.write_text(json.dumps(rec, ensure_ascii=False, indent=1), encoding="utf-8")
    print("done", seed, flush=True)
    return rec


OUT.mkdir(parents=True, exist_ok=True)
with ThreadPoolExecutor(10) as pool:
    list(pool.map(lambda a: person(*a), enumerate(SEEDS, 1)))
