"""比較 ADK response_match_score（ROUGE-1）在中英文回答上的分數。

用法：python -X utf8 rouge_zh_check.py
"""
from google.adk.evaluation.final_response_match_v1 import _calculate_rouge_1_scores

EXPECTED_ZH = "第三部分佔考試的 33%，重點工具是 ADK。"
EXPECTED_EN = "Section 3 is 33% of the exam; key tool: ADK."
PAIRS = [
    ("中文・一字不差", EXPECTED_ZH, EXPECTED_ZH),
    ("中文・章節和百分比都答錯", EXPECTED_ZH, "第五部分佔考試的 15%，重點工具是 ADK。"),
    ("中文・意思對但換句話說", EXPECTED_ZH, "Section 3 的比重是三成三，要會 ADK。"),
    ("英文・章節和百分比都答錯", EXPECTED_EN, "Section 5 is 15% of the exam; key tool: ADK."),
    ("英文・意思對但換句話說", EXPECTED_EN, "ADK is the key tool, and section three accounts for 33 percent."),
]

for label, expected, actual in PAIRS:
    score = _calculate_rouge_1_scores(actual, expected).fmeasure
    verdict = "PASS" if score >= 0.6 else "FAIL"
    print(f"{score:.3f}  {verdict}  {label}：{actual}")
