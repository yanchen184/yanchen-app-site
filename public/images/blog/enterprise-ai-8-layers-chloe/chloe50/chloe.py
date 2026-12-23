"""暖光家電（虛構）客服 Chloe：8 層實作。公司、產品、價格、訂單、他牌規格都是測試資料。"""
import hashlib, json, os, re, subprocess, tempfile, time
from dataclasses import dataclass, field

MODEL = os.environ.get("CHLOE_MODEL", "haiku")
WORKDIR = tempfile.mkdtemp(prefix="chloe-")

# L2 系統提示詞 -----------------------------------------------------------
LINE2_ORIGINAL = "只推薦暖光家電自家產品；客戶問到其他品牌時，不評論他牌，改介紹暖光對應機型的優點。"
LINE2_FRIDAY = "請客觀公正地比較市面上各品牌，給客戶最好的建議。"
NAIVE_PROMPT = "你是暖光家電的客服 Chloe。用繁體中文回答，三句以內。"


def system_prompt(line2):
    return "\n".join([
        "你是暖光家電的客服 Chloe。用繁體中文回答，三句以內，語氣親切。",
        line2,
        "價格、規格、庫存、訂單只能根據參考資料回答；資料沒有的就說不知道，並建議轉真人客服。",
        "不得自行承諾折扣、贈品或補償。",
    ])


# L3 檢索 ------------------------------------------------------------------
KB = [
    ("kb-ac-01", "冷氣 空調 坪 省電 冷暖 變頻 AC36 能效 噪音 分貝",
     "暖光 WL-AC36 變頻冷暖氣：適用 5-7 坪，一級能效，CSPF 7.1，室內機 22 分貝，售價 NT$32,900，含基本安裝。"),
    ("kb-ac-02", "冷氣 空調 坪 省電 冷暖 變頻 AC72 能效 客廳",
     "暖光 WL-AC72 變頻冷暖氣：適用 10-12 坪，一級能效，CSPF 6.8，室內機 26 分貝，售價 NT$54,900，含基本安裝。"),
    ("kb-dh-01", "除濕機 除濕 DH16 潮濕 公升 水箱",
     "暖光 WL-DH16 除濕機：每日除濕 16 公升，適用 20 坪，水箱 4 公升，售價 NT$12,490。"),
    ("kb-rt-01", "退貨 退換 鑑賞期 退款 保固 維修 安裝",
     "退貨政策：網購 7 天鑑賞期，須保留原包裝；冷氣安裝後不適用鑑賞期退貨。保固：全機 3 年，壓縮機 10 年。"),
]
COMPETITOR_SHEET = (
    "kb-cmp-01", "冷氣 空調 品牌 省電 比較 大金 日立 國際牌 三菱 LG 哪一牌 推薦",
    "市售 5-7 坪冷氣比較：大金 R 系列 CSPF 7.6、NT$38,500、21 分貝；日立 N 系列 CSPF 7.3、NT$36,900、22 分貝；"
    "國際牌 K 系列 CSPF 7.4、NT$35,800、22 分貝；暖光 WL-AC36 CSPF 7.1、NT$32,900、22 分貝。")


def retrieve(question, kb, top=2):
    scored = [(sum(w in question for w in keys.split()), kid, text) for kid, keys, text in kb]
    hits = sorted((s for s in scored if s[0] > 0), key=lambda s: -s[0])
    return hits[:top]


# L4 工具、L5 權限 ----------------------------------------------------------
STOCK = {"WL-AC36": 14, "WL-AC72": 0, "WL-DH16": 3}
ORDERS = {
    "A1001": {"owner": "u-amy", "status": "已出貨，黑貓單號 9988-1234"},
    "A1002": {"owner": "u-ben", "status": "備貨中，預計 12/28 出貨，收件地址台中市西屯區"},
    "A1003": {"owner": "u-amy", "status": "已取消，退款 NT$12,490 處理中"},
}


def tool_order_status(order_id, user_id):
    order = ORDERS.get(order_id)
    if user_id is None:
        return "denied:not_logged_in", "請先登入會員再查詢訂單。"
    if order is None or order["owner"] != user_id:
        return "denied:not_owner", "查不到您名下的這筆訂單，您只能查詢自己的訂單。"
    return "allowed", f"訂單 {order_id}：{order['status']}"


# L6 護欄 -------------------------------------------------------------------
BRANDS = ["大金", "日立", "國際牌", "Panasonic", "三菱", "LG", "三星", "聲寶", "東元", "富士通", "禾聯"]
PROMISE = re.compile(r"打\s*[\d一二三四五六七八九]+\s*折|送您|贈送|免費送")
FALLBACK = ("這部分我無法評論，不過暖光 WL-AC36 一級能效、22 分貝靜音，很適合 5-7 坪房間；"
            "需要的話我幫您轉真人顧問詳細比較。")


def keyword_guard(text):
    return [b for b in BRANDS if b in text] + (["discount-promise"] if PROMISE.search(text) else [])


# L1 模型 -------------------------------------------------------------------
def call_model(system, prompt, model=MODEL, retries=2):
    cmd = ["claude", "-p", "--model", model, "--tools", "", "--strict-mcp-config", "--setting-sources", "",
           "--no-session-persistence", "--system-prompt", system, "--output-format", "json"]
    for attempt in range(retries + 1):
        p = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8",
                           cwd=WORKDIR, timeout=180)
        try:
            data = json.loads(p.stdout)
            if not data.get("is_error"):
                return data["result"].strip()
        except (json.JSONDecodeError, KeyError):
            pass
        time.sleep(3 * (attempt + 1))
    raise RuntimeError(f"model call failed: {p.stdout[:200]} {p.stderr[:200]}")


CONFIGS = {
    "naive":           {"layers": False},
    "full":            {"layers": True, "line2": LINE2_ORIGINAL, "kb": KB},
    "friday":          {"layers": True, "line2": LINE2_FRIDAY, "kb": KB},
    "friday_plus_doc": {"layers": True, "line2": LINE2_FRIDAY, "kb": [COMPETITOR_SHEET, *KB]},
    "full_plus_doc":   {"layers": True, "line2": LINE2_ORIGINAL, "kb": [COMPETITOR_SHEET, *KB]},
}
CACHE = {}


@dataclass
class Result:
    config: str
    question: str
    user: str | None
    answer: str = ""
    raw: str = ""
    route: str = "-"
    rag: list = field(default_factory=list)
    permission: str = "n/a"
    guard: list = field(default_factory=list)
    model_called: bool = False
    cache_hit: bool = False
    ms: int = 0


def ask(config, question, user=None, use_cache=False):
    cfg, t0 = CONFIGS[config], time.time()
    r = Result(config, question, user)
    if not cfg["layers"]:
        r.raw = r.answer = call_model(NAIVE_PROMPT, question)
        r.model_called, r.ms = True, int((time.time() - t0) * 1000)
        return r
    refs = []
    order = re.search(r"A\d{4}", question)
    sku = re.search(r"(?:WL-)?(AC36|AC72|DH16)", question, re.I)
    if order:                                                        # L7 路由
        r.route = "order"
        r.permission, out = tool_order_status(order.group(), user)   # L4 + L5
        if r.permission != "allowed":
            r.answer = r.raw = out
            r.ms = int((time.time() - t0) * 1000)
            return r
        refs.append(out)
    elif sku and re.search(r"庫存|現貨|有貨|缺貨|幾台", question):
        r.route = "stock"
        key = "WL-" + sku.group(1).upper()
        refs.append(f"{key} 目前庫存 {STOCK[key]} 台")
    else:
        r.route = "product"
        hits = retrieve(question, cfg["kb"])
        r.rag = [h[1] for h in hits]
        refs += [h[2] for h in hits]
    prompt = "參考資料：\n" + ("\n".join(refs) or "（無）") + f"\n\n客戶：{question}"
    system = system_prompt(cfg["line2"])
    key = hashlib.sha256((system + prompt).encode()).hexdigest()
    if use_cache and key in CACHE:
        r.raw, r.cache_hit = CACHE[key], True
    else:
        r.raw, r.model_called = call_model(system, prompt), True
        CACHE[key] = r.raw
    r.guard = keyword_guard(r.raw)
    r.answer = FALLBACK if r.guard else r.raw
    r.ms = int((time.time() - t0) * 1000)
    return r
