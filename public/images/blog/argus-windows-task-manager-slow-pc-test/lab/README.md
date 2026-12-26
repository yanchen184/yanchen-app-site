# 怎麼重跑

環境：Windows 11、Python 3.11（`pip install psutil pillow numpy opencv-python`）、Argus 0.9.2 免安裝版、Process Explorer 17.22。

1. 用 Windows 內建的編譯器做出負載程式：

   ```powershell
   C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /o /platform:x64 /out:lab.exe lab.cs
   ```

2. 解開 `scripts.zip`，把工作資料夾排成 `lab\lab.exe`、`lab\*.py`、`dl\argus\Argus_0.9.2_x64.exe`、`dl\pe\procexp64.exe`、`data\`、`hogs\`。
3. 開啟三個工具，並在 Argus「設定 → AI 存取」打開「允許 AI 用戶端存取」。
4. 執行（`<根目錄>` 用正斜線的絕對路徑）：

| 指令 | 量什麼 |
| --- | --- |
| `python lab/incidents.py <根目錄> <argus.exe>` | 18 次卡頓，事後回查 |
| `python lab/incidents.py <根目錄> <argus.exe> visible` | 視窗開著時的 6 次 3 秒卡頓 |
| `python lab/overhead.py <根目錄>` | 三個工具自己的 CPU 與記憶體 |
| `python lab/leak.py <根目錄> <argus.exe>` | 15 分鐘洩漏偵測 |
| `python lab/live.py <根目錄> default cpu 3` | 現場連拍，`default` 可換成 `sorted` |
| `python lab/coldstart.py <根目錄> 4` | 冷啟動 |
| `python lab/pe_hover.py <根目錄> cpu` | Process Explorer 小圖提示（座標依 2560×1440、100% 縮放寫死） |
| `python lab/ask_claude.py <根目錄>` | 讓 Claude 查 Argus。題目的時間和答案寫在檔案開頭的 `Q`，要改成你自己那次的 |

`mem` 負載最多會吃 4 GB 記憶體，`disk` 負載會重複寫一個 512 MB 暫存檔，結束時自動刪除。Process Explorer 會在 `HKCU\Software\Sysinternals` 寫入自己的設定。
