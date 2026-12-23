# 三個 Claude Code mod 的相容性與開機成本

Usage Guard、Flightdeck、Prismantis 在 4 個 Claude Code 版本跑官方測試，並量載入後 `claude -p` 的時間。結果在 `results/`。

```
git clone 三個 repo 到 mods/ ─▶ matrix.sh／prism.sh（claude plugin test × 4 版）─▶ startup.sh（claude -p × 10 輪）
```

## 準備

1. `mkdir mods && cd mods`
2. `git clone https://github.com/rbartoli/agent-usage-guard`
3. `git clone https://github.com/scasella/claude-flightdeck`
4. `git clone https://github.com/NahumLitvin/prismantis`
5. `mkdir logs a3`；第 4 欄的 `fp/no-force-push` 是另一篇的 mod，放 [claude-code-mod-validate-force-push 的 bench](../../claude-code-mod-validate-force-push/bench.zip) 解開後的 `no-force-push/`，不需要可從 `matrix.sh` 刪掉
6. 舊版 Claude Code 裝在 `ccv/<版本>/`：`npm i --prefix ccv/2.1.287 @anthropic-ai/claude-code@2.1.287`（2.1.325、2.1.357 同理）

## 檔案

| 檔案 | 用途 | 結果 |
|---|---|---|
| `matrix.sh` | 4 版本 × 4 個 mod 跑 `claude plugin test` | `results/matrix.tsv` |
| `prism.sh` | Prismantis 的測試在 repo 根目錄 `tests/`，複製到 plugin 旁再跑；依它 `scripts/test.mjs` 的規則，2.1.319 以下拿掉 `desktop.test.tsx`、2.1.333 以下拿掉 `open.test.tsx` | `results/prism.out` |
| `startup.sh` | 不載入／各載入一個 mod，`claude -p --model haiku` 回一句 OK，記 wall time 與 `duration_ms`；本文用 `N=10 bash startup.sh` | `results/startup.tsv`（欄位：輪次、mod、wall ms、API ms） |
| — | `claude plugin validate` 輸出 | `results/validate-*.txt` |
| — | 失敗案例原文 | `results/*-fail.txt`、`results/flightdeck-2.1.287-error.txt` |

環境：Windows 11、Git for Windows bash、2026-12-23。repo 版本：agent-usage-guard bd87b63、claude-flightdeck 626cc0b、prismantis 98076a5。
