"""逐條查證「吳郭魚每小時重量加倍」What-if Reel 的字幕數字。

用法: python whatif_check.py
輸出: 每條字幕在畫面上出現期間的小時區間、依參考值算出的跨越時間、判定。
小時區間是從原片逐格讀左上角「第 N 小時」計數器得到的：起點取字幕淡入後第一格（約旁白開始後 0.6–0.9 秒），終點取旁白結束前 0.3 秒那格。
參考值與出處寫在 CLAIMS 的 source 欄（查詢日期 2026-12-23）。
"""
import math

START_KG = 1.0
# FishBase Oreochromis niloticus 的 Bayesian 長度—重量關係（全長 cm、重量 g）
LWR_A, LWR_B = 0.01778, 2.99
FISH_DENSITY = 1050.0  # kg/m^3，接近水
G, C = 6.674e-11, 2.998e8
M_SUN = 1.989e30
LENGTH_TOLERANCE = (0.8, 1.25)
EARLY_TOLERANCE_H = 0.1  # 跨越點與字幕整點差不到 0.1 小時視為同時

L0_M = (1000 / LWR_A) ** (1 / LWR_B) / 100  # 1 kg 吳郭魚的全長（公尺）

# (字幕出現時的小時, 字幕消失時的小時, 字幕, 種類, 參考值, 出處)
CLAIMS = [
    (3, 3, "超過吳郭魚紀錄 4.3 kg", "mass", 4.3, "FishBase 尼羅吳郭魚最大發表重量 4.3 kg"),
    (4, 4, "2 號 PE 線大多撐不住", "mass", 15.5, "Sunline 2 號 PE 線最大強力 15.5 kg"),
    (8, 8, "比東港第一鮪重", "mass", 190, "2026-04-08 東港第一鮪 190 kg（中央社）"),
    (9, 10, "超過龍膽石斑最大紀錄", "mass", 400, "FishBase 龍膽石斑最大發表重量 400 kg"),
    (15, 17, "比最大的鯨鯊重", "mass", 34_000, "FishBase 鯨鯊最大發表重量 34 t"),
    (18, 19, "比藍鯨重", "mass", 190_000, "金氏世界紀錄：1947 年南冰洋雌藍鯨 190 t"),
    (25, 27, "身長 86 公尺", "length_value", 86, "原片字幕"),
    (32, 40, "身長超過台北 101", "length", 508, "台北 101 高 508 m"),
    (41, 47, "超過玉山高度", "length", 3952, "玉山 3,952 m"),
    (48, 60, "第二天身長 22 公里", "length_value", 22_000, "原片字幕"),
    (62, 64, "比整座台灣長", "length", 394_000, "台灣本島南北長約 394 km"),
    (65, 70, "被自身重力捏成球", "mass", 3.75e19, "土衛一 Mimas 質量（已知最小的圓形天體之一）"),
    (71, 76, "比全世界海水重", "mass", 1.335e18 * 1025, "NOAA 海洋體積 1.335e9 km^3 × 海水密度 1,025 kg/m^3"),
    (77, 82, "比月亮重", "mass", 7.346e22, "NASA 行星資料表 月球質量"),
    (83, 83, "比地球重", "mass", 5.972e24, "NASA 行星資料表 地球質量"),
    (101, 109, "比太陽重", "mass", M_SUN, "IAU 太陽質量"),
    (124, 127, "比銀河系中心黑洞重", "mass", 4.297e6 * M_SUN, "GRAVITY 2022：人馬座 A* 429.7 萬太陽質量"),
    (132, 141, "變成黑洞", "blackhole", None, "均勻密度球半徑 = 史瓦西半徑 2GM/c^2"),
    (142, 174, "比整個銀河系重（含暗物質）", "mass", 1.5e12 * M_SUN, "NASA/ESA 2019 Hubble+Gaia：約 1.5 兆太陽質量"),
    (177, 177, "比可觀測宇宙所有星星重", "mass", 8.2e51, "恆星密度 Ω*≈0.0027 × 臨界密度 × 可觀測宇宙體積（估算，誤差可達數倍）"),
]


def hour_for_mass(kg: float) -> float:
    return math.log2(kg / START_KG)


def length_at(hour: float) -> float:
    return L0_M * 2 ** (hour / 3)


def hour_for_length(m: float) -> float:
    return 3 * math.log2(m / L0_M)


def black_hole_mass() -> float:
    return math.sqrt(3 * C**6 / (32 * math.pi * FISH_DENSITY * G**3))


def crossing_hour(kind: str, ref) -> float:
    if kind == "mass":
        return hour_for_mass(ref)
    if kind == "length":
        return hour_for_length(ref)
    return hour_for_mass(black_hole_mass())


def judge_length_value(start: int, end: int, claimed_m: float) -> str:
    low, high = length_at(start), length_at(end)
    lo_tol, hi_tol = LENGTH_TOLERANCE
    if low * lo_tol <= claimed_m <= high * hi_tol:
        return f"OK（模型 {low:,.0f}–{high:,.0f} m）"
    implied_cm = claimed_m / 2 ** (start / 3) * 100
    return f"偏短：模型 {low:,.0f}–{high:,.0f} m；要對上需起始長度 {implied_cm:.1f} cm"


def judge(start: int, end: int, kind: str, ref):
    if kind == "length_value":
        return None, judge_length_value(start, end, ref)
    h = crossing_hour(kind, ref)
    if h - start > EARLY_TOLERANCE_H:
        return h, f"提早 {h - start:.1f} 小時：字幕出現時還沒超過"
    if start - h > 1.5:
        return h, f"成立，但比跨越點晚 {start - h:.1f} 小時才講"
    return h, "OK"


def main() -> None:
    print(f"1 kg 吳郭魚全長（FishBase LWR）: {L0_M * 100:.1f} cm")
    print(f"黑洞臨界質量（密度 {FISH_DENSITY:.0f} kg/m^3）: {black_hole_mass():.2e} kg")
    print(f"{'字幕期間':>9} | {'字幕':<18} | {'算出跨越':>8} | 判定")
    for start, end, text, kind, ref, _src in CLAIMS:
        h, verdict = judge(start, end, kind, ref)
        hs = f"{h:8.1f}" if h is not None else "       —"
        print(f"{start:>4}–{end:<4} | {text:<18} | {hs} | {verdict}")


if __name__ == "__main__":
    main()
