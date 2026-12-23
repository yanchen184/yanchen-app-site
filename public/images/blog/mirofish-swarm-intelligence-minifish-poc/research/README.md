# MiniFish 50嵐漲價回測

用 MiniFish 群體模擬推演 2026-12-02 50嵐北區漲價公告的網友反應，再跟 PTT 八卦板真實推文的立場分布比對。

```
scenario_*.json → minifish.py / oneshot.py → runs/*/runNN.json → label.py（標立場）→ analyze.py → results.json → charts.py → ../backtest-*.png
```

## 東西放哪

| 路徑 | 內容 |
|---|---|
| `llm.py` | 以乾淨模式呼叫 `claude -p`（不載入工具、設定、MCP），回傳文字與費用 |
| `minifish.py` | 群體模擬：人設 → 3 輪共享 feed（同輪讀同一份快照，4 執行緒）→ ReportAgent |
| `oneshot.py` | 對照組：不模擬，單次呼叫直接預測 5 類立場比例 |
| `label.py` | 用 LLM 依 rubric 把貼文標成 5 類立場；`real` 參數時跟手動標註比一致率與 Cohen's kappa |
| `analyze.py` | 算每次推演與真實分布的 TVD、bootstrap 抽樣誤差、均勻猜測基準、主題召回，寫 `results.json` |
| `charts.py` | 由 `results.json` 畫 `../backtest-stance.png`、`../backtest-tvd.png` |
| `scenario_50lan.json` | A、B、C 組用的種子事件（只含新聞事實）與 8 個固定人設 |
| `scenario_50lan_D_tuned.json` | D 組：看過真實推文後改寫的 8 個論壇人設 |
| `real/ptt-raw.json` | 4 串 PTT 文章的網址、標題、內文、推文（不含帳號） |
| `real/manual-labels.json` | rubric 與逐則手動標註（105 行，併掉接續行後 96 則） |
| `real/auto-vs-manual.json` | LLM 標註與手動標註逐則對照 |
| `leakage-probe.md` | 模型知識截止與是否知道這次漲價的問答 |
| `runs/A_fixed` `runs/B_auto` `runs/C_oneshot` `runs/D_tuned` | 各 10 次的原始輸出 |
| `results.json` | 全部彙總數字 |

## 分組

| 組 | 做法 | 指令 |
|---|---|---|
| A | 固定 8 人設，MiniFish 3 輪 | `python -X utf8 minifish.py scenario_50lan.json runs/A_fixed --runs 10` |
| B | 每次由 LLM 依種子自動生成 8 人設（MiroFish 的做法） | `python -X utf8 minifish.py scenario_50lan.json runs/B_auto --runs 10 --auto-personas 8` |
| C | 不模擬，單次預測比例 | `python -X utf8 oneshot.py scenario_50lan.json runs/C_oneshot --runs 10` |
| D | 看過真實推文後調人設（不算預測，用來看人設影響多大） | `python -X utf8 minifish.py scenario_50lan_D_tuned.json runs/D_tuned --runs 10` |

## 重現步驟

1. 安裝 Claude Code CLI 並登入，確認 `claude -p "hi" --model haiku` 有回應。
2. `pip install matplotlib`（只有 `charts.py` 需要）。
3. 在本資料夾依上表跑 A、B、C、D 四組。已存在的 `runNN.json` 會跳過，可中斷後續跑。
4. 標立場：`python -X utf8 label.py runs/A_fixed`，B、D 組同樣各跑一次（C 組直接輸出比例，不用標）。
5. 驗證標註器：`python -X utf8 label.py real`，輸出一致率與 kappa。
6. `python -X utf8 analyze.py`，再 `python -X utf8 charts.py`。

## 參數

| 參數 | 值 | 位置 |
|---|---|---|
| 模型 | `haiku`（實際回報 `claude-haiku-5-5`） | `llm.py` |
| 輪數 | 3 | `scenario_*.json` 的 `rounds` |
| 每輪看到的貼文數 | 最新 10 則 | `minifish.py` 的 `FEED_WINDOW` |
| 並行執行緒 | 4 | `minifish.py` 的 `WORKERS` |
| 標註批次 | 每批 25 則 | `label.py` |
| bootstrap | 2000 次，seed 42 | `analyze.py` |

## 坑

- `claude -p` 不加參數時會載入使用者的 CLAUDE.md、工具與 MCP，每次約 67k token、13 秒；`llm.py` 的參數組合把它壓到約 660 token、2 秒，也避免設定檔內容混進角色扮演。
- 主題 regex 不能寫成 `\d+嵐`，品牌名「50嵐」本身就會命中；`analyze.py` 的 `renamed_lan()` 排除 50 與五十。
- 推演貼文平均比 PTT 推文長很多，立場比例是逐則計數，不加權字數。
