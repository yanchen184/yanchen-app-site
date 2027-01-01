> **懶人包**
> - 流程圖只剩 PNG、想改字：用免費開源的 AI 工具 Unlimited-SVG 轉成 SVG（放大不會糊、可以直接改字換色的圖檔）。我轉一張等了約 4 分鐘，之後改 4 個地方不到 1 分鐘。
> - 資料圖表也能轉，曲線很準，但每個字都要對過原圖：我那張的標題混進日文，直排的軸標題整串變成別的字。
> - 手繪插畫別用它，跑了 21 分鐘還沒畫完。改用免費的描圖工具 VTracer，打開網頁就能轉，代價是圖裡的字不能改。
> - 小圖示也不划算：等了 26 分鐘，人物的表情還被改掉。能找到原始檔就用原始檔。
> - 不想安裝，可以用官方試用網頁，但要先登入 Hugging Face 帳號，我沒登入時按下去直接失敗。自己裝要有 NVIDIA 顯卡，光下載和安裝就約 31 分鐘。

手上只剩一張流程圖的 PNG，原始檔早就找不到，現在想把「寫文章」改成「寫草稿」。PNG 裡的字只是一堆色點，點不到也改不了，平常只能整張重畫。

先看成果。上面是 AI 從 PNG 轉出來的圖，下面是我接著改的：換掉第一格的字、把字移回框的中間、第二格換成黃色、補上說明文字漏掉的「圖」字。**4 個地方，不到 1 分鐘。**

![上面是 PNG 轉換後的流程圖，第一格寫著「寫文章」而且字偏低；下面改成「寫草稿」、字回到正中間、第二格變黃色](/images/blog/unlimited-svg-image-to-svg-local-test/edit-before-after.png)

用的工具是 [Unlimited-SVG](https://github.com/baidu/Unlimited-SVG)：給它一張圖片，它會看懂內容，再重畫成可以編輯的 SVG。它免費開源，2027-01-01 查的時候 GitHub 有 6,369 顆星。

SVG 是用文字寫成的圖檔，裡面記著「這裡有一個黃色方框、框裡寫著寫文章」。所以放大不會糊，想改字就像改文章一樣。

## 我手上這張圖，該用哪個工具？

我拿部落格用過的四種圖，各轉了一次。等待時間是在我自己的電腦上量的。

| 我手上的圖 | 用哪個工具 | 會得到什麼 | 要等多久 |
|---|---|---|---|
| 流程圖、方塊圖 | **Unlimited-SVG** | 字、顏色、方框都能改，偶爾漏字 | 約 4 分鐘 |
| 折線圖這類資料圖表 | **Unlimited-SVG**，轉完逐字核對 | 曲線很準，文字可能變成別的字 | 約 5 分鐘 |
| 小圖示、頭像 | 先找原始檔 | Unlimited-SVG 會改掉表情；VTracer 的線條會斷 | 26 分鐘；VTracer 11 秒內 |
| 手繪插畫 | **VTracer** | 看起來和原圖幾乎一樣，但不能改字 | 11 秒內 |
| 照片 | 都不用，留著原本的檔案 | 轉成 SVG 只會變成一堆色塊 | 不用等 |

[VTracer](https://github.com/visioncortex/vtracer) 是另一種做法，叫描圖：沿著顏色的邊緣把形狀描下來。它不認得字，所以又快又像，但字會變成一塊塊形狀，想改只能刪掉重打。

## 流程圖用 Unlimited-SVG：等 4 分鐘，字和顏色都能改

我想把一張四個框的流程圖變回可以改字的圖。

![三張流程圖由上往下：原圖；Unlimited-SVG，框、箭頭和字都在，只有「寫文章」偏低；VTracer，最下面那行小字糊掉](/images/blog/unlimited-svg-image-to-svg-local-test/flowchart-stacked.png)

**看每張圖最下面那行小字。** 第二張 Unlimited-SVG 仍是完整的字，第三張 VTracer 已經糊成碎塊。四個框的顏色、圓角和箭頭，Unlimited-SVG 也都對。

它錯了兩個地方：說明文字少了一個「圖」字，第一格的「寫文章」位置偏低。兩個都在剛才那 1 分鐘裡修好了。

**所以你該怎麼做：** 流程圖直接用 Unlimited-SVG，轉完把每個字跟原圖對一遍，再開始改。如果只有三、四個框，重畫也花不了多少時間，不必為它特地安裝。

### 怎麼改字？用記事本打開就能改

1. 在 SVG 檔上按右鍵，用記事本或任何文字編輯器打開。
2. 搜尋你要改的字，例如「寫文章」，會找到像這樣的一段：

```xml
<text x="135" y="535" text-anchor="middle" font-size="24" font-weight="700"
      data-ocr="寫文章">寫文章</text>
```

3. 把 `>` 和 `</text>` 中間的「寫文章」改成「寫草稿」。前面 `data-ocr` 裡的字是附註，不會顯示在圖上。
4. 字的位置不對就改 `y`，數字越小越往上。我把 535 改成 518，跟其他三格對齊。
5. 要換顏色，就改那個方框的 `fill`，例如 `fill="#f9e7b8"`。
6. 存檔，把檔案拖進瀏覽器看結果。

## 圖表可以用，但每個字都要對過原圖

我想把一張折線圖轉成能改標題的版本。

![上下兩張折線圖：上面是原圖，下面是轉換後，曲線幾乎重疊；紅框 1 標出標題裡混進的日文，紅框 2 標出整串錯掉的直排軸標題](/images/blog/unlimited-svg-image-to-svg-local-test/chart-errors.png)

**先看曲線，再看紅框。** 曲線的每個尖峰都在原本的位置，錯的是字：

| 紅框 | 原圖寫的 | 轉出來變成 |
|---|---|---|
| 1 | 上的顯存用量（nvidia-smi 每秒取樣） | 上**の**顯存用量（nvidia-smi 每秒**収録**） |
| 2 | 整張卡已用顯存（GiB，含桌面） | 変形ポイン回転子（GB・高層面） |

麻煩的是第 2 個。它錯得像一句正常的字，不對照原圖很容易放過。

**所以你該怎麼做：** 圖表可以轉，但標題、座標軸、圖例和數字都要逐字核對，直排的字優先看。如果你手上還有那份數據，用試算表重畫一張更可靠。

## 小圖示別用它：等了 26 分鐘，表情還變了

我想把這個網站的小圖示變成放大也不會糊的版本。

![小圖示的三欄比較：左邊原圖；中間是 Unlimited-SVG，眼睛變細、嘴巴笑得更開；右邊是 VTracer，輪廓線斷斷續續](/images/blog/unlimited-svg-image-to-svg-local-test/compare-icon.png)

**看眼睛和嘴巴。** 中間的 Unlimited-SVG 保留了白髮、圍巾和手勢，表情卻不是原本那個人了，因為它是重新畫一張。右邊的 VTracer 位置貼著原圖，但線條斷斷續續，整張也變淡。

**所以你該怎麼做：** 圖示和頭像先去找原始檔，或請畫的人重新輸出。只有在表情不重要、又想分開改顏色時，才值得等 Unlimited-SVG：它把頭髮、圍巾、手分成不同的群組，可以單獨換色。

## 插畫別用它：跑 21 分鐘還沒畫完，改用 VTracer

我想把一張手繪封面變成 SVG。

![插畫的人物局部放大：左邊原圖；中間是 Unlimited-SVG，男孩的臉是空白的，右邊的玻璃罐和便條紙不見了；右邊是 VTracer，和原圖幾乎一樣](/images/blog/unlimited-svg-image-to-svg-local-test/illustration-zoom.png)

**看中間那個男孩的臉。** 是空白的，右邊的玻璃罐和便條紙也還沒出現。

原因在它畫圖的方式。這個 AI 是一行一行把圖「寫」成程式碼，先寫背景，再寫物件，最後寫人物。圖越細，要寫的就越長。長度用 token 計算，可以想成一小段程式碼；我把上限設在 6,000 個，跑了 21 分鐘用完，那時人物的臉還沒寫到。

把上限放寬也不划算。官方預設是 30,000 個，照我這幾張圖的速度，跑滿要 1.7 到 5.6 小時。

右邊的 VTracer 在 11 秒內就完成了，看起來和原圖幾乎一樣。代價是圖由 4,494 塊形狀拼成，檔案 1.68 MB，沒辦法靠手改內容。

**所以你該怎麼做：** 插畫用 VTracer。它有[免安裝的網頁版](https://www.visioncortex.org/vtracer/)，把圖拖進去，再存成 SVG 就好。我在 2027-01-01 用同一張插畫的縮小版試過，不用登入，5 秒內就出來。上面的比較圖和時間，用的是裝在電腦上的 VTracer 1.0.0。

## 不想安裝怎麼試？官方網頁要先登入

Unlimited-SVG 有[官方試用網頁](https://huggingface.co/spaces/baidu/Unlimited-SVG)，放在 Hugging Face（放 AI 模型和試用網頁的網站）。上傳圖片、按「Vectorize」，就會開始轉。

2027-01-01 我實際去按，網頁打得開，**但沒登入時直接失敗**。錯誤訊息說這次要用 240 秒的顯卡時間，超過上限。[Hugging Face 的說明](https://huggingface.co/docs/hub/spaces-zerogpu)寫著，沒登入的人每天只有 2 分鐘，免費帳號有 5 分鐘。

**所以你該怎麼做：** 先註冊免費帳號並登入，再挑最重要的那張圖轉。照額度算，一天大概只夠一次。我沒有用登入的帳號測過，成功與否以你看到的畫面為準。圖片會上傳到網路，內部資料不要放上去。

## 想自己裝的人看這裡

前面已經夠你選工具了。這一段給想裝在自己電腦上、不想上傳圖片的人。

### 電腦要有什麼？NVIDIA 顯卡，12GB 顯存很勉強

- **顯卡**：官方只支援 NVIDIA。我用 RTX 4070 12GB（顯存就是顯卡自己的記憶體），轉圖時最高用到 12.67 GiB，超出的部分 Windows 會借用一般記憶體，所以沒當掉。
- **系統**：官方只寫 Linux。我在 Windows 11 裝得起來，但這不是官方保證的組合。Mac 有人在[討論移植](https://github.com/baidu/Unlimited-SVG/issues/23)，我沒測。
- **空間**：PyTorch 安裝檔約 2.5 GB，模型 6.7 GB。
- **時間**：下載加安裝約 31 分鐘。

### 怎麼在 Windows 上安裝？

需要先裝好 [uv](https://docs.astral.sh/uv/)（管理 Python 環境的工具）。下面的指令在 Git Bash 執行，資料夾 `D:/tmp-usvg` 可以換成你自己的。

1. 建立 Python 3.12 環境：

```bash
mkdir -p D:/tmp-usvg && cd D:/tmp-usvg
uv venv .venv --python 3.12
```

2. 下載支援顯卡的 PyTorch。Windows 直接安裝會拿到不支援顯卡的版本，所以要指定網址。斷線時重跑同一行會接著下載：

```bash
mkdir whl && cd whl
curl -s -C - -o "torch-2.6.0+cu124-cp312-cp312-win_amd64.whl" \
  "https://download.pytorch.org/whl/cu124/torch-2.6.0%2Bcu124-cp312-cp312-win_amd64.whl"
curl -s -C - -o "torchvision-0.21.0+cu124-cp312-cp312-win_amd64.whl" \
  "https://download.pytorch.org/whl/cu124/torchvision-0.21.0%2Bcu124-cp312-cp312-win_amd64.whl"
cd ..
```

3. 安裝套件，並確認抓得到顯卡。最後印出 `2.6.0+cu124 True True` 才算裝對：

```bash
uv pip install --python .venv/Scripts/python.exe \
  whl/torch-2.6.0+cu124-cp312-cp312-win_amd64.whl \
  whl/torchvision-0.21.0+cu124-cp312-cp312-win_amd64.whl \
  transformers==4.46.3 tokenizers==0.20.3 safetensors==0.8.0 pillow==13.0.0 \
  einops==0.8.2 addict==2.4.0 easydict==1.14 accelerate==1.16.0 \
  requests==2.34.2 huggingface_hub==0.36.0
.venv/Scripts/python.exe -c "import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.is_bf16_supported())"
```

4. 下載模型，放在 D 槽：

```bash
HF_HOME=D:/tmp-usvg/hf .venv/Scripts/python.exe -c "from huggingface_hub import snapshot_download; print(snapshot_download('baidu/Unlimited-SVG'))"
```

5. 從官方 repo 下載 [infer_hf.py](https://github.com/baidu/Unlimited-SVG/blob/main/infer_hf.py)，放到同一個資料夾，再把圖片路徑接在後面執行。完成後會多一個 `output.svg`：

```bash
HF_HOME=D:/tmp-usvg/hf .venv/Scripts/python.exe infer_hf.py my-diagram.png
```

第一次啟動要等好幾分鐘，之後載入約 18 秒。

### 四張圖的原始數據

環境是 RTX 4070 12GB、Windows 11，時間從模型載入完成後開始算。

| 圖 | 尺寸 | 時間 | 輸出 token | SVG 大小 | VTracer 1.0.0 對照 |
|---|---|---:|---:|---:|---|
| 流程圖 | 1400×520 | 249 秒 | 886 | 2,697 B | 73,117 B，212 塊形狀 |
| 資料圖表 | 1320×572 | 304 秒 | 1,497 | 4,135 B | 132,567 B，297 塊形狀 |
| 網站圖示 | 180×180 | 1,564 秒 | 2,423 | 6,266 B | 24,947 B，66 塊形狀 |
| 插畫 | 1664×936 | 1,285 秒 | 6,000（用滿上限） | 沒寫完 | 1,676,175 B，4,494 塊形狀 |

每秒寫 1.5 到 4.9 個 token。四張的顯存最高都是 12.67 GiB，剛載入模型時是 6.31 GiB。VTracer 每張都在 11 秒內完成。插畫那張沒寫完，我補上結尾才能顯示出來。

### 已知限制

- **複雜的圖可能跑到最後還是失敗。** 有人回報[官方範例圖跑不出完整結果](https://github.com/baidu/Unlimited-SVG/issues/32)，也有人連[簡單的接線圖都出錯](https://github.com/baidu/Unlimited-SVG/issues/17)。
- **長方形的圖，上下會多出空白。** 模型會先把圖補成正方形，裁掉的方法寫在下面的常見問題。
- **官方評分只能參考。** 團隊自己出的 [500 張圖測驗](https://github.com/ernie-research/Unlimited-SVG-Bench)裡，它拿 68.6 分，8 個模型排第三，前兩名是 GPT-6.2 Astra（77.7）和 Gemini 4 Carbon（76.4）。題目和計分都是同一個團隊設計的。

### 可以商用嗎？

可以。它由百度的 ERNIE 團隊在 2026-12-01 釋出，程式碼和模型都是 MIT 授權，保留授權聲明就能商用和修改。技術細節在[論文](https://arxiv.org/abs/2612.24780)裡。

轉出來的圖，版權跟著原圖走。別人的圖轉成 SVG，不會因此變成你的。

![Unlimited-SVG 的 GitHub 頁面，可以看到 MIT 授權；截圖是 2026 年 12 月拍的，當時 5.7k 顆星](/images/blog/unlimited-svg-image-to-svg-local-test/github-repo.png)

## 常見問題

### Unlimited-SVG 可以用文字描述生成 SVG 嗎？

不行，一定要先給它一張圖。圖還沒畫的話，可以請 ChatGPT 或 Claude 直接寫 SVG，或用 Mermaid 這種打字就能畫流程圖的工具。要畫程式架構圖，可以看我測過的 [Archify](/blog/archify-claude-skill-architecture-diagram)，它讓 Claude 讀程式碼直接產圖。

### 8GB 顯卡跑得動 Unlimited-SVG 嗎？

我沒有 8GB 的顯卡可以測。我的 12GB 已經不夠用、要借一般記憶體，8GB 只會借更多、更慢。建議先登入官方試用網頁試一張。

### 輸出的 SVG 為什麼上下有一大片空白？

它會先把圖補成正方形，空白就是補上去的部分。用記事本打開 SVG，改掉開頭的 `viewBox`（圖的顯示範圍）就能裁掉。

橫的圖這樣算：高度是 1024 × 原圖高 ÷ 原圖寬，起點是（1024 − 高度）÷ 2。例如 1400×520 的圖，高度是 380.3，起點是 321.8，就把 `viewBox` 改成 `0 321.8 1024 380.3`。

### Unlimited-SVG 跟 Illustrator 的影像描圖差在哪？

影像描圖跟 VTracer 同一類，是把形狀描下來，字會變成形狀。Unlimited-SVG 是看懂之後重畫，字還是字。之後要改內容選 Unlimited-SVG，只要放大不糊選描圖。
