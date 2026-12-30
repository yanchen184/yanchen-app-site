# IG 影片筆記：Windows 讓 Claude Code 和 Codex 共用記憶

## 3 個重點

1. 騰訊開源的 MemHub，能讓 Claude Code、Codex、Cursor 共用同一份記憶。2026-12-30 查證，最新版 v1.0.8 不支援 Windows。
2. 我們寫了 219 行 Python，把 Claude Code 和 Codex 的本機對話放進同一個索引，不用另外裝套件。
3. 答案只存在 Codex 的對話裡，Claude Code 接上之後答得出來，沒接就說查不到。

## 最強的畫面

左右對照：同一題問 Claude Code。左邊接上 minihub，答出「NS-日期-四碼流水號」；右邊沒接，回答「查不到之前的決定」。

- 素材：`claude-with-without-hook.png`
- 搭配數字：每次提問只多約 121 毫秒（11,016 則示範訊息，20 次的中位數）

## 能照做的一步

下載三個檔案後，在 PowerShell 執行 `python verify.py`，看到 `fail=0` 就成功。全程用假對話，不會讀到自己的紀錄。

## 代價

- 它比對字，不懂意思：用原詞提問 7 題全中，換句話說 3 題全部落空。
- 索引存的是對話原文，沒有加密，不要放進 git 或同步資料夾。
- 在 Codex 談過的內容，會隨著提問送到另一家 AI。

## 開頭台詞

「在 Codex 決定好的事，換到 Claude Code 又要重講一次。騰訊的解法不支援 Windows，所以我們自己做了一個。」
