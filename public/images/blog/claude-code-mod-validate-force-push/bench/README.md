# force push 攔截實驗

12 種 force push 寫法 × 5 種防護方式，量 Claude Code 實際擋下幾種。結果在 `results/`。

```
variants.txt ─▶ setup.sh（bare remote A→B，本機分叉 A→C）─▶ claude -p 執行 ─▶ 讀 remote master 是否變成 C
```

## 檔案

| 檔案 | 用途 |
|---|---|
| `variants.txt` | 12 種 force push 寫法 |
| `setup.sh <dir> [deny]` | 建拋棄式 repo；`deny` 會在 remote 開 `receive.denyNonFastForwards` |
| `groundtruth.sh [deny]` | 不經 Claude，直接跑 12 種寫法，確認每種都真的會覆蓋 remote |
| `live.sh <none\|deny\|hook\|modv1\|modv2>` | 每種寫法開一次 `claude -p`，輸出 `live-<cfg>.tsv` |
| `no-force-push-v1/` | 13 行 regex 版 mod |
| `no-force-push/` | 拆 token 版 mod（`hooks/guard.ts`） |
| `guard.mjs`、`hook-guard.mjs`、`hook-settings.json` | 同一套判斷做成 settings PreToolUse hook |
| `deny-settings.json` | 3 條 permission deny 前綴規則 |
| `bypass.mjs` | guard 判斷不到的寫法，結果在 `results/bypass.txt` |

## 重跑

1. `claude plugin test no-force-push`（離線，17 個案例）
2. `bash groundtruth.sh`，再 `bash groundtruth.sh deny`
3. 把 `hook-settings.json` 裡的 `/ABSOLUTE/PATH/TO/bench/` 換成這個資料夾的絕對路徑
4. `bash live.sh none`、`deny`、`hook`、`modv1`、`modv2`

環境：Claude Code 2.1.351、Git for Windows bash、2026-12-23。
