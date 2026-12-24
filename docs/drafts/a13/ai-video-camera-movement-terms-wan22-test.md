> **懶人包**
> - 我們先用 3D 場景算出 24 種運鏡、共 96 支標準答案影片，再寫程式量鏡頭往哪裡動、動了多少，用它來檢查 AI 影片有沒有照做。
> - 沒參與調整的 72 支標準影片，程式判對 66 支。它分得出推近、橫移、升降，分不太出幅度很小的環繞。
> - 只寫「拍得好看」，小模型 Wan2.2 5B 的鏡頭完全不動；寫「推軌前進」，兩個模型都照做。
> - 大模型 14B 多做到了「向左橫移」和「搖臂上升」，但兩個模型都做不出「環繞」。
> - 「急推」看起來成功，量了才知道不是：14B 確實推到臉部特寫，但每一步最多只放大 2.9%，是慢慢推，不是瞬間拉近。

我們研究的是：在 AI 影片的提示詞裡寫運鏡術語，鏡頭真的會照著動嗎。用眼睛看很容易被畫面氣氛騙，所以我們先做出「標準答案」影片來校正程式，再用程式量 AI 影片。結論是：推近最可靠，橫移和升降要用大模型，環繞兩個都不行，而「急推」的速度會打折。

## 先看懂 24 種運鏡

[**打開 24 種運鏡互動示範**](/images/blog/ai-video-camera-movement-terms-wan22-test/lab/camera-24.html)：同一個 3D 街景，點一種運鏡就播放一次，附英文提示詞。

![24 種運鏡互動示範頁：左側是運鏡清單，右側是同一個 3D 街景的即時畫面與可複製的英文提示詞](/images/blog/ai-video-camera-movement-terms-wan22-test/camera-24-page.png)

最常搞混的是這三組：

| 容易搞混 | 差別 |
|---|---|
| 推軌（dolly）和變焦（zoom） | 推軌是攝影機往前走，前後景的距離感會變；變焦是攝影機不動，整張畫面放大 |
| 橫搖（pan）和橫移（truck） | 橫搖是站著轉頭看；橫移是整個人平行走過去 |
| 直搖（tilt）和升降（pedestal） | 直搖是抬頭低頭；升降是整個人搭電梯 |

## 怎麼用程式判斷鏡頭有沒有動？

1. **做標準答案。**在 3D 場景裡，攝影機怎麼動是我們寫的，所以答案一定正確。24 種運鏡各做 4 支，幅度和速度都不同，共 96 支。
2. **量每一格畫面的移動。**程式比較前後兩格，算出畫面放大多少、往左右上下移多少、有沒有旋轉。
3. **訂規則。**只看第 1 組 24 支來訂，例如「畫面一直放大，就是推近」。
4. **用沒看過的 72 支驗收。**對 66 支，正確率 92%。

程式判斷的是「看得出來的動作類型」，不是 24 個名稱。例如推軌和變焦都歸在「推近」，橫搖和橫移都歸在「水平」。

判錯的 6 支主要是兩種：環繞的幅度太小，看起來就像橫移；滑動變焦（主角大小不變、背景縮放）被當成拉遠。

## 結果：兩個模型聽懂多少？

場景固定是雨夜街頭、穿紅外套的女生，每支約 3 秒，只換運鏡那一句。

| 提示詞的重點 | 5B 實際量到 | 14B 實際量到 |
|---|---|---|
| 拍得好看、有電影感 | 不動（放大 1.00 倍） | 些微推近（1.12 倍） |
| 推軌前進 | **照做**（1.24 倍） | **照做**（1.42 倍） |
| 向左橫移 | 幾乎沒動（畫面寬的 4%） | **照做**（19%） |
| 搖臂上升 | 沒做到，變成往前推 | **照做**（邊升高邊往下看，畫面內容移動 44%） |
| 急推 | 慢慢推（1.17 倍） | 推到特寫（1.66 倍），但不急 |
| 環繞 180 度 | 沒做到，畫面幾乎不動 | 沒做到，變成往前推（1.41 倍） |

![五種運鏡的第一格與最後一格，左邊是 5B、右邊是 14B：14B 的推軌、橫移、上升都有明顯變化，環繞兩個模型都仍是同一個方向的人物](/images/blog/ai-video-camera-movement-terms-wan22-test/first-last-5b-14b.jpg)

**兩邊的條件不完全一樣，不能當成純粹的模型比較。**5B 是只給文字，14B 是給同一張起始圖加文字，而且用了加速版的設定。

「放大倍數」是用整個畫面的移動估出來的，遠景動得少，所以會比主角實際變大的倍數低。

### 用眼睛看會漏掉什麼？

14B 的急推，第一格是全身，最後一格是臉部特寫，只看頭尾兩張會覺得成功。但真正的急推是瞬間發生的：標準答案裡，單一步就會放大 36% 以上。這支片最大的一步只有 2.9%。

想要急推的效果，比較實際的做法是先生成慢推，再用剪接軟體把那一段加速。

## 提示詞怎麼寫？

1. **寫名稱，也寫起點和終點。**例如 `Slow dolly in: the camera moves steadily forward, from a wide shot to a medium close-up`。
2. **一支片只放一種運鏡。**
3. **用英文寫運鏡那一句。**這次全部用英文測，中文沒有測。
4. **需要環繞時，不要靠文字。**拆成兩個角度分開生成再剪接，或改用能上傳參考影片的服務。

有些線上服務有固定的運鏡指令。[MiniMax 的官方文件](https://platform.minimax.io/docs/api-reference/video-generation-t2v)列出 15 個，例如 `[Push in]`、`[Truck left]`、`[Tilt up]`，並建議同一組最多 3 個。這份清單沒有環繞和搖臂。我們沒有實測 MiniMax。

## 24 種提示詞對照表

「AI 實測」欄標「未測」的，提示詞只在我們的 3D 示範裡有對應動作，還沒有拿去生成影片。

| 中文 | 英文 | 提示詞片段 | AI 實測 |
|---|---|---|---|
| 固定 | Static | `static locked-off shot, camera does not move` | 未測 |
| 手持 | Handheld | `handheld camera, subtle natural shake` | 未測 |
| 橫搖 | Pan | `camera pans slowly from left to right` | 未測 |
| 直搖 | Tilt | `camera tilts up from her feet to the night sky` | 未測 |
| 滾轉 | Roll | `camera rolls into a tilted dutch angle` | 未測 |
| 推軌前進 | Dolly in | `slow dolly in toward the subject` | 兩個都照做 |
| 推軌後退 | Dolly out | `camera pulls back to reveal the whole street` | 未測 |
| 橫移 | Truck | `camera trucks left parallel to the subject` | 14B 照做 |
| 升降 | Pedestal | `camera pedestals up vertically` | 未測 |
| 跟拍 | Tracking | `tracking shot following her from behind` | 未測 |
| 領拍 | Leading | `camera moves backward in front of her as she walks` | 未測 |
| 環繞 | Orbit | `camera orbits 180 degrees around her` | 都沒做到 |
| 搖臂上升 | Crane up | `crane up shot rising high above the street` | 14B 照做 |
| 搖臂下降 | Crane down | `crane down from rooftops to eye level` | 未測 |
| 空拍 | Drone | `aerial drone shot flying over the city` | 未測 |
| 俯衝 | FPV dive | `FPV drone dives down between buildings` | 未測 |
| 變焦推近 | Zoom in | `slow optical zoom in on her face` | 未測 |
| 急推 | Crash zoom | `sudden crash zoom onto her face` | 有推近，但不急 |
| 滑動變焦 | Dolly zoom | `dolly zoom, background stretches while she stays the same size` | 未測 |
| 移焦 | Rack focus | `rack focus from the neon sign to her face` | 未測 |
| 甩鏡 | Whip pan | `fast whip pan with motion blur` | 未測 |
| 子彈時間 | Bullet time | `bullet time, frozen raindrops, camera circles` | 未測 |
| 主觀鏡頭 | POV | `first-person POV walking down the street` | 未測 |
| 一鏡到底 | Oner | `continuous long take, camera glides through the scene` | 未測 |

## 檢查自己的 AI 影片

下載 [量測程式](/images/blog/ai-video-camera-movement-terms-wan22-test/lab/camera_judge.py) 和 [分類規則](/images/blog/ai-video-camera-movement-terms-wan22-test/lab/rules.py)，放在同一個資料夾，需要 Python、OpenCV 和 NumPy：

```bash
python camera_judge.py my-video.mp4
```

輸出裡的 `type` 是判斷出來的動作，`zoom` 大於 1 是推近，`dx` 正值是畫面內容往右流（鏡頭往左），`dy` 正值是畫面內容往下流（鏡頭往上升或抬頭），單位是畫面寬高的比例。`peak_zoom` 是最快的一步，拿來分辨急推和慢推。

不想裝程式，就把影片的第一格和最後一格並排：主角有沒有變大、背景有沒有換位置，大部分的失敗一眼就看得出來。但快慢一定要播放才知道。

## 這次沒有證明的事

- 每種運鏡每個模型只生成 1 支，換一個 seed 可能不同。
- 24 種裡只有 5 種真的生成過影片。
- 5B 用 832×480 生成，低於它的標準解析度。
- 程式在 3D 街景上驗證過，遇到主角大幅走動的影片，準確度會下降。

## 研究起點／來源

- 題目來自 Threads 帳號 @oceanads_dev 在 2026 年 11 月的[貼文](https://www.threads.com/share/BAWvR3OR_r)，主張 AI 聽得懂術語、聽不懂感覺。24 種運鏡的表、3D 示範、標準答案影片和量測都是我們自己做的。
- 模型：[Wan2.2](https://github.com/Wan-Video/Wan2.2)。

如果你的影音團隊想把 AI 生成放進拍片流程，我們可以用你們的腳本，帶團隊練習分鏡、運鏡提示詞和驗收方法：[看合作方式](https://yanchen.app/services/)。

<!--
草稿，未發布。Firestore 上仍是舊版。
建議標題（18 種補測後才能用「24 種」）：AI 影片聽得懂運鏡術語嗎？Wan2.2 實測 24 種，用程式量出鏡頭真的動了多少
現有數據可用的標題：AI 影片聽得懂運鏡術語嗎？Wan2.2 兩個模型各測 6 句，用程式量出鏡頭真的動了多少
還缺的 GPU 實驗：
1. 其餘 18 種運鏡 ×（5B、14B）各至少 1 個 seed；提示詞見本篇的對照表。
2. 已測的 5 種運鏡再各補 2 個以上 seed，確認不是單一 seed 的巧合。
3. 5B 是文字轉影片、14B 是圖片轉影片，條件不同。要補 5B 用同一張起始圖，或 14B 文字轉影片。
4. 5B 用官方支援的 1280×704 補跑已測的 5 種。
跑完後在 lab 資料夾執行：python camera_judge.py <影片...>，再用 rules.py 分類，把結果填進「結果」表。
發布前要過 check-tldr.sh、check-punctuation.sh、banned-words，再改 publish-blog.mjs 的 entry（含 updateDate）。
-->
