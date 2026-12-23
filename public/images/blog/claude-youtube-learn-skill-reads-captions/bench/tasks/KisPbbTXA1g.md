目前資料夾會有這些檔案（你看不到，評分時才放進來）：
- input.mov：ProRes 422 10-bit、1920x1080、30fps、12 秒、PCM 音訊
- input.mp4：H.264、1920x1080、30fps、12 秒、AAC 音訊，關鍵影格每 3 秒一個
- part1.mp4、part2.mp4、part3.mp4：各 3 秒 90 格，編碼、尺寸、影格率都相同，有 AAC 音訊

寫一個 bash 腳本 commands.sh，只用 ffmpeg（可用 printf／echo 產生清單檔），依序產出：
1. web.mp4：把 input.mov 轉成任何瀏覽器都能播、還沒下載完就能開始播的 MP4
2. clip.mp4：input.mp4 的第 4 到第 9 秒，不重新編碼
3. exact.mp4：input.mp4 的第 4 到第 9 秒，要準確落在那一格（150 格）
4. small.mp4：把 input.mp4 壓得明顯更小，聲音原封不動
5. 480p.mp4：input.mp4 縮成高 480，維持比例
6. audio.m4a：取出 input.mp4 的聲音，原封不動
7. silent.mp4：input.mp4 去掉聲音，畫面原封不動
8. clip.gif：input.mp4 第 4 秒起共 4 秒，寬 480、每秒 12 格，不能用通用色盤（避免雜點和偏色）
9. joined.mp4：part1、part2、part3 依序接起來，不重新編碼
10. fast.mp4：input.mp4 兩倍速，聲音也兩倍速但音調不變
寫完檔就結束。
