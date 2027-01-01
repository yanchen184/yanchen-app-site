  {
    slug: 'papercraft-claude-code-pop-up-book-skill',
    title: '一段話做出 370 張紙卡的立體書做得到嗎？我們用 papercraft 同題重跑 3 次：242–503 張、每次約 US$3.5',
    metaDescription:
      '我們把開源 papercraft skill 裝進乾淨的 Claude Code 專案，用同一段台北 101 夜市 prompt 跑 3 次，再用 capture.py 親自量：立卡 242／329／503 張、零件 103–269 個、每次 US$3.41–3.66。附 CPU 渲染實測（0.6–0.9 fps）與兩個可線上逛的場景。',
    excerpt:
      '「一段話做出 370 張紙卡的立體書」能不能重現？我們用同一段台北 101 夜市 prompt 在乾淨的 Claude Code 專案跑 papercraft skill 3 次，用 skill 自帶的 capture.py 量出 242、329、503 張立卡，成本穩定在 US$3.41–3.66、11–13 分鐘。370 張做得到但不保證；改用 CPU 軟體渲染時同場景只剩 0.6–0.9 fps。兩個重跑場景放上線可以直接逛。',
    category: 'AI 工具',
    tags: ['papercraft', 'Claude Code', 'Skills', 'Three.js', '立體書', 'AI 網頁設計', 'AI 影片', '開源'],
    publishDate: '2027-01-08',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'papercraft 要付費嗎？',
        a: 'skill 本身是 MIT、免費。花的是 agent 用量：我用 Claude Code 做一個場景約 US$3 到 4（API 計價等值），訂閱方案則是扣用量額度。',
      },
      {
        q: '沒有獨立顯卡的電腦能跑 papercraft 場景嗎？',
        a: '能打開、能截圖，但不能逛。我們用 CPU 軟體渲染（SwiftShader）實測台北場景只有 0.6–0.9 fps；同場景在 RTX 4070 上約 80 fps。',
      },
      {
        q: 'papercraft 一定要用 Claude Code 嗎？',
        a: '不用。它是 Agent Skills 格式，README 列了 Claude Code、Codex、Cursor、Gemini CLI、OpenCode。我只實測了 Claude Code。',
      },
      {
        q: 'papercraft 做出來的網頁怎麼打開？',
        a: '在資料夾裡跑 python -m http.server，瀏覽器開 http://localhost:8000/。直接雙擊 HTML 不行，而且要連網從 CDN 載入 three.js。',
      },
      {
        q: '台北 101 夜市真的會有 370 張紙卡嗎？',
        a: '不一定。我們同一段 prompt 跑 3 次，畫面裡立著的紙卡是 242、329、503 張，零件 103 到 269 個。數量看 agent 放了多少人群和攤位，想要穩定就在 prompt 裡寫明攤位和人群數量。',
      },
      {
        q: 'papercraft 可以做 IG Reels 嗎？',
        a: '可以。skill 附的 capture.py 用 --size reel 輸出 1080×1920 的 MP4，--audio 會混進程式合成的紙片聲。',
      },
    ],
    featured: false,
  },
