> **懶人包**
> - 想在自己的電腦生影片：要主角看得清楚，用 LTX-2.5；要邊跑邊工作，或一次排很多支，用 Wan2.2 5B。
> - 電腦記憶體只有 32 GB，不建議跑 LTX-2.5。64 GB 的電腦跑起來，可用記憶體最低只剩 2.7 GB。
> - 12 GB 的 RTX 4070 跑得動，5 秒有聲影片花 199 秒，和 Wan 差不多快。
> - **開跑前先關掉其他程式，再加上自動停止的保護**。我跑 3 次有 2 次被停掉，其中 1 次沒拿到成品。
> - 聲音幾乎聽不到，要自己放大。整段只有低頻環境聲，要發短片得另外配音效。
> - 年營收未滿 1,000 萬美元可以免費商用，公開時要標明是 AI 生成。

用自己的顯卡生影片，最怕主角糊掉，或跑到一半整台電腦當掉。LTX-2.5 是 Lightricks 在 2026 年 8 月公開的影片模型，畫面和聲音會一起生成。我想知道的是：家裡這張 12 GB 的 RTX 4070，能不能拿它取代現在用的 Wan2.2 5B？

這次用的是 GGUF 版，也就是壓縮過、比較省顯存的檔案。

12 月 28 日我在自己的電腦上跑了一輪。以下的時間、記憶體和畫面，都來自這次的紀錄。

## 要主角清楚選 LTX-2.5，要邊跑邊工作選 Wan2.2

| 你的情況 | 我的建議 |
|---|---|
| 12 GB 顯卡、64 GB RAM，要畫質 | 用 LTX-2.5，先清出 RAM，加上自動停止的保護，後面附程式 |
| 跑的時候還要用電腦工作 | 用 Wan2.2 5B，可用 RAM 還有 22 GB |
| RAM 只有 32 GB | 不建議照這份設定跑，光是程式就用到 26.5 GB |
| 要一次排很多支 | 先用 Wan；LTX 這次 3 次停了 2 次，還不適合放著過夜 |
| 公司年營收超過 1,000 萬美元 | 用 Apache-2.0 的 Wan，或先談 LTX 付費授權 |

我自己會把 LTX-2.5 用在需要看清楚主角的鏡頭，大量試拍繼續用 Wan。下一步要試的是更小的文字編碼器，因為現在最佔空間的就是它。

## 同一段提示詞，LTX 的貓清楚，Wan 的貓一走就糊

上排是 LTX-2.5，下排是 Wan2.2 5B，兩邊用同一段 prompt、同解析度、同樣 121 幀，seed 都是 42。

![LTX-2.5 與 Wan2.2 5B 同 prompt 的三個時間點對比：LTX 的橘貓輪廓和虎斑清楚，Wan 的貓在第 2.5 秒走動時整隻糊掉](/images/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/ltx-vs-wan-frames.jpg)

影片都是 AI 生成的，可以直接點開看：[左右並排版](/images/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/ltx-vs-wan-side-by-side.mp4)（左 LTX、右 Wan，聲音已放大 30 dB）、[LTX 原始檔](/images/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/ltx25-original.mp4)（聲音沒動過）。

prompt 要的是：夜晚的書桌，一隻蓬鬆的橘色虎斑貓從左走到右，經過發亮的螢幕，中途停下來看一眼再繼續走，鏡頭固定不動。

| 要求 | LTX-2.5 | Wan2.2 5B |
|---|---|---|
| 橘色虎斑貓 | 毛色、斑紋、耳朵、四肢都清楚 | 變成棕白長毛貓，幾乎看不到耳朵 |
| 走動時的清晰度 | 只有腳掌和尾巴有一點模糊 | 第 2.5 秒整隻糊掉，停下來才比較清楚 |
| 從左走到右 | 走到螢幕前就停住 | 走到桌子中間就停住 |
| 鏡頭固定 | 有輕微推移 | 固定 |
| 螢幕畫面 | 5 秒內一直在變 | 大致穩定 |

兩個模型都沒做到「看一眼再繼續走」。Wan 的鏡頭反而比較聽話，LTX 贏在貓本身。

**所以你該怎麼做：** 主角是重點的鏡頭用 LTX；鏡頭一定要固定不動，先試 Wan。兩個都不要期待它照順序演完動作。

這是一段 prompt、各一支影片的比較，足夠讓我決定下一步要用誰，還不能當成兩個模型的總排名。

## 速度差不多，差別在電腦記憶體

| 項目 | LTX-2.5 Q4 GGUF | Wan2.2 5B fp8 |
|---|---:|---:|
| 生成時間（含載入模型） | 199 秒 | 204 秒 |
| 顯存最高（整張卡） | 11,991 MiB | 10,517 MiB |
| 程式用掉的記憶體最高 | 26.5 GB | 14.6 GB |
| 系統可用 RAM 最低 | **2.7 GB** | 22.5 GB |
| 聲音 | 有，很小聲 | 沒有 |
| 授權 | 年營收未滿 1,000 萬美元免費商用 | Apache-2.0 |

速度打平。差別在 RAM，也就是電腦的記憶體，和顯卡上的顯存是兩回事：Wan 跑完還剩 22 GB，LTX 幾乎把 64 GB 用光。

原因是模型檔很大。這次用到的 5 個檔案共 40.1 GiB，最大的不是影片模型，而是文字編碼器。

| 檔案 | 大小 | 放到 `ComfyUI/models/` 底下 |
|---|---:|---|
| `ltx-2.5-22b-distilled-UD-Q4_K_XL.gguf` | 13.04 GiB | `unet/` |
| `gemma4-12b-with-proj-ltx-2.5-bf16.safetensors` | **24.46 GiB** | `text_encoders/` |
| `ltx-2.5-video-vae-conv-bf16.safetensors` | 1.35 GiB | `vae/` |
| `ltx-2.5-audio-vae-bf16.safetensors` | 0.34 GiB | `vae/` |
| `ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors` | 0.93 GiB | `latent_upscale_models/` |

**所以你該怎麼做：** 先看電腦有多少 RAM，再看顯卡。換更小的 GGUF 只會縮小第一列，24.46 GiB 的文字編碼器還是要載入。

## 3 次有 2 次被停掉，開跑前先清出記憶體

我讓一支看門狗每 10 秒檢查一次，可用 RAM 低於 4 GB 持續 30 秒，就把 ComfyUI 整個停掉。

![四次執行的系統可用 RAM 曲線：Wan2.2 5B 維持在 22 GB 以上，三次 LTX-2.5 都掉到 4 GB 附近，其中兩次觸發停止](/images/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/ram-available-during-runs.png)

| 執行 | 開跑時可用 RAM | 最低 | 結果 |
|---|---:|---:|---|
| 第 1 次，1024×576、5 秒 | 31.4 GB | 2.7 GB | 影片存好 20 秒後被停，成品有拿到 |
| 第 2 次，同樣設定 | 26.5 GB | 3.4 GB | **生成途中被停，沒有成品** |
| 第 3 次，768×448、4 秒 | 約 26 GB | 3.6 GB | 162.8 秒跑完 |

第 2 次少了約 5 GB 的起跑空間，就沒跑完。

**所以你該怎麼做：** 開跑前先關掉 WSL 和其他吃記憶體的程式，盡量讓可用 RAM 有 32 GB 以上；湊不到就改用 768×448。32 GB 是從這三次推出來的，我還沒有用它重跑驗證。

還有一點容易漏掉：第 1 次影片存好之後，ComfyUI 閒著也佔住 23 GB。跑完就關，不要放著。

## 加兩層保護，記憶體見底前先停掉程式

同一天稍早，我測另一個模型 LongCat 時沒有加任何保護，整台電腦當掉。之後每次執行都加兩層保護，電腦沒有再當過。

LTX 當天沒加保護時也跑完過 3 次，所以不是一跑就會當。我加保護，是因為它已經把可用 RAM 壓到 3 GB，這時再多開一個大程式就很危險。

1. **Job Object 上限**：這是 Windows 內建的功能，可以把一個程式和它的所有子程序綁成一組，限制總共能用多少記憶體。我設 56 GB，超過時程式自己會收到記憶體不足的錯誤。
2. **看門狗**：盯整台電腦的可用 RAM，太低就停掉整組程式。

這次真正派上用場的是第 2 層。LTX 最高只用到 26.5 GB，離 56 GB 很遠，但加上電腦上其他程式，RAM 還是見底。只設上限擋不住這種情況。

我把兩層整理成一個檔案：[下載 safe_run.py](/images/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/safe_run.py)，只用 Python 標準函式庫，不用另外裝套件。放到 ComfyUI 資料夾，用它來啟動：

```powershell
python safe_run.py --cap-gb 56 --min-free-gb 4 --seconds 30 -- .\venv\Scripts\python.exe main.py --listen 127.0.0.1 --port 8189 --reserve-vram 1.5 --disable-pinned-memory
```

`--` 後面是你平常啟動 ComfyUI 的指令，Python 路徑換成自己的。

| 參數 | 作用 | 怎麼調 |
|---|---|---|
| `--cap-gb 56` | 這組程式的記憶體上限 | 我用總 RAM 減 8 GB |
| `--min-free-gb 4` | 可用 RAM 的停止線 | 電腦還要做別的事就調高 |
| `--seconds 30` | 低於停止線多久才停 | 避免短暫下降就誤停 |
| `--reserve-vram 1.5` | ComfyUI 參數，留 1.5 GB 顯存給系統 | 同時開其他用顯卡的程式就調高 |
| `--disable-pinned-memory` | ComfyUI 參數，不鎖住實體 RAM | 保留 |

核心只有這幾行。先把自己放進 Job，後面啟動的程式就會自動被一起管住：

```python
info.Basic.LimitFlags = LIMIT_JOB_MEMORY | LIMIT_PRIORITY_CLASS | LIMIT_KILL_ON_JOB_CLOSE
info.Basic.PriorityClass = BELOW_NORMAL
info.JobMemoryLimit = int(cap_gb * GB)
check(k32.SetInformationJobObject(job, EXTENDED_LIMIT_INFORMATION, ctypes.byref(info), ctypes.sizeof(info)))
check(k32.AssignProcessToJobObject(job, k32.GetCurrentProcess()))
```

用之前先確認它真的會擋。第一行把上限設成 1 GB、再要 1.5 GB；第二行把停止線設成 1000 GB，一定會觸發：

```powershell
python safe_run.py --cap-gb 1 -- python -c "b=bytearray(3*2**29)"
python safe_run.py --min-free-gb 1000 --seconds 4 --interval 2 -- python -c "import time;time.sleep(60)"
```

我的結果：第一行出現 `MemoryError`，第二行 7 秒後印出 `KILL: memory limit reached`。這個單檔版是寫文時從原本的三支腳本整理的，測過這兩種情況，也用 CPU 模式啟動過 ComfyUI；上面表格的 LTX 數據來自原本那三支。

## 在 ComfyUI 照做：下載模型、下載流程檔、送出

我用的是 ComfyUI 0.50.0，加上 [ComfyUI-GGUF](https://github.com/city96/ComfyUI-GGUF)。原本那套 v0.4.0 不認得 LTX-2.x，所以我另外裝一套新的，模型資料夾共用。

**1. 下載模型**，在 ComfyUI 資料夾執行，會用掉 40.1 GiB：

```powershell
hf download unsloth/LTX-2.5-GGUF distilled/ltx-2.5-22b-distilled-UD-Q4_K_XL.gguf text_encoders/gemma4-12b-with-proj-ltx-2.5-bf16.safetensors vae/ltx-2.5-video-vae-conv-bf16.safetensors vae/ltx-2.5-audio-vae-bf16.safetensors latent_upscale_models/ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors --local-dir models
Move-Item models\distilled\*.gguf models\unet\
```

**2. 下載 workflow**：[LTX-2.5 版](/images/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/ltx25_t2av_1024x576_5s_api.json)、[Wan2.2 對照版](/images/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/wan22_ti2v5b_t2v_1024x576_5s_api.json)。兩份都是 API 格式，就是這次實際送出去的內容。

**3. 送出**。先用上一節的指令啟動 ComfyUI，再開另一個視窗：

```powershell
python -c "import json,urllib.request as u;p=json.load(open('ltx25_t2av_1024x576_5s_api.json',encoding='utf-8'));print(u.urlopen(u.Request('http://127.0.0.1:8189/prompt',json.dumps({'prompt':p}).encode(),{'Content-Type':'application/json'})).read().decode())"
```

成品會存在 `output/eval-2026-12/`。

這份 workflow 分兩段跑，先小後大：

```kroki:mermaid
flowchart TD
  A[prompt] --> B[512×288 畫面＋聲音<br/>8 步]
  B --> C[畫面放大 2 倍]
  C --> D[1024×576 精修<br/>3 步]
  D --> E[解碼畫面和聲音]
  E --> F[有聲 mp4]
```

要自己改的話，注意這幾項：

| 設定 | 這次的值 | 說明 |
|---|---|---|
| 第一段尺寸 | 512×288 | 成品是它的 2 倍，寬高都要是 32 的倍數 |
| 幀數 | 121（5 秒，24 fps） | 除以 8 要餘 1，例如 97、121 |
| CFG | 1.0 | distilled 版的設定 |
| sampler | `euler_ancestral` | 兩段都一樣 |
| 影片解碼 | `VAEDecodeTiled`，512／重疊 64 | 分塊解碼，降低顯存尖峰 |

記憶體不夠時，把第一段改成 384×224、幀數改成 97，成品就是 768×448、4 秒，也就是第 3 次的設定。

## 聲音太小用 ffmpeg 放大，音效要另外配

原始檔平均 −56.1 dB、最大 −35.8 dB，正常音量播放幾乎聽不到。用 ffmpeg 放大 30 dB，畫面不重新壓縮：

```bash
ffmpeg -i input.mp4 -c:v copy -af volume=30dB -c:a aac louder.mp4
```

放大後平均 −26.1 dB、最大 −5.8 dB，沒有爆音。每支影片音量不同，先量再決定要放大多少，最大值留在 −1 dB 以下：

```bash
ffmpeg -i input.mp4 -af volumedetect -vn -f null -
```

不過放大只解決音量。我看了頻譜，整段是持續的低頻環境音，看不到貓踩在桌上的腳步聲。這次的 prompt 沒有寫任何聲音，寫了會不會更好，我還沒測。要發短片的話，我會另外配音效。

## 年營收未滿 1,000 萬美元可以商用，要標明 AI 生成

可以，有條件。我在 12 月 28 日讀了[官方授權全文](https://github.com/Lightricks/LTX-2/blob/main/LICENSE-2_x)，版本是 2026 年 11 月 11 日修訂。

| 情況 | 規定 |
|---|---|
| 年營收未滿 1,000 萬美元 | 免費，可以商用 |
| 年營收 1,000 萬美元以上 | 要付費授權；非商用的測試和研究除外 |
| 集團公司 | 子公司、關係企業的營收合併計算 |
| 公開生成的內容 | 要清楚標明是機器生成 |
| 做產品和 Lightricks 競爭 | 不論營收多少，都要另外取得授權 |
| 浮水印、來源標記 | 不能移除或繞過 |
| 生成的影片 | Lightricks 原則上不主張權利，使用責任在你 |

營收在門檻以下的個人和公司，要特別記得「標明 AI 生成」這一條。這是我讀條文的整理，不是法律意見，金額大的案子請找律師確認。GGUF 版是 unsloth 做的量化檔，沿用同一份授權。

## 延伸資源

- [LTX-2.5 官方模型頁](https://huggingface.co/Lightricks/LTX-2.5)
- [unsloth/LTX-2.5-GGUF](https://huggingface.co/unsloth/LTX-2.5-GGUF)：各種量化大小
- [微軟文件：Job Objects](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects)
- [RTX 4070 跑 Wan2.2 圖生影片](https://yanchen.app/blog/rtx-4070-wan22-i2v-loop/)：第一次在 12 GB 顯卡跑影片，從這篇開始
- [24 種運鏡術語實測](https://yanchen.app/blog/ai-video-camera-movement-terms-wan22-test/)：哪些運鏡 Wan2.2 聽得懂

想把本機影片生成接進公司的內容流程，可以看[合作方式](https://yanchen.app/services/)。
