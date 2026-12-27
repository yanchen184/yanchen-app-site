> **懶人包**
> - 迴牆對決（壁球）的角色「動起來好晃」，量出來是同一個動作裡頭部水平位置逐格亂跳，最嚴重的包柏反手揮拍一組有 20.42 像素。
> - 第一輪讓本機 ComfyUI 照人偶骨架整張重畫（PR #58），頭是穩了（跑步 4.94 → 0.94），但角色變成大頭 Q 版、每格不透明像素平均少 29%，細節掉光，被退件。
> - 第二輪不重畫：回到原本手繪的格子，逐格以頭髮重心水平對齊、腳底固定在第 77 列（PR #59、#60）。
> - 4 個角色 × 10 個動作共 40 組，38 組頭部全距壓到 1 像素以內，腳底偏差全部是 0，畫風一格都沒改。
> - 沒解決的照實寫：小白飛撲的背面、正面兩列還有 21.71 像素，left 列的手臂仍是鏡像。

迴牆對決是我做的原創壁球網頁遊戲，正式站在 [squash.yanchen.app](https://squash.yanchen.app)。四位角色都是逐格的像素動畫，每格 88×80 原生像素，每個動作有 right、left、front、back 四個朝向。

角色上線後，我給的回饋只有一句：「動起來好晃，一點都不順。」這篇記錄 Claude Code 怎麼把這句話變成數字，試了兩種修法，留下哪一種。

## 🎾 「動起來好晃」量出來是什麼？

量之前先定義要量什麼：身體和手腳換姿勢是動作本身，頭在同一個動作裡左右亂跳才是我們要抓的「抖」。所以只量頭。

量法寫在 `art-src/mannequin/audit_chars.py`，只算水平方向：

1. 取每格的不透明遮罩，做 5×5 開運算，細長的手臂、球拍框、握把會消失，剩下身體主體。
2. 取最大的連通塊，最上方 12 列當作頭部區塊。
3. 在頭部區塊裡找近黑色像素（RGB 相加小於 140）當頭髮，取最上方 8 列的 x 重心。沒有頭髮像素時改用頭部區塊本身。
4. 同一個動作、同一個朝向的所有格子，頭部 x 的最大值減最小值就是「頭部全距」。四個朝向取最大的那個，當作這個動作的分數。

用這個量法跑修正前的版本，問題很清楚：

| 角色 | 動作 | 修正前頭部全距（原生像素） |
|---|---|---:|
| 包柏 | 跑步 run | 4.94 |
| 包柏 | 飛撲 dive | 10.47 |
| 包柏 | 反手揮拍 swing_back | 20.42 |
| 達達 | 飛撲 dive | 12.17 |
| 吉米 | 慶祝 celebrate | 17.18 |
| 小白 | 發球 serve | 13.15 |

格子只有 88 像素寬，頭在一個動作裡跳 20 像素，等於來回移動將近四分之一個格子。目標定在 1 像素以內，同時要求腳底每格都落在第 77 列，不然站著的角色會上下彈。

## 🧪 第一輪：讓 AI 整張重畫，為什麼被退件？

第一個想法是從源頭解決：原本的格子是逐格生成的，每格頭的位置各自飄，那就給每一格固定的骨架，再讓 AI 照骨架重畫。

PR #58 只動包柏的跑步（8 格、14 fps）和飛撲（7 格、11 fps）：

- 先擺一個人偶骨架，每格的頭、腳位置都事先定好。
- 用本機 ComfyUI 的 OpenPose ControlNet 照骨架重畫，再把顏色量化回包柏原本的調色盤。
- 四個朝向都畫，left 不再是 right 的鏡像，球拍留在右手。

數字非常漂亮：

| 指標 | run 舊 | run 重畫 | dive 舊 | dive 重畫 |
|---|---:|---:|---:|---:|
| 頭部擺動 最大／平均（原生像素） | 4.9／0.92 | 0.9／0.21 | 10.5／2.30 | 0.9／0.22 |
| 持拍手錯誤格數 | 8 | 0 | 8 | 0 |
| 腳底偏差 | 0 | 0 | 0 | 0 |

但一放進遊戲就不對了。下圖上排是舊版、中排是 PR #58 重畫的版本、下排是第二輪的做法：

![包柏 run 與 dive 三版 sprite 對照：舊版手繪、第一輪 ComfyUI 重畫變成大頭 Q 版、第二輪回到手繪細節](/images/blog/wallrally-squash-sprite-head-alignment/ai-redraw-sprites.webp)

重畫版的頭變大、身體變短，整個人變成 Q 版；原本衣服上的萊姆綠滾邊、球拍的網線、兩階明暗、跑步時身體前傾都不見了。PR #59 把三個版本的像素量出來，差異寫得很清楚：

| 指標 | run 舊 | run 重畫 | dive 舊 | dive 重畫 |
|---|---:|---:|---:|---:|
| 每格不透明像素（平均） | 1410 | 998 | 1104 | 889 |
| 站姿高度 right／front（原生像素） | 63／65 | 61.5／63 | 38／54.5 | 50／38 |

跑步每格少了 29% 的像素，少掉的是縮短的身體，加上滾邊、網線這些細節。放進正式站的實際畫面，差異更明顯：

![正式站 390×844 手機畫面三版對照：舊版、第一輪重畫、第二輪對齊的 run 與 dive 實機截圖](/images/blog/wallrally-squash-sprite-head-alignment/ai-redraw-in-game.webp)

這一輪我退件了。頭部穩定度的數字達標，但角色不像原本的角色，問題換了一個地方出現。

## 🛠️ 第二輪：不重畫，只把手繪格子對齊

回頭看問題本身：晃是「位置」錯了，不是「形狀」錯了。形狀沒問題的格子，沒有理由重畫。

PR #59 先把包柏的 run、dive 換回 PR #58 之前的手繪格子（git `6f7039d`），保留第一輪的對齊規則：

- 每格腳底落在第 77 列。
- 每個朝向內，頭部 x 全距 ≤ 1 原生像素。
- 整組的身體 x 跟 idle（待機）一樣，從待機切到跑步時角色不會橫移。

結果頭一樣穩，細節全部回來：

| 指標 | run 舊 | run 重畫 | run 對齊 | dive 舊 | dive 重畫 | dive 對齊 |
|---|---:|---:|---:|---:|---:|---:|
| 頭部擺動 最大（原生像素） | 4.94 | 0.94 | 0.97 | 10.47 | 0.91 | 0.77 |
| 每格不透明像素（平均） | 1410 | 998 | 1409 | 1104 | 889 | 1135 |
| 調色盤色數 | 23 | 23 | 23 | 24 | 23 | 24 |

PR #60 再把同樣的做法推到四位角色的全部十個動作，核心是 `art-src/mannequin/stabilize.py` 的 `lock_heads`。

## 🔧 對齊怎麼做：鎖頭、不裁切、對齊待機

每個朝向各自處理，只動水平位置，垂直位置不動：

1. 量出每格的頭部 x。
2. 算一條共用的目標欄位 T：從待機動作的身體 x 中位數推回頭該在哪，讓整組跟待機對齊。
3. 每格平移到「頭部 x = T」。
4. 平移量要夾在不裁切的範圍內：每一格的不透明內容都不能被推出 88 像素的格子。所有格子都放得下時，T 會被收進這個範圍；放不下時取裁切最少的折衷，並把被夾住的格子記在 notes。

程式的主體很短：

```python
def lock_heads(frames, ref_x):
    heads = [ac.head_x(f) for f in frames]
    valid = [(f, h[0]) for f, h in zip(frames, heads) if h]
    cols = [np.nonzero((f[..., 3] > 0).any(0))[0] for f, _ in valid]
    # 每一格都不被裁切時，T 可以落在 [lo, hi]
    lo = max(-c.min() + hx for c, (_, hx) in zip(cols, valid))
    hi = min(CELL_W - 1 - c.max() + hx for c, (_, hx) in zip(cols, valid))
    target = ref_x - float(np.median([_body_x(f) - hx for f, hx in valid]))
    target = min(max(target, lo), hi) if lo <= hi else (lo + hi) / 2
    placed = []
    for f, h in zip(frames, heads):
        want = round(target - h[0]) if h else 0
        placed.append(_shift_x(f, _clamp_dx(f, want)))
    return placed
```

同一支 PR 順手處理了持拍手。原本很多動作的 left 列是 right 列直接鏡像，鏡像後球拍跑到左手。`stabilize.py` 搭配 `racket.py` 重新由 right 列鏡像出 left 列，但球拍留在 right 列原本的位置、往上移 1 像素、畫在身體後面，持拍手看起來就還是右手。偵測不到球拍的格子保留純鏡像。

最後把四位角色的十個動作全部列進 `scripts/art/anim_normalize.py` 的 `GROUP_ALIGNED`，之後跑 normalize 不會再把它們推回原位。

## 📊 四個角色 × 十個動作，對齊後的結果

下圖是同一個動作（正手揮拍 swing_fore、right 朝向）四位角色的舊版和新版，紅線是每格量到的頭部 x：

![四位角色正手揮拍動畫，上排舊版頭部左右晃、下排新版頭部固定在紅線上](/images/blog/wallrally-squash-sprite-head-alignment/head-lock-old-new.gif)

開頭那六組的前後對照：

| 角色 | 動作 | 頭部全距 前 → 後（原生像素） |
|---|---|---|
| 包柏 | 跑步 run | 4.94 → 0.97 |
| 包柏 | 飛撲 dive | 10.47 → 0.77（PR #59 量法） |
| 包柏 | 反手揮拍 swing_back | 20.42 → 0.95 |
| 達達 | 飛撲 dive | 12.17 → 0.89 |
| 吉米 | 慶祝 celebrate | 17.18 → 0.92 |
| 小白 | 發球 serve | 13.15 → 0.94 |

全部 40 組裡，38 組頭部全距 ≤ 1 像素，腳底偏差 40 組都是 0。每位角色的完整對照圖如下，左半是舊版、右半是新版，由上到下是十個動作，每個動作四列是四個朝向：

![包柏十個動作舊版與新版 sprite sheet 對照](/images/blog/wallrally-squash-sprite-head-alignment/before-after-baobo.png)

![達達十個動作舊版與新版 sprite sheet 對照](/images/blog/wallrally-squash-sprite-head-alignment/before-after-dada.png)

![吉米十個動作舊版與新版 sprite sheet 對照](/images/blog/wallrally-squash-sprite-head-alignment/before-after-jimmy.png)

![小白十個動作舊版與新版 sprite sheet 對照](/images/blog/wallrally-squash-sprite-head-alignment/before-after-xiaobai.png)

左右兩半的角色長得一模一樣，因為新版就是舊版的格子平移過去，沒有任何一格重畫。

PR #60 合併後部署為 `a7b2220`，正式站兩個網址的 `version.txt` 都回這個 SHA。下圖是正式站 390×844 手機畫面的實機截圖，四位角色都在場上：

![正式站 390×844 手機畫面，四位角色在壁球場上對打的 12 張實機截圖](/images/blog/wallrally-squash-sprite-head-alignment/prod-phone-390x844.webp)

## 🪤 還沒解決的坑

對齊不是萬能，這幾個問題還在：

- **小白飛撲的背面、正面兩列還有 21.71 像素**（原本 27.71）。這兩列小白兩手張開，寬度幾乎佔滿 88 像素的格子，要把頭鎖住，手就會被推出格子外。對齊演算法選擇不裁切，所以只降到這裡。同一個動作的 left、right 列已經達標（0.95、0.93）。
- **包柏飛撲在 PR #60 的量表上是 3.63**。這組沿用 PR #59 的結果、這次沒動；PR #59 用自己的對齊工具量是 0.77，PR #60 的 `audit_chars.py` 以頭髮重心量出 3.63。兩支工具對「頭」的定義不同，這組我不算進達標的 38 組。
- **left 列的手臂姿勢還是鏡像**。球拍改畫到身體後面，看起來是右手持拍，但手臂本身是左右翻過來的。真正換手要重畫，這次刻意不重畫。
- **擊球那幾格鎖頭後，身體和球拍會偏向格子邊緣**。揮拍時身體往前探、頭留在原地，整個人看起來比較靠邊。
- **面向錯誤的計數變多**，例如小白 celebrate 從 10 變 12。目視確認 left 列臉朝左、right 列臉朝右，是 3/4 正面姿勢讓膚色重心判斷誤判，不是真的畫反。

## 💡 什麼時候該重畫，什麼時候該對齊？

這次的判斷可以整理成三條：

1. **先分清楚錯的是位置還是形狀**。頭在亂跳是位置問題，平移就能修；姿勢不對、手拿錯邊才是形狀問題，才需要重畫。
2. **穩定度和保真度要一起量**。第一輪頭部擺動 0.94，單看這個數字會以為修好了；同時量每格不透明像素、站姿高度、調色盤色數，才看得出角色被吃掉 29% 的細節。
3. **AI 重畫是整張重來，代價是畫風**。ControlNet 能把姿勢鎖死，但臉型比例、衣服細節、明暗都由模型重新決定。原本的畫風如果是你要保住的東西，就不要讓 AI 碰它。

### 上傳一張圖就生出整套動作的工具呢？

[PixelMotion AI](https://www.pixelmotion.art/) 這類服務走的是另一條路：給一張靜止的角色圖，選跑步、攻擊等動作，直接產生 Sprite Sheet。它解決的是「還沒有動作圖」，不是「動作圖會抖」。我們沒有付費測過它的穩定度，這裡只整理判斷方式。

| 你手上有什麼 | 建議的路 |
|---|---|
| 只有一張角色圖，要快速做原型 | 用生成工具，產出後照本文量法檢查 |
| 已經有手繪格子，只是會晃 | 平移對齊，不要重畫 |
| 要能 360° 旋轉的車子、房子 | 改用 [Sprite Stacking](/blog/sprite-stacking-skill-pseudo-3d-pixel-art/) |

生成出來的圖一樣要過三關才放進遊戲：頭部全距、腳底是不是同一列、每格不透明像素有沒有忽多忽少。輸入圖也有差，選背景乾淨、角色完整置中的單人圖，多人合照和雜亂背景容易抓錯主體。

## 📚 延伸資源

- 迴牆對決正式站：[squash.yanchen.app](https://squash.yanchen.app)
- PR #58 第一輪重畫：[yanchen184/wallrally-squash-game#58](https://github.com/yanchen184/wallrally-squash-game/pull/58)
- PR #59 回到手繪格子：[yanchen184/wallrally-squash-game#59](https://github.com/yanchen184/wallrally-squash-game/pull/59)
- PR #60 四位角色全部對齊：[yanchen184/wallrally-squash-game#60](https://github.com/yanchen184/wallrally-squash-game/pull/60)
- 本機 ComfyUI 跑 Wan 2.2 的設定：[RTX 4070 跑 Wan 2.2 I2V 做循環影片](/blog/rtx-4070-wan22-i2v-loop/)
- 一張圖生出像素動作的工具：[PixelMotion AI](https://www.pixelmotion.art/)

想替遊戲做角色動畫的自動檢查，或把 AI 生成的素材修到能上線，可以看[合作方式](https://yanchen.app/services/)。
