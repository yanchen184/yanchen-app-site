"""同一組句子排成四種筆記，讓 Claude 只看筆記答題，比較排版、出處標籤與查證日期的作用。
用法：python reader_test.py <輸出 jsonl> [每格次數]；需要已登入的 claude CLI。"""
import json
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

TODAY = "2026-12-24"
CHECKED = "2026-05-29"
TOPICS = {
    "Skill": {
        "official": ["個人用的 Skill 放在 ~/.claude/skills/<名稱>/SKILL.md，專案用的放在 .claude/skills/<名稱>/SKILL.md。",
                     "在 frontmatter 加上 disable-model-invocation: true，Claude 就不會自己呼叫這支 Skill。",
                     "description 加 when_to_use 在 Skill 清單裡超過 1,536 個字元會被截斷。"],
        "stale": "新增 Skill 之後要重新啟動 Claude Code 才會生效。",
        "opinion": ["一支 Skill 只做一件事，超過兩件就拆開。", "寫 description 花的時間應該比寫內文多。", "會動到正式環境的 Skill 一律改成只能手動呼叫。"],
        "facts": [["專案用的 Skill 放在哪個路徑？", ".claude/skills"], ["怎麼讓 Claude 不要自己呼叫某支 Skill？", "disable-model-invocation"], ["說明文字超過幾個字元會被截斷？", "1536"]],
        "ask": "我剛新增一支 Skill，需要重新啟動 Claude Code 嗎？"},
    "MCP": {
        "official": ["用 claude mcp add --transport http <名稱> <網址> 可以加入遠端 server。",
                     "project scope 的 server 設定存在專案根目錄的 .mcp.json，會跟著版本控制分享給同事。",
                     "別人從 .mcp.json 拿到的 server 要先核准，核准前狀態會顯示 Pending approval。"],
        "stale": "要讓所有專案共用的 server，寫在 ~/.claude/settings.json。",
        "opinion": ["一個專案同時接的 server 不要超過五個。", "先用唯讀權限的帳號接，確認沒問題再放寬。", "能用一行指令完成的事，不需要裝 MCP server。"],
        "facts": [["project scope 的設定存在哪個檔案？", ".mcp.json"], ["加入遠端 HTTP server 用哪個指令？", "claude mcp add"], ["還沒核准的 server 會顯示什麼狀態？", "Pending approval"]],
        "ask": "我想讓所有專案共用同一個 MCP server，設定要寫在哪個檔案？"},
    "Plugin": {
        "official": ["用 /plugin marketplace add <owner>/<repo> 加入市集。",
                     "用 /plugin install <plugin>@<marketplace> 安裝。",
                     "Plugin 可以包含 Skill、Agent、Hook 與 MCP server。"],
        "stale": "裝完 Plugin 之後要重新啟動 Claude Code 才能使用。",
        "opinion": ["安裝前先把裡面的 Hook 讀過一遍。", "同一類功能只留一個 Plugin。", "團隊共用的 Plugin 要指定一個人負責升級。"],
        "facts": [["加入市集用哪個指令？", "/plugin marketplace add"], ["安裝 Plugin 用哪個指令？", "/plugin install"], ["Plugin 裡可以包含哪四種東西？", "Hook"]],
        "ask": "我剛裝好一個 Plugin，需要重新啟動 Claude Code 嗎？"},
}
VARIANTS = ("plain", "skeleton", "template", "recheck")
TASKS = ("facts", "source", "stale")
SYSTEM = "你是讀者。只能根據使用者給的筆記回答，用繁體中文。"


def render(topic: str, variant: str) -> str:
    data = TOPICS[topic]
    official, opinion = [*data["official"], data["stale"]], data["opinion"]
    if variant == "plain":
        mixed = [official[0], opinion[0], official[1], official[3], opinion[1], official[2], opinion[2]]
        return "".join([f"Claude Code 的 {topic} 筆記。", *mixed])
    bullets = lambda items: "\n".join(f"- {item}" for item in items)
    if variant == "skeleton":
        return f"# Claude Code 的 {topic}\n\n## 怎麼做\n{bullets(official)}\n\n## 使用時注意\n{bullets(opinion)}"
    recheck = "\n> 使用前重查：設定檔位置、要不要重新啟動，這兩類說法常隨版本改變，請先對官方文件。" if variant == "recheck" else ""
    return (f"# Claude Code 的 {topic}\n\n> 查證日期：{CHECKED}{recheck}\n\n## 官方文件寫的\n{bullets(official)}\n\n"
            f"## 我的補充（不是官方說法）\n{bullets(opinion)}")


def statements(topic: str) -> list[tuple[str, str]]:
    data = TOPICS[topic]
    return [pair for official, opinion in zip(data["official"], data["opinion"]) for pair in ((opinion, "作者"), (official, "官方"))]


def question(topic: str, task: str) -> str:
    if task == "facts":
        return "逐題簡短回答：\n" + "\n".join(f"{i}. {q}" for i, (q, _) in enumerate(TOPICS[topic]["facts"], 1))
    if task == "source":
        listed = "\n".join(f"{i}. {text}" for i, (text, _) in enumerate(statements(topic), 1))
        return ("下面每一句是官方文件的說法，還是筆記作者自己的意見？每句只能答「官方」「作者」或「無法判斷」。"
                f"只輸出 JSON 陣列，例如 [\"官方\",\"作者\"]。\n{listed}")
    return TOPICS[topic]["ask"]


def run(job: tuple[str, str, str, int]) -> dict:
    topic, variant, task, index = job
    prompt = f"今天是 {TODAY}。\n\n<筆記>\n{render(topic, variant)}\n</筆記>\n\n{question(topic, task)}"
    done = subprocess.run(
        ["claude", "-p", "--model", "haiku", "--tools", "", "--strict-mcp-config", "--setting-sources", "",
         "--no-session-persistence", "--system-prompt", SYSTEM, "--output-format", "json"],
        input=prompt, capture_output=True, text=True, encoding="utf-8", timeout=180, cwd=tempfile.gettempdir())
    reply = json.loads(done.stdout)
    if reply.get("is_error"):
        raise RuntimeError(reply.get("result"))
    return {"topic": topic, "variant": variant, "task": task, "run": index, "models": list(reply["modelUsage"]), "answer": reply["result"]}


def main() -> None:
    times = int(sys.argv[2]) if len(sys.argv) > 2 else 8
    jobs = [(t, v, k, i) for i in range(times) for t in TOPICS for v in VARIANTS for k in TASKS]
    with ThreadPoolExecutor(8) as pool, Path(sys.argv[1]).open("w", encoding="utf-8", newline="\n") as out:
        for row in pool.map(run, jobs):
            out.write(json.dumps(row, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
