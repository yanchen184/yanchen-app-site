"""逐一連線 7 門免費 Agentic AI 課程，記下 HTTP 狀態、頁面標題與費用條件原文，
再用 GitHub API 查課程用到的 repo 狀態。只發 GET，不登入。

用法：python -I -X utf8 check_courses.py > check-output.txt
"""
import datetime
import json
import re
import urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

COURSES = [
    ("Hugging Face", "AI Agents Course", "https://huggingface.co/learn/agents-course/unit0/introduction"),
    ("Microsoft", "AI Agents for Beginners", "https://github.com/microsoft/ai-agents-for-beginners"),
    ("LangChain Academy", "Introduction to LangChain", "https://academy.langchain.com/courses/foundation-introduction-to-langchain-python"),
    ("LangChain Academy", "Introduction to LangGraph", "https://academy.langchain.com/courses/intro-to-langgraph"),
    ("DeepLearning.AI", "Multi AI Agent Systems with crewAI", "https://www.deeplearning.ai/short-courses/multi-ai-agent-systems-with-crewai/"),
    ("DeepLearning.AI", "AI Agentic Design Patterns with AutoGen", "https://www.deeplearning.ai/short-courses/ai-agentic-design-patterns-with-autogen/"),
    ("DeepLearning.AI", "Building Agentic RAG with LlamaIndex", "https://www.deeplearning.ai/short-courses/building-agentic-rag-with-llamaindex/"),
]

# 費用條件：頁面上出現就印出原句
TERMS = [
    r"free for a limited time[^\"<.]*",
    r"Earn an accomplishment with PRO",
    r"\d+\s*(?:Hours?|hr)\s*\d*\s*(?:Minutes?|min)?",
    r"\d+\s*Video Lessons?",
    r"\d+\s*Code Examples?",
]

REPOS = ["microsoft/autogen", "microsoft/agent-framework", "microsoft/ai-agents-for-beginners", "huggingface/agents-course"]


def fetch(url: str) -> tuple[int, str, str]:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, url, ""
    except Exception as e:  # 連線失敗也要記下來，不中斷其他課
        return 0, url, f"ERROR {e}"


def title_of(html: str) -> str:
    m = re.search(r"<title[^>]*>(.*?)</title>", html, re.S | re.I)
    return re.sub(r"\s+", " ", m.group(1)).strip() if m else "-"


def repo_info(name: str) -> dict:
    req = urllib.request.Request(f"https://api.github.com/repos/{name}", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        d = json.load(r)
    return {k: d[k] for k in ("archived", "stargazers_count", "pushed_at")}


def main() -> None:
    print("checked_at", datetime.datetime.now().astimezone().isoformat(timespec="seconds"))
    for i, (src, name, url) in enumerate(COURSES, 1):
        status, final, html = fetch(url)
        moved = "" if final.rstrip("/") == url.rstrip("/") else f" -> {final}"
        print(f"\n[{i}] {src} | {name} | HTTP {status}{moved}")
        print("    title:", title_of(html))
        found = []
        for pat in TERMS:
            for m in re.findall(pat, html, re.I):
                s = re.sub(r"\s+", " ", m).strip()
                if s not in found:
                    found.append(s)
        print("    terms:", " | ".join(found[:6]) or "-")
    print("\nGitHub repos")
    for r in REPOS:
        print(f"  {r}: {repo_info(r)}")


if __name__ == "__main__":
    main()
