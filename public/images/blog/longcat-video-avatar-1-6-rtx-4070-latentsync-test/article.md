> **懶人包**
> - 手上只有一張照片，用 LongCat：眼睛、頭和肩膀都會動，不是只有嘴巴在動。
> - 已經有本人講話的影片，只想改台詞或換語言，用 LatentSync 1.5：它只改嘴巴，畫質保留，也比較快。
> - LatentSync 1.6 要 18 GB 以上的顯卡才值得考慮，在 12 GB 上跑了約 42 分鐘。
> - 12 GB 顯卡跑 LongCat，8.6 秒的中文約 5 分鐘。解析度先用 384×512，放大來看會偏軟。
> - 語音要先去掉背景音樂，不然嘴形大約 1 秒後就跟不上。
> - LongCat 可以商用。用真人的照片或聲音，要先取得本人同意。

想做一支說話影片，手上卻只有一張照片。最怕做出來只有嘴巴在動，一看就是照片在講話。

我想知道家裡這張 12 GB 顯卡做不做得到，所以把同一張照片、同一段語音，分別丟給 LongCat 和兩個版本的 LatentSync。

![LongCat 1.6、LatentSync 1.5、LatentSync 1.6 並排播放的無聲動畫，只有 LongCat 的頭和眼睛在動](/images/blog/longcat-video-avatar-1-6-rtx-4070-latentsync-test/longcat-vs-latentsync-silent.webp)

畫面裡的人是 Z-Image-Turbo 生成的虛構人物。語音用 BreezyVoice 合成，參考音來自 Common Voice 公開資料集，那是真人志工的錄音，所以這篇只放無聲畫面。

## 只有照片選 LongCat，已經有影片選 LatentSync 1.5

- **手上只有一張照片**：LongCat 1.6。整張臉都會動，8.6 秒的影片約 5 分鐘跑完。
- **已經有本人講話的影片，只想換語言或改台詞**：LatentSync 1.5。眨眼和動作原本就在影片裡，畫質也保留。
- **顯卡有 18 GB 以上**：LatentSync 1.6 才值得考慮。
- **要直接交出高解析度成品**：12 GB 上的 LongCat 還不夠，要另外處理放大。

## LongCat 重畫整個畫面，LatentSync 只改嘴巴

它是美團 LongCat 團隊開源的說話影片模型，Hugging Face 頁面的日期是 2026 年 11 月 13 日。給它一張起始圖、一段提示詞和一段語音，它會重新生成整個畫面，嘴、臉、頭和身體一起動。

LatentSync 的做法不同。它吃的是一支影片，只重畫嘴巴附近，其他像素照舊。這個差別決定了後面所有結果。

## 8.6 秒的影片，12 GB 顯卡跑了約 5 分鐘

測試機是 RTX 4070 12 GB、64 GB RAM、Windows，ComfyUI 0.50.0。LongCat 用的是 int8 量化版，也就是壓縮過、比較省顯存的版本。

| 項目 | 實測值 |
|---|---|
| 輸出 | 384×512、25 fps、216 幀、8.64 秒 |
| 總時間 | 312.8 秒，含載入模型 |
| 每段時間 | 約 96 秒，共 3 段 |
| 顯存峰值 | 11.6 GB（整張卡） |
| 程式記憶體峰值 | 16.0 GB |
| 系統可用 RAM 最低 | 24.0 GB |

顯存那一列不能解讀成「剛好需要 11.6 GB」。ComfyUI 的動態顯存會把卡填滿，節點作者在 24 GB 的 RTX 4090 上量到的也是約 24 GB。

長度是一段一段接出來的。每段 93 幀，下一段會重用前一段的最後 13 幀，所以第 2 段起每段只多 80 幀，也就是 3.2 秒。照這個速度推算，1 分鐘的影片要 19 段，大約 30 分鐘。官方說可以生成 10 分鐘以上，我只測到 8.6 秒，長片的臉會不會跑掉還沒驗證。

**所以你該怎麼做：** 先做 10 秒以內的短片。要做 1 分鐘，先留 30 分鐘，做完在中段和尾段各看一次臉有沒有變。

## 12 GB 顯卡先用 384×512，512×768 會跑到一半失敗

| 解析度 | 12 GB 上的結果 |
|---|---|
| 384×512 | 3 段全部跑完 |
| 512×768 | 前兩次都在第 2 段出現 out of memory；第 3 次也停在第 2 段，整台電腦被拖垮 |

第 1 段過得去、第 2 段才爆，原因在接續。從第 2 段開始，節點要多存一份前段畫面的快取，512×768 就是在建立這份快取時顯存不夠。所以試新解析度時，**至少要跑到第 2 段**才算數。

除了解析度，我還改了一個設定：成功的那次加了 `--disable-pinned-memory`，失敗的那幾次沒有。解析度是主要的差別，但我沒有拆開單獨測過。384×512 和 512×768 中間的尺寸也還沒試。

代價是畫質。384×512 放在手機上看還可以，放大就偏軟，要做成直式短片得再接一道放大。

**所以你該怎麼做：** 從 384×512 開始。想試更大的尺寸，先把 `max_segments` 設成 2，確認第 2 段過得去再跑整支。

## 同一張臉比較：LongCat 會眨眼，LatentSync 只有嘴巴動

LatentSync 需要影片當輸入，我就把同一張照片做成 9 秒的靜止影片餵給它。

![三個模型在第 1、2.5、4.5、6、7.8 秒的畫格對照，LongCat 有閉眼和歪頭，LatentSync 只有嘴形變化](/images/blog/longcat-video-avatar-1-6-rtx-4070-latentsync-test/longcat-vs-latentsync-frames.webp)

LongCat 在第 2.5 秒閉眼，第 7.8 秒頭微微抬起。LatentSync 兩個版本從頭到尾眼睛沒眨過。

為了不只靠眼睛看，我把三支影片縮到同樣大小，算每個部位跟第一幀的平均亮度差（0 到 255，越大代表動越多）：

| 部位 | LongCat 1.6 | LatentSync 1.5 | LatentSync 1.6 |
|---|---|---|---|
| 眼睛 | 23.3 | 0.1 | 0.2 |
| 頭頂 | 11.8 | 0.1 | 0.1 |
| 肩膀 | 11.2 | 0.1 | 0.1 |
| 嘴巴 | 19.9 | 7.4 | 5.8 |

LatentSync 的眼睛、頭、肩膀幾乎是 0，壓縮雜訊等級。LongCat 的嘴巴數字包含了整顆頭的移動，不能當成「嘴形準三倍」。

![三個模型的嘴部特寫，LongCat 有圓唇和露齒，LatentSync 的嘴形變化較小](/images/blog/longcat-video-avatar-1-6-rtx-4070-latentsync-test/mouth-closeup-comparison.webp)

嘴部特寫看得更清楚。LongCat 有圓唇、露齒、閉合，變化最大。LatentSync 1.5 偏糊，1.6 清楚一些，但張開的幅度一樣小。

**所以你該怎麼做：** 在意眼神和動作，用 LongCat。原本的影片裡人就會眨眼、會動，用 LatentSync 就夠。

速度和資源是另一回事：

| | LongCat 1.6 int8 | LatentSync 1.5 | LatentSync 1.6 |
|---|---|---|---|
| 輸出解析度 | 384×512 | 768×1024 | 768×1024 |
| 時間 | 313 秒（含載入） | 推論 127 秒，含載入 211 秒 | 推論 2,506 秒，約 42 分鐘 |
| 顯存 | 11.6 GB | 8.8 GB | 13.0 GB，超過這張卡 |
| 程式記憶體峰值 | 16.0 GB | 14.1 GB | 26.3 GB |

LatentSync 1.6 慢，是因為 12 GB 不夠它用。[LatentSync 官方 README](https://github.com/bytedance/LatentSync) 寫的最低推論顯存是 1.5 版 8 GB、1.6 版 18 GB。它在我的卡上沒有報錯，只是溢出到共享記憶體，然後慢慢跑完。

對嘴準不準，我沒有可靠的分數。這次只用一張臉、一段 8.6 秒的語音，看得出動作差異，評不了同步精度。

**所以你該怎麼做：** 正式做之前，先拿自己的照片和語音跑一小段，看嘴形對不對得上。

## 在 ComfyUI 照做的 6 個步驟

**1. 安裝節點。** 在 ComfyUI-Manager 搜尋 `LongCat Avatar Native`，裝好後重開 ComfyUI。我用的是 v1.0.0，不需要另外裝 Python 套件。

**2. 下載模型。** 前四個檔案在 [PedroMarinhoDev/LongCat-Video-Avatar-1.6-ComfyUI](https://huggingface.co/PedroMarinhoDev/LongCat-Video-Avatar-1.6-ComfyUI)，合計 19.2 GiB。後兩個跟 Wan 2.1 共用，跑過 Wan 的人應該已經有了。

| 放在 `ComfyUI/models/` 底下 | 檔案 | 大小 |
|---|---|---|
| `diffusion_models/longcat-video-avatar/` | `longcat_video_avatar_1.6_int8_convrot.safetensors` | 14.88 GiB |
| `loras/longcat-video-avatar/` | `longcat_video_avatar_1.6_dmd_lora_bf16.safetensors` | 1.55 GiB |
| `loras/longcat-video-avatar/` | `longcat_video_avatar_1.6_opsd_lora_bf16.safetensors` | 1.55 GiB |
| `audio_encoders/` | `whisper_large_v3_encoder_fp16.safetensors` | 1.19 GiB |
| `text_encoders/` | `umt5_xxl_fp8_e4m3fn_scaled.safetensors` | 共用 |
| `vae/` | `wan_2.1_vae.safetensors` | 共用 |

**3. 啟動 ComfyUI。** 我成功那次用的參數：

```bash
python main.py --listen 127.0.0.1 --port 8189 --reserve-vram 1.5 --disable-xformers --use-ck-attention --disable-pinned-memory --cache-none
```

**4. 載入 workflow。** 用節點附的 `example_workflows/longcat_avatar_video.json`，或下載[我這次跑的 API 版](/images/blog/longcat-video-avatar-1-6-rtx-4070-latentsync-test/longcat16-avatar-384x512-api.json)。API 版的模型路徑是 Windows 的反斜線，Linux 要改成 `/`。

**5. 設定這幾個值：**

| 欄位 | 值 | 說明 |
|---|---|---|
| `width`／`height` | 384／512 | 12 GB 先從這裡開始 |
| `max_segments` | 0 | 依語音長度自動決定段數；想先試再填 2 |
| `sampler_name` | euler | 蒸餾版，共 8 步 |
| `mix_steps`／`mix_alpha` | 4／1.0 | 官方預設 |
| `seed` | 42 | 固定才方便比較 |

提示詞要描述畫面裡的人和動作。我寫的是年輕女性坐在書架前、看著鏡頭自然說中文、頭部有小幅自然動作。

**6. 驗證。** 影片長度應該跟語音幾乎一樣。我的語音 8.6 秒，輸出 8.64 秒。再挑中段和尾段各看一次臉有沒有變。

## 開跑前先去掉背景音樂，再設記憶體上限

- **語音要乾淨。** 節點作者寫明它沒有做人聲分離，底下有音樂時，嘴形大約 1 秒後就跟不上。先去掉背景音樂再餵。
- **先設記憶體上限。** 512×768 那幾次沒設上限，最後拖垮整台電腦。後來我用 Windows 的 Job Object 把 ComfyUI 限制在 56 GB，優先順序調低，再用一支小程式每 10 秒檢查可用 RAM，低於 4 GB 持續 30 秒就關掉它。LongCat 384×512 全程沒有觸發。
- **一次只跑一個吃顯卡的工作。** 顯存會被填滿，沒有空間給第二個。

同樣的保護做法和可下載的腳本，在 [LTX-2.5 的實測](/blog/ltx-2-5-gguf-rtx-4070-comfyui-test/)裡，那邊的 RAM 吃緊得多。

## LongCat 可以商用，真人的臉和聲音要先取得同意

| 元件 | 授權 | 要注意 |
|---|---|---|
| [LongCat 模型權重](https://huggingface.co/meituan-longcat/LongCat-Video-Avatar-1.6)和[官方程式](https://github.com/meituan-longcat/LongCat-Video) | MIT | 不包含美團的商標和專利權 |
| ComfyUI 節點 | GPL-3.0 | 自己用沒影響，修改後散布要開源 |
| LatentSync 程式 | Apache-2.0 | 權重條款請另外看模型頁 |

模型授權管不到人臉和聲音。要用真人的照片或聲音，先取得本人同意，發布時標明是 AI 生成。

## 接著可以看

語音還沒準備好的話，可以先看[本機中文配音和聲音複製](/blog/voicestudio-local-tts-voice-cloning-test/)。想讓整個場景動起來，而不是人在講話，看 [RTX 4070 跑 Wan 2.2 圖生影片](/blog/rtx-4070-wan22-i2v-loop/)。

想把數位分身做進課程或產品介紹，可以看我的[合作方式](https://yanchen.app/services/)。
