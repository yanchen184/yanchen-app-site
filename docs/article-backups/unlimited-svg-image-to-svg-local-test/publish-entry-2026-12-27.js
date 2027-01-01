// scripts/publish-blog.mjs 在改寫前的 entry
  {
    slug: 'unlimited-svg-image-to-svg-local-test',
    title: 'Unlimited-SVG 實測：百度開源圖轉 SVG 模型，RTX 4070 把流程圖還原成可改字的向量',
    metaDescription:
      'Unlimited-SVG 是百度開源的圖轉 SVG 模型（MIT）。我在 Windows 11 + RTX 4070 12GB 實測流程圖、圖表、圖示、插畫：輸出真的 <text> 文字和語意分組，但一張流程圖要 249 秒、顯存峰值 12.67 GiB，附安裝步驟與 VTracer 對照。',
    excerpt:
      'Unlimited-SVG 是百度 ERNIE 團隊 2026-12-01 開源的 MIT 模型，把點陣圖重畫成帶 <text> 文字和語意分組的 SVG，3B MoE 每個 token 只啟用約 0.5B。我在 Windows 上的 RTX 4070 12GB 實測，流程圖還原得幾乎全對、改字一分鐘搞定——但一張要 249 秒、顯存超過 12GB，官方也只支援 Linux。',
    category: 'AI 工具',
    tags: ['Unlimited-SVG', 'SVG', '圖轉向量', '百度', '本機 AI', 'RTX 4070', 'VTracer', '開源'],
    publishDate: '2026-12-27',
    faqItems: [
      {
        q: 'Unlimited-SVG 可以用文字描述生成 SVG 嗎？',
        a: '不行。它的提示詞固定是 <image> SVG:，一定要輸入一張圖。要用文字生 SVG，可以叫一般的 LLM 直接寫 SVG 原始碼，或用 Mermaid 這類圖表語法。',
      },
      {
        q: '8GB 顯卡跑得動 Unlimited-SVG 嗎？',
        a: '我沒有 8GB 卡可以測。模型載入就佔 6.31 GiB，我的 12GB 卡推論峰值是 12.67 GiB，8GB 卡會大量溢出到系統記憶體。建議先用 Hugging Face Space 試。',
      },
      {
        q: '輸出的 SVG 為什麼上下有一大片空白？',
        a: '模型會先把圖補成正方形再處理，輸出的 viewBox 固定是 1024×1024。照原圖長寬比算出內容區域，把 viewBox 改成那一段就好，例如 1400×520 的圖要改成 0 321.8 1024 380.3。',
      },
      {
        q: 'Unlimited-SVG 跟 Illustrator 的影像描圖差在哪？',
        a: '影像描圖是描邊，跟 VTracer 同一類，文字會變成路徑。Unlimited-SVG 會把文字寫成 <text>、把方框寫成圓角矩形，適合之後還要改內容的圖。',
      },
    ],
    featured: false,
  },
