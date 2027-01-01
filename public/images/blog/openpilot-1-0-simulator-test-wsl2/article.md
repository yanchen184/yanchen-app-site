> **懶人包**
> - openpilot 是 comma.ai 的開源駕駛輔助系統，2026 年 12 月 15 日出 1.0 版。它管方向盤、油門和煞車，駕駛要全程看路並負責，等級是 Level 2，不是自動駕駛。
> - 我們沒有裝到車上，只在電腦的模擬器裡測：同一條路線、六種相機畫面各跑五次，共 30 次。
> - 白天、濃霧、逆光各五次，全部守在車道內，彎道會往內側切 1.0 到 1.3 公尺。大雨五次都自己減速，11 到 13 秒後停在路上。沒開車燈的夜間，五次都開出路面。
> - 夜間開出路面的五次，只有三次跳出約 2 秒的「請接手」，理由是轉彎超過極限，不是看不清楚。能見度夠不夠，要靠駕駛自己判斷。
> - 想在自己的電腦跑，要有獨立顯示卡。只用 CPU 時，駕駛模型每秒大約只能算 1.3 次，官方設計是 20 次，接手 5 秒內就要求駕駛接管。
> - 台灣目前查不到「可以自行加裝」的官方說法。加裝後要不要檢驗、出事理不理賠也沒有現成答案，買設備前先問監理站和保險公司。

## openpilot 是什麼，1.0 版多了什麼

[openpilot](https://github.com/commaai/openpilot) 是一套裝在車上的駕駛輔助軟體。官方的硬體 comma four 貼在擋風玻璃上，接上車子原本的線路後，由它的相機看路，再控制方向盤、油門和煞車。程式碼用 MIT 授權公開，2026 年 12 月 26 日查到的 GitHub 星數是 66,813。

官方自己的定位很保守。README 用大寫寫明，這是研究用的 alpha 品質軟體，不是產品。[安全說明](https://github.com/commaai/openpilot/blob/v1.0/docs/SAFETY.md)把它歸在 Level 2：車子幫忙開，責任一直在駕駛身上。

[1.0 版](https://blog.comma.ai/1.0release/)的主要改變是 Autospeed。以前的「實驗模式」畢業，變成一直開著的功能，車子會自己依路況決定車速，包含看到紅燈停下。支援清單有 335 款車，但油門、煞車由誰管要看車型：

| 油門與煞車由誰控制 | 車款數 |
|---|---:|
| 預設就由 openpilot 控制 | 66 |
| 可以選擇交給 openpilot | 179 |
| 只能用原廠的跟車系統 | 90 |

官方的發布文章沒有附事故率或安全統計，所以不能把「1.0」當成安全認證。

## 我們怎麼測

我們沒有車、也沒有買設備，用的是 openpilot 程式碼裡附的官方模擬器。模擬器畫出相機畫面，openpilot 照平常的方式看圖、決定方向和油門，再把指令送回模擬器裡的車。駕駛模型和控制程式都是 1.0 版原本的，我們只改兩行設定，讓模型用顯示卡算。

路線是官方的測試道路，直線接左彎，速度大約每小時 40 公里。每次讓 openpilot 接手 60 秒，記錄車子離車道中心多遠、有沒有壓線、有沒有發警告。

六種畫面是這樣來的：

![同一個位置的六種相機畫面：白天、濃霧、逆光、大雨、沒開車燈的夜間、全黑](/images/blog/openpilot-1-0-simulator-test-wsl2/six-camera-conditions.webp)

白天是對照組。全黑是反向對照：如果相機什麼都看不到，車子還能開好，就代表這個實驗測不出東西。其他四種是直接處理相機影像做出來的，不是真實天氣。夜間那組沒有車燈，比有路燈的馬路暗得多。

## 結果：三種守住車道，大雨停下，夜間開出路面

![六種畫面各五次的行車軌跡，黃底是原車道範圍，夜間與全黑都偏出右側路緣](/images/blog/openpilot-1-0-simulator-test-wsl2/lane-deviation-30-runs.webp)

| 畫面 | 守住車道 | 結果 | 有跳出「請接手」 |
|---|---:|---|---:|
| 白天（對照） | 5 / 5 | 60 秒開 640 到 669 公尺 | 0 / 5 |
| 濃霧 | 5 / 5 | 和白天差不多，1 次車身壓到左線 | 0 / 5 |
| 逆光 | 5 / 5 | 和白天差不多，2 次車身壓到左線 | 0 / 5 |
| 大雨 | 5 / 5 | 開 89 到 102 公尺後自己停下，沒再起步 | 0 / 5 |
| 夜間，沒開車燈 | 0 / 5 | 4 次在 27 到 30 秒、1 次在 58 秒開出路面 | 3 / 5 |
| 全黑（反向對照） | 0 / 5 | 5 次都在 8 秒左右開出路面 | 0 / 5 |

濃霧和逆光沒有難倒它。這兩種畫面的近處標線還看得見，軌跡幾乎跟白天重疊。連白天都會在左彎往內切，離車道中心最遠 1.27 公尺，再多大約 5 公分車身就壓線。

大雨的結果要分兩面看。它沒有開歪，但是在沒有前車、沒有紅燈的路上停住不動，也沒有說明原因。換成真的馬路，後面的車可能反應不及。

夜間那五次，車子在左彎轉得不夠，慢慢滑向右側路緣。其中一次撐過第一個彎，到第二個彎才出去，所以時間差很多。

**[打開互動回放](/images/blog/openpilot-1-0-simulator-test-wsl2/lab/)**，可以選畫面、拖時間軸，看 30 次各自開到哪裡。原始數據和實驗腳本也在那一頁下載。

## 最需要記住的一件事：看不清楚時，它不一定會說

夜間畫面很暗，開出路面不奇怪。更重要的是它事前說了什麼：

- 五次裡有兩次，從頭到尾沒有任何警告。
- 另外三次跳出「Take Control / Turn Exceeds Steering Limit」，意思是轉彎超過轉向極限，請接手。每則警告大約 2 秒，最早那則在開出路面前 4 到 13 秒出現，其中一次車子已經離開車道了。
- 全黑的五次全部沒有警告。
- 不管有沒有警告，openpilot 都維持接手狀態，直到車子開出路面。

也就是說，它發現的是「轉不過去」，不是「看不到」。我們回去讀 1.0 版的程式碼，找到幾個原因：

- **相機檢查只看有沒有準時送圖。** 它檢查畫面有沒有中斷、頻率對不對，不看畫面內容。一張準時送達的全黑圖片，在這項檢查裡算正常。
- **車道偏離警告在它接手時不作用。** 這項警告只在駕駛自己握方向盤、時速超過 50 公里時才會響。
- **模擬模式本來就關掉一部分檢查。** 像是相機頻率、模型算太慢這幾項。所以真車上可能多出一些警告，這次的警告次數不能直接套到真車。

官方的[限制清單](https://github.com/commaai/openpilot/blob/v1.0/docs/LIMITATIONS.md)也列了大雨、濃霧、強光和急彎，說這些情況可能讓它無法正常運作。[安全說明](https://github.com/commaai/openpilot/blob/v1.0/docs/SAFETY.md)另外寫了一句：openpilot 可能在沒有警告的情況下退出。

## 自己的電腦跑得動嗎

我們在 Windows 11 的 WSL2（Ubuntu 24.04）裡安裝，處理器是 i9-13900KF，顯示卡是 RTX 4070。差別幾乎全在顯示卡：

| 項目 | 只用 CPU | 用 RTX 4070 |
|---|---:|---:|
| 駕駛模型算一次 | 752 到 807 毫秒 | 5.9 到 10.8 毫秒 |
| 模擬器畫一張圖（單相機） | 187 毫秒 | 18.8 毫秒 |
| 接手後的結果 | 三次都在 5 秒內要求駕駛接管 | 可以連續跑完 60 秒 |

openpilot 每 50 毫秒要算一次。只用 CPU 慢了十幾倍，車子已經往前開，模型還在算舊畫面。CPU 那三次開了兩支相機，顯示卡這邊只開一支，所以最後一列的差距也包含相機數量。上面那 30 次行車全部是用顯示卡跑的，CPU 的數字只出現在這張表。

想照做，先裝好 [uv](https://docs.astral.sh/uv/)，再跑下面的指令。這些指令我們都跑過，大約占 4 GB 空間：

```bash
git clone --branch v1.0 --depth 1 https://github.com/commaai/openpilot.git
cd openpilot
git submodule update --init --recursive --depth 1
uv sync --frozen --all-extras
source .venv/bin/activate
./tools/lfs.sh pull
uv pip install "metadrive-simulator @ git+https://github.com/commaai/metadrive.git@minimal"
scons -j8 --minimal
```

接著下載[我們的實驗腳本](/images/blog/openpilot-1-0-simulator-test-wsl2/lab/raw.zip)，解壓縮到 openpilot 裡的 `lab` 資料夾。先改用顯示卡重新編譯，再跑一次白天、60 秒：

```bash
git apply lab/scripts/gpu.patch
LD_LIBRARY_PATH=/usr/lib/wsl/lib scons -j8 --minimal
PYTHONPATH=$PWD LD_LIBRARY_PATH=/usr/lib/wsl/lib GALLIUM_DRIVER=d3d12 \
MESA_D3D12_DEFAULT_ADAPTER_NAME=NVIDIA INIT_SPEED=10 \
python lab/scripts/run_one.py out day 0 60
```

跑完會在 `out` 看到 `day-0.json`，裡面的 `engaged` 是 `true`、`disengaged` 是 `false` 就代表成功接手並開完。

照官方說明做還不夠，我們碰到四個問題：

1. **模擬器套件要自己裝。** 從 0.11.2 版起，官方把模擬器從安裝清單拿掉，自動測試也標成略過，1.0 版還是這樣。上面的 `uv pip install` 就是補這個。
2. **預設不會用 NVIDIA 顯示卡。** 編譯設定和載入模型的程式各有一行寫死 CPU，`gpu.patch` 就是改這兩行。
3. **記憶體不夠時，整個 WSL 會直接消失。** 我們前三次編譯都這樣中斷，Windows 記錄顯示當時虛擬記憶體快用完。留出 20 GB 以上再編譯就成功。
4. **從靜止起步時它不肯走。** 白天畫面試了三次，三次都是往前 4 公尺就煞住，30 秒內沒有再走。原因我們沒有查出來。所以正式測試都給車子時速 36 公里的初速，再讓 openpilot 接手。

模擬器還有一個小問題：畫面只要慢一點，1.0 版的計時器就會放慢整個模擬。正式測試改用我們自己的計時方式，讓平均速度維持在真實時間。另外用官方計時器跑了三次白天，三次也都守住車道，所以結論不受影響。

最後提醒隱私：README 寫明，openpilot 預設會把行車資料上傳給 comma，包含道路相機、定位和車輛訊號；車內鏡頭和麥克風要另外同意才會傳。我們在模擬時把上傳程式關掉了。

## 台灣可以裝嗎

我們查了 2026 年 12 月的現行法規和新聞，**沒有找到主管機關對「自行加裝 openpilot」的正式說法**，所以不能說合法，也不能說一定違法。下面是查得到、跟它最有關的條文。這不是法律意見。

| 情況 | 條文 | 內容 |
|---|---|---|
| 改了車上重要設備沒申請檢驗 | [道路交通管理處罰條例](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=K0040012)第 18 條 | 罰 2,400 到 9,600 元，並要求檢驗。openpilot 接線算不算，條文沒有點名 |
| 擅自增減、變更原有規格，影響行車安全 | 同條例第 16 條 | 罰 900 到 1,800 元 |
| 以危險方式駕車 | 同條例第 43 條 | 罰 6,000 到 36,000 元，並當場禁止駕駛 |
| 自動化車輛上路測試 | [道路交通安全規則](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=K0040013)第 20 條 | 有條件自動化以上的車要申請試車牌照。openpilot 自稱 Level 2，不在這一級 |

駕駛責任的方向則很清楚。[公視 2026 年 11 月 30 日的報導](https://news.pts.org.tw/article/837915)提到，運安會表示使用 Level 2 輔助駕駛時手要握著方向盤，交通部也在研議修法。

如果真的想裝，我們建議先做這三件事：打電話問所在地的監理站，加裝這類設備要不要檢驗；問保險公司，出事時理不理賠；問原廠，保固會不會失效。三個都有書面回覆再買。

## 該不該用，照身分選

- **想了解輔助駕駛怎麼運作：** 適合。模擬器免費，程式碼全公開，有 NVIDIA 顯示卡就能照上面的步驟跑。
- **想裝在自己車上：** 先別急著買。先確認車款在支援清單上，再問完上面三件事。
- **想在車上看手機、放手休息：** 不適合，任何 Level 2 系統都不行。
- **公司想評估自駕或影像 AI：** 可以借用這個測法。先準備正常畫面當對照，再加一個「一定要失敗」的情況，確認測試真的抓得到問題。

## 這次測試的限制

- 這是模擬器結果，不是道路測試，不能推論真車的安全性。模擬器畫面比真實道路簡單，openpilot 的模型是用真實道路影片訓練的。
- 只有一條路線、一種速度，沒有其他車、行人和紅綠燈，所以沒有測到跟車、煞停和 Autospeed 的紅燈功能。
- 只開一支相機，實機有廣角與窄角兩支路面相機。
- 霧、雨、逆光和夜間都是影像處理，每種只有一個強度。結果只能說「在這個強度下」。
- 模擬器會固定回報駕駛很專心，所以駕駛監控沒有測到。

同樣用「讓程式代替人反覆跑」來找問題，可以看[模擬玩家測一鍵遊戲](/blog/one-button-game-simulated-player-test/)。同一張 RTX 4070 還能在本機跑什麼，可以看 [ACE Music 生歌實測](/blog/ace-music-v1-flash-local-song-generation-test/)和 [Haru-4B 語音對話實測](/blog/haru-4b-full-duplex-voice-model-rtx-4070-test/)。

如果你的團隊想導入 AI，但不確定它在什麼情況下會出錯，[可以找我們一起設計測試](https://yanchen.app/services/)。

## 來源

- openpilot [1.0 版原始碼](https://github.com/commaai/openpilot/tree/v1.0)、[README](https://github.com/commaai/openpilot/blob/v1.0/README.md)、[支援車款](https://github.com/commaai/openpilot/blob/v1.0/docs/CARS.md)、[安全說明](https://github.com/commaai/openpilot/blob/v1.0/docs/SAFETY.md)、[限制](https://github.com/commaai/openpilot/blob/v1.0/docs/LIMITATIONS.md)
- comma.ai [1.0 版發布文章](https://blog.comma.ai/1.0release/)，2026 年 12 月 15 日
- 全國法規資料庫：[道路交通管理處罰條例](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=K0040012)、[道路交通安全規則](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=K0040013)
- 公視新聞：[Level 2 輔助駕駛報導](https://news.pts.org.tw/article/837915)，2026 年 11 月 30 日
- 題目來自 [Threads 上的 GitHub 熱門專案串文](https://www.threads.com/@cloudriverisland/post/DhWvSFcFZLY)，文中說法都另外查證
