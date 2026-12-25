# 介面動效提示詞實測：程式與資料

依說法產生頁面，實際打開操作、量測，再由兩個模型看截圖判分。

`prompts.json` → `gen.py` → `gen/*.jsx` → `build.mjs` → `measure.py` → `judge.py` → `analyze.py` → `results.json`

## 檔案

| 檔案 | 用途 |
|---|---|
| `prompts.json` | 系統提示、六個需求、各種說法 |
| `copy-prompts/` | 2026-12-25 從 libraries.dev 按「Copy prompt」取得的原文 |
| `full-docs/` | 同一天取得的完整說明文件（`libraries.dev/llms/*.md`） |
| `gen.zip` | 全部產生的 `App.jsx`、12 個對照頁與每次呼叫的時間和費用 |
| `gen.py` | 用 Claude CLI 產生頁面 |
| `build.mjs` | 打包，記錄能否編譯、引用的套件、min+gzip 大小 |
| `measure.py` | 實際點擊、錄 12 格、量動態量、版面位移、主執行緒、axe |
| `judge.py` | 盲測判分，檔名換成亂數 |
| `analyze.py` | 彙整成 `results.json` |

## 重跑

需要：Node.js 20 以上、Python 3.11、Claude Code CLI（已登入）。

1. 把這個資料夾的檔案下載到同一個空資料夾，解開 `gen.zip`（要重新產生頁面就不用解）。
2. 安裝套件：

   ```bash
   npm i react@19 react-dom@19 border-beam@1.4.1 thinking-orbs@0.3.2 liquid-gooey@0.2.2 distortion-waves@0.1.0 metal-fx@2.0.11 img-fx@0.5.1 three@0.188 motion lucide-react @paper-design/shaders-react @fontsource-variable/noto-sans-tc @fontsource-variable/bodoni-moda axe-core esbuild
   pip install playwright pillow numpy
   playwright install chromium
   ```

3. 確認 `dist/photo.jpg` 在（`gen.zip` 裡有）。
4. 依序執行：

   ```bash
   python gen.py claude-opus-5-6 3 9
   python gen.py claude-haiku-5-5 3 7
   node build.mjs
   python measure.py "" 6 cpu
   python measure.py "" 2 gpu
   python judge.py claude-opus-5-6 9
   python judge.py claude-sonnet-5-6 9
   python analyze.py
   ```

## 判定標準

- **有做出來**：兩個評審都認為該效果的每一項條件成立。條件寫在 `judge.py`。
- **減少動態會停**：開啟 `prefers-reduced-motion` 後，同一段時間的畫面變化量降到原本的 20% 以下。
- **KB**：整頁 JavaScript 與 CSS 的 min+gzip 大小，減掉只有 React 的基準 67.5 KB。

## 算圖方式

| 效果 | 算圖 |
|---|---|
| Distortion waves | GPU（D3D11） |
| Image generation | GPU（OpenGL，先暖機一次） |
| 其他四種 | CPU（SwiftShader） |

測試電腦：Windows 11、RTX 4070，瀏覽器設為淺色模式，視窗 640×480。

## 授權

border-beam、thinking-orbs、liquid-gooey、distortion-waves、metal-fx、img-fx 與 `full-docs/`：MIT，Copyright (c) 2026 Jakub Antalik，https://github.com/Jakubantalik/Libraries.dev
