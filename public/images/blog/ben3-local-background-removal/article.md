> **懶人包**
> - 照片不想上傳，可以用 BEN3 在自己的電腦去背，輸出透明 PNG。商品、寵物全身、單一物件都適合。
> - 已經在用 BiRefNet，而且結果滿意，不用換。100 張只差約 5–8 秒，準確度也沒有全面比較好。
> - **頭髮、長毛特寫兩個都不夠好**，要留時間手動修邊。玻璃也不會變透明。
> - 只有一兩張、不介意上傳，用線上工具就好，不必裝幾 GB 的東西。
> - 沒有 NVIDIA 顯示卡也能跑，我們的電腦每張約 4.5 秒。
> - 照官方說明安裝會開不起來，用下面的指令就能避開。
> - 要把模型放進自己的產品，先看授權：BEN3 標 MIT，裡面還有 Meta 的 DINOv3。

二手商品、證件、家裡的照片，有些不想傳到去背網站。我們研究的問題是：在自己的電腦上做，品質夠不夠用？已經在用另一個免費模型 BiRefNet 的人，值不值得換成 BEN3？

![上排是木桌上的珍珠奶茶，下排是草地上的黑貓；右欄是 BEN3 去背後換成橘色背景的結果，杯子和貓的輪廓完整](/images/blog/ben3-local-background-removal/before-after.jpg)

圖說：左邊原圖，右邊是 BEN3 去背後墊上橘色。珍奶照片：Battlesnake1，黑貓：Dzkouslavia，都是 CC0。

## 還沒有去背工具就用 BEN3，用慣 BiRefNet 不必換

| 你的情況 | 建議 |
|---|---|
| 還沒有本機去背工具，照片多半是商品、寵物全身、單一物件 | 用 BEN3 |
| 已經在用 BiRefNet，結果滿意 | 不用換，處理大量照片也省不了多少時間 |
| 已經在用 BiRefNet，但輪框這類鏤空常留下背景 | 拿 20 張自己的照片比過，BEN3 比較乾淨再換 |
| 主要處理頭髮、長毛寵物特寫 | 兩個都不夠，留時間手動修邊 |

我們用同一組圖比較兩個模型，過關標準在跑之前就寫好：

| 案例 | BEN3 | BiRefNet |
|---|---|---|
| 珍珠奶茶 | 過，杯子完整 | 杯子完整 |
| 老照片裡的腳踏車 | 過，後輪還有少量殘影 | 輪框裡殘留較多背景 |
| 玻璃酒杯 | 過，但玻璃是不透明的 | 同樣不透明 |
| 黑貓 | 過，耳朵、四肢完整 | 輪廓完整 |
| 人很多的老照片 | 部分過，人都在，但留下竹竿 | 較乾淨，但少了左邊一個人 |
| 自製毛球（2,600 根細毛） | **沒過**，平均誤差 0.0358 | 0.0323，也沒過 |
| 自製車輪（36 根鋼絲） | 過，平均誤差 0.0101 | 0.0096 |
| 黑貓影片 5 秒 | 過，120 格都抓到貓 | 沒測 |

「平均誤差」是輸出遮罩和標準答案的差距，0 是完全一樣，我們訂 0.02 以下算過。有標準答案的只有毛球和車輪，兩張都是 BiRefNet 略好。其他案例由我們放大檢查。

差別最明顯的是腳踏車：

![鹿港老照片裡的腳踏車放大比較：BiRefNet 的後輪中間留下一大塊深色背景，BEN3 的後輪大致清空，但仍有幾道灰色殘影](/images/blog/ben3-local-background-removal/bicycle-wheel.jpg)

圖說：約 1934 年的鹿港，施吉祥攝，公有領域。BiRefNet 的後輪留下一大塊背景；BEN3 乾淨得多，但輪框裡還看得到殘影，不是全清。

官方模型卡也有一張和 BiRefNet 的比較表，但它寫明那是另一個研究版本 MHFNet 的成績，**不是公開下載的這個 BEN3**。官方網站上的完整版多一個修邊的融合網路，也沒有包含在下載檔裡，所以不能拿官網展示圖來期待本機的結果。

**所以你該怎麼做：** 不要看官網的展示圖決定。拿自己最常處理的那種照片試 5 張，再決定要不要用。

## 在 Windows 安裝：照貼指令，版本號不要省

顯示卡版加模型約 3.7 GB，CPU 版約 1.3 GB，`uv` 的下載快取另計。沒有 NVIDIA 顯示卡也能跑，只是比較慢。

先裝 `uv`，它會幫忙準備 Python。裝完關掉 PowerShell 再重開：

```powershell
winget install astral-sh.uv
```

建立一個資料夾，之後的指令都在裡面執行：

```powershell
mkdir ben3
cd ben3
uv venv --python 3.11
```

接著裝 PyTorch，**兩行選一行**。有 NVIDIA 顯示卡，下載約 1.8 GB：

```powershell
uv pip install torch==2.13.0 --index-url https://download.pytorch.org/whl/cu130
```

沒有 NVIDIA 顯示卡，下載約 116 MB：

```powershell
uv pip install torch==2.13.0 --index-url https://download.pytorch.org/whl/cpu
```

再裝 BEN3 的程式和模型：

```powershell
uv pip install transformers==5.24.1 https://github.com/PramaLLC/BEN3/archive/4187bdda0c63b1d294a1d695f226b1ef683c4c8f.zip
uvx --from huggingface_hub hf download PramaLLC/BEN3 ben3.safetensors --local-dir .
```

`transformers==5.24.1` 不要省略。2026-12-30 我們照官方說明安裝，裝到的是 5.27.1，一執行就停在這行：

```text
AttributeError: 'DINOv3ViTModel' object has no attribute 'rope_embeddings'
```

這個屬性從 5.26.0 起被拿掉，退回 5.24.1 就正常。

## 去背一張照片，只要一行指令

把照片複製到剛才的 `ben3` 資料夾，假設檔名是 `photo.jpg`：

```powershell
.\.venv\Scripts\ben3.exe image photo.jpg photo-cutout.png --weights ben3.safetensors
```

跑完沒有任何訊息就是成功，資料夾裡會多一個 `photo-cutout.png`，尺寸和原圖一樣，背景是透明的。程式會自己選擇顯示卡或 CPU；想強制用 CPU，最後加上 `--device cpu`。

照片檔名有空格時，前後加上雙引號，例如 `"我的 照片.jpg"`。

## 整個資料夾，用我們的小程式一次處理

官方指令一次只吃一張，每張都要重新載入模型。我們寫了一支小程式，只載入一次就處理整個資料夾：

```powershell
Invoke-WebRequest https://yanchen.app/images/blog/ben3-local-background-removal/cutout.py -OutFile cutout.py
.\.venv\Scripts\python.exe cutout.py photos --preview
```

`photos` 換成你的照片資料夾。執行時長這樣（這次只用 CPU，電腦同時在忙別的事，秒數比後面的速度表久）：

```text
載入模型（cpu）…
a1-bubbletea.jpg → cutout\a1-bubbletea.png  8.82 秒，留下 30%
a2-bicycle.jpg → cutout\a2-bicycle.png  9.19 秒，留下 6%
a4-cat.jpg → cutout\a4-cat.png  8.61 秒，留下 29%
完成 3 張，失敗 0 張
```

- 透明 PNG 放在 `cutout` 資料夾，原檔不會被改。
- `--preview` 會在 `cutout\preview` 多存一份粉紅底的圖。透明圖在白底上看不出殘影，用這份檢查比較快。
- iPhone 的 HEIC 會略過並列出檔名，先轉成 JPG。
- 某一張壞掉不會中斷，最後會列出失敗幾張。
- 我們拿帶有 GPS 位置的 JPG 測過，輸出的 PNG 沒有留下拍攝位置。

## 沒有顯示卡，100 張大約等 7–8 分鐘

| 執行方式 | BEN3 每張 | BiRefNet 每張 | 整張顯示卡的記憶體峰值 |
|---|---:|---:|---:|
| RTX 4070，連續跑的中位數 | 0.10–0.16 秒 | 0.16–0.23 秒 | BEN3 2,591 MB；BiRefNet 3,127 MB |
| 只用 CPU（i9-13900KF） | 約 4.5 秒 | 沒測 | 不使用 |

100 張照片用 CPU 大約要 7–8 分鐘。電腦同時忙別的事時會更久，我們量過每張 9–15 秒。

逐張相比，BEN3 的速度是 BiRefNet 的 1.4–1.7 倍，但兩個都很快，每張只差 0.05–0.08 秒。換算成 1,000 張，大約省 1 分鐘。

載入模型的時間另外算，每次啟動只要一次。BEN3 的顯示卡版兩次載入花了 7.6 秒和 12.1 秒，CPU 版 6.3 秒。

照片大小影響不大，因為模型都是先縮成 1024 × 1024 判斷，再把遮罩放大回原尺寸。這也表示很大的照片，邊緣細節不會跟著變多。

這些數字量於 2026-12-31 09:38–09:44，每輪前後都確認沒有其他運算程式或遊戲在跑。顯示卡的做法是同一張圖連跑 4 次，去掉第一次後取中位數，兩個模型正反順序各量一輪；CPU 是每張跑 3 次取中位數。顯示卡版載入後的第一張會比較久，BEN3 是 0.7–1.0 秒。

**所以你該怎麼做：** 不用為了速度選模型，兩個都夠快。偶爾處理幾張，裝 CPU 版就好，下載也小很多。

## 細毛、玻璃、多個主體和鏤空容易失敗

![自製毛球邊緣放大比較：兩個模型都漏掉外圍細毛，BiRefNet 在毛之間留下較多深色背景，BEN3 清得較多但也把部分毛一起去掉](/images/blog/ben3-local-background-removal/furball-fail.jpg)

圖說：毛球是我們用程式畫的，背景照片：Saimmx，CC0。兩個模型的細毛都沒過關。

- **細毛、髮絲**：不是漏掉，就是夾著背景的顏色。貓的全身照可以，毛髮特寫不行。
- **玻璃、透明塑膠**：形狀抓得到，但不會變成半透明。換到新背景上，會看到杯子裡還是原本的背景。
- **主體很多**：模型自己決定誰是主體，沒有辦法點選「只留這個」。人多的老照片，我們得到多餘的竹竿。
- **鏤空**：輪框、椅背、籃子要放大看，常有殘影。

影片也能做，但不是即時：我們的 5 秒 1080p 影片花了 28.3 秒。

**所以你該怎麼做：** 這四種照片先挑出來，去背後用 `--preview` 的粉紅底檢查，有殘影就手動修。

## 只有一兩張，用線上工具就好

- **只有一兩張、內容不介意上傳**：用線上工具。為了兩張圖裝幾 GB 的東西不划算。
- **毛髮、合成要求高**：BiRefNet 在我們的毛球圖誤差略低，但也沒過標準。交件的圖要留時間修邊。
- **已經有順手的 BiRefNet 流程**：不必為了速度換，省下的時間很少，準確度也沒有比較好。
- **不想碰指令**：這個做法全程用 PowerShell，沒有視窗介面。可以看下面的 Claude Code 做法。

## 授權沒有禁止商用，放進產品前要多看一份條款

以下是 2026-12-30 查到的官方原文，這不是法律意見：

| 對象 | 官方寫法 |
|---|---|
| [BEN3 模型卡](https://huggingface.co/PramaLLC/BEN3) | "released under the MIT License, **subject to applicable third-party licensing terms**" |
| 模型檔的內容 | "include the full DINOv3 encoder state"，也就是裡面含有 Meta 的 DINOv3 |
| [DINOv3 授權](https://github.com/facebookresearch/dinov3/blob/main/LICENSE.md) 1.a | 給予免權利金的有限授權，可以 "use, reproduce, distribute, copy, create derivative works" |
| DINOv3 授權 1.b.i | 散布 DINO Materials 或衍生作品時，只能依同一份條款，而且 "provide a copy of this Agreement" |
| DINOv3 授權 1.b.v | 不得用於軍事、核能、間諜、槍枝武器等用途，也要遵守貿易管制 |

我們的理解：

- **拿它處理自己的商品照**：我們讀到的兩份條款都沒有禁止商業使用，但有上面的用途限制。
- **把模型檔放進自己的軟體，或重新上傳**：不能只附 MIT。DINOv3 的條款要一起帶上，並附一份副本。
- **還不清楚的地方**：BEN3 沒有逐條說明「第三方條款」是哪些，GitHub 上也沒有獨立的 LICENSE 檔，模型頁的檔案清單裡沒有 DINOv3 授權副本。要包進產品販售，先問 Prama LLC 或找懂授權的人確認。

模型檔本身的授權，和照片的著作權、肖像權是兩回事。用別人的照片仍然要另外取得同意。

## 也可以叫 Claude Code 代做，但預覽圖會傳給 Claude

可以。我們把上面的流程包成一個 skill，用一句「把 photos 資料夾的照片去背」就會檢查環境、去背，再看過檢查圖回報哪幾張有問題。

1. 下載 [ben3-cutout-skill.zip](/images/blog/ben3-local-background-removal/ben3-cutout-skill.zip)。
2. 解壓縮，把 `ben3-cutout` 資料夾放進專案的 `.claude\skills\`。
3. 在專案資料夾開 Claude Code，直接說要去背哪個資料夾。

第一次會先問你要不要下載模型和 PyTorch。去背在你的電腦上算，但 **Claude Code 檢查結果時會打開預覽圖，圖片內容會傳給 Claude**。照片完全不能外流時，不要用這個 skill，改用前面的 PowerShell 指令。

動手寫之前，我們找過現成的 skill：[bg-remove](https://github.com/peterkrueck/Claude-Code-Development-Kit)（MIT）用 rembg 跑 BiRefNet，步驟以 macOS 和 Linux 的指令寫成，一次一張；[rembg-ops](https://github.com/0xDarkMatter/claude-mods)（MIT）專門處理插畫和貼圖。用 Mac 或要處理插畫的話，可以先看這兩個。

## 測試條件

- 電腦：Windows 11、Intel i9-13900KF、64 GB 記憶體、RTX 4070 12 GB。
- 版本：BEN3 `65375e5`（2026-12-10 更新）、BiRefNet `ZhengPeng7/BiRefNet`、PyTorch 2.13.0、transformers 5.24.1。
- 圖片：Wikimedia Commons 的 CC0 與公有領域照片，加上兩張自己畫的合成圖。只有 8 個案例，換成你的照片結果可能不同。
- 安裝指令：CPU 和顯示卡兩條路線都在全新資料夾照抄跑過，安裝、單張、整個資料夾都成功。
- 沒測到的：AMD 與 Intel 顯示卡、Mac、4 GB 以下的顯示卡、真人頭髮特寫。

先拿 5 張自己的照片跑一次，用 `--preview` 的粉紅底圖看邊緣。5 張裡有 4 張不用修，就值得把整個資料夾交給它。
