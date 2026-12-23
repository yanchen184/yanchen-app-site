"""統計 23 個 Java 面試題在公開面試題庫的出現率。
每個 repo 下載 GitHub 打包檔，在記憶體裡讀 .md，不解壓到磁碟。
用法：python bank_scan.py bank.json"""
import io
import json
import re
import sys
import tarfile
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

REPOS = """doocs/advanced-java Snailclimb/JavaGuide Snailclimb/JavaGuide-Interview enhorse/java-interview gzc426/Java-Interview
xbox1994/Java-Interview hello-java-maker/JavaInterview hadyang/interview shishan100/Java-Interview-Advanced NotFound9/interviewGuide
Java-Edge/Java-Interview-Tutorial cosen1024/Java-Interview fuzhengwei/interview PansonPanson/Java-Notes
in28minutes/JavaInterviewQuestionsAndAnswers gsjqwyl/JavaInterview DEBAGanov/interview_questions jujunchen/Java-interview-question""".split()
TOPICS = {
    "HashMap 底層原理": r"HashMap", "ConcurrentHashMap": r"ConcurrentHashMap",
    "執行緒池參數": r"corePoolSize|ThreadPoolExecutor", "JVM 記憶體區域": r"metaspace|元空间|方法区|метаспейс|堆内存|heap memory|运行时数据区",
    "synchronized 與 ReentrantLock": r"ReentrantLock", "Spring Bean 生命週期": r"BeanPostProcessor|bean.{0,6}(生命周期|life ?cycle|жизненн)",
    "Spring 循環依賴": r"循环依赖|circular dependenc|циклическ\w+ зависимост", "MySQL B+ 樹": r"B\s?\+\s?(树|tree|дерев)",
    "MVCC 與隔離等級": r"MVCC|隔离级别|isolation level|уров\w+ изоляц", "volatile": r"volatile", "AQS": r"\bAQS\b|AbstractQueuedSynchronizer",
    "虛擬執行緒": r"虚拟线程|virtual thread|виртуальн\w+ поток", "G1 與 CMS": r"\bG1\b.*|ConcMarkSweep|\bCMS\b", "ThreadLocal": r"ThreadLocal",
    "雙親委派": r"双亲委派|parent delegation|делегирован", "快取穿透／擊穿／雪崩": r"缓存(穿透|击穿|雪崩)|cache (penetration|avalanche|stampede)",
    "== 與 equals": r"equals", "StringBuilder": r"StringBuilder", "ArrayList vs LinkedList": r"LinkedList",
    "快速排序": r"快速排序|快排|quick ?sort|быстр\w+ сортировк", "紅黑樹": r"红黑树|red.black tree|красно.ч[её]рн",
    "JDK 7 擴容死循環": r"(扩容|resize|HashMap)[^\n]{0,60}(死循环|环形链表|infinite loop)", "finalize()": r"finalize\b",
    "Vector 與 Hashtable": r"\bHashtable\b|\bVector\b",
}


def scan(repo: str) -> dict:
    req = urllib.request.Request(f"https://codeload.github.com/{repo}/tar.gz/HEAD", headers={"User-Agent": "question-scan"})
    for attempt in range(5):
        try:
            data = urllib.request.urlopen(req, timeout=60).read()
            break
        except OSError:
            if attempt == 4:
                raise
            time.sleep(5)
    counts, files = dict.fromkeys(TOPICS, 0), 0
    with tarfile.open(fileobj=io.BytesIO(data)) as tar:
        for m in tar:
            if m.isfile() and m.name.lower().endswith((".md", ".markdown")):
                files += 1
                text = tar.extractfile(m).read().decode("utf-8", "ignore")
                for t, rx in TOPICS.items():
                    counts[t] += bool(re.search(rx, text, re.I))
    return {"repo": repo, "md_files": files, "files_hit": counts}


with ThreadPoolExecutor(3) as pool:
    banks = list(pool.map(scan, REPOS))
rate = {t: sum(b["files_hit"][t] > 0 for b in banks) for t in TOPICS}
json.dump({"queried": "2026-12-24", "banks": banks, "banks_with_topic": rate}, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for b in banks:
    print(b["repo"], b["md_files"])
for t, n in sorted(rate.items(), key=lambda x: -x[1]):
    print(n, len(banks), t, sum(b["files_hit"][t] for b in banks))
