# find-skills 命中率與安全實測 bench

10 個需求各問 2 次，記下 Claude 用 find-skills 推薦的第一名，跟 `npx skills find` 的原始排序第一名比對，再用 SkillSpector 掃過被推薦的 skill。

```
needs.json → run_find.py（claude -p ×20）→ results/runs.jsonl → 人工判定 top1_judgement.json
          → cli_find.py（npx skills find ×10）→ results/cli_raw_2026-12-24.json
推薦清單 → scan_all.py（skillspector --no-llm）→ results/skillspector_recommended.json
```

## 環境（2026-12-24）

| 項目 | 版本 |
|---|---|
| Claude Code | `claude -p`，預設模型 claude-opus-5-5（子任務用 claude-haiku-5-5） |
| find-skills | vercel-labs/skills 上游 `skills/find-skills/SKILL.md`（6,197 bytes） |
| Skills CLI | `skills@1.12.2` |
| SkillSpector | v2.14.0，靜態模式 `--no-llm` |

## 重跑

1. 準備隔離環境：一個空的 git 資料夾，只放 `.claude/skills/find-skills/SKILL.md`；另開一個 `CLAUDE_CONFIG_DIR`，放登入憑證和 `{}` 的 settings.json。
2. 跑 20 次：`python run_find.py 2 <sandbox 路徑> <config 路徑>`
3. 跑 CLI 原始排序：`python cli_find.py`（輸出到 `results/cli/`）
4. 掃推薦的 skill：先把 skill 資料夾列成 `[{"key":..,"path":..}]`，再 `python scan_all.py list.json out_dir`
5. 單支體檢：`python vet_skill.py <owner>/<repo>/<skill>`

## 檔案

| 檔案 | 內容 |
|---|---|
| `results/runs.jsonl` | 20 次的工具呼叫、完整回答、權限拒絕、turn 數、費用、秒數 |
| `results/top1_judgement.json` | 每個需求兩次的第一推薦，和 CLI 第一名的人工判定 |
| `results/cli_raw_2026-12-24.json` | `npx skills find` 原始輸出（已去色碼） |
| `results/skillspector_recommended.json` | 53 支被推薦 skill 的掃描結果（52 支完成，1 支逾時） |
| `results/vet_2026-12-24.jsonl` | `vet_skill.py` 對 6 支 skill 的體檢輸出 |
| `evidence/*.html` | buruviqis88 兩支 skill 的 skills.sh 頁面快照 |

## 限制

- 隔離 config 擋不掉帳號層級設定：回答會用帳號設定的稱呼，也看得到 claude.ai 內建的 `anthropic-skills:*`。
- 「切題」是人工判定，依據寫在 `top1_judgement.json`。
- 每個需求只跑 2 次，樣本小。
