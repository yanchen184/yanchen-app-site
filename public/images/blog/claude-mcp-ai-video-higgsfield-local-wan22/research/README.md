# 輪詢對照實驗

比較 MCP server 有沒有 `wait_for_job`，Claude 能不能等到影片做完。影片後端是模擬服務，只計時、不算圖，也不產生檔案。

| 檔案 | 內容 |
|---|---|
| `fake_comfy.py` | 模擬 ComfyUI，參數是埠號與任務秒數 |
| `poll_mcp.py` | 只有 `get_job` 的版本 |
| `../local_video_mcp.py` | 有 `wait_for_job` 的版本 |
| `run.mjs` | 跑三種條件，每種各兩個任務長度 |
| `runs.json` | 24 次的時間、費用、工具呼叫與最後回覆 |
| `summary.json` | 各組彙總；`delivered` 是回覆裡出現 .mp4 路徑的次數 |

在這個資料夾依序執行，會用到你的 Claude 額度（這次 24 次共 US$1.39）：

    python fake_comfy.py 8011 90
    python fake_comfy.py 8012 300
    node run.mjs 5 3
