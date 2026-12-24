---
name: voiceover-short
description: 把一個主題做成 20 到 30 秒、有中文配音的 1080×1920 直式動畫短片。使用者說「做配音短片」「做動畫短片」「把這段內容變成短片」時使用。
---

# 配音動畫短片

需要 Node.js、FFmpeg、Python 3.10+、`pip install edge-tts pillow`，並在工作目錄 `npm i hyperframes`。
字型：把一份可商用的繁中字型放成 `font.ttf`（例如 Noto Sans TC）。

## 流程

1. **定風格**：決定一組配色（背景、文字、強調色）和一種畫法，全片一致。
2. **寫稿**：5 到 6 句，每句 12 到 28 字，一句講一件事。第一句丟出觀眾的疑問，最後一句給可以馬上做的事。
3. **寫 `film.json`**：一句一鏡，格式在下面。
4. **跑程式**：`python film.py all <資料夾>`。它依序配音、排鏡頭、檢查、渲染、抽畫面。有一步失敗就停，照訊息改 `film.json` 再跑。
5. **看畫面**：用 Read 打開 `<資料夾>/sheet.png`，逐鏡回答下面的問題。有一題是否，就改 `film.json` 再跑一次 `all`。
   - 圖有沒有真的畫出這一句在說的事？
   - 有沒有東西疊在一起、超出畫面、或小到看不清？
   - 六鏡是不是同一套配色和畫法？
   - 圖裡的數字和文字跟台詞一致嗎？
6. **收尾**：把這次改了什麼、為什麼改，寫進 `<資料夾>/fixes.json`，格式 `[{"round":1,"scene":2,"found_by":"check 或 look","problem":"…","fix":"…"}]`。沒有修改就寫 `[]`。

## film.json

```json
{
  "voice": "zh-TW-HsiaoChenNeural",
  "colors": {"bg": "#F4EFE6", "ink": "#1E1E1E", "accent": "#D9480F"},
  "scenes": [
    {"line": "旁白，會照念", "head": "畫面大標，最多 10 個字", "svg": "<svg viewBox=\"0 0 800 800\">…</svg>"}
  ]
}
```

- `svg` 裡每個要依序出現的部分包成 `<g class="a">…</g>`，程式會照順序讓它進場。
- 要持續動的部分加 `data-move="float"`、`"spin"` 或 `"pulse"`。
- SVG 內的文字至少 40 單位高，不要寫 `font-family`。
- 文字和背景的對比至少 4.5:1。強調色上面放字也算。
- 不要用外部圖片、`<script>`、`<style>`、`<animate>`。
