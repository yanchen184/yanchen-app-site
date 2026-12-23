# YouTube 教學 → Claude skill bench（2026-12-24）

6 支 YouTube 教學，用三種做法各整理 3 份 SKILL.md（54 份），再拿 skill 去做任務（210 次），由程式評分。

```
影片 → transcript.md ＋ frames/ → distill.py → skills/ → run_tasks.py → answers-*/ → grade.py → results/
```

三種做法：`cap` 只讀字幕；`frames` 字幕＋40 張影格，但沒告訴 Claude 檔名；`framelist` 同上，另外把 40 個檔名寫進 prompt。`none` 是沒有 skill 的對照組。

## 重跑

需要 Claude Code CLI、yt-dlp、ffmpeg、jq、Python 3.12（numpy、pillow、matplotlib；無字幕影片另需 faster-whisper）。Windows 請在 Git Bash 跑。

1. 每支影片建 `work/<影片 id>/transcript.md`（`../youtube-learn/scripts/fetch_transcript.py`，無字幕用 `whisper_transcript.py`）
2. 抽影格：`python extract_frames.py <影片檔> work/<影片 id>/frames 40`
3. 整理 skill：`python distill.py work framelist 3 2i3FT1vfcrA`
4. 做任務：`python run_tasks.py work 5 opus none,cap,framelist 2i3FT1vfcrA`
5. FFmpeg 測試素材：`bash make_media.sh media`
6. 評分：`python grade.py answers-opus media results/grades-opus.csv`
7. 作圖：`python plot.py out.png`

## 檔案

| 檔案 | 內容 |
|---|---|
| `skills/` | 54 份 SKILL.md，檔名 `<影片>_<做法>_<第幾份>.md` |
| `tasks/` | 6 份任務題目 |
| `answers-opus/`、`answers-haiku/` | 120＋90 份答案，檔名 `<影片>_<組別>_<第幾次>` |
| `results/distill.jsonl` | 每份 skill 的秒數、費用、行數 |
| `results/tasks.jsonl` | 每次任務的秒數與費用（沒有 `model` 欄的是 Opus 5.5） |
| `results/grades-*.csv` | 逐項評分 |
| `results/screen_facts.csv` | 23 項只出現在畫面上的資訊，各 skill 有沒有寫到 |
| `results/frames_read.csv` | 從 session log 數出來的實際讀圖張數、猜錯檔名次數 |
| `results/review.csv` | 33 個檢查點的逐條複查，附 skill 原文與行號（複查者是 Claude，不是真人） |

字幕全文、影片與影格屬於原作者，不附；影片網址見文章。

## 評分的寬鬆認定

- GROUPBY 是拆參數比對，沒有在 Excel 實算。等價寫法算對：`CHOOSECOLS` 取欄、總計參數 `0`、保留標題列的篩選式、`HSTACK(I2:I30,I2:I30)` 或自己相除算占比。
- FFmpeg 是真的執行指令再用 ffprobe 量輸出。電腦記憶體不足或找不到 ffmpeg 時，`grade.py` 會停下，不記成答錯。
