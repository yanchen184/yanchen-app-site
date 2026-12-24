# VoiceStudio 安裝指引（v0.6.2，2026-12-24 核對）

整理：yanchen.app。可自由轉貼，不用追蹤、不用留言。

## 1. 下載哪一個

一律從官方 release 下載：https://github.com/debpalash/VoiceStudio/releases/latest

| 你的裝置 | 檔案或商店 | 狀態 |
|---|---|---|
| Windows 10／11（Intel、AMD） | `VoiceStudio-0.6.2-win-x64.exe`，或 Microsoft Store（9PDMFM4FG106） | 穩定版 |
| Windows on ARM | `VoiceStudio-0.6.2-win-arm64.exe` | 實驗 |
| Mac（M 系列，macOS 13.3 以上） | `VoiceStudio-0.6.2-mac-arm64.dmg` | 穩定版 |
| Mac（Intel） | `VoiceStudio-0.6.2-mac-x64.dmg` | 只有介面，語音要連另一台電腦算 |
| Linux x64 | `.AppImage` 或 `.deb` | 穩定版 |
| Android 10 以上 | `VoiceStudio-0.6.2-android.apk` | 預覽版 |
| iPhone／iPad（iOS 17 以上） | App Store：https://apps.apple.com/app/id6825961700 | 預覽版 |

Windows 官方文件要求約 10 GB 可用空間。

## 2. 核對檔案（Windows PowerShell）

把安裝檔和同一頁的 `SHA256SUMS.txt` 放在同一個資料夾，在那裡執行：

```powershell
$f = "VoiceStudio-0.6.2-win-x64.exe"
$want = ((Select-String -Path SHA256SUMS.txt -SimpleMatch $f | Where-Object { $_.Line.EndsWith($f) }).Line -split "\s+")[0]
(Get-FileHash $f -Algorithm SHA256).Hash -eq $want
```

印出 `True` 才安裝。

## 3. 交給 AI 代理人安裝

貼給能操作電腦的 AI（Claude Code、Codex、Cursor 等）。前兩行是官方 README 的提示詞，後面是我加的條件：

```text
Install the VoiceStudio app on this device and verify it works, following
https://github.com/debpalash/VoiceStudio/blob/main/docs/install/agent.md

另外請遵守：
1. 只從 github.com/debpalash/VoiceStudio 的 release 下載，並比對 SHA256SUMS.txt，對不上就停。
2. 下載任何模型之前，先告訴我大小和授權，等我同意。
3. 我沒有 NVIDIA 顯示卡的話，用 CPU 版，並告訴我實際使用的裝置。
4. 系統安全提示、權限、隱私選項都留給我自己按。
5. 最後產生一段 5 秒的中文語音，告訴我檔案路徑和花了幾秒。
```

## 4. 用之前先看授權

- 程式：AGPL-3.0。
- 預設語音模型 OmniVoice 的權重：CC-BY-NC，只限非商業用途。
- 要接案或商用，先在模型管理員換模型，並讀那個模型的授權。
- 只複製自己的聲音，或已經取得本人同意的聲音。
