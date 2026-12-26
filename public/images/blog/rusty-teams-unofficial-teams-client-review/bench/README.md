# rusty-teams 啟動量測

量 rusty-teams 的啟動時間、記憶體與對外連線，全程不登入。

1. 安裝 Python 3.11 與 psutil：`pip install psutil`
2. 從 [v0.12.0 發布頁](https://github.com/danieldaeschle/rusty-teams/releases/tag/v0.12.0)下載 Windows 執行檔。
3. 執行：`python measure.py <執行檔的絕對路徑> <輸出資料夾> 8`

| 檔案 | 內容 |
|---|---|
| `results/round1-busy-official/` | 第一輪，官方檔，電腦同時有其他工作 |
| `results/round2-official/` | 第二輪，官方檔 |
| `results/round2-selfbuilt/` | 第二輪，自己編譯的執行檔 |

每個資料夾有 `runs.csv`（每一次啟動的數據）與 `summary.json`（中位數與範圍）。

`prompt` 模式會建立測試帳號資料夾 `%LOCALAPPDATA%\RustyTeams-bench-offline`，量完可以刪除。
