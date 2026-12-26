
環境限制：
- 只在目前這個資料夾裡工作，不要改系統設定、不要裝全域套件、不要登入任何帳號。
- 算圖只用 CPU，不用 GPU（不用 NVENC、瀏覽器關閉 GPU），最多 8 個執行緒。
- 可用工具：Node 24、FFmpeg 8、Python 虛擬環境 C:/Users/user/cinetic-lab/venv/Scripts/python.exe（已裝 numpy、scipy、skia-python、uharfbuzz、opencv）。需要 npm 套件就裝在這個資料夾。
- 音樂和音效可有可無；用了別人的素材就把來源與授權寫進 CREDITS.md。
- 「收據盒」是虛構產品，不用上網查。
- 完成後，成品放在 out.mp4，並留下 render.sh：在這個資料夾執行 bash render.sh，就能從原始碼重新產生 out.mp4。
- 不要問我問題，不確定的地方自己決定。做完才結束，不要把算圖留在背景就收工。
