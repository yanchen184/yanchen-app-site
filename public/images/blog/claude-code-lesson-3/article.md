> **懶人包**
> - Skill、Subagent、Slash Command 差在兩件事：誰觸發、有沒有自己的 context。Skill 由 Claude 看描述決定要不要載入，你也可以打 `/skill 名稱` 直接叫；Subagent 有獨立 context，做完只回結論；自訂 Slash Command 現在已經併進 Skill。
> - 檔案一多、輸出一長的工作派給 Subagent，主對話才不會被塞滿。
> - `/loop` 在開著的 session 裡重複執行，`/schedule` 在雲端定時執行。每天固定寄日報這種事用 `/schedule`。
> - Hook 在固定時機自動跑指令。文中附一支「任務超過 5 分鐘就推播」的腳本。
> - Remote Control 讓手機接手電腦上的 session，程式仍然在你的電腦執行。

> **本文寫給誰看**：已看過[第一堂](/blog/claude-code-lesson-1/)、[第二堂](/blog/claude-code-lesson-2/)的人。上一課寫好兩份 CLAUDE.md，這一課從「給它工作風格」升級到「給它腳本、定時、遠端遙控」。內容是 2026-05-12 第三堂的紀錄，指令與規則在 2026-12-27 依官方文件更新過。

## 目錄

- [第二堂的 CLAUDE.md 回家作業：有寫才有第三堂可以聽](#第二堂的-claudemd-回家作業有寫才有第三堂可以聽)
- [Skill vs Subagent vs Slash Command 怎麼選——三個容易混的東西](#skill-vs-subagent-vs-slash-command-怎麼選三個容易混的東西)
- [Claude Code Skill 怎麼寫——現場 demo 一個「週報 Skill」](#claude-code-skill-怎麼寫現場-demo-一個週報-skill)
- [Claude Code Model 切換:Sonnet 跟 Opus 什麼時候用](#claude-code-model-切換sonnet-跟-opus-什麼時候用)
- [/compact 跟 /clear 跟 Subagent 互動關係對照表](#compact-跟-clear-跟-subagent-互動關係對照表)
- [Claude Code Subagent 怎麼用——掃描桌面 202 個檔案 demo](#claude-code-subagent-怎麼用掃描桌面-202-個檔案-demo)
- [Claude Code /loop 怎麼用？跟 /schedule 怎麼分](#claude-code-loop-怎麼用跟-schedule-怎麼分)
- [Claude Code Hook 怎麼設？任務跑超過 5 分鐘自動通知](#claude-code-hook-怎麼設任務跑超過-5-分鐘自動通知)
- [Claude Code Remote Control 怎麼用？手機掃 QR code 操控你電腦](#claude-code-remote-control-怎麼用手機掃-qr-code-操控你電腦)
- [ralph-wiggum 是什麼？沒做完不准停的迴圈工具](#ralph-wiggum-是什麼沒做完不准停的迴圈工具)
- [延伸資源](#延伸資源)

## 第二堂的 CLAUDE.md 回家作業：有寫才有第三堂可以聽

第二堂回家作業是寫好你自己的 `~/.claude/CLAUDE.md`（全域 ≥ 30 行）+ 你最常用專案的 `<repo>/CLAUDE.md`(≥ 20 行）。第三堂開場我抽問「你的全域 CLAUDE.md 第一條寫什麼？」,7 個學員有 6 個答得出來（禁開場白、繁體中文、絕對路徑等等）。

**寫得出來才有第三堂可以聽**——後面講的 Skill / Sub-agent 都會引用 CLAUDE.md 裡的規則，沒這層底子就只是看煙火。

## Skill vs Subagent vs Slash Command 怎麼選——三個容易混的東西

這是學員最容易卡的觀念。先看對照表：

| | Skill | Subagent | 自訂 Slash Command |
|---|---|---|---|
| 本質 | 一份 markdown 說明 | 有獨立 context 的小弟 | 你定義的快捷指令 |
| 何時觸發 | Claude 看描述判斷，或你打 `/名稱` | 主 agent 派它，或你點名要用 | 你打 `/名稱` |
| 有自己的 context？ | 沒有，載入主對話 | 有 | 沒有，載入主對話 |
| 放在哪 | `.claude/skills/<名稱>/SKILL.md` | `.claude/agents/<名稱>.md` | `.claude/commands/<名稱>.md` |
| 適合做 | 給工作流加紀律 | 平行跑、把大任務拆掉 | 一鍵跑常用 prompt |
| 比喻 | SOP 手冊 | 派外包 | 鍵盤快捷鍵 |

> **2026-12-27 更新**：官方已經把自訂 Slash Command 併進 Skill。舊的 `.claude/commands/` 檔案還能用，新的直接寫成 Skill 就好，資料夾名稱就是 `/` 後面的名字。只想自己手動叫、不讓 Claude 自動載入，在 frontmatter 加 `disable-model-invocation: true`。

**最常見的誤解**：
- 「Skill 寫了就一定會執行」：不一定。沒有手動叫它的話，Claude 是看 description 決定要不要載入。
- 「Subagent = 多視窗」：它是另一個獨立的 context，看不到你跟主 agent 前面聊的內容，要用的資訊得寫在派工的 prompt 裡。
- 「Slash Command = Bash alias」：半對。它會展開成一段 prompt，還可以帶參數，比 alias 強。

## Claude Code Skill 怎麼寫——現場 demo 一個「週報 Skill」

我現場新建一個 skill:

```bash
mkdir -p ~/.claude/skills/weekly-report
cat > ~/.claude/skills/weekly-report/SKILL.md <<EOF
---
name: weekly-report
description: 寫公司週報的標準流程。觸發詞:週報、weekly report、本週、回顧。
---

# 週報 SOP

1. 列出本週完成的事(從 git log + Linear ticket)
2. 列出下週要做的事(從 task list)
3. 列出 blocker(寫成「我需要 X 幫忙」)
4. 結尾一句 mood——本週能量 / 焦慮 / 興奮 / 卡關

格式用 markdown,簡潔、不寫廢話、≤ 200 字。
EOF
```

寫完之後我跟 Claude 講「幫我寫本週週報」，它看到描述裡的「週報」，自動把 SKILL.md 載進 context、照 SOP 跑。**你也可以直接打 `/weekly-report`**，不用等它自己判斷。

「觸發詞」寫得好不好決定 Skill 會不會被用對。寫太籠統（「報告」），它寫什麼都可能觸發；寫太窄（「公司週報 SOP v2」），它很難觸發。**訣竅是：寫使用者真的會打的口語詞**。Skill 裝多了叫不到，是另一個問題，看[這篇實測](/blog/claude-code-skill-not-triggering-description-budget/)。

## Claude Code Model 切換:Sonnet 跟 Opus 什麼時候用

上課時（2026-05）Pro 的預設是 Sonnet 4.6，需要時再切 Opus 4.7。現在訂閱方案的預設已經是 Opus，所以問題反過來：**什麼時候該切到比較省的 Sonnet**。

```bash
# 啟動 session 時指定
claude --model sonnet

# session 內切換
/model sonnet
```

`/model` 會把選擇存成之後的預設；只想換這一次，打 `/model` 開選單，在選項上按 `s`。

**留在 Opus**：
- 複雜系統設計、技術選型
- 要讀很多歷史程式碼，推測為什麼這樣寫
- Sonnet 兩次都做歪的任務

**切到 Sonnet**：
- 日常 coding、refactor、寫測試
- 一次跑很多份的批次任務，速度比較快、用掉的額度比較少

版本會一直換，用 `/model` 看你的帳號現在有哪些可以選。

## /compact 跟 /clear 跟 Subagent 互動關係對照表

上一課講過 `/compact` 是壓縮。這裡補上它們跟 subagent 的關係：

| 動作 | 主對話 | 之前 subagent 回報的結論 |
|---|---|---|
| `/compact` | 失去細節，留下摘要 | 只留摘要裡提到的部分 |
| `/clear` | 開一段全新的對話 | 不在新對話裡，要用 `/resume` 回到舊對話才看得到 |
| 關掉重開 `claude` | 等同全新對話 | 用 `claude --continue` 可以接回來 |

**現場踩坑**：有學員把長任務跑到一半 `/clear` 想「重新開始」，結果前面 subagent 查到的東西新對話都不知道。**正確姿勢**：還要接著做就用 `/compact`，換題目才用 `/clear`；重要的結論叫它寫成檔案，不要只留在對話裡。

## Claude Code Subagent 怎麼用——掃描桌面 202 個檔案 demo

主 agent 開一個 subagent 跑掃描任務：

```text
主 agent:
> 開一個 sub-agent 掃我桌面所有檔案,每個檔案分類成「工作 / 個人 / 雜物 / 不確定」四類,
> 結果寫成 markdown 表格給我。

[ 主 agent 派遣 sub-agent ]
[ sub-agent 在獨立 session 裡掃 202 個檔案、跑 5 分鐘 ]
[ sub-agent 完工、回報 markdown 表格 ]

主 agent:
> 收到。我幫你產出整理計畫,「不確定」那 17 個我列出來你看一下要怎麼分。
```

**為什麼開 subagent 而不是直接讓主 agent 做**：主 agent 的 context 不能被 202 個檔案的掃描結果塞滿。subagent 在獨立 context 裡跑完、只回精簡結論，主對話還是乾淨的。

課堂上我的說法是：**「AI 會偷懶，他可能是一個高學歷實習生。」**意思是你不指派，它有時會直接在主對話裡硬做，做到後面前面講過的就忘了。看到任務會產生大量中間結果，就主動叫它派 subagent。

## Claude Code /loop 怎麼用？跟 /schedule 怎麼分

`/schedule` 在雲端定時跑，`/loop` 在你開著的 session 裡重複跑（[官方文件](https://code.claude.com/docs/en/scheduled-tasks)）：

```text
/loop 5m 檢查部署狀態，好了就告訴我
/loop 把這篇文章改到檢查腳本全部通過
```

第一行每 5 分鐘跑一次。第二行沒寫間隔，Claude 會自己決定下一次隔多久（1 分鐘到 1 小時），做完了也可以自己結束。

每天固定時間要做的事就交給 `/schedule`。現場 demo 是**每天 5:03 寄 AI 日報**，用一句話交代就好：

```text
/schedule 每天早上 5:03，搜尋過去 24 小時 Anthropic、OpenAI、Google 的 AI 新聞各 3 則，
寫成 markdown 寄到我的信箱，主旨寫日期加三家頭條
```

它會一步步問你要用哪個 repo、哪些連接器。寄信要先在 claude.ai 接好信箱的連接器。

**5:03 為什麼選這個怪時間**：整點是大家都在跑排程的時間，錯開幾分鐘比較不會排隊，官方文件也這樣建議。

`/loop` 跟 `/schedule` 的間隔、上限、關機後會不會繼續，完整比較在[這張對照表](/blog/claude-code-5hour-limit-schedule-loop/)。

## Claude Code Hook 怎麼設？任務跑超過 5 分鐘自動通知

Hook 是寫在 `~/.claude/settings.json` 裡的設定，讓 Claude Code 在特定事件發生時自動執行指令。事件有很多種，先認識最常用的 4 種：

- **PreToolUse**：工具被呼叫前（可以攔截、改參數）
- **PostToolUse**：工具成功執行後（可以檢查、跑 linter）
- **UserPromptSubmit**：你送出訊息時
- **Stop**：Claude 回完這一輪時（可以丟通知）

示範題目：**任務跑超過 5 分鐘就推播到手機**。`Stop` 本身不知道這一輪跑了多久，所以要兩個 hook 配合：送出訊息時記下時間，回完時再算差多少。

```json
{
  "hooks": {
    "UserPromptSubmit": [
      { "hooks": [{ "type": "command", "command": "bash ~/.claude/scripts/long-task.sh start" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "bash ~/.claude/scripts/long-task.sh stop" }] }
    ]
  }
}
```

```bash
#!/usr/bin/env bash
# 用法：long-task.sh start|stop（由 hook 呼叫，stdin 是 hook JSON）
session=$(jq -r .session_id)
mark="${TMPDIR:-/tmp}/cc-start-$session"

if [ "$1" = start ]; then
  date +%s > "$mark"
  exit 0
fi

[ -f "$mark" ] || exit 0
elapsed=$(( $(date +%s) - $(cat "$mark") ))
[ "$elapsed" -ge "${LONG_TASK_SECONDS:-300}" ] || exit 0

curl -s https://api.line.me/v2/bot/message/push \
  -H "Authorization: Bearer $LINE_TOKEN" -H 'Content-Type: application/json' \
  -d "{\"to\":\"$LINE_USER_ID\",\"messages\":[{\"type\":\"text\",\"text\":\"Claude 做完了，花了 $elapsed 秒\"}]}" >/dev/null
```

腳本需要 `jq`。計時判斷我用模擬的 hook 輸入測過：沒有紀錄、不到 5 分鐘都不會送，超過才會呼叫推播；真的推到手機那一段，要換成你自己的 LINE 官方帳號 token 才能試。課堂上用的 LINE Notify 已經在 2025-03-31 停止服務，所以這裡改成 Messaging API，換成 Slack 或 Discord 的 webhook 也可以。

> **課堂版的寫法是錯的**：我當時在 `Stop` 裡寫 `"matcher": "elapsed_seconds > 300"`。`Stop` 不支援 matcher，這行會被忽略，結果是每一輪都通知。

同樣是 `UserPromptSubmit` 配 `Stop`，我還做了[送出 prompt 自動開短影片、Claude 回完自動關掉的 hook](/blog/claude-code-hooks-auto-open-short-videos-windows/)。

## Claude Code Remote Control 怎麼用？手機掃 QR code 操控你電腦

[Remote Control](https://code.claude.com/docs/en/remote-control) 讓手機接手電腦上的 session，Pro 以上的訂閱都能用；Team 和 Enterprise 要 Owner 先打開。做法是：

1. 在電腦上執行 `claude remote-control`
2. 按空白鍵顯示 QR code
3. 用手機掃描，在 Claude app 裡打開
4. 你出門了、走在路上，還能繼續對話、看進度、下新指令

**Claude 還是跑在你的電腦上**，沒有搬到雲端，所以電腦要開著、連著網路。

現場示範：我把 demo 跑到一半，鎖電腦、拿手機掃 QR、繼續下指令、看 subagent 跑完，有 3 個學員直接拿出手機跟著弄。推播、自動開啟和斷線處理，寫在[這篇完整教學](/blog/claude-code-remote-control/)。

## ralph-wiggum 是什麼？沒做完不准停的迴圈工具

`ralph-wiggum` 的名字來自[辛普森家庭的 Ralph](https://en.wikipedia.org/wiki/Ralph_Wiggum)，做法是給 Claude 一個目標，它想停的時候用 `Stop` hook 擋下來，把同一段 prompt 再餵一次，直到做完或到達次數上限。

跟 `/loop` 不同：
- `/loop`：隔一段時間重跑一次
- `ralph-loop`：一輪做完立刻接下一輪，跑到你指定的完成字樣出現為止

它現在在 Anthropic 官方的 plugin 市集裡，名稱是 `ralph-loop`（[說明文件](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/ralph-loop)）：

```text
/plugin install ralph-loop@claude-plugins-official
/ralph-loop "把測試全部修到通過，完成時輸出 DONE" --completion-promise "DONE" --max-iterations 5
```

**一定要給 `--max-iterations`**，預設是沒有上限。新手先設 5，習慣後再放大；要中途停，打 `/cancel-ralph`。

> **下一課**：[Claude Code 第四堂——Superpowers + MCP + GitHub + Headless](/blog/claude-code-lesson-4/)
> 這一課玩過內建的 Skill、Subagent、Loop、Hook；下一課視角翻轉：「我們自己寫一定不是最優解，要學會用別人寫的」。安裝 Superpowers、用 MCP 接台灣政府開放資料、設定 GitHub 與 gh CLI、用 headless 模式跑批次。

## 延伸資源

- [上一課:Claude Code 第二堂——馴服 CLAUDE.md + 十大 prompt 定義](/blog/claude-code-lesson-2/)
- [下一課:Claude Code 第四堂——Superpowers + MCP + GitHub](/blog/claude-code-lesson-4/)
- [完整系列總覽:Claude Code Pro 訂閱者初階班 4 堂路線](/blog/claude-code-pro-class-hub/)
- [Claude Code Skill 官方文件](https://code.claude.com/docs/en/skills)、[Subagent 官方文件](https://docs.anthropic.com/en/docs/claude-code/sub-agents) — 兩者的寫法與欄位
- [Claude Code Remote Control 官方文件](https://code.claude.com/docs/en/remote-control) — 手機 QR code 操控詳細 setup
- [Claude Code /loop 官方文件](https://code.claude.com/docs/en/scheduled-tasks) — 間隔、上限與停止方式
- [Claude Code Hooks 官方文件](https://code.claude.com/docs/en/hooks) — 全部事件與輸入欄位
- [Claude Sonnet 4.6 官方介紹](https://www.anthropic.com/news/claude-sonnet-4-6)、[Claude Opus 4.7 官方介紹](https://www.anthropic.com/news/claude-opus-4-7) — 上課當時的兩個模型
- [obra/superpowers-marketplace GitHub repo](https://github.com/obra/superpowers-marketplace) — [Superpowers](https://github.com/obra/superpowers) 作者的 plugin 市集，下一課會用到
- 同站延伸:
  - [Ralph Loop 實戰踩坑紀錄](/blog/ralph-loop-real-world/) — ralph-wiggum 進階用法
  - [Claude Code Astro base path 跟 TaskList 兩個教訓](/blog/claude-code-two-lessons-astro-and-tasklist/) — 我自己跑 Subagent 寫文章的踩坑

---

**這一課的本質是「分工」**：把「凡事自己幹」改成「該外包就外包」。Subagent 是外包、Hook 是助理、Loop 是定時器、Remote Control 是你出門時的接線員。
