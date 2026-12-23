# REA 7.2.0 bundle 大小曲線與 2 萬節點上限突破實測包

2026-12-23 在 Windows 11、Node 24.22.3 跑過。對應文章：https://yanchen.app/blog/rea-obfuscated-js-dino-speed-rule/

## 重跑

1. `npm i`
2. `bash run-size-curve.sh`：打包 6 種大小的 bundle → REA 預設跑一次 → 最大 3 個再跑「調高上限」與「AST 分塊」
3. 每次 REA 跑完，`extract_rule.py` 印出語意圖節點數、是否截斷、`RULE_FOUND n / 3`

## 檔案

| 檔案 | 內容 |
|---|---|
| `src/config.js`、`physics.js`、`game.js`、`main.js` | 恐龍遊戲，速度規則：初速 6、每幀 +0.001、上限 13 |
| `src/big-<lib>.js` | `import './main.js'` 再加一個真實函式庫當雜訊 |
| `chunk-bundle.mjs` | 用 acorn 在頂層語句之間切開 bundle，每塊不超過 `--max` bytes |
| `extract_rule.py` | 沿語意圖 literal → property-slot → reads-property 找出「哪個函式讀了哪個常數」 |

## 注意

- REA 7.x 的完整證據在 `~/.cache/rea/evidence/`，快取會清掉舊檔。要留證據，跑完立刻處理或複製。
- 調高上限那組用了 `--max-heap-mb 4096`，證據檔最大約 193 MB。
