# 001 — 移除指令列的開關動畫

- **Status**: TODO
- **Commit**: 無 git（依 2026-12-24 的檔案快照撰寫）
- **Severity**: HIGH
- **Category**: Purpose & frequency
- **Estimated scope**: 1 個檔案，2 條規則

## Problem

指令列由 Ctrl+K 開啟（`js/app.js:15`），Escape 關閉，客服一天按上百次。鍵盤觸發且高頻的操作不應有任何動畫；目前每次都要等 260ms 的淡入與縮放。

```css
/* css/app.css:7-8 — current */
.palette { position: fixed; top: 20%; left: 50%; width: 420px; margin-left: -210px; padding: 12px; background: #fff; border: 1px solid var(--line); border-radius: 12px; opacity: 0; transform: scale(0.96); pointer-events: none; transition: opacity 260ms var(--ease-out), transform 260ms var(--ease-out); }
.palette.open { opacity: 1; transform: none; pointer-events: auto; }
```

## Target

開與關都在同一個畫格完成：沒有 `transition`、沒有 `transform`。

```css
/* target */
.palette { position: fixed; top: 20%; left: 50%; width: 420px; margin-left: -210px; padding: 12px; background: #fff; border: 1px solid var(--line); border-radius: 12px; opacity: 0; pointer-events: none; }
.palette.open { opacity: 1; pointer-events: auto; }
```

## Repo conventions to follow

樣式集中在 `css/app.css`，一條規則寫一行。保留 `opacity` 的顯示切換方式，不要改成 `display: none`（`js/app.js:15` 在切換後立刻呼叫 `focus()`）。

## Steps

1. 在 `css/app.css` 的 `.palette` 規則刪除 `transform: scale(0.96);` 與整段 `transition: ...;`。
2. 在 `.palette.open` 規則刪除 `transform: none;`。

## Boundaries

- 只改這兩條規則。不要改 `js/app.js`、`index.html`、`.cmd` 樣式。
- 不要新增依賴。
- 行號以原始快照為準；其他計畫執行後可能位移，請用選擇器與上面的原始碼比對。內容不符就停下回報。

## Verification

- **Mechanical**: 專案沒有建置或測試工具。`.palette` 兩行內不應再出現 `transition` 或 `transform`。
- **Feel check**: 用瀏覽器開 `index.html`：
  - 按 Ctrl+K，指令列立即完整出現，游標在輸入框內，可直接打字。
  - 按 Escape，立即消失。連按 Ctrl+K 沒有任何漸變。
  - 開著時按 ↓，選取項目照常移動。
- **Done when**: 上述三項成立，Console 無錯誤。
