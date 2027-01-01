  {
    slug: 'speculative-decoding-gemma-rag-speedup',
    title: '投機解碼實測：不換模型，Gemma 4 在 RTX 4070 上速度變 2 倍',
    excerpt:
      '投機解碼讓小的草稿模型先猜幾個 token，再由大模型一次驗完，Gemma 4 每個尺寸都有 Google 官方的草稿模型可用。我用 RTX 4070 跑 Gemma 4 12B 實測，單人使用從每秒 52.8 變成 106.1 token，同時 4 題時只剩 1.5 倍，多花約 0.4GB 顯存。',
    category: 'AI 工具',
    tags: ['投機解碼', 'Gemma 4', '本機 LLM', 'RAG', 'Ollama', 'llama.cpp', 'RTX 4070'],
    publishDate: '2026-12-29',
    faqItems: [
      {
        q: '投機解碼會讓答案變差嗎？',
        a: '理論上不會，最後輸出的每個 token 都由大模型決定。但答案不保證逐字相同：我的 6 題裡，開了 MTP 只有 2 題和不開時一字不差，其他題是說法略有不同。上線前要用自己的題庫比對答案的對錯。',
      },
      {
        q: '用 Ollama 跑 Gemma 4，需要自己開投機解碼嗎？',
        a: '先查再動手。Ollama 0.40.24 的 gemma4:12b 內附草稿模型，預設一次猜 3 個。執行 ollama show gemma4:12b --modelfile，看到 DRAFT 和 draft_num_predict 3 就是已經內附。',
      },
      {
        q: 'Gemma 3 也能用投機解碼加速嗎？',
        a: '可以，但划不來。Gemma 3 沒有官方草稿模型，我拿 1B 當 12B 的草稿，只快 1.1 到 1.2 倍，還要多吃約 1.1GB 顯存。',
      },
      {
        q: '同時多人使用時還有效嗎？',
        a: '有效，但會縮水。在 RTX 4070 上，同時 1、2、4 題的加速分別是 2.0、1.8、1.5 倍，因為併發本身就會用掉閒置算力。',
      },
      {
        q: '草稿模型一次猜幾個 token 最好？',
        a: '要在自己的機器上量。模型全部放進 GPU 時，我這台猜 4 個最快；只有 20 層在 GPU 時，猜 2 個比猜 4 個快。可以從 1、2、4 各跑一次開始比。',
      },
    ],
    featured: false,
  },
