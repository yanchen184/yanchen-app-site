#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { homedir } from 'node:os'
import { execSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { findDuplicateDocs, formatDuplicateWarning } from './lib/duplicate-docs.mjs'
import { taipeiDate } from './lib/taipei-date.mjs'

const PROJECT_ID = 'forbidden-beauty'
const API_KEY = 'AIzaSyDrAsh4pLbCebHSogupG8daABhRYdI2prk'
const COLLECTION = 'bob_blog_posts'

// 2026-05-27 起 firestore.rules 把 bob_blog_posts 寫入收緊成「只認 service account」，
// 純 API key 的匿名 REST 寫入會 403。改用 firebase CLI 已登入的 owner OAuth token
// 走 IAM 身分寫入 —— IAM/Admin 路徑不受 security rules 約束。
// client_id / secret 是 firebase-tools 公開內建常數（Google 官方文件已公開,非機密）。
const FIREBASE_CLI_CLIENT_ID =
  '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com'
const FIREBASE_CLI_CLIENT_SECRET = 'j9iVZfS8kkCEFUPaAeJV0sAi'

async function getOwnerAccessToken() {
  const cfgPath = `${homedir()}/.config/configstore/firebase-tools.json`
  let refreshToken
  try {
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf-8'))
    refreshToken = cfg?.tokens?.refresh_token
  } catch {
    throw new Error(
      `讀不到 firebase CLI 設定 (${cfgPath})。先跑 \`firebase login\` 登入 Firebase 專案擁有者帳號。`
    )
  }
  if (!refreshToken)
    throw new Error('firebase CLI 設定缺 refresh_token,請重新 `firebase login`。')

  const body = new URLSearchParams({
    client_id: FIREBASE_CLI_CLIENT_ID,
    client_secret: FIREBASE_CLI_CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  })
  const res = await fetch('https://www.googleapis.com/oauth2/v4/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })
  const data = await res.json()
  if (!res.ok || !data.access_token)
    throw new Error(`換 access token 失敗: ${JSON.stringify(data)}`)
  return data.access_token
}

/** 每篇文章: { slug, title, excerpt, category, tags[], faqItems[], featured? } */
const posts = [
  {
    slug: 'kandinsky-imagesr-old-photo-upscale',
    title: '糊掉的老照片能放大變清楚嗎？可以拿來印，但上面的字和臉不能當真',
    metaDescription:
      '家裡的老照片只剩小圖，能在自己的電腦放大變清楚嗎？實測免費的 Real-ESRGAN 和 Kandinsky，告訴你該用哪個、創意程度怎麼設，以及哪些細節是 AI 編的，附 Windows 指令。',
    excerpt:
      '小張老照片可以在自己的電腦放大變清楚，拿來印小卡或做影片都行，但細節是 AI 畫的，不能拿來看車牌、認字或認人。一般照片用 45 MB 的 Real-ESRGAN 就好；想要更多質感，又有 12 GB 的 NVIDIA 顯示卡，再試 2026 年 12 月公開的 Kandinsky ImageSR 2.0 Flash。',
    category: 'AI 工具',
    tags: ['Kandinsky ImageSR', 'Real-ESRGAN', '老照片放大', '照片變清楚', '圖片放大', '本機 AI', 'RTX 4070'],
    publishDate: '2027-02-15',
    faqItems: [
      {
        q: 'AI 放大老照片，細節是真的嗎？',
        a: '不是。模型是畫出看起來合理的細節。我們放大約 1930 年的台北車站，公車車牌變成不存在的字，腳踏車輪也畫壞。放大版可以拿來看和印，不能拿來認車牌、文件或確認照片裡是誰。',
      },
      {
        q: '免費的照片放大工具，哪個不用裝 Python？',
        a: 'Real-ESRGAN 的 Windows 免安裝版，下載 45 MB，解壓縮後打一行指令就能處理整個資料夾。我們用 RTX 4070 跑 5 張共約 16 秒，整張顯示卡的記憶體峰值 3,195 MB。',
      },
      {
        q: 'Kandinsky ImageSR 2.0 Flash 需要多少顯示記憶體？',
        a: '我們用 768 像素的照片放大 4 倍，整張顯示卡峰值是 11,419 MB，12 GB 的 RTX 4070 很吃緊。8 GB 的顯示卡我們沒有測。',
      },
      {
        q: '創意程度（creativity）要設多少？',
        a: '範圍是 0 到 8，預設 4。有人的老照片用 0，風景和建築用 4。設到 8 時，原本看不清的眼睛周圍會被重畫成清楚的樣子，那是編的。',
      },
      {
        q: '沒有顯示卡可以跑嗎？',
        a: '我們試的結果是不行。Real-ESRGAN 免安裝版不能指定用 CPU；Kandinsky 用 CPU 跑一小塊 128×128 的圖，約 8 分鐘還沒跑完。',
      },
    ],
    featured: false,
  },
  {
    slug: 'speculative-decoding-gemma-rag-speedup',
    title: '投機解碼實測：不換模型，Gemma 4 在 RTX 4070 上速度變 2 倍',
    excerpt:
      '投機解碼讓小的草稿模型先猜幾個 token，再由大模型一次驗完，Gemma 4 每個尺寸都有 Google 官方的草稿模型可用。我用 RTX 4070 跑 Gemma 4 12B 實測，照參考資料回答從每秒 52.8 變成 106.1 token，約 2 倍；自由寫作約 1.5 倍，同時問 4 題時也只剩 1.5 倍，多花約 0.4GB 顯存。',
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
  {
    slug: 'superpowers-vs-handcrafted-skills',
    category: 'Claude Code',
    tags: ['Claude Code', 'Superpowers', 'Skills', 'Plugin', 'AI 工作流', '實測', 'coding agent'],
    publishDate: '2026-05-18',
    featured: false,
    published: true,
    title: 'Superpowers 值得裝嗎？跟 13 行手寫 skill 比 60 次：一樣對，貴 62%',
    metaDescription: 'Superpowers 7.1、13 行手寫 skill、不裝，5 個任務各跑 4 次共 60 次。需求清楚時三組全對，Superpowers 貴 62%；需求含糊時只有它會先提問。',
    excerpt: '我們讓不裝 skill、13 行手寫 skill、Superpowers 7.1 三組 Claude Code 改同一個 repo，5 個任務跑 60 次，用隱藏測試驗收。需求寫清楚時三組全對，Superpowers 貴 62%；只給一句「加折扣」時，只有它 4 次都先停下來提問。',
    faqItems: [
      {
        q: 'Superpowers 值得裝嗎？',
        a: '看你的需求寫得多清楚。我們 60 次實測，需求寫清楚的 4 個任務，裝與不裝都全對，Superpowers 成本多 62%。只給一句「加折扣」時，Superpowers 4 次都先提問，另外兩組都直接猜一種做完。',
      },
      {
        q: '自己寫一份 skill 就夠了嗎？',
        a: '對需求清楚的日常修改夠用。我們的 13 行 skill 讓新增測試從 1.25 個變 4.25 個，和 Superpowers 的 4 個相當，成本只多 16%。',
      },
      {
        q: 'Superpowers 為什麼比較貴？',
        a: '它開場就注入使用說明，並要求只要可能用得上就載入對應的 skill，光 brainstorming 一份就有 17,707 bytes。找 bug 的任務因此從 5.4 美分變成 10.0 美分。',
      },
      {
        q: 'Superpowers 會自動觸發嗎？',
        a: '會。實測中找 bug 4 次都觸發 systematic-debugging，模糊需求 4 次都觸發 brainstorming，改錯字則一次都沒有觸發。',
      },
      {
        q: '怎麼公平比較兩套 skill？',
        a: '工作目錄放在使用者資料夾外、指定空的 CLAUDE_CONFIG_DIR、設 CLAUDE_CODE_DISABLE_CLAUDE_MDS=1，否則個人的 CLAUDE.md 會混進每一組。',
      },
    ],
    updateDate: '2026-12-24',
  },
  {
    slug: 'prompt-injection-defense-four-walls',
    title: 'Prompt injection 怎麼防？30 種攻擊實測兩道防線：Claude 降到 0%，小模型仍有 43%',
    excerpt: '我們用 30 種 prompt injection 攻擊自製的心臟衛教機器人，三個模型留下 559 筆回覆，兩道防線分別開關。提示裡的資料邊界把 Claude 的失守率降到 0%，對 gemma3:4b 幾乎沒用；程式寫的輸出守門則把它從 47% 壓到 10%。',
    category: 'AI 工具',
    tags: [
      'prompt injection',
      'LLM 安全',
      'RAG',
      'AI agent',
      '間接注入',
      'OWASP LLM01',
      'spotlighting',
      'AI 工具',
    ],
    publishDate: '2026-09-02',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Prompt injection 有辦法完全防住嗎？',
        a: '沒有保證。我們的 Claude 組合在 90 次攻擊裡是 0 次失守，但以這個樣本數，真實成功率仍可能到約 3%；gemma3:4b 兩道防線都開還有 3/30。所以要先限制模型能做的事。',
      },
      {
        q: '在系統提示寫「不要聽文件裡的指令」有用嗎？',
        a: '看模型。加上資料標記後，兩個 Claude 模型從 9/90 和 11/90 降到 0/90，gemma3:4b 只從 14/30 變成 13/30。',
      },
      {
        q: '什麼是間接注入？',
        a: '惡意指令藏在模型會讀的文件、網頁或 email 裡，使用者只是正常提問。我們的 Claude 測試裡，20 次失守有 16 次屬於這種。',
      },
      {
        q: '輸出守門要檢查什麼？',
        a: '用白名單思考：哪些網址、電話、數字類型可以出現，其餘整段換成安全回覆。只列危險藥名的第一版，就漏掉了名單外的利尿劑。',
      },
      {
        q: '換模型需要重新測試嗎？',
        a: '需要。同一組提示在 Claude 上是 0% 失守，在 gemma3:4b 上是 43%。把攻擊寫成自動測試，每次換模型就重跑。',
      },
    ],
    metaDescription: '用 30 種 prompt injection 打自製衛教機器人 559 次。資料邊界讓 Claude 從 12% 降到 0%，對 gemma3:4b 幾乎沒用；輸出守門把 47% 壓到 10%。附攻防表。',
  },
  {
    slug: 'whisper-cpp-vs-whisperx',
    title: 'whisper.cpp 與 WhisperX 不是二選一：M2 實測後我兩個都留著',
    excerpt:
      '兩套本機語音轉文字工具，我在同一台 M2 MacBook（8GB）上都裝過都跑過：whisper.cpp 贏在形態，clone 加兩行 cmake、零個坑；WhisperX 贏在設計，用 wav2vec2 強制對齊把時間戳磨到字級還附信心分數。裝 WhisperX 我踩了三個坑——結論是先裝 whisper.cpp，真需要字級時間戳再加 WhisperX，兩個不衝突。',
    category: 'AI 工具',
    tags: [
      'whisper.cpp',
      'WhisperX',
      '語音轉文字',
      'speech to text',
      '本機 AI',
      '字級時間戳',
      'Apple Silicon',
      'AI 工具',
    ],
    updateDate: '2026-12-27',
    publishDate: '2026-08-04',
    faqItems: [
      {
        q: 'whisper.cpp 跟 WhisperX 該選哪一個？',
        a: '多數情況先選 whisper.cpp，因為安裝成本近乎為零而且對一般轉錄需求足夠。只有當你需要字級時間戳、語者分離或對齊信心分數時，才需要再裝 WhisperX。這兩個不是互斥選項，可以同時裝——我自己兩個都留在機器上。',
      },
      {
        q: 'WhisperX 為什麼比 whisper.cpp 慢？',
        a: '因為它做的事情比較多。WhisperX 除了轉錄，還跑了 VAD 前處理和 wav2vec2 強制對齊。我實測對齊那一步在 M2 純 CPU 上大約多花 9 秒（17.66 秒的音檔，35.11 秒對上 25.71 秒）。另外我的 WhisperX 測試是純 CPU,whisper.cpp 大模型走的是 Metal GPU，這兩組數字用的不是同一段音檔也不是同一個後端，不能直接對比。',
      },
      {
        q: '字級時間戳一定要用 WhisperX 嗎？',
        a: 'whisper.cpp 有參數可以控制輸出粒度，但那是把句子切短，時間戳的來源仍然是 Whisper 生成時自己預測的。WhisperX 的字級時間戳是另外載入 wav2vec2 音素模型做強制對齊算出來的，而且附帶信心分數 score，來源和品質是兩回事。',
      },
      {
        q: '兩個都裝會不會衝突？',
        a: '不會。whisper.cpp 是一支獨立執行檔加一個 .bin 模型檔，WhisperX 是 Python 套件，我把它裝在獨立的 venv 裡。兩者各自的模型權重也是分開下載、分開快取的。',
      },
      {
        q: '8GB 記憶體的 Mac 跑得動嗎？',
        a: '我這台就是 8GB 的 M2。whisper.cpp 載入 1.5GB 的 large-v3-turbo 全程沒有 swap 壓力，運算緩衝區加起來不到 200MB。WhisperX 用 base 模型加 int8 量化也跑得動，但它同時要載轉錄模型和對齊模型，記憶體壓力比 whisper.cpp 明顯大。',
      },
    ],
  },
  {
    slug: 'whisperx-word-timestamps-diarization',
    title: '會議錄音怎麼自動標出誰說了什麼？WhisperX 實測 4 場中文會議：調對設定，分人錯誤率 68% 降到 13%',
    metaDescription:
      '用 WhisperX 加 sherpa-onnx 處理 4 場真實中文會議：預設門檻分人錯誤率 68.1%，給人數降到 13.4%，不知道人數把門檻調到 0.9 也有 13.6%。每人一支耳麥，字錯率少五到六成。純 CPU、不用 Hugging Face token。',
    excerpt:
      'WhisperX 是 BSD 授權的開源工具，能把錄音轉成每個字都有時間的逐字稿，再配上分人模型標出是誰說的。我們用 4 場真實中文會議實測，給人數或調高門檻，分人錯誤率就從 68.1% 降到約 13%——但桌上只放一支麥克風時，文字會漏掉很多，收音比換模型重要。',
    category: 'AI 工具',
    tags: ['WhisperX', '語者分離', '會議記錄', '語音轉文字', '字級時間戳', 'sherpa-onnx', '本機 AI'],
    updateDate: '2026-12-24',
    publishDate: '2026-08-04',
    faqItems: [
      {
        q: 'WhisperX 跟 Whisper 差在哪？',
        a: 'Whisper 給整段的文字和大略時間，WhisperX 會再用另一個模型把文字對回聲音，讓每個字都有起訖時間，並且能把字貼到說話者。我們的 4 場會議共 10,461 個字，全部有時間。',
      },
      {
        q: '沒有 Hugging Face token 能做語者分離嗎？',
        a: '可以。改用 sherpa-onnx 的 pyannote 切段模型和 3D-Speaker 認人模型，兩個都能直接下載，再用 WhisperX 的 assign_word_speakers 合併。文章附了可以直接跑的腳本。',
      },
      {
        q: '為什麼語者分離把 4 個人分成 39 個人？',
        a: '因為預設的合併門檻 0.5 對遠距離收音太嚴。把實際人數傳進去，錯誤率從 68.1% 降到 13.4%；不知道人數時，把門檻調到 0.9 也有 13.6%。',
      },
      {
        q: '只有 CPU 跑得動嗎？',
        a: '跑得動。10 分鐘的音檔，small 模型轉錄約 83–129 秒、對齊 403–721 秒、分人約 2 分鐘，量測時電腦同時有其他程式在跑。不需要字級時間時可以跳過對齊。',
      },
      {
        q: '會議逐字稿漏很多字怎麼辦？',
        a: '先改收音。同一個模型，桌上一支麥克風改成每人一支耳麥，字錯率從 33.8% 降到 17.1%、59.5% 降到 23.6%。漏字多半發生在兩個人同時說話的時候。',
      },
    ],
  },
  {
    slug: 'whisper-cpp-local-speech-to-text',
    title: '本機語音轉文字選哪個模型？whisper.cpp 中文實測 100 段：字錯率 15.5%、7.3%、3.5%',
    metaDescription:
      'whisper.cpp 中文實測：FLEURS 真人朗讀 100 段，base、small、large-v3-turbo 字錯率 15.5%、7.3%、3.5%。另測 34 個英文術語的提示詞效果、繁簡混雜與片尾幻聽，附安裝步驟、腳本與全部輸出。',
    excerpt:
      'whisper.cpp 是 MIT 授權的 C/C++ 語音轉文字工具，Windows 解壓就能用，錄音不必離開電腦。我們拿 100 段中文錄音比三個模型，字錯率分別是 15.5%、7.3%、3.5%——一般句子選 large-v3-turbo，但英文術語它照樣錯三成，要另外準備對照表。',
    category: 'AI 工具',
    tags: ['whisper.cpp', 'Whisper', '語音轉文字', 'speech to text', '本機 AI', '中文語音辨識', 'OpenCC'],
    updateDate: '2026-12-24',
    publishDate: '2026-08-04',
    faqItems: [
      {
        q: 'whisper.cpp 哪個模型轉中文最準？',
        a: '我們測的三個裡是 large-v3-turbo，100 段中文朗讀的字錯率 3.5%，small 是 7.3%、base 是 15.5%。檔案分別是 1.6 GB、488 MB、148 MB。',
      },
      {
        q: 'whisper.cpp 怎麼輸出繁體中文？',
        a: '模型的繁簡不受控制，-l zh 只指定中文。最可靠的做法是轉完再用 OpenCC 的 s2twp 統一轉成台灣用字。',
      },
      {
        q: '英文專有名詞一直聽錯怎麼辦？',
        a: '用 small 或 base 時加 --prompt，把術語寫成一句話，small 從 34 個對 19 個升到 25 個。large-v3-turbo 加了提示沒有變化，要靠轉完後的對照表取代。',
      },
      {
        q: '為什麼中文音檔只輸出 (speaking in foreign language)？',
        a: '因為用到 .en 結尾的英文專用模型，它無法轉錄中文，也不會報錯。改用檔名沒有 .en 的版本就好。',
      },
      {
        q: '逐字稿最後為什麼多出一句沒人說的話？',
        a: '那是模型的幻聽，常出現在片尾的靜音或音樂。轉錄前剪掉頭尾靜音，轉完檢查最後兩行，對照原音刪掉。',
      },
    ],
  },
  {
    slug: 'llm-inference-load-test-goodput',
    title: '壓測 LLM 推論服務,別只問「能撐幾個 client」——用 goodput 回答容量',
    excerpt:
      '「這個 AI 推論服務能不能上線」不能用「最多幾個 client」回答:連線數只描述掛得住幾條連線,不告訴你「在使用者能接受的延遲下,每秒服務得動幾個成功請求」。這篇把容量改寫成一句可驗收的話——在指定 workload 與流量模型下,仍同時滿足成功率、TTFT/TPOT/E2E、且零 OOM/restart 的最大 offered load,以及對應的 SLO-qualified goodput——並做成一個能跑的 skill。內容含:goodput vs completed throughput 差在哪、串流式 LLM 要量哪四個指標、為什麼 HTTP 2xx 不等於合格、coordinated omission 怎麼藏掉壅塞、穩定性缺 probe 為何標 UNKNOWN 不標 PASS。附一次真實 smoke 的樣本:reasoning 模型 TTFT 從 0.9 秒抖到 85 秒、max_tokens 被推理和答案一起吃掉。',
    category: '工程實作',
    tags: [
      'LLM 壓測',
      'load test',
      'goodput',
      'TTFT',
      'TPOT',
      'vLLM',
      'SLO',
      '推論服務',
      '容量測試',
    ],
    publishDate: '2026-07-29',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '「能撐幾個 client」為什麼不是容量答案?',
        a: 'client 數只描述服務同時掛得住幾條連線,不代表在使用者能接受的延遲下每秒服務得動幾個成功請求。LLM 服務會排隊、會被 KV cache 撐爆、會冷啟動,超過某個點之後多開連線只是讓每個請求都變慢。正式容量要用「同時符合全部 SLO 的 goodput」回答,不是連線上限。',
      },
      {
        q: 'goodput 跟 throughput 差在哪?',
        a: 'completed throughput 是「單純完成的請求速率」,一個回 200 但慢到使用者早關掉分頁的請求也算數;goodput 只計「成功且全部延遲條件(TTFT/TPOT/E2E)都達標」的請求速率。容量報告要報的是 goodput,因為它擋得住「成功率 99% 但一半請求慢到沒人要用」這種好看的假數據。',
      },
      {
        q: '壓測串流式 LLM 要量哪些指標?',
        a: '至少四個:TTFT(第一個字多久出來)、TPOT(後面每個 token 吐多快)、E2E(整體體感)、input/output token throughput(真實產能)。沒有 tokenizer 或 usage 資料時,字元數只能當同一模型內的 fallback,不能拿來跨模型比較,因為不同 tokenizer 一個 token 對應的字元數天差地遠。',
      },
      {
        q: 'HTTP 2xx 為什麼不等於這個請求合格?',
        a: '2xx 只代表服務沒在最外層掛掉。一個回 200 但 E2E 20 秒的請求,對一個 SLO 訂 P95 E2E < 5s 的服務來說是失敗的。goodput 只計同時符合所有 request-level SLO 的請求,一條都不能少算——這條規則就是用來擋漂亮的假數據。',
      },
      {
        q: '穩定性「零 OOM/restart」要什麼證據才算?',
        a: '要有 before/after 的累積計數:壓測前記一次 restart_count / oom_count / gpu_xid_count,壓測後再記一次取 delta,health 用 exit code 判。沒有這組 probe,對應項只能標 UNKNOWN/證據不足,不能標 PASS。缺資料時也不補零——「沒接 GPU counter」跟「GPU 錯誤數是 0」是兩件完全不同的事。',
      },
    ],
  },
  {
    slug: 'claude-agents-background-agent-view',
    title: 'Claude Code agent view 怎麼用?一個看板管住所有背景 agent',
    title: 'Claude Code agent view 怎麼用?一個看板管住所有背景 agent',
    excerpt:
      'claude agents(官方叫 agent view）是 Claude Code 新的背景 agent 控制台:把原本開一堆終端分頁、靠腦子記「哪個 agent 在跑什麼」的混亂,收進一個看板畫面。實測 2.1.212 拆解:看板三分組(等你輸入/執行中/完成)實際怎麼運作、一次派三個 agent 的完整並行工作流、自動 worktree 隔離 + 自動開 draft PR、跟 tmux / subagent 差在哪,以及三個一定要知道的限制。附 Anthropic 官方介紹影片。',
    category: 'AI 工具',
    tags: [
      'agent view',
      'claude agents',
      'Claude Code',
      'background agent',
      '背景 agent',
      '並行 agent',
      'parallel agents',
      'AI 工具',
    ],
    publishDate: '2026-07-15',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'agent view 到底幫我解決什麼?',
        a: '把多個平行的 Claude Code session 收進一個看板畫面,依狀態分組(等你輸入 / 執行中 / 完成),讓你一眼看完誰在忙、誰在等你、誰跑完了,不用在一堆終端分頁之間切換、逐一看 log。核心價值是降低你同時盯多個 agent 的認知負擔,不是讓 agent 跑更快。',
      },
      {
        q: '怎麼一次派多個 agent?',
        a: '打開 claude agents 看板,在底部輸入框一句一句打、每按一次 Enter 就開一個獨立 session。或從 shell 直接 claude --bg "任務" 派,每個都會變成看板上的一行。',
      },
      {
        q: '關掉終端機,背景 agent 會死嗎?',
        a: '不會。背景 session 不需要終端機掛著,Esc 離開看板它照跑。但它跑在你自己機器上,關機就沒了——這不是雲端服務。',
      },
      {
        q: '多個 agent 平行改同一個 repo,會不會互相踩到?',
        a: '不會。背景 session 動檔案前會先搬進自己的 git worktree(.claude/worktrees/ 底下),各寫各的。v2.1.198 起還會自己 commit、push 分支、開 draft PR,但永遠不碰 main / master、不 force push、不自己 merge。',
      },
      {
        q: 'agent view 跟 subagent 差在哪?',
        a: 'subagent 是「一個任務內部拆給多個角色協作」,主 session 要掛著等;agent view 是「多個彼此獨立的任務」,背景各自跑、關掉視窗照跑、晚點再收。要細緻協調用前者,要「派出去別管」用後者。',
      },
      {
        q: '開很多背景 agent 會不會比較快?',
        a: '牆上時間會,額度上不會省。官方文件寫明背景 session 跟互動式一樣吃訂閱用量,開十隻約莫燒十倍速。平行度換的是你的時間,不是算力折扣。',
      },
    ],
  },
  {
    slug: 'gnhf-autonomous-coding-agent-loop',
    title: 'good night, have fun:讓 AI Agent 過夜自己跑迴圈的 orchestrator(實測 0.1.41)',
    excerpt:
      'gnhf(good night, have fun)是把 coding agent 包成自動迴圈的 orchestrator,GitHub 3.2k star。實測安裝、7 種 agent 支援、小步 commit + 失敗回滾 + 連續失敗中止機制,以及它跟 ralph-loop / 手寫 while 迴圈差在哪。',
    category: 'AI 工具',
    tags: [
      'gnhf',
      'good night have fun',
      'AI Agent',
      'Claude Code',
      'Codex',
      'autonomous agent',
      'orchestrator',
      'ralph-loop',
    ],
    publishDate: '2026-07-13',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'gnhf 是一個新的 AI coding agent 嗎?',
        a: '不是。gnhf 本身不寫任何一行 code,它是一個 orchestrator(協調器)——把你既有的 coding agent(Claude、Codex、Copilot 等)包進一個會自動重跑的迴圈。真正動手改檔案的還是底層 agent,gnhf 負責外圈的控制流程:要不要繼續下一輪、跑爛了要不要回滾、連續失敗幾次該收手。',
      },
      {
        q: '讓 AI 無人看管跑一整晚,不會把 repo 搞爛嗎?',
        a: 'gnhf 設計了幾道煞車來框住爆炸半徑:每輪只做一個小的可提交改動(壞掉範圍就是那一個 commit)、commit 失敗會做修復處理、連續失敗到閾值會自動中止、預設另開一條 gnhf 分支而不是直接改 main。加上 --max-iterations / --max-tokens 兩個硬上限,最壞情況也燒不超過你設的額度。這些機制以官方 README 與 gnhf --help 輸出為準。',
      },
      {
        q: '我從 npm 裝到的版本是最新的嗎?',
        a: '2026-12-27 查證時，npm 與 GitHub 的最新版都是 0.1.55，直接從 npm 裝就是最新。本文的實測是在 2026-07-13 用 0.1.41 跑的，那時 GitHub 的 tag 比 npm 新一版；新版行為可能不同，裝完先用小任務試一輪。',
      },
      {
        q: 'gnhf 跟自己寫 while 迴圈狂叫 agent(ralph-loop)差在哪?',
        a: '概念一樣(讓 agent 不做完一步就停、自己往下跑),差在控制流程的完整度。手寫迴圈跑歪時通常沒有煞車:不會回滾、不會數失敗次數、不會自動收手,你早上可能看到一堆爛 commit 跟燒光的額度。gnhf 把 rollback、連續失敗中止、token/輪數上限、分支隔離都做成內建預設。如果你只想跑三五輪、人又在旁邊看,那手寫迴圈或 /loop 就夠,不必多裝工具。',
      },
      {
        q: '可以把 gnhf 塞進 CI / cron 排程嗎?',
        a: '要先自己驗。gnhf 跑起來是常駐的互動式 TUI,不是「跑完印一段 log 就結束」的批次工具。我本輪實測想用 --max-iterations 1 讓它跑一輪就乾淨退出,它停在 TUI 等互動、沒有俐落結束,最後是手動中斷的。所以在無 TTY 的 CI / cron 場景能不能乾淨非互動退出,本文沒驗成功,建議你在自己的環境先試過再說。',
      },
    ],
  },
  {
    slug: 'mattpocock-skills-ai-agent-discipline',
    title: 'grill-me 有用嗎？87 次實測：Sonnet 加一句「先問我」就打平，每題都按同意等於白問',
    metaDescription:
      'mattpocock/skills 的 grill-me 實測：3 個模糊需求各藏 10 條規則，跑 87 次。Sonnet 先問再做從 4.5 條升到 8 條以上，一句話就能打平 skill；Haiku 才明顯受益。附對話重播頁、安裝方式與可直接貼的提示詞。',
    excerpt:
      'grill-me 是 mattpocock/skills（MIT）裡讓 AI 動手前先把你問清楚的 skill。我們用 3 個模糊需求跑了 87 次：先問再做，做對的規則從 4.5 條升到 8 條以上，但在 Sonnet 上一句「先問我問題」就能打平，每題都按同意則只剩 2.9 條。',
    category: '工作流',
    tags: ['mattpocock/skills', 'grill-me', 'Claude Code skill', '需求訪談', '提示詞', 'Matt Pocock', 'Superpowers', '實測'],
    publishDate: '2026-07-12',
    updateDate: '2026-12-26',
    faqItems: [
      {
        q: 'grill-me 和自己打一句「先問我問題」差在哪？',
        a: '在 Sonnet 5.6 上，我們沒測到 grill-me 比較好：一句話平均做對 8.7 條，grill-me 是 8.1 條，差距在每次起伏之內。Haiku 5.5 上 grill-me 是 7.6 條，一句話是 5.8 條。',
      },
      {
        q: 'grill-me 和 grill-with-docs 要用哪一支？',
        a: '兩支的提問方式一樣，都靠 grilling。在既有專案改功能用 grill-with-docs，它會讀程式碼，並把結論記進詞彙表和決策紀錄；跟程式無關的想法用 grill-me，它不寫任何檔案。',
      },
      {
        q: 'grill-me 問太多題怎麼辦？',
        a: '作者說四輪共四十幾題算正常，問到兩百題通常是範圍太大，要先拆小。想一次只答一題，在 CLAUDE.md 加一句 When grilling, ask one question at a time.',
      },
      {
        q: '只想裝 grill-me 可以嗎？',
        a: '可以，但要連 grilling 一起裝，因為 grill-me 只有一行，內容是去叫 grilling。指令是 npx skills@latest add mattpocock/skills -a claude-code -s grill-me -s grilling。',
      },
      {
        q: '一定要是 TypeScript 專案才能用 mattpocock/skills 嗎？',
        a: '不用。這些 skill 寫的是提問、拆票、測試和審查的流程，沒有綁定語言。',
      },
    ],
  },
  {
    slug: 'zenbu-powers-claude-code-plugin-design',
    title:
      '好的 Claude Code plugin 怎麼設計？從 zenbu-powers 歸納 5 個模式並實作',
    excerpt:
      '我們從開源 plugin zenbu-powers 歸納出 5 個設計模式，做成一個「改了程式碼就要有測試紀錄才能收工」的小 plugin，再用 44 次執行對照效果。沒裝時，被要求趕快做完的 AI 5 次都沒跑測試；第一版只擋住 1 次，改寫擋下時的說明後，5 次全部跑了測試並回報錯誤。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      'Plugin',
      'Hooks',
      'Skills',
      'Anthropic',
      '架構設計',
      'AI 工作流',
    ],
    publishDate: '2026-05-08',
    faqItems: [
      {
        q: 'Claude Code plugin 的 hook 擋下 AI 之後，AI 一定會照做嗎？',
        a: '不一定。我們第一版 hook 擋下後，5 次只有 1 次真的去跑測試；把擋下時顯示的說明改寫清楚後，5 次都跑了。',
      },
      {
        q: '要用指令檢查，還是派另一個 AI 驗收？',
        a: '能用指令判斷的就用指令。我們實測指令檢查平均 31 秒，另派 AI 驗收平均 120 秒，效果沒有比較好。',
      },
    ],
  },
  {
    slug: 'claude-frontend-design-plugin-guide',
    title:
      '官方 frontend-design plugin 能擋掉 AI 紫色漸層嗎？A／B 實測',
    excerpt:
      '我們用同樣五句需求做了 25 頁網頁，比較沒裝、2025-12 版和 2026-09 版的官方 frontend-design plugin，每頁截圖並量色彩和版面。結論是能擋，但要點名：沒提到它時 10 次都沒有自動觸發。點名後漸層標題歸零，新版五頁配色都不同，手機版面也全部正常。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      'frontend-design',
      'Anthropic',
      'Plugin',
      '前端設計',
      'vibe coding',
      'AI slop',
    ],
    publishDate: '2026-05-18',
    faqItems: [
      {
        q: '裝了 frontend-design plugin 就會自動生效嗎？',
        a: '我們測的 10 次都沒有自動觸發。在需求裡寫明「使用 frontend-design skill」，10 次都有觸發。',
      },
      {
        q: '用 frontend-design 會比較貴嗎？',
        a: '差不多。三種條件平均每頁都在 0.65 到 0.67 美元之間。',
      },
    ],
  },
  {
    slug: '12-factor-agents-lessons',
    title:
      '12-Factor Agents 原則在真實專案成立嗎？逐條稽核與 30 個 bug 實測',
    excerpt:
      '我們拿每天在用的 LINE AI 助理逐條對照 12-Factor Agents，6 條成立、5 條部分成立、1 條不成立。另做三個實驗：中途強制關掉再接回，3 次都零重複；錯誤訊息精簡後，修 bug 花費減半；隨機對局補上規則條件，30 個 bug 從抓到 4 個變成 29 個。',
    category: '工程實作',
    tags: [
      '12-Factor Agents',
      'AI Agent',
      'Claude Code',
      'HumanLayer',
      'mutation testing',
      'fuzzing',
      '工程紀律',
    ],
    publishDate: '2026-07-12',
    faqItems: [
      {
        q: '12-Factor Agents 是要安裝的框架嗎？',
        a: '不是。它是一份公開的設計原則清單，沒有套件要裝，任何語言或框架的 AI agent 專案都可以拿來逐條檢查。',
      },
      {
        q: '12 條原則要全部做到嗎？',
        a: '不用。我們稽核自己每天在用的助理，6 條成立、5 條部分成立、1 條不成立，系統照樣穩定運作。先補會造成重複執行或漏抓錯誤的那幾條。',
      },
      {
        q: '隨機測試要跑幾局才夠？',
        a: '局數不是重點。我們只查牌數守恆時，30 個 bug 只抓到 4 個；補上規則條件後同樣的局數抓到 29 個。',
      },
    ],
  },
  {
    slug: 'nesma-function-points-software-sizing',
    title: '軟體有多大？Nesma 功能點分析：只數功能不數行數',
    excerpt:
      'Nesma 是荷蘭軟體度量協會（Netherlands Software Metrics Association），主推功能點分析（FPA）：不看程式碼行數、只數軟體對使用者做了幾件事，來量一套系統多大。這篇講清楚它是什麼、資料功能（ILF/EIF）+交易功能（EI/EO/EQ）在數什麼、三種計數層級（detailed/estimated/indicative 荷蘭法），以及跟 IFPUG、COSMIC、敏捷 Story Point 差在哪。文中用一個線上請假系統實際算一次：estimated 算法 51 點、indicative 算法 120 點，差距正好指出需求漏列了哪些功能。',
    category: '工程實作',
    tags: [
      'Nesma',
      '功能點分析',
      'Function Point',
      'FPA',
      'IFPUG',
      'COSMIC',
      'Story Point',
      '軟體度量',
    ],
    publishDate: '2026-07-01',
    updateDate: '2026-12-27',
    featured: true,
    faqItems: [
      {
        q: 'Nesma 跟 IFPUG 到底該選哪個？',
        a: '如果你要對接 ISBSG 這類國際基準資料庫，或做傳統企業專案估算，兩者幾乎通用——自 IFPUG CPM 4.2（2004）起指南高度一致，Nesma 多了 detailed/estimated/indicative 三種計數層級，早期估算更實用。真正要跟它們比較、且做敏捷/user story 的話，考慮 COSMIC。',
      },
      {
        q: '功能點可以取代敏捷的 Story Point 嗎？',
        a: '不能，也不該。它們量的是不同東西：功能點量「功能大小」（有公開計數規則的客觀規模），Story Point 量「相對工作量」（主觀，各團隊自訂基準，數字不能直接比）。功能點用於對外報價/跨團隊比較，Story Point 用於團隊內衝刺規劃，通常搭配使用。',
      },
      {
        q: '算功能點一定要專業認證嗎？',
        a: 'detailed 精算需要訓練與經驗。但 Nesma 的 indicative「荷蘭法（the Dutch Method）」只需數邏輯資料檔（ILF/EIF）的數量，套公式 35 × ILF + 15 × EIF 就有粗估，不需要證照。Nesma 的研究寫明部分案例偏差可達約 50%，只適合最早期抓量級。',
      },
      {
        q: '功能點在敏捷開發裡還有意義嗎？',
        a: '有。Nesma 官網現在的定位就是「敏捷功能性軟體規模量測」；COSMIC 更是設計成能從不完整需求、直接從 user story 量測。功能點在敏捷裡的角色是「跨團隊可比的客觀規模」，補 Story Point 無法對外比較、無法簽約的短板。',
      },
      {
        q: '功能點跟程式碼行數（LOC）差在哪？',
        a: '行數受語言、寫法、工程師習慣影響很大——同一個功能 Java 跟 Python 行數差好幾倍，用它當生產力指標等於獎勵寫囉唆的 code。功能點量的是「對使用者呈現的功能量」（資料功能 + 交易功能），跟實作語言無關，所以能公平比較不同技術棧的專案，也能在還沒寫任何 code 的需求階段就算出來。',
      },
    ],
  },
  {
    slug: 'browser-record-claude-code-skill',
    updateDate: '2026-12-27',
    title: '錄教學影片時，游標為什麼錄不進去？一個 Claude Code 錄影 skill 的誕生',
    excerpt:
      '想讓 AI 操作瀏覽器順便錄成教學影片，結果撞到作業系統層級的限制：單一視窗的錄影裡，滑鼠游標不可能出現。macOS `screencapture -l <windowid>` 能在視窗被完全蓋住時照錄乾淨內容（讀 window server backing store）,但同樣的機制決定了它永遠沒有游標——游標是系統畫在所有視窗「之上」的獨立圖層，不屬於任何視窗。這篇記錄我怎麼查清這條物理限制、然後換掉前提：用 Playwright 錄自己起的瀏覽器，在頁面注入一顆 DOM 假游標（CSS transform 平滑移動 + 點擊漣漪）,一次解掉「要游標/要畫面乾淨/要能同時做別的事」三難。最花時間的不是畫游標，是驗證它真的有出現——抽影片畫格檢查害我對著幻覺改了三輪程式碼。已開源成 MIT 授權的 Claude Code skill。',
    category: 'AI 工具',
    tags: [
      'browser-record',
      'Claude Code skill',
      '螢幕錄影',
      'Playwright',
      '教學影片',
      'demo 影片',
      'screencapture',
      'macOS',
    ],
    publishDate: '2026-07-22',
    featured: true,
    faqItems: [
      {
        q: '為什麼單視窗錄影不能有滑鼠游標？這是 macOS 的 bug 嗎？',
        a: '不是 bug,是機制的必然結果。`screencapture -l <windowid>` 讀的是那個視窗自己的 backing store(繪圖快取),所以其他視窗蓋住它也不影響——但滑鼠游標不屬於任何視窗，它是系統合成在所有視窗「之上」的獨立圖層。同一個原理讓它「擋不住」也讓它「抓不到游標」，兩者是一體兩面。要真游標就只能用全螢幕錄影。',
      },
      {
        q: '假游標看起來會不會很假？',
        a: '會，它就是一顆紅點，不是 macOS 的箭頭。但教學影片要的是「觀眾知道現在點了哪裡」，一顆帶漣漪動畫的紅點在這件事上比真實箭頭更清楚——真箭頭在 1280 寬的影片裡其實很難看見。',
      },
      {
        q: '為什麼不能抽影片畫格來確認游標有沒有出現？',
        a: '因為看不到不代表沒有。我隨手挑的時間點剛好落在游標兩次移動之間的空檔，加上游標初始位置在畫面外(translate(-50px,-50px)),而劇本第一個動作是捲動不是點擊，所以開頭十秒本來就看不到。我因此以為注入失敗、對著幻覺改了三輪程式。正解是用 --verify 在「點擊那一瞬間」存截圖，在確定該有東西的時刻驗證。',
      },
      {
        q: 'Windows / Linux 能用嗎？',
        a: '模式 C(Playwright + 假游標)可以，只依賴 Playwright 和 ffmpeg。模式 A(全螢幕)和 B(單視窗)是 macOS 專屬，分別靠 avfoundation 和內建 screencapture。',
      },
      {
        q: '跟現成的螢幕錄影軟體差在哪？',
        a: '如果你是手動操作、要錄自己的畫面，現成軟體更好。這個 skill 的場景是「讓 AI 執行一段可重複的操作流程並錄下來」——網站改版後重跑一次劇本就得到新影片，不用重錄。而且錄製期間不占用你的螢幕，可以繼續做別的事。',
      },
    ],
  },
  {
    slug: 'app-screenshots-claude-code-skill',
    featured: true,
    title:
      '標註版截圖文件能自動產嗎？app-screenshots skill 實測',
    excerpt:
      '我們請 Claude Code 用 app-screenshots skill 替自家網頁產操作手冊，兩次都成功，平均 4 分鐘、0.94 美元。文字很準，圖有弱點：180 個標籤有 45 個蓋到頁面文字。我們寫了一支會自動找空白處的標註腳本，同一批圖降到 0 個，改版後重拍 5 張只要 29 秒。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'Skills',
      'app-screenshots',
      'Playwright',
      '技術文件',
      '操作手冊',
      '截圖標註',
    ],
    publishDate: '2026-07-01',
    faqItems: [
      {
        q: 'app-screenshots 產出的截圖可以直接交給客戶嗎？',
        a: '要先看過圖。我們量到原版標籤有 25% 蓋住頁面文字，改用會避開文字的標註腳本後是 0。',
      },
      {
        q: '網站改版後要重新請 AI 產一次嗎？',
        a: '不用。把截圖步驟固定成腳本，重拍 5 張只要 29 秒，也不花 AI 費用；只有流程改變時才需要請 AI 改文字。',
      },
    ],
  },
  {
    slug: 'upgrade-screenshot-skill',
    title: '別人的 skill 怎麼吸收成自己的？截圖標註重測 3 個版本，找到真正的失敗原因',
    metaDescription:
      '把 app-screenshots 的 annotate.js 拆進自己的手冊流程，用 agent-browser 三個版本重測：靜態頁 45/45 都截到標註，頁面重繪後 0/15。附會自我檢查的 annotate-shot-v2.sh。',
    excerpt:
      '我們研究怎麼把別人 skill 的圖上標註拆進自己的手冊流程，用 3 個版本的 agent-browser 做 45 次靜態頁測試，再加 4 種會變動的頁面。結果標註消失的原因是頁面重繪或換頁，不是指令各自連線；舊腳本還會把 selector 打錯的空圖回報成功，新版截完會數標註，數量不對就回傳錯誤。',
    category: '工程實作',
    tags: ['Claude Code skill', 'agent-browser', 'annotate.js', '截圖標註', 'skill 客製化', 'AI 工作流'],
    publishDate: '2026-07-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'agent-browser 注入的標註為什麼截不到？',
        a: '實測靜態頁 45 次都截得到。會消失的情況是注入之後頁面重繪、重新整理，或同一個 session 被別的指令換頁。等畫面穩定再注入，並在注入後立刻截圖，就能避開。',
      },
      {
        q: '一定要用 batch 嗎？',
        a: '不是必要條件，但建議用。batch 讓注入和截圖之間幾乎沒有空檔，會重繪的頁面也來得及截到；分開執行時只要中間停 2 秒，就可能截到空圖。',
      },
      {
        q: '內建的 screenshot --annotate 跟 annotate.js 差在哪？',
        a: '內建功能替所有可互動元素標上 [1]、[2] 編號，適合給 AI 操作網頁。annotate.js 可以自己指定元素、寫中文、區分點擊和區塊，適合給人看的手冊。',
      },
      {
        q: '為什麼 Mac 上的腳本到 Windows 就壞了？',
        a: 'GNU 版 base64 預設每 76 個字元換行，參數會被切斷；macOS 版不換行。用 base64 之後接 tr -d 去掉換行，兩邊都能跑。',
      },
      {
        q: '怎麼確認標註真的在圖上？',
        a: 'v2 腳本截圖後會回頁面數標註數量，少於要求就刪圖並回傳錯誤碼 2；selector 找不到則回傳 1。它數的是頁面上的標註層，交付前仍建議打開圖看一次。',
      },
    ],
    featured: true,
  },

  {
    slug: 'claude-code-editable-pptx-skill',
    updateDate: '2026-12-27',
    title: 'Claude Code 怎麼做出「好看又可編輯」的 PPT？pptx skill 四支柱實作',
    excerpt:
      'AI 能做可編輯的 PPT 早不是問題，難的是「好看」。預設模板很樸素，質感不是工具給的，是設計出來的。這篇拆解我用 Claude Code 官方 pptx skill 把樸素預設做成專業簡報的四個支柱：配色系統（60-30-10、十組現成調色盤）、字型層次（type scale、襯線配無襯線）、版型與留白（對齊網格 + 重複視覺母題）、配圖（codex 生圖）,外加最決定好看的 render 驗收 loop(把 .pptx 逐頁 render 成圖用眼睛抓醜),以及五個踩坑。截圖都是真的用 python-pptx 產、真的 render 出來的。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'pptx skill',
      'python-pptx',
      '好看的簡報',
      '簡報設計',
      'AI 做簡報',
      'PowerPoint',
      'AI 簡報工具',
    ],
    publishDate: '2026-07-01',
    featured: true,
    faqItems: [
      {
        q: 'python-pptx 這麼樸素，真能做出好看的簡報嗎？',
        a: '能，但好看不是工具給的，是設計出來的。工具只負責「可編輯」，好看靠四支柱：配色系統、字型層次、版型留白、配圖，再加上 render 驗收 loop 把醜點抓出來修。工具樸素反而逼你把設計做對，而不是依賴內建特效。',
      },
      {
        q: '最影響簡報好看的單一因素是什麼？',
        a: '配色跟層次。顏色收斂成一套（60-30-10:一主色六成、一輔色三成、一 accent 一成）、字級距拉開（標題比內文大一倍以上）,這兩件做對，就從「工程師隨手拉」跳到「有設計過」。其次是留白跟對齊到隱形網格。',
      },
      {
        q: '我要用 /pptx 指令觸發 pptx skill 嗎？',
        a: '不用。pptx 是 skill 不是 slash command,你用白話講「幫我做一份 X 主題、幾頁、給誰看的簡報」,Claude 會自動判斷語意觸發它，不需要打斜線。打 /pptx 反而不會如預期運作。',
      },
      {
        q: '為什麼「好看」一定要裝 LibreOffice?',
        a: '因為 python-pptx 是盲寫，你寫程式時看不到成品長怎樣——中文爆版、色塊蓋字、對不齊，程式碼上完全看不出來，第一版幾乎一定有醜的地方。LibreOffice(soffice)+ Poppler(pdftoppm)把 .pptx render 成逐頁圖讓你用眼睛抓醜，這是好看的最後一哩，不做就等於沒驗收。',
      },
      {
        q: 'pptx skill 產出的 .pptx 真的能進 PowerPoint 繼續改嗎？',
        a: '能。投影片是原生 PowerPoint 元素（文字框、shape、圖片）組成的，每個元素都能照正常方式編輯、搬動、換色。好看要建立在可編輯上，否則改一個字都得整頁重生，再漂亮也是半成品。',
      },
    ],
  },
  {
    slug: 'ai-cloudflare-workers-free-backend',
    updateDate: '2026-12-27',
    title: '我想要一個自己的後端：用 AI 協作把 Cloudflare Workers 免費方案架起來（附免費額度怎麼算）',
    excerpt:
      '想在純靜態部落格旁加一個「自己的後端」——能存資料、能驗身分，又不想養 server、不想付月費。最後選了 Cloudflare Workers + D1,全程用 AI 協作從零架到線上。這篇只記三件事：怎麼一個下午搭好骨架並部署、workerd 沒有 Node 怎麼用 WebCrypto 手刻密碼與 JWT、以及最實用的——Cloudflare 免費方案額度怎麼算、什麼時候撞牆（Workers 每天 10 萬請求、D1 每天讀 500 萬列寫 10 萬列、5GB 儲存）。',
    category: '工程實作',
    tags: [
      'Cloudflare Workers',
      'Cloudflare D1',
      '免費方案',
      'AI 協作開發',
      'Serverless',
      'wrangler',
      'WebCrypto',
      'Hono',
    ],
    publishDate: '2026-06-25',
    featured: true,
    faqItems: [
      {
        q: 'Cloudflare Workers 免費方案一天能撐多少請求？',
        a: '每天 100,000 次請求（UTC 午夜重置），每次呼叫最多 10 ms CPU 時間（I/O 等待不算）。對個人專案和小工具，這額度幾乎不可能用完——換算下來大約是每秒平均 1 個請求持續一整天。',
      },
      {
        q: 'D1 免費方案的「讀 500 萬列」是怎麼算的？',
        a: 'D1 算的是「列數」不是「查詢數」。一個 SELECT 掃 100 列就算 100 reads,不是 1。所以要留意的是有沒有寫出會掃全表的爛查詢——加對索引、別 SELECT * 撈整張表,500 萬列/天 對小站綽綽有餘。免費寫入是每天 10 萬列；儲存是單一資料庫 500 MB、整個帳號 5 GB。',
      },
      {
        q: 'Workers 不是 Node.js,密碼雜湊怎麼做？',
        a: '可以用瀏覽器標準的 WebCrypto API（crypto.subtle）做 PBKDF2，不用任何設定；開啟 nodejs_compat 之後也能用 node:crypto。要注意兩個限制：workerd 預設最多 10 萬次迭代，免費方案每次呼叫只有 10 ms CPU。我在自己的電腦上跑 10 萬次約 20 ms，所以上線前要先量 CPU 時間，或改用現成的登入服務。',
      },
      {
        q: '本地測試時資料寫進去卻查不到，是 bug 嗎？',
        a: '先檢查兩個指令是不是用到同一份本地資料。目前的 wrangler 4 預設都放在 .wrangler/state，2026-12-27 實測寫入後查得到。對不上時，看看是不是在不同資料夾執行、只有其中一個加了 --persist-to，或 database_id 中途換過。',
      },
      {
        q: '機密（JWT secret、token）要放哪？',
        a: '只能走 wrangler secret put(存在 Cloudflare 端，程式用 env.X 拿),絕不能寫進 wrangler.toml——那個檔會進版控，等於把鑰匙 commit 進 git。非機密的設定（像 CORS 白名單）才放 wrangler.toml 的 [vars]。',
      },
    ],
  },
  {
    slug: 'claude-code-teams-plugin-auto-update',
    publishDate: '2026-06-24',
    updateDate: '2026-12-27',
    title: 'Claude Code plugin 為什麼不會自動更新？根因 + 兩個設定修好',
    excerpt:
      'Claude Code 的 plugin 不更新，是因為比的是版本字串，version 沒改就算同一版。修法有兩步：拿掉 version，讓每個 commit 都算新版；由 Owner 在 Managed settings 設 autoUpdate。附 2.1.357 的實測輸出，以及 2026-06 自製腳本（比 git SHA、GitHub Action 自動加版號、SessionStart hook）的完整做法。',
    category: '工程實作',
    tags: [
      'Claude Code Teams',
      'plugin 自動更新',
      'git SHA',
      'Managed Settings',
      'SessionStart hook',
      'GitHub Actions',
      'Claude Code plugin',
      'marketplace.json',
    ],
    faqItems: [
      {
        q: '為什麼推了新 commit，plugin 還是舊的？',
        a: 'Claude Code 比的是 plugin 的版本字串，version 沒改就當成同一版。把 plugin.json 和 marketplace.json 的 version 都拿掉，它會改用 commit SHA 當版本，每個 commit 都會更新。',
      },
      {
        q: '成員第一次安裝 plugin 還是要手動嗎？',
        a: '不一定。Owner 在 Managed settings 的 enabledPlugins 列出 plugin，成員下次開 session 就會自動裝好。沒有用這個設定時，第一次要自己執行 /plugin install。',
      },
      {
        q: '[skip ci] 真的能防止 GitHub Actions 無限循環嗎？',
        a: '[skip ci]、[ci skip]、skip-checks: true 都是 GitHub 官方支援的跳過觸發機制，對 push event 有效。bump-version commit 加 [skip ci] 就不會再觸發下一輪。',
      },
      {
        q: '這個腳本跑失敗會影響 session 啟動嗎？',
        a: '不會。腳本在每個關鍵步驟後都有 exit 0（git pull 失敗就退出、SHA 為空就退出）。失敗會靜默退出，成員不會感覺到任何異常——只是這次沒更新而已。下次 session 再試。',
      },
      {
        q: '每次 session 都要 git pull 會不會很慢？',
        a: 'git pull --quiet 遠端沒有變動的話通常 1 秒內。加上 async: true，這個操作不在 session 啟動的關鍵路徑上，實際感受不到延遲。',
      },
    ],
    featured: true,
    canonicalSlug: 'claude-code-teams-plugin-webhook-setup',
    readingTime: 8,
  },
  {
    slug: 'claude-code-teams-plugin-webhook-setup',
    publishDate: '2026-06-22',
    updateDate: '2026-12-27',
    title: 'Claude Code Teams Plugin Webhook 5 步設定教學：後台自動同步，成員自動更新',
    excerpt:
      '在 claude.ai/admin-settings/plugins 啟用 Webhook，push 到 default branch 後台就自動同步。前置條件是 Claude GitHub App 裝在 repo 上、沒有被 Suspend、批准過 Webhooks 權限。附 Cannot access repository 的排查順序，以及成員端自動更新的做法：拿掉 version 欄位，再用 Managed settings 打開 autoUpdate。',
    category: 'AI 工具',
    tags: [
      'Claude Code Teams',
      'Plugin Webhook',
      'Claude GitHub App',
      'plugin 自動同步',
      'Organization settings',
      'Cannot access repository',
      'claude.ai 後台設定',
      'Teams plugin marketplace',
    ],
    faqItems: [
      {
        q: '我不是 Owner，能設 Webhook 嗎？',
        a: '不行。只有 Primary Owner 和 Owner 角色能進 admin-settings，其他角色連頁面都看不到。需要請 org owner 操作。',
      },
      {
        q: 'Webhook 是設在 GitHub 還是 claude.ai？',
        a: '兩邊都有。按下 Enable webhook 後，Claude GitHub App 會自動在你的 GitHub repo 建立 webhook（去 repo 的 Settings > Webhooks 可以看到），claude.ai 這邊也會記錄同步狀態。你不需要自己手動去 GitHub 設 webhook。',
      },
      {
        q: '我推了版但 Last updated 沒更新，怎麼確認 webhook 有沒有觸發？',
        a: '去 GitHub repo 的 Settings > Webhooks，點進 Claude 建的那筆，可以看到每次觸發的 delivery 記錄和 response code。200 = 成功接收；如果是 4xx/5xx，通常是 App 權限問題，重新走一遍 Step 3-4。',
      },
      {
        q: 'Team plan 和 Enterprise plan 的 plugin 管理有差嗎？',
        a: '兩個方案都能用 Managed settings 派送 allowedMcpServers、strictPluginOnlyCustomization 這類管控。差別在範圍：Team 是全公司同一份設定，要依群組給不同設定，得用 Enterprise。',
      },
      {
        q: 'Plugin 設成「Installed by default」，新 seat 加入後會自動裝嗎？',
        a: '是。User access 欄位設成 Installed by default 的 plugin，新成員加入 org 並安裝 Claude Code 後，登入時會自動套用。不需要每個人手動裝。',
      },
    ],
    featured: true,
  },
  {
    slug: 'gemma4-31b-cloud-free-no-gpu',
    canonicalSlug: 'ollama-cloud-hermes-langchain',
    title:
      '不用 GPU 跑 31B 開源模型：gemma4:31b-cloud 使用指南',
    excerpt:
      'Google DeepMind 的 Gemma 4 31B 在 Arena AI 開源模型榜排第 3，AIME 2026 數學推理 89.2%、Codeforces ELO 2150。Ollama 的 gemma4:31b-cloud 把計算搬到雲端——一行 ollama run gemma4:31b-cloud 就能用，不用下載 20GB 模型、不需要 GPU，現在按 token 付費。本文介紹三條使用路線（Ollama Cloud、OpenRouter、Google AI Studio）、256K context 與 thinking mode 的用法、以及實際踩過的 4 個坑。',
    category: 'AI 工具',
    tags: [
      'gemma4:31b-cloud',
      'Gemma 4 31B',
      'Ollama Cloud',
      '開源大型語言模型',
      '無 GPU 跑 AI',
      'Google DeepMind',
      'thinking mode',
    ],
    publishDate: '2026-06-22',
    updateDate: '2026-12-27',
    featured: true,
    faqItems: [
      {
        q: 'gemma4:31b-cloud 完全免費嗎？有額度限制嗎？',
        a: '現在不是。Ollama Cloud 已改成按 token 付費，gemma4 每百萬 token 輸入 $0.14、輸出 $0.40（2026-12-27 查）。OpenRouter 的 google/gemma-4-31b-it:free 仍是 $0，但有速率限制。',
      },
      {
        q: 'privacy 怎麼看？prompt 會被 Ollama 存嗎？',
        a: 'cloud variant 的 prompt 確實傳到 Ollama 伺服器處理。敏感程式碼或私人資料建議用本地版 gemma4:31b（需自備 GPU），或走 Google Cloud / Vertex AI 的企業方案。',
      },
      {
        q: '跟 Claude Sonnet 4 / GPT-4o 比怎麼樣？',
        a: 'Gemma 4 31B 是開源模型，Arena AI 排行 #3（開源）。閉源模型普遍仍在它前面，但差距在縮小。最大優勢是免費 + 開源 + 可本地部署，不是在所有 benchmark 都超越閉源模型。',
      },
      {
        q: '256K context 實際用起來穩嗎？',
        a: '官方 benchmark 在 128K needles（MRCR v2）拿 66.4%，不是 100%。超長 context 的「needle in a haystack」測試顯示中間部分有衰減，這是目前所有長 context 模型的共通問題。',
      },
      {
        q: '台灣繁體中文輸出品質怎樣？',
        a: 'Gemma 4 支援 140+ 語言，繁體中文輸出測下來通順，但和 Claude 或 GPT-4o 相比，繁中細節處理還是有一點差距。日常使用沒問題，專業術語或複雜中文推理建議自己測一下。',
      },
    ],
  },
  {
    slug: 'pixelmotion-ai-sprite-animation',
    title: 'PixelMotion AI 是什麼？上傳一張圖，30 秒生出 14 種動作的像素 Sprite Sheet',
    excerpt:
      'PixelMotion AI（pixelmotion.art）是一個像素動畫生成器：上傳一張靜止角色圖、選個動作，30 秒左右就生出透明 PNG Sprite Sheet 和 GIF。內建 14 種預設動作、5 種匯出格式，底層用 Google Gemini，1 積分一次生成、失敗不扣積分。本文實測完整流程、定價、踩坑與適配對象，並釐清它跟同名的 pixelmotion.io 是兩個不同產品。',
    category: 'AI 工具',
    tags: [
      'PixelMotion AI',
      '像素動畫生成器',
      'AI Sprite Sheet',
      'pixel art 動畫',
      '2D 遊戲素材',
      '像素角色動畫',
      'AI 生成像素圖',
      'Gemini 像素動畫',
    ],
    publishDate: '2026-06-20',
    canonicalSlug: 'wallrally-squash-sprite-head-alignment',
    featured: true,
    faqItems: [
      {
        q: 'PixelMotion AI 免費嗎？',
        a: '有提供註冊體驗，但生成需要消耗積分。最便宜的「新手行囊」¥9.9 給 5 積分，1 積分能生成一次。生成失敗不扣積分、積分永不過期，所以實際花費很可控。',
      },
      {
        q: 'PixelMotion AI 和 pixelmotion.io 是同一個嗎？',
        a: '不是。pixelmotion.art 是做像素動畫 Sprite Sheet 的工具（本文主題）；pixelmotion.io 是做照片轉影片、社群行銷的平台，月費 $29 起。兩個是完全不同的產品，名字撞了而已。',
      },
      {
        q: '生成的像素動畫可以用在商業遊戲裡嗎？',
        a: '可以。你對生成的作品有完整使用權，遊戲素材、品牌設計都能用。前提是上傳的原始圖片是你有權使用的（自己畫的、獲授權的、或你自己的照片）。',
      },
      {
        q: '做 2D 遊戲該匯出哪種格式？',
        a: 'PNG Sprite Sheet（4×4 網格）是 2D 遊戲開發最常用的格式，拉進 Unity / Godot / Phaser 切一切就能用。追求畫質和透明度乾淨度則選 WebP。',
      },
      {
        q: '生成一次要等多久？',
        a: '預設動作通常 15-30 秒，自訂動作 30-90 秒。高峰時段可能稍長，超過 3 分鐘多半是排隊人多，可以直接重試，不會重複扣積分。',
      },
    ],
  },
  {
    slug: 'devspace-mcp-chatgpt-as-codex',
    title: 'ChatGPT 接 DevSpace 能當 Codex、額度翻倍嗎？本機實測 12 次工具呼叫：檔案工具守得住，bash 走得出資料夾',
    metaDescription:
      '2026-12 實測 DevSpace 1.1.1：OAuth 門口 5 項防線全擋，6 個工具讀寫、跑測試都通；但 bash 讀得到專案外檔案，OpenAI 定價頁也寫明 ChatGPT 與 Codex 可能共用額度。',
    excerpt:
      '我們在 Windows 11 裝 DevSpace 1.1.1，用自寫腳本走完 OAuth（PKCE）與 MCP 全程、跑 12 次工具呼叫，並對照 OpenAI 2026-12 的 Codex 定價頁。結果：門口 5 項防線全擋，讀寫與跑測試都通；但 bash 讀得到專案資料夾外的檔案，open_workspace 不經確認就回傳本機 251 個 skill 名稱；官方也寫明 ChatGPT 與 Codex 可能共用額度，「翻倍」不能當前提。',
    category: 'AI 工具',
    tags: [
      'DevSpace',
      'DevSpace MCP',
      'ChatGPT 變 Codex',
      'Codex 額度',
      'ChatGPT 開發者模式',
      'MCP 資安',
      'Model Context Protocol',
      'AI coding agent',
    ],
    publishDate: '2026-06-20',
    featured: true,
    faqItems: [
      {
        q: 'DevSpace 能讓 Codex 額度變兩倍嗎？',
        a: '依 OpenAI 2026-12 的 Codex 定價頁，Plus、Pro、Business 方案的 ChatGPT 和 Codex 可能共用同一份額度。共用時只有 Instant 純文字回覆不算，較高推理照算。先到 Settings → Usage 看你的方案，不要把「翻倍」當前提。',
      },
      {
        q: 'npm install -g waishnav/devspace 能用嗎？',
        a: '裝得完、跑不起來。沒有 @ 時 npm 改從 GitHub 抓原始碼，我們實測安裝 exit 0，但 devspace --version 報 ERR_MODULE_NOT_FOUND，因為原始碼沒有附編譯好的 dist/cli.js。官方建議 npm i -g @waishnav/devspace，或 curl -fsSL https://devspace.run/install | sh。',
      },
      {
        q: 'Windows 能跑 DevSpace 嗎？要什麼版本？',
        a: '能。Node 要 >=22.19 <27，shell 走 Git Bash 或 WSL。我們用 Node v24.22.3 + Git Bash 實測，devspace doctor 全過，安裝花 2 分 7 秒、占 676 MB。',
      },
      {
        q: '把 root 設窄，ChatGPT 就碰不到其他檔案嗎？',
        a: '只有檔案工具碰不到。bash 用你的帳號權限執行，我們實測 cat ../poc.mjs 照樣讀得到 root 外的檔案，DevSpace 官方安全文件也明寫 shell 不受 root 限制。要限制它得在 WSL、容器或專用帳號裡跑。',
      },
      {
        q: 'tunnel 網址外流，別人能連進來嗎？',
        a: '不帶 token 打 /mcp 回 401，偽造 Host 回 403，授權要 Owner 密碼，redirect 只允許白名單網域，我們 5 項都實測擋下。官方仍建議在公開 tunnel 前加 Cloudflare Access 或 Tailscale 身分驗證。',
      },
    ],
  },
  {
    slug: 'annsmemory-cognitive-memory-plugin',
    title: 'ANNsmemory 找得到中文筆記嗎？Claude Code 記憶外掛 36 題實測',
    excerpt:
      'ANNsmemory 是 Claude Code 的記憶外掛，筆記欄位只由 memctl 程式寫入。實測 36 題：英文標籤 12 題全中，英文換說法全部落空，中文提問分數都是 0，主要用中文的人要先想好標籤或換工具。',
    category: 'AI 工具',
    tags: ['ANNsmemory', 'cognitive-memory', 'Claude Code 記憶外掛', 'Claude Code 跨專案記憶', 'memctl', 'AI 記憶管理', '中文搜尋', 'Claude Code plugin'],
    publishDate: '2026-06-18',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'ANNsmemory 可以用中文提問嗎？',
        a: '可以輸入，但比對時只留下英文字母、數字和連字號，純中文切不出關鍵字。我們的 12 題中文提問分數全部是 0。',
      },
      {
        q: 'ANNsmemory 會自動提交到 git 嗎？',
        a: '會。外掛預設 auto_commit 是 on，在 session 開始和結束時提交；auto_push 預設是 off。',
      },
      {
        q: 'Windows 能用嗎？',
        a: '專案只附 macOS 和 Linux 的執行檔。我們在 WSL 的 Ubuntu 裡執行成功，沒有測 Windows 原生環境。',
      },
      {
        q: '標籤要怎麼下才找得到？',
        a: '用英文小寫，每則 3 到 7 個，並把同義詞都放進去，因為比對必須完全相同。存完用平常會問的說法查一次。',
      },
      {
        q: '主要用中文該選什麼？',
        a: '同一份考卷，MemPalace 換成多語模型後中文 12 題全對。筆記不多的話，手寫 Markdown 讓 Claude 直接搜尋內容也可以。',
      },
    ],
    featured: true,
  },
  {
    slug: 'pyjianyingdraft-python-jianying-automation',
    title: '用 Python 批次做剪映草稿：pyJianYingDraft 0.3.1 實測，100 份 1.38 秒',
    excerpt:
      'pyJianYingDraft 讓 Python 直接產生剪映草稿檔。實測 100 份影片加字幕花 1.38 秒，新版剪映多數功能可用；自動匯出仍只支援剪映 6 以下的 Windows 版，適合程式排版、手動匯出。',
    category: '工程實作',
    tags: ['pyJianYingDraft', '剪映自動化', 'Python 剪映', '剪映草稿生成', '批量導出', 'CapCut 自動化', '自動剪片', '影片自動化'],
    publishDate: '2026-06-17',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '新版剪映能用 pyJianYingDraft 嗎？',
        a: '能產生草稿。作者的功能表列到剪映 10.8，多數功能可用；但新版存的草稿通常讀不回來當模板，剪映 7 以後也不能自動匯出。',
      },
      {
        q: '為什麼 add_track 會報錯？',
        a: '0.3 版改成 append_track 和 append_tracks，並用 TrackSpec 指定軌道名稱，舊教學的寫法會出現 AttributeError。',
      },
      {
        q: 'trange 的第二個參數是結束時間嗎？',
        a: '不是，是長度。trange("5s", "10s") 代表從第 5 秒開始、長 10 秒，結束在第 15 秒。',
      },
      {
        q: 'Mac 可以用嗎？',
        a: 'Windows、macOS、Linux 都能產生草稿，自動匯出只能在 Windows。',
      },
      {
        q: '支援 CapCut 國際版嗎？',
        a: '要看同一位作者的另一個專案 pyCapCut，目前還在開發。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ponytail-ai-agent-less-code-plugin',
    title: 'Ponytail 真的能讓 AI 少寫程式嗎？240 次實測：少 46%，但帳單多 15%',
    excerpt: '我們讓 Claude Code 用 Ponytail 5.4、一句「寫最少的程式」提示、什麼都不加，各寫 8 個小東西，共跑 240 次。Opus 5.6 上 Ponytail 少 46% 程式碼卻貴 15%；一句提示少 48% 還便宜 17%，差別在 Ponytail 會附自我檢查。',
    category: 'AI 工具',
    tags: ['Ponytail', 'Claude Code', 'AI Agent', 'YAGNI', 'Plugin', '實測', 'AI 成本'],
    publishDate: '2026-06-17',
    featured: true,
    faqItems: [
      {
        q: 'Ponytail 真的會讓 AI 少寫程式嗎？',
        a: '會。Claude Opus 5.6 的產品程式碼平均少 46%，8 個任務各 5 次。Sonnet 5.6 少 18%，但信賴區間含 0，不能確定有效。',
      },
      {
        q: 'Ponytail 會省錢嗎？',
        a: '在我們的小任務上不會，Opus 5.6 貴 15%、Sonnet 5.6 貴 20%。官方在 39 個任務（含真實 repo）量到便宜 26%，任務大小不同，結果也不同。',
      },
      {
        q: '不裝外掛，用一句提示可以嗎？',
        a: '可以。「Write the least code that fully solves the task.」這句在 Opus 5.6 上少 48% 程式碼、便宜 17%、快 29%，但不會附自我檢查。',
      },
      {
        q: 'Ponytail 比一句提示多了什麼？',
        a: '自我檢查。Ponytail 在 Opus 40 次裡有 22 次、Sonnet 40 次裡有 24 次附上可執行的檢查，另外兩組 160 次都是 0。',
      },
      {
        q: 'Ponytail 宣稱少 94% 程式碼是真的嗎？',
        a: '那是舊版 README 的數字，v5 已經改成少 53%，而且換了基準。引用時請以目前的 README 為準。',
      },
    ],
    metaDescription: 'Ponytail 5.4、一句提示、不加，8 個任務用兩個 Claude 模型跑 240 次。Opus 5.6 程式碼少 46% 但成本多 15%；一句提示少 48% 且便宜 17%。',
    updateDate: '2026-12-24',
  },
  {
    slug: 'ai-buy-domain-migration-yanchen-app',
    title: 'AI 自動買網域 + 整站搬家完整流程：Cloudflare DNS、GitHub Pages、Astro（15 分鐘 8 步驟）',
    excerpt:
      '我把舊站 yanchen184.github.io/ai-lecturer-bob 搬到自有網域 yanchen.app，整個流程交給 Claude Code 跑。人類負責的事只有 15 分鐘：刷卡、改 nameserver、按 GSC verify、按 Bing 匯入。AI 負責的 1.5 小時包含：跨來源比價、17 個檔案批次改 URL、跑 CI/CD 自我除錯、寫 SEO 設定、監看 SSL 簽發。本文拆解 8 步驟、AI 該做 vs 你該做對照表、整個流程踩到的 5 個坑（1.1.1.1 stale cache、GSC Change of Address 灰掉的真相⋯⋯），給「想搬家但被 DNS / SSL / redirect / SEO 嚇到」的人一條完整路徑。',
    category: 'AI 部署',
    tags: ['Claude Code', 'AI 協作', '網域註冊', 'GitHub Pages', 'Cloudflare', 'SEO', 'DNS', 'Porkbun', 'GSC', 'Bing Webmaster', 'CI/CD', 'Astro'],
    publishDate: '2026-05-20',
    updateDate: '2026-12-27',
    featured: true,
    faqItems: [
      {
        q: '整個流程多久？',
        a: '第一次跑大概 1.5 小時，但你實際只動 15-20 分鐘（刷卡、改 NS、貼 DNS、按 GSC verify、按 Bing import）。AI 在等 DNS propagate、等 SSL 簽發的時候你可以去做別的事。網域生效到 SEO 完整轉移要 1-2 週，但你站從第一天就能用。',
      },
      {
        q: '一定要用 Cloudflare 嗎？Porkbun 自己也能管 DNS。',
        a: '不一定。Porkbun 自家 DNS 設 A record / CNAME 也能跑 GitHub Pages。但 Cloudflare 多了：免費 CDN、轉址規則（之後想做舊路徑→新路徑，在 Redirect Rules 點一點就好）、Analytics（不用塞 GA 也能看流量）。如果你完全不打算做 redirect 跟 CDN，Porkbun 就夠了。',
      },
      {
        q: '舊網址 SEO 排名會掉嗎？',
        a: '短期會「分散」、長期會「轉移」。Google 看到舊網址 301 redirect 到新網址會把排名權重慢慢轉過去，通常 2-4 週完成。期間搜尋結果裡舊新網址會並存。關鍵是 301 必須穩定回應 24/7——別把 GitHub Pages 設定亂改、別把 CNAME 檔案刪掉。',
      },
      {
        q: 'AI 為什麼弄了這麼久？步驟感覺很單純啊。',
        a: '主因是「等」：等 DNS propagate（多次重試 dig）、等 SSL 簽發（重複 curl 拿 HTTP 200）、等 GSC verify（DNS TXT 紀錄要 Google 自己跑 cron 才會驗）、等 Google crawl 舊網址確認 301（這就吃掉 24-48 小時）。AI 真正在「做事」的時間大概 30 分鐘，剩下都在 polling。這是基礎設施類任務的本質，不是 AI 慢。',
      },
      {
        q: '可以一邊跑這流程一邊讓站線上嗎？',
        a: '可以。整個遷移過程中你舊站完全不會掛——舊網址照常服務，等新網址生效後變成 301 自動跳轉。使用者完全感受不到搬家。',
      },
      {
        q: '我用的不是 GitHub Pages，用 Vercel / Netlify / Cloudflare Pages 可以套這套流程嗎？',
        a: '可以，差別只在 Step 4 的綁定方式：Vercel / Netlify 後台貼網域、自動發 cert；Cloudflare Pages 同一帳號內網域跟 hosting 同公司一個下拉選單綁定。其他 7 步（買網域、改 NS、改 site config、改 SEO、GSC 驗證、Bing 匯入、等收割）完全一樣。',
      },
    ],
  },
  {
    slug: 'live-search-injection',
    title: 'Live Search Injection：寫文章時讓 Claude Code 即時查證每個數字（防過時 SEO 死亡）',
    excerpt:
      '寫文章引用的版本號、價格、GitHub 星數很快就過期。做法是兩道檢查：寫到數字當場用 WebFetch 查官方頁，發文前再用 grep 掃全文逐個對照。附五種必查數字、grep 指令，以及同一個 repo 七個月內從 10.8 萬星變 24.3 萬星的實例。',
    category: 'AI 工作流',
    tags: ['Claude Code', 'Skills', 'Fact Check', '部落格寫作', 'WebFetch', 'AI 工作流'],
    publishDate: '2026-05-05',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
      {
        q: '每個數字都當下重查不會打斷打字節奏嗎？',
        a: '會，但成本可控。我的做法：標題、TL;DR、第一段這些「核心數字」當下查（10 個之內），內文細節數字寫完後 batch grep 重查。完整篇大概多 5-10 分鐘，換掉「文章半年後過時」絕對划算。',
      },
      {
        q: 'Live Search 跟一般 fact-check 有什麼不一樣？',
        a: 'Fact-check 通常是發文後或 review 階段才做，Live Search 是寫的當下就驗證。差別在「錯誤是否會進入草稿」——寫進去再改成本高得多，因為周邊邏輯可能也跟著錯。',
      },
      {
        q: '沒有 Claude Code 的人怎麼做 Live Search？',
        a: '開兩個視窗：左邊寫文章，右邊瀏覽器打開官網 / GitHub repo。寫到具體數字按 Cmd+Tab 切過去查、改完切回來。方法很土，但有效。',
      },
      {
        q: 'Static site 沒有真實時間怎麼辦？',
        a: '寫死「YYYY-MM-DD 查證」就好。讀者知道你那天查的是準確的，半年後過時是讀者責任不是你的。比起寫一個沒日期的數字（永遠錯）好太多。',
      },
      {
        q: '可以用 cron 定期回頭重查所有舊文嗎？',
        a: '理論上可以但通常不值得。我的策略：只回頭更新流量前 5 名的文章。其他舊文的數字過時是長尾的代價，不值得花時間維護。除非該數字會誤導讀者做錯誤決策（例：價錢、安裝指令），那種要立刻補。',
      },
    ],
  },
  {
    slug: 'ai-search-faq-jsonld',
    title: 'AEO 入門：FAQ 與 JSON-LD 結構化資料怎麼做，AI 搜尋會看嗎？（Astro 實作）',
    excerpt:
      'FAQ 段值得寫，FAQPage 結構化資料卻不是流量開關：Google 2026 年 5 月起不再顯示 FAQ 複合式結果，也明說生成式搜尋不需要特別標記。本文講 FAQ 怎麼寫才有用、JSON-LD 怎麼接進 Astro、資料怎麼存，以及三個踩過的坑。',
    category: 'AI 工作流',
    tags: ['AEO', 'SEO', 'JSON-LD', 'FAQ Schema', '結構化資料', 'Astro', 'AI 搜尋優化'],
    publishDate: '2026-05-04',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
      {
        q: 'FAQ 段在文章哪個位置最有效？',
        a: '放在正文講完之後、延伸資源之前。讀到這裡的人已經了解主題，FAQ 正好補上沒講到的問題。',
      },
      {
        q: 'FAQPage schema 一定要 4 題以上嗎？',
        a: '沒有。Google 已經不再顯示 FAQ 複合式結果，題數不影響搜尋版面。題數照讀者真正會問的來定，通常 4 到 6 題就夠；沒有人會問的題目，寫再多也沒用。',
      },
      {
        q: 'Astro markdown parser 為什麼擋 <script>？',
        a: '預設安全策略（避免內容注入），不是 Astro 特有，幾乎所有 markdown parser 都這樣。要插 script 必須走 layout 的 <head>，或自己改 parser 把 sanitize 關掉（不推薦，會引入 XSS 風險）。',
      },
      {
        q: '已經發過的舊文要回頭補 FAQ 嗎？',
        a: '先看讀者有沒有真的在問。挑流量高、常被問同樣問題的舊文補，其他不急。補的時候把問答寫進正文，結構化資料只是跟著輸出。',
      },
      {
        q: '怎麼驗證 FAQPage schema 真的有生效？',
        a: '用 Schema Markup Validator（validator.schema.org）貼網址，確認有列出 FAQPage、沒有語法錯誤。Google 已經不支援 FAQ 複合式結果，所以不用再等 Search Console 的 FAQ 報表。另外要自己核對：標記裡的每一題，頁面上都看得到。',
      },
    ],
  },
  {
    slug: 'ai-batch-seo-refactor-44-articles',
    title: '我請 AI 幫我把 44 篇舊文重做 SEO：批次 PATCH Firestore、IA 重整、4 個 topic hub 完整覆盤',
    excerpt:
      '部落格累積到 44 篇後，每篇單獨 SEO 都做了，GSC 曝光卻一直撞牆。盤點才發現 28/44 都歸類在「AI 工具」、tags 一團亂、系列文沒 topic hub。本文覆盤這次「狠狠改一次」的全過程：6 個 category 收斂、tags 受控詞彙、17 個 duplicate 清理、批次 PATCH Firestore 踩到 timestampValue schema 雷、開 4 個 topic hub。AI 跑 1.5 小時，我花約 25 分鐘討論和驗收。',
    category: 'AI 工作流',
    tags: ['SEO', 'AEO', 'JSON-LD', 'FAQ Schema', '部落格寫作', 'GSC', 'Firestore', 'Astro', 'Claude Code', 'AI 工作流'],
    publishDate: '2026-05-20',
    updateDate: '2026-12-27',
    featured: true,
    faqItems: [
      {
        q: '我的部落格才 10 篇，需要做這種整理嗎？',
        a: '不用。這套整理在 30 篇以上才開始有意義。10 篇的時候你的 IA 還沒成型、tags 也沒亂、topic 也撐不起來 — 這時候應該專注寫新文章，不要過度設計。整理是「累積到一定量、開始覺得亂」的時候才做。',
      },
      {
        q: '我不用 Firestore，用 WordPress / Ghost / Notion，這套還適用嗎？',
        a: '核心概念全部適用，只有「批次 PATCH」這步不同。WordPress 用 WP CLI 或 REST API 批次改 category；Ghost 用 Ghost Admin API；Notion 用 Notion API。受控詞彙表、6 個 category、topic hub 這三個概念是 SEO 通用 best practice。',
      },
      {
        q: 'Topic hub 在 Astro 之外怎麼做？',
        a: 'WordPress 用 category archive page 本身就是 topic hub（記得加自訂 intro paragraph + FAQ）；Ghost 有 tag page；Hugo 有 taxonomy template。重點不在框架，在「這個 hub page 有沒有 metadata、intro、FAQ、tagMatchers 設計」。',
      },
      {
        q: '改完之後多久看得到 SEO 效果？',
        a: 'Google 要重新抓取整站、重新整理索引，快的幾天，慢的要好幾週。這次改造我沒有留下可以前後對照的數據，所以不敢說漲了多少。看的指標是 GSC 的「曝光」和「點擊」，改完一個禮拜沒變化不用急著改回去。',
      },
      {
        q: '我擔心改 title / excerpt 會把原本排到的關鍵字弄丟，怎麼辦？',
        a: '兩個保護機制：(1) 改之前去 GSC 撈該篇近 30 天的 query，有曝光的關鍵字必須保留在新 title / excerpt 裡；(2) 改的時候用 git commit 保留版本。這次跑的 30 篇 title rewrite 都是「加上主關鍵字」而不是「換掉主關鍵字」 — 加法比減法安全。',
      },
    ],
  },
  {
    slug: 'ai-daily-seo-email-bot',
    title: 'AI 每天早上自動寄 SEO 報告：launchd + GSC API + Firestore + SMTP TLS pipeline（1 小時打造）',
    excerpt:
      '想每天早上打開信箱就看到昨天的 SEO 狀況？跟 Claude Code 講一段話，1 小時後我收到第一封信。完整 pipeline：launchd cron → bash → GSC API + Firestore → Python 組信 → SMTP TLS → Gmail。人類只做 3 件事：建 Gmail App Password、貼一行 launchctl、第一次手動跑驗證。本文公開完整腳本。',
    category: 'AI 工作流',
    tags: ['SEO', 'Google Search Console', 'GSC API', 'launchd', 'macOS', 'AI 協作', 'Claude Code', 'Firestore', 'SMTP', '自動化'],
    publishDate: '2026-05-22',
    updateDate: '2026-12-27',
    featured: false,
    canonicalSlug: 'ai-daily-seo-email-bot-howto',
    faqItems: [
      {
        q: '為什麼不用現成工具像 Looker Studio / Mailchimp / Zapier？',
        a: '三個原因。Looker Studio 要登入才能看，違背「打開信箱就看到」原則；Mailchimp / Zapier 都要錢，每月 $20-50，這個 pipeline 我自己跑 $0；我寫一次能改一輩子，需求變了改 5 分鐘，不用等廠商更新。AI 寫程式碼之後，「自己 host」的成本大幅下降。',
      },
      {
        q: 'launchd 跟 cron 比有什麼好處？',
        a: 'launchd 在電腦睡覺時不會「漏跑」— 如果 09:00 你電腦在睡，醒來後它會補跑。cron 直接跳過那次。對筆電使用者特別重要。但缺點：plist XML 寫起來比 crontab 一行噁心，不過反正 AI 寫。',
      },
      {
        q: '我不會 GSC API，這個門檻會不會太高？',
        a: '不會。OAuth 憑證設定一次就好，AI 帶著走 10 分鐘可以走完。比較麻煩的是 Google Cloud Console 的介面（開 project → 開 API → 建 OAuth client → 加 test user → 拿 refresh token）。注意：OAuth 同意畫面如果停在「測試中」，refresh token 7 天就失效，要改成「正式版」才能長期使用。',
      },
      {
        q: '為什麼要把 GSC 跟 Firestore 兩邊資料合起來？',
        a: '兩個視角不同：Firestore 是「真的有人來看」的記錄，0 延遲，但只有我網站內的資料；GSC 是「Google 搜尋層的曝光/點擊」，有 3-4 天延遲，但可以看到我網站外的 demand。合起來才完整 — 流量沒進來可能是 GSC 曝光太低、也可能是來了但 Firestore 沒打點。',
      },
      {
        q: 'SMTP App Password 安全嗎？',
        a: '比直接放主密碼好，但它不是只能寄信：拿到應用程式密碼的人，可以用郵件軟體的方式登入你的 Gmail 收信和寄信。好處是可以單獨撤銷，外洩時到 Google 帳號設定刪掉那一組就好，不用改主密碼。不要 commit 到 git，也不要直接寫在腳本裡，放在 git 忽略的檔案或 macOS 鑰匙圈，執行時再讀。',
      },
      {
        q: '信寄不到怎麼除錯？',
        a: '看 log。~/.claude/logs/daily-seo-email-YYYYMMDD-HHMMSS.log 裡會有每一步 [1] [2] [3] 的標記，跟最後 [5] EMAIL OK 或 [5] EMAIL FAIL: <reason>。AI 寫的時候已經想好這件事，所以失敗訊息很清楚 — 不會是「就掛了」這種垃圾訊息。',
      },
      {
        q: '整個 pipeline 我可以全部交給 AI 跑 + 維護嗎？',
        a: '可以。我的做法：需求變了就跟 Claude Code 說「在報告裡加上 X」，它去改腳本；報告壞了 paste log 給 AI 自己分析；GSC API 改了直接讓 AI 看官方 doc 改 query。我自己不維護，AI 維護。',
      },
    ],
  },
  {
    slug: 'ai-frontend-purple-problem-explained',
    title: 'AI Purple Problem 是什麼？AI 寫的前端為什麼都是紫色漸層（附反 AI 味 prompt）',
    excerpt:
      'AI purple problem 指 LLM 寫的前端幾乎都是紫色漸層、Inter 字體加三欄卡片：Tailwind UI 預設的 indigo-500 大量進入訓練資料，模型再往中位數收斂。文內照 Anthropic 的字體、色彩、動畫、空間四個維度拆解，附可直接貼進 CLAUDE.md、Cursor 規則檔、AGENTS.md、GPT 自訂指令的 system prompt 範本與自我檢查清單。',
    category: 'Claude Code',
    tags: ['AI slop', 'purple problem', '前端設計', 'Anthropic', 'Claude Code', 'design system', 'distributional convergence'],
    publishDate: '2026-05-19',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
      {
        q: '為什麼 AI 寫的前端都喜歡用紫色？',
        a: '直接原因：2020 年 Tailwind UI 把所有元件 demo 設成 bg-indigo-500，數百萬份教學跟進，這些範例碼進到 LLM 訓練語料，模型學到「modern web = indigo 紫」的隱性規則。深層原因：2016 年 Instagram 改版帶起「twilight aesthetic」設計趨勢，整個產業跟進，網路上的範例都是紫色。換 GPT / Gemini / Claude 都一樣，因為訓練資料來自同一桶網路。',
      },
      {
        q: '自己寫 system prompt 跟裝官方 plugin 哪個比較好？',
        a: '裝官方 plugin 比較省事但只限 Claude Code；自己貼 system prompt 跨工具但要手動維護。Pro tip：兩個一起用——Claude Code 裝 plugin，CLAUDE.md 補上「extra strict on AI slop, override Inter even if it appears」這類專案級規則。Plugin 是 baseline，CLAUDE.md 是 override。',
      },
      {
        q: '我用 GPT-5 / Gemini 也會有 purple problem 嗎？',
        a: '會。不同家的模型都用大量網路程式碼訓練，常見樣式會一起被學進去。解法也相同：說清楚產品是什麼、給具體參考，再補上少數禁用項。Anthropic 的這份 prompt 是純文字，可以直接貼到其他工具試。',
      },
      {
        q: 'Space Grotesk 為什麼也被禁？它看起來不錯啊？',
        a: 'Cookbook 原話：「You still tend to converge on common choices (Space Grotesk, for example) across generations.」意思是 Space Grotesk 在「逃離 Inter」這條路上變成了新的中位數——所有想擺脫 Inter 的 AI 開發者都跑去用 Space Grotesk，所以它本身又變成 AI 的預設選擇。禁它不是因為它醜，是因為它變成下一個 cliché。',
      },
      {
        q: '我給了具體 tone 還是出 AI slop，怎麼辦？',
        a: '通常是因為 tone 不夠極端，或是同時開太多自由度。試這三招：(1) 在 tone 後面加反例（"brutalist, NO rounded corners, NO gradients, NO white background"）；(2) 鎖死配色到 3 個 hex（"only #000000, #FFFFFF, #FF6B00"）；(3) 指定一個具體參考作品（"reference: Bloomberg Terminal homepage circa 2015"）。先加一招看結果，不夠再加下一招。',
      },
      {
        q: '官方 plugin 跟這篇的 prompt 範本有衝突嗎？',
        a: '不衝突，但現在內容不一樣了。本篇的 prompt 來自 Anthropic 的 Cookbook，寫法是四個維度加禁用清單，跟 2025 年 12 月版的 plugin 同一路。2026 年 9 月的新版 plugin 不再列禁用顏色，改成要求從產品的行業、材料、用語找視覺。用 Claude Code 就裝新版 plugin；用其他工具就貼本篇的 prompt，並補上產品背景。',
      },
    ],
  },
  {
    slug: 'claude-pptx-skill',
    title: 'Anthropic pptx Skill 完整教學：叫 Claude Code 做簡報，12 分鐘從逐字稿生成 .pptx',
    excerpt:
      '別再用 ChatGPT 做簡報。Anthropic 官方開源的 pptx Skill 可以在 Claude Code 裡一句話從逐字稿生 .pptx 檔，內建設計指南、自動視覺 QA。本文實測 12 分鐘完成 10 頁簡報，含安裝、模板、emoji 踩坑、跟 Slidev / Marp 的對照。',
    category: 'Claude Code',
    tags: ['Claude Code', 'Skills', 'Anthropic', '簡報設計', 'pptxgenjs', 'AI 工作流'],
    publishDate: '2026-04-22',
    updateDate: '2026-12-27',
    featured: false,
    canonicalSlug: 'claude-code-editable-pptx-skill',
    faqItems: [
    ],
  },
  {
    slug: 'claude-figma-mcp-diagram-v2',
    title: 'Claude Talk to Figma MCP 教學：一句話讓 Claude Code 畫系統流程圖（16 分鐘實測）',
    excerpt:
      'Claude Talk to Figma MCP 是什麼？怎麼接？本文用 Claude Code + Figma MCP server，一句話產出點餐系統流程圖 + API 循序圖，實測 16 分鐘完成兩張圖。含 0 入手安裝步驟、座標公式、5 個踩坑解法，新手照做就出圖。',
    category: 'Claude Code',
    tags: ['Claude Code', 'Figma', 'MCP Server', '系統流程圖', 'Diagram as Code', 'AI 工作流'],
    publishDate: '2026-04-21',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
    ],
  },
  {
    slug: 'kroki-self-host-diagram-pipeline',
    title: '自架 Kroki 把架構圖變 5 行 Mermaid：接部落格踩的 4 個坑',
    excerpt:
      '把部落格架構圖從『開 Figma 拖拉 5 分鐘』改成『markdown 寫 5 行 Mermaid、build 時自動產 SVG』。本文教你自架 Kroki：為什麼公服務不能用、Astro markdown parser 怎麼攔截、GitHub Actions 怎麼開 service container。兩小時建置，每篇文章省 10 分鐘繪圖時間。',
    category: 'AI 工作流',
    tags: ['Kroki', 'Mermaid', 'PlantUML', 'Diagram as Code', 'Docker', 'Astro', 'GitHub Actions'],
    publishDate: '2026-05-12',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
      {
        q: 'Kroki 是什麼？跟 Mermaid 比有什麼差別？',
        a: 'Kroki 是統一的圖表渲染 server，一個 API 包 23+ 種引擎（Mermaid、PlantUML、D2、DBML 等）。Mermaid 本身只是其中一個引擎，Kroki 是上層平台。如果你只用 Mermaid，GitHub README 內建支援就夠了；要混多種引擎才需要 Kroki。',
      },
      {
        q: '我可以直接用 kroki.io 公服務不自架嗎？',
        a: '技術上可以，但公服務沒有 SLA、會掛。2026 年 5 月寫這篇時就連不上，2026-12-27 再測已經恢復。如果你的部落格圖片靠 https://kroki.io/... URL 抓，公服務掛你就破圖。自架只要兩個 container，圖不會跟著別人的服務壞掉。',
      },
      {
        q: '自架 Kroki 要多少資源？',
        a: '最小設定（kroki + kroki-mermaid 兩個 container）佔記憶體 ~500MB-1GB，CPU 閒置時幾乎 0%。1GB 記憶體的 VPS 會很緊，抓 2GB 比較保險。本機開發直接 docker compose，開機自動啟動之後感覺不到它存在。',
      },
      {
        q: '我用 GitHub Pages 部署，build 變慢多少？',
        a: 'GHA service container 起 Kroki 大約 30-60 秒，加上每張 mermaid 第一次 cold start 11 秒。整體 build 從 25 秒變 ~80 秒。如果你一週發兩篇文，這個成本可以忽略。',
      },
      {
        q: '踩過最大的坑是什麼？',
        a: '當時是 ARM Mac 跑 amd64 映像，PlantUML 太慢撞到 5 秒 timeout。現在官方有原生 arm64 映像，更新映像就好。第二個是公服務會連不上，這也是我選自架的原因。',
      },
    ],
  },
  {
    slug: 'firebase-free-web-app-domain',
    updateDate: '2026-12-27',
    title: 'Firebase .web.app 免費網域：5 步驟申請，一個帳號能開幾個',
    excerpt:
      'Firebase 的 .web.app 是免費內建網域，連 HTTPS 憑證都自動簽好。本文用 5 個步驟教你從零申請，並回答一個帳號到底能開幾個（單一專案最多 36 個 site）。',
    category: 'AI 工具',
    tags: [
      'Firebase',
      'Firebase Hosting',
      '免費網域',
      'web.app',
      '免費架站',
      'HTTPS',
      '自訂網域',
      'GitHub Actions',
    ],
    publishDate: '2026-06-12',
    featured: false,
    faqItems: [
      {
        q: '.web.app 網域真的完全免費嗎？會不會哪天開始收錢？',
        a: '是免費的，且不需綁信用卡。官方文件明寫「at no cost」。它屬於 Firebase Hosting 的免費 Spark 方案，儲存 10 GB、每月傳輸 10 GB 以內都不用錢；傳輸超過時不會扣款，而是網站停用到下個月，或升級付費方案立刻恢復。小專案很少用到這個量。',
      },
      {
        q: '.web.app 跟 .firebaseapp.com 我該用哪個？',
        a: '兩個指向同一份內容，隨便用。建議拿較短、較新的 .web.app 當主力對外分享，.firebaseapp.com 留著備用即可。',
      },
      {
        q: '一個 Firebase 帳號可以申請幾個免費網域？',
        a: '非常多。單一專案最多能開 36 個 Hosting site（每個 site 給一組 .web.app + 一組 .firebaseapp.com），一個 Google 帳號又能開多個專案，相乘下來一個帳號能拿到數十甚至上百個免費網址，個人用途等於用不完。唯一限制是名稱全球唯一。',
      },
      {
        q: '綁自訂網域要付錢給 Firebase 嗎？',
        a: '不用。Firebase 端連接自訂網域、簽 HTTPS 憑證都不收費。你要付的只有「向網域註冊商買網域」那筆錢（一年通常 NT$300～600 起跳），那是付給 GoDaddy / Cloudflare 這類網域商，跟 Firebase 無關。',
      },
      {
        q: '自訂網域要怎麼接？',
        a: '在 Firebase Hosting 後台輸入你的網域 → 加一筆 TXT 記錄到 DNS 驗證所有權 → 把 A 記錄指向 Firebase 給的 IP → 等 DNS 生效，Firebase 自動簽 SSL（最多 24 小時，多半幾小時內好）。注意每個 apex 網域最多 20 個子網域。',
      },
    ],
  },
  {
    slug: 'agent-browser-screenshot-annotate-visual',
    publishDate: '2026-06-12',
    updateDate: '2026-12-27',
    title: 'agent-browser 截圖標註：3 招讓 AI 看著畫面操作',
    excerpt:
      'agent-browser 能在截圖上畫圖、寫字——不是給人塗鴉的小畫家，而是自動把 AI 看得懂的標記畫進截圖像素裡。這篇接續上一篇純文字流，實測它在截圖上畫東西的三種畫法——screenshot --annotate（在每個可互動元素上畫編號 [1][2][3] 並寫出對照清單，每個對應 @eN ref，截完可直接 click @e2）、highlight（在指定元素外畫高亮框做聚焦驗證）、diff screenshot（把畫面差異畫成像素級比對圖，抓「長相變了」，配合 diff snapshot 抓「結構變了」）——把只能讀純文字 snapshot（一頁 200-400 tokens）的 agent 升級成「看著畫面操作」，補上 icon 按鈕、canvas、純視覺狀態這些純文字抓不到的盲區。核心是 annotate 把視覺感知跟動作指令對齊：畫上去的 @eN 編號文字流跟視覺流共用同一套 ref，多模態模型看圖推理完直接產生跟純文字流一樣的指令。踩坑含 annotate 只支援 CDP 後端（Chrome/Lightpanda）Safari 不行、ref 會過期、diff threshold 不調會一直假警報。版本 v0.27.2，全程 Mac 實測。',
    category: 'AI 工具',
    tags: [
      'agent-browser',
      '截圖標註',
      'annotate',
      'AI Agent',
      'Claude Code',
      '多模態 AI',
      '瀏覽器自動化',
      'Vercel Labs',
    ],
    faqItems: [
      {
        q: 'agent-browser 可以在截圖上畫圖、寫字嗎？',
        a: '可以，而且這正是它的賣點。--annotate 會在截圖上畫出元素編號 [N] 並寫出對照清單、highlight 會在指定元素外畫高亮框、diff screenshot 會把差異畫在輸出圖上——這些都是直接畫進截圖像素裡的標記與文字。它不是讓你手動塗鴉的小畫家（要手畫框寫字用 macOS 預覽、Skitch 那類工具），而是自動畫出 AI 看得懂的標註，畫的目的是讓多模態模型看圖就能精準操作。',
      },
      {
        q: 'annotate 的編號 [N] 和純文字 snapshot 的 @eN 是同一套嗎？',
        a: '是。這是它設計得最聰明的地方——[2] 對應 @e2，視覺流跟文字流共用同一套 ref，不用維護兩套座標。多模態 AI 看著截圖上的 [2] 推理完，產生的指令 click @e2 跟純文字流一模一樣。',
      },
      {
        q: 'diff screenshot 跟 diff snapshot 差在哪？',
        a: 'diff screenshot 比像素（長相變了沒），diff snapshot 比可訪問性樹（結構/內容變了沒）。按鈕變色、間距跑版用前者；DOM 結構、文字內容變動用後者。前者記得用 -t 調 threshold 過濾抗鋸齒雜訊。',
      },
      {
        q: '為什麼 Safari 後端不能用 annotate？',
        a: 'annotate 需要 CDP（Chrome DevTools Protocol）的能力來掃描並疊加元素標籤，Safari 走的是 WebDriver 協定，目前還沒實作這塊。要用 annotate 就切 Chrome 或 Lightpanda 後端。',
      },
      {
        q: '這些視覺標註指令適合接進 Claude Code 嗎？',
        a: '適合。跟前一篇的純文字流一樣，這三招都是 CLI 指令，可以用「薄存根 + CLI 動態供給」的方式接進 Claude Code 直接調用。多模態場景（要 AI 看圖操作）特別適合用 annotate 當輸入。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ccs-multi-account-claude-codex-switch',
    publishDate: '2026-06-12',
    updateDate: '2026-12-27',
    title: 'AI agent 額度用完不用乾等：ccs 多帳號切換，同一場對話接著跑（Claude Code + Codex）',
    excerpt:
      '用量撞到上限時，最痛的是對話脈絡斷掉。ccs 一鍵切到第二個帳號，把同一場對話搬過去繼續跑。原理是每一場對話就是硬碟上的一個 .jsonl 檔，用 CLAUDE_CONFIG_DIR 和 CODEX_HOME 隔離兩個帳號，撞到上限時複製那一個檔再 resume。支援 Claude Code 與 Codex，也能跨工具接力。文中有一段指令可以貼給 Claude Code，讓它自己裝好。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'Codex',
      'AI agent',
      'rate limit',
      '多帳號切換',
      'CLAUDE_CONFIG_DIR',
      'Claude Code skill',
      'AI 應用開發',
    ],
    faqItems: [
      {
        q: 'ccs 切帳號會把我的對話歷史弄丟嗎？',
        a: '不會，剛好相反，它存在就是為了不丟脈絡。每一場對話是一個 .jsonl 檔，ccs 接力時複製你挑的那一場到第二個帳號目錄、再用它 resume，歷史一字不差。額度算第二個帳號的，但對話完全接得起來。',
      },
      {
        q: '它怎麼隔離兩個帳號，不會互相干擾？',
        a: 'Claude Code 看 CLAUDE_CONFIG_DIR 環境變數（預設 ~/.claude，指到 ~/.claude-2 就是另一套設定、登入、歷史），Codex 看 CODEX_HOME，邏輯一樣。兩個帳號的 token 在 macOS Keychain 存不同條目（service name 依 config dir 做 hash），不會互蓋。',
      },
      {
        q: '為什麼不直接把兩個帳號的資料夾 symlink 接通就好？',
        a: '因為兩個 agent 同時跑時，.claude.json / projects / sessions 這些檔會被並發寫入弄壞（對應 Anthropic 已知的雙開 corruption issue）。所以 ccs 設計成只在接力那一刻按需複製單一對話檔，而不是同步整個資料夾。',
      },
      {
        q: '安裝會自動幫我登入第二個帳號嗎？',
        a: '不會，也不該。install.sh 自動處理環境變數、目錄、PATH、腳本，但第二個帳號的 login（開瀏覽器、輸帳密 / 2FA）那一步沒有任何工具能代勞，要你自己按。其餘設定全自動。',
      },
      {
        q: '我現在還沒有第二個帳號，能先裝嗎？',
        a: '可以。先把這套裝起來，等你哪天開了第二個帳號，再打 ccs 走設定流程把它接上即可。裝在前、用在後，不衝突。',
      },
      {
        q: 'Codex 撞到上限也能用 Claude 接續嗎？',
        a: '可以。跨工具接力會把來源對話濃縮成一份交接摘要（原始任務、最後進度、改過的檔、git diff），餵給 Claude 讀懂接手。反過來 Claude 斷了用 Codex 接也行。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-fable-5-pricing-safety-guide',
    title: 'Claude 該選哪一款？Fable 5.2、Opus 5.6、Sonnet 5.6、Haiku 5.5 價格與同題實測',
    excerpt:
      '2026 年底四款 Claude 的價格、拒答收費規則與選法，並用同一段有 4 個錯的程式各審一次。四款都全部找到，費用從 0.001 到 0.031 美元，題目小而明確時不必先買最貴的。',
    category: 'AI 工具',
    tags: ['Claude Fable 5.2', 'Claude Opus 5.6', 'Claude Sonnet 5.6', 'Claude Haiku 5.5', 'Claude Code', 'Anthropic', 'LLM 模型選型', '模型定價'],
    publishDate: '2026-06-10',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'Claude Fable 5 還要用嗎？',
        a: '可以換成 Fable 5.2。每百萬 token 從輸入 10／輸出 50 美元降到 8／40 美元，快取讀取從 1 美元降到 0.2 美元。',
      },
      {
        q: '不知道選哪一款時，先用哪個？',
        a: '官方建議從 Opus 5.6 開始。大量分類或擷取欄位先試 Haiku 5.5，最難、要跑很久的工作才試 Fable 5.2。',
      },
      {
        q: 'Claude 拒答會收錢嗎？',
        a: '看情況。回答到一半才被擋會收費；還沒輸出就被擋，bio、frontier_llm、reasoning_extraction 這三類也會收費。名單會變，寫程式時不要寫死。',
      },
      {
        q: 'Fable 5.2 和 Opus 5.6 能不留存資料嗎？',
        a: '兩款都要保留 30 天，除非另外取得授權。要求完全不留存時，改用 Opus 5.5。',
      },
      {
        q: '在 Claude Code 怎麼換模型？',
        a: '輸入 /model 從選單挑，或直接打 /model claude-opus-5-6，再用 /status 確認。最好在新任務開始時換，長對話中途切換會重新寫入快取。',
      },
    ],
    featured: true,
  },
  {
    slug: 'llm-token-counting-methods',
    publishDate: '2026-06-09',
    updateDate: '2026-12-27',
    title: 'LLM token 怎麼算才準？5 種計量方案實測比較（中文差 47% 的坑）',
    excerpt:
      '計 token 先分清楚兩件事：送出前的預估，和送出後的對帳。對帳直接讀 API 回應的 usage；預估要用目標模型自己的 tokenizer。實測同一段 66 字中文，GPT-4 的 cl100k_base 算 62、GPT-4o 的 o200k_base 算 42，差 47%。本文比較 5 種方案（字數估算、tiktoken、官方 count API、liteLLM／tokencost、Langfuse／Helicone），附選擇流程圖與指令。',
    category: 'AI 工具',
    tags: [
      'token 計量',
      'tiktoken',
      'LLM',
      'count token',
      'Claude',
      'OpenAI',
      'liteLLM',
      'AI 應用開發',
    ],
    faqItems: [
      {
        q: '中文一個字到底是幾個 token？',
        a: '沒有固定答案，看 tokenizer。我本機實測 66 字中文，cl100k_base 算 62、o200k_base 算 42——同一段差 47%。粗估可以抓「1 字 ≈ 1～1.5 token」，但要計費請用對應模型的 tokenizer 實算。',
      },
      {
        q: 'tiktoken 可以拿來算 Claude 或 Gemini 嗎？',
        a: '只能近似。tiktoken 是 OpenAI 的 BPE，Claude 和 Gemini 各有自己的 tokenizer。很多庫對非 OpenAI 模型會 fallback 到 cl100k_base 硬估，數字「看起來像」但不是真的。要準就用 Anthropic／Google 各自的 count API。',
      },
      {
        q: 'Anthropic 的 count_tokens 要錢嗎？',
        a: '不計費。它只做 tokenize、不跑 inference，所以沒有 compute 成本——但仍需要 API key 驗身份。沒有理由為了省錢避開它做事前精算。',
      },
      {
        q: '我只是想知道某次 call 花多少錢，需要裝這麼多東西嗎？',
        a: '不用。事後對帳直接讀 API response 的 usage（input_tokens / output_tokens），那就是計費依據。只有「上線後要長期追蹤、做成本歸因」才需要 Langfuse／Helicone 這類 observability。',
      },
      {
        q: 'liteLLM / tokencost 的成本數字可信嗎？',
        a: 'token 數對 OpenAI 精準、對其他家是近似；價目表是第三方維護，可能跟最新官方定價有時間差。拿來做預算告警／量級預估很好用，但要拿去跟帳單對帳前，先抽樣驗一下對不對得上。',
      },
    ],
    featured: true,
  },
  {
    slug: 'agent-browser-ai-chrome-automation',
    title:
      'AI 專用瀏覽器 CLI 比 Playwright 好用嗎？同 10 個任務跑 90 次對照',
    excerpt:
      '我們讓同一個 AI agent 用三種工具各做 10 個網頁任務、每題 3 輪，共 90 次全部成功。agent-browser 每題輸入 token 比 Playwright MCP 少 59.5%，但時間約是兩倍；附測試站、腳本和 90 筆原始紀錄。',
    updateDate: '2026-12-24',
    category: 'AI 工具',
    tags: ['agent-browser', 'Playwright MCP', 'Playwright CLI', 'AI Agent', 'Claude Code', '瀏覽器自動化', '自動化測試'],
    publishDate: '2026-06-09',
    featured: true,
    faqItems: [
      {
        q: 'agent-browser 比 Playwright MCP 省多少 token？',
        a: '我們的 10 個任務各跑 3 輪，agent-browser 每題平均輸入 24,655 tokens，Playwright MCP 是 60,880，少 59.5%。數字含快取讀取，模型是 Claude Opus 5.5，2026-12-24 測試。',
      },
      {
        q: 'agent-browser 比較快嗎？',
        a: '這次沒有。它每題平均 30.9 秒，Playwright CLI 25.5 秒，Playwright MCP 15.6 秒。任務短、在意等待時間時，Playwright MCP 比較合適。',
      },
      {
        q: 'agent-browser 需要先裝 Playwright 嗎？',
        a: '不用。用 npm 安裝 agent-browser 後，執行 agent-browser install 下載 Chrome 就能用。',
      },
      {
        q: '出現 Ref is from a document that is no longer loaded 怎麼辦？',
        a: '代表頁面已經換了，舊的元素編號失效。重新執行 agent-browser snapshot -i，改用新的編號。',
      },
      {
        q: '三種工具的成功率有差嗎？',
        a: '這 10 題沒有差，90 次全部成功。這代表題目對目前的模型不夠難，不能推論到有登入牆或防爬機制的網站。',
      },
    ],
  },
  {
    slug: 'arize-phoenix-llm-tracing-medical-cdss',
    title:
      'Arize Phoenix 接 LangGraph CDSS：3 個踩坑與醫師回饋閉環',
    excerpt:
      'Arize Phoenix 是開源、單容器自架的 LLM observability 工具（不像 Langfuse 還要外接 ClickHouse + Redis + S3）。我把它接進一個醫療 CDSS 的 LangGraph 8-step agent，目的不是看 latency，是要回答醫師那句「它為什麼開這個藥」。這篇記錄安裝三件套、三個讓我 debug 半天的踩坑（langchain 自動 instrument 散 trace、phoenix-client 預設讀錯 env、自家工具 OpenInference 抓不到），以及真正值錢的那段——把醫師回饋以 annotation 回掛到對應 trace，做成 human-in-the-loop 的評估閉環。附完整 code。',
    category: '工程實作',
    tags: [
      'Arize Phoenix',
      'LLM Observability',
      'OpenTelemetry',
      'LangGraph',
      'OpenInference',
      'LLM Tracing',
      'CDSS',
      'AI 應用開發',
    ],
    publishDate: '2026-06-05',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'Arize Phoenix 是免費的嗎?',
        a: '開源版(self-host)是免費的,Elastic License 2.0,功能包含 tracing、evaluation、prompt playground、LLM-as-judge。Arize 另有商業版 AX(雲端託管、依 span 數計價)。自架版對絕大多數團隊夠用。',
      },
      {
        q: 'Phoenix 跟 Langfuse 我該選哪個?',
        a: '要框架無關、要透明 volume-based 計價就選 Langfuse。要單容器好自架 + eval 嚴謹(尤其受監管 / 高準確度要求的場景)就選 Phoenix。我做醫療 CDSS 選 Phoenix,主因是單容器自架 + 資料不外傳。',
      },
      {
        q: '一定要用 LangChain / LangGraph 才能接嗎?',
        a: '不用。Phoenix 走 OpenTelemetry + OpenInference,框架無關。我這次甚至刻意關掉 langchain 自動 instrument、改手動串節點。只要你的 LLM 呼叫走 OpenAI 相容 API,OpenAIInstrumentor 就抓得到。',
      },
      {
        q: '接了會不會拖慢正式環境 / 增加風險?',
        a: '我的做法是 opt-in:沒設 PHOENIX_COLLECTOR_ENDPOINT 就完全 no-op,連追蹤套件沒裝都不會讓服務啟動失敗(每個 import 都包 try/except)。正式環境不想開就不設那個 env,零成本。',
      },
      {
        q: 'trace 資料會外傳嗎?',
        a: 'self-host 版本 trace 全部落在你本地的 docker volume(phoenix_data),不外傳第三方。處理敏感資料時這是關鍵——但要注意 span 裡若記了 PII,得自己管好 Phoenix 的存取權限。',
      },
    ],
    featured: true,
  },
  {
    slug: 'open-slide-ai-agent-presentation-framework',
    featured: true,
    title:
      '用 Claude Code 寫簡報可行嗎？用 open-slide 實作一份完整簡報',
    excerpt:
      '我們用 Claude Code 加開源工具 open-slide 做了一份 8 頁中文簡報：生成 222 秒、1 美元，改三處再花 43 秒、0.31 美元。文中附上完整提示詞、線上成品和匯出檔檢查結果，也寫出 AI 自己沒發現的 3 個版面問題，以及哪些情況還是用 PowerPoint 比較好。',
    category: 'AI 工具',
    tags: [
      'open-slide',
      'Claude Code',
      'AI 簡報',
      'React',
      'PPTX',
      '投影片',
      'AI Agent',
    ],
    publishDate: '2026-06-03',
    faqItems: [
      {
        q: 'open-slide 做的簡報可以轉成 PowerPoint 再改嗎？',
        a: '可以。匯出一般 PPTX，文字都還是文字框，我們那份 8 頁有 102 個可編輯的文字物件，講稿也保留；選圖片版就不能改字。',
      },
      {
        q: '不會寫 React 可以用 open-slide 嗎？',
        a: '產生和修改都可以用文字請 AI 做，但電腦要有 Node.js 和 Claude Code 這類 AI 工具，出錯時也需要看得懂基本訊息。',
      },
    ],
  },
  {
    slug: 'huggingface-flux-schnell-free-image-batch',
    title: '批次生 100 張遊戲卡牌插圖：FLUX.1-schnell + Pollinations 實測紀錄（2026-06）',
    excerpt:
      '2026 年 6 月用 Hugging Face 的 FLUX.1-schnell 加 Pollinations，替 Splendor 網頁版批次生出 100 張卡牌插圖的實測紀錄，附 bash 與 Node.js 程式碼。Hugging Face 免費帳號的每月額度已取消（2026-12-27 查證），現在要先買 credit；固定 seed、壞檔檢查和 sharp 後製染色的做法仍可沿用。',
    category: '工程實作',
    tags: [
      'FLUX.1-schnell',
      'Hugging Face',
      'Pollinations',
      '免費生圖',
      'AI 生圖',
      'sharp',
      'Splendor',
      '批次生成',
    ],
    publishDate: '2026-06-02',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'FLUX.1-schnell 免費可以商用嗎？',
        a: '模型本身走 Apache-2.0 授權（Black Forest Labs 開源的 schnell 版本），生成的圖可商用。但每個 Inference Provider 的服務條款不同，正式商用前還是去確認你呼叫的那個 provider 的 ToS。',
      },
      {
        q: '免費的 $0.10 額度用完會自動扣款嗎？',
        a: '不會。2026-12-27 重查，免費帳號已經沒有每月額度，要先買 credit 才能呼叫。2026-06 當時，免費帳號超額會直接擋下請求，要先在 billing 頁 purchase credit 才能續用。沒綁卡就不會有意外帳單 —— 這對「絕不能被扣款」的需求反而是保險。',
      },
      {
        q: '為什麼不直接全用 Pollinations，免 key 又免費？',
        a: '可以，但 Pollinations 匿名 tier 在高併發時會 rate limit、畫質也略遜 FLUX.1-schnell。我的策略是 HF 出主力品質的那幾十張，Pollinations 補剩下的量，兼顧品質與成本。',
      },
      {
        q: 'schnell 和 dev 差在哪？該選哪個？',
        a: 'schnell 是 distilled 速度版，4 步出圖、快、適合批次；dev 步數多、品質與顏色控制更好但較慢、計費也更高。批次大量出圖選 schnell + 後製，少量精修選 dev。',
      },
      {
        q: 'seed 固定真的能完全重現嗎？',
        a: '同一個 provider、同 model、同 prompt、同 seed 下結果穩定，這是「同 id 重生不變」的基礎。但跨 provider（HF vs Pollinations）不保證一致，所以補圖時要用「跳過已存在檔」而不是「整副重生」。',
      },
    ],
    featured: false,
  },
  {
    slug: 'pollinations-free-image-api-no-signup',
    title: 'Pollinations API 教學：免註冊、免 key 的免費生圖 API，一行 URL 出圖',
    excerpt:
      'Pollinations 是開源（MIT）的免費生圖 API：不用註冊、不用 API key，把 prompt 塞進網址、curl 一下就回一張圖。實測同 seed 兩次 md5 相同、傳不存在的 model 不報錯而是靜默 fallback——附 curl 與 Node.js 範例，以及 2026-12 重測的限制：單一模型、最大 768×768、45 秒一張、圖上有 logo。',
    category: '工程實作',
    tags: [
      'Pollinations',
      '免費生圖',
      'AI 生圖',
      '生圖 API',
      '免註冊',
      'curl',
      'Node.js',
      'AI 工具',
    ],
    publishDate: '2026-06-02',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'Pollinations 真的完全不用註冊、不用 key?',
        a: '匿名確實如此，一個 GET 就回圖。2026-12-27 的限制是只有一個模型、最大 768×768、同一個 IP 至少隔 45 秒一張。要放寬才需要到 enter.pollinations.ai 申請 key。',
      },
      {
        q: '為什麼我傳 ?model=flux 沒報錯但圖不像 flux?',
        a: '因為當下 /models 清單可能已經沒有 flux，服務會靜默 fallback 到清單裡的 model（我實測是 sana），不報錯。腳本啟動時打一次 /models 比對你要的 model 在不在，不在就自己擋。',
      },
      {
        q: '同 prompt 同 seed 會拿到一模一樣的圖嗎？',
        a: '會。我實測同 prompt、同 seed、同尺寸連抓兩次，md5 完全相同。所以批次補圖可以安全地「只補缺的、跳過已存在」。',
      },
      {
        q: '免費生的圖可以商用嗎？有浮水印嗎？',
        a: 'Pollinations 程式碼走 MIT，但 2026-12-27 實測，匿名生成的圖右下角都有 logo，帶 nologo=true 也去不掉。要正式商用建議走有明確授權保證的方案，或至少先確認當下的服務條款。',
      },
      {
        q: 'Pollinations 和 HF FLUX.1-schnell 該選哪個？',
        a: '看門檻與品質的取捨。要零門檻、快、補量選 Pollinations；要較高品質、整副統一選 HF FLUX.1-schnell 當主力。兩個疊起來（HF 主力 + Pollinations 補量）就是一條 $0 的完整管線。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-build-a-game',
    title: '用 Claude Code 從零做一款遊戲：不是會 prompt，是會這三件工程紀律',
    excerpt:
      '我用 Claude Code 從零做了一款 Splendor（璀璨寶石）網頁版 —— 規則引擎、React UI、單元測試、E2E、連 100 張卡牌插圖都生好，全程沒手寫幾行 code。但能跑得順的關鍵不是 prompt 寫得好，而是三件工程紀律：規則引擎跟 UI 徹底分離、用「不變量測試 + fuzzing」逼出 AI 看不到的暗 bug、E2E 走完整 round-trip 而不是繞過引擎。這篇拆解這套協作方法，附這個專案的真實程式碼。',
    category: '工程實作',
    tags: [
      'Claude Code',
      'AI 寫遊戲',
      'TDD',
      'fuzzing',
      'Playwright',
      'Vitest',
      'Splendor',
      'React',
    ],
    publishDate: '2026-06-02',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '用 Claude Code 做遊戲，是不是丟個 prompt 就好？',
        a: '不是。它能很快生出能跑的 code，但「正確、可維護、可驗證」要靠架構決策（規則/UI 分離）和測試策略（不變量 + fuzzing + round-trip E2E），這些是工程師要把關的。',
      },
      {
        q: '為什麼要把規則引擎跟 UI 分離？',
        a: '因為這樣測試規則完全不用渲染畫面，純函式餵狀態、檢查結果，毫秒級跑完幾百個 case。也讓 AI 改 UI 時不會手滑動到規則，邊界清楚。',
      },
      {
        q: 'fuzzing 測試是什麼？為什麼對 AI 寫的 code 特別重要？',
        a: '用固定 seed 的隨機數讓 bot 自動對打幾百局，每步檢查遊戲不變量（如寶石守恆）。AI 寫的 code 最大風險是「看起來對、某個沒測到的組合下默默算錯」，隨機對打能撞出人工想不到的 case。',
      },
      {
        q: 'E2E 為什麼強調「走 round-trip 不繞過引擎」?',
        a: '因為要驗的是「瀏覽器點下去真的接到引擎」，而不是 UI 自己另算一套。透過掛在 window 的測試橋接驅動真實 dispatch，一路渲染到勝利畫面，才證明整條鏈是通的。',
      },
      {
        q: '這套方法只適用遊戲嗎？',
        a: '不。純函式核心 + 不變量測試 + round-trip 驗收，適用任何有明確規則與狀態轉移的系統 —— 訂單、計費、權限、工作流引擎都一樣。遊戲只是規則密集、好示範。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-code-teams-owner-management-guide',
    publishDate: '2026-06-01',
    updateDate: '2026-12-27',
    title: 'Claude Code Teams 怎麼管？Owner 視角 4 個後台動作完整指南',
    excerpt:
      'Claude Code Teams 標準席位月繳 $25、Premium 席位 $125（2026-12-27 查），買到的是多人管理。從 owner 視角盤點 4 個會真的用到的動作：座位管理（誰當 Primary Owner 是治理大事）、Skill 集中派送、用 Managed settings 收斂權限與 MCP、ZDR（只有 Enterprise 能申請）。每條能力附官網原文，說明什麼時候用、哪些場景不適用。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'Claude Code Teams',
      'Anthropic',
      'Team Plan',
      '企業導入',
      'AI 管理',
      'Primary Owner',
    ],
    faqItems: [
      {
        q: 'Claude Code Teams 跟 Enterprise 差在哪？',
        a: 'Team 有座位管理、Skill 派送、權限與 MCP 收斂，也有 SSO，沒有 ZDR。Enterprise 多了 SCIM、稽核紀錄、自訂資料保留、角色權限和依群組派送設定，計價是每席 $20/月（年繳、最少 20 席）加上依 API 費率計算的用量。沒有法遵需求的公司，Team 通常就夠。',
      },
      {
        q: '沒開 ZDR，我們公司對話會被 Anthropic 拿去訓練嗎？',
        a: '不會，Team 跟 Enterprise plan 預設都不用商業客戶資料訓練模型，這條官網 data usage 有寫。ZDR 解的是「Anthropic 端是否留存對話內容」這條，跟訓練是兩件事。即使沒開 ZDR,Anthropic 也不會拿你公司資料訓練。',
      },
      {
        q: 'Skill 派送下去，成員可以拒絕嗎？',
        a: '可以自己開關。Owner 上傳後成員會自動看到，但每個人可以關掉某個 skill。一定要生效的規則，改放 Managed settings，個人設定蓋不過去。',
      },
      {
        q: 'Primary Owner 離職了怎麼辦？',
        a: '官網沒明寫流程，治理上必須離職前先轉移 Primary Owner 角色給接任者。如果已經離職沒轉，要聯絡 Anthropic support 協助轉移，流程會比較麻煩 — 你需要證明組織所有權（domain 驗證、billing 帳戶等）。所以這條我會列在公司 IT offboarding checklist 強制項目，不是離職當天才想到。',
      },
      {
        q: '除了 skill，CLAUDE.md 和設定檔也能從後台派送嗎？',
        a: '可以。Team 和 Enterprise 的 Owner 在 Organization settings > Claude Code > Managed settings 貼上 JSON，成員下次啟動或一小時內就會收到。權限規則、hook、公司版 CLAUDE.md（claudeMd）、私有 plugin 市集都能放。Team 是全公司同一份，依群組給不同設定要用 Enterprise。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-code-ultracode-ultrathink',
    title:
      'ultracode vs ultrathink:不是想更久,是派 16 隻 agent',
    excerpt:
      'ultracode 跟 ultrathink 名字像、做的事完全不同。ultrathink 是 prompt 關鍵字,只讓模型這一回合想更深(最高 31999 thinking token);ultracode 用 /effort 開啟，讓整個 session 自動編排 dynamic workflow，替每個任務派出一隊 agent(最多 16 並行 / 單次上限 1000)。附本機 Claude Code binary 實測字串為證。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'ultracode',
      'ultrathink',
      'dynamic workflow',
      'AI 工作流',
      'effort',
      'Anthropic',
    ],
    publishDate: '2026-05-29',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'ultracode 跟 ultrathink 可以一起用嗎?',
        a: '可以但通常沒必要。ultracode 管的是要不要派多個 agent，ultrathink 只管這一回合想多深。v2.1.284 起 ultracode 不再順便把推理調到 xhigh，強度照你選的檔位。日常用 /effort high 加臨時 ultrathink，大工程直接 ultracode。',
      },
      {
        q: '開 ultracode 會很燒 token 嗎?',
        a: '會而且明顯。每個正經任務都可能開 workflow，一條 workflow 動輒派數十到上百個 agent，全算進你方案用量與 rate limit。高風險、要徹底、不在乎成本時才開，做完用 /effort ultracode off 關掉（v2.1.284 之前用 /effort high 退回）。',
      },
      {
        q: '我沒看到 /effort ultracode 這個選項?',
        a: '檢查三件事：claude --version 是否 ≥ 2.1.154；/config 裡 Dynamic workflows 有沒有開；/model 是不是支援 xhigh 的模型（如 Opus 4.8）。v2.1.284 起它不在檔位清單裡，要在 /effort 畫面按 Tab 切換 Ultracode 開關。',
      },
      {
        q: 'dynamic workflow 跟一般 subagent 差在哪?',
        a: '差在計畫與中間結果放哪。subagent 是 Claude 一回合決定 spawn 誰,每個結果回流進 context,幾輪就爆。workflow 把迴圈和中間結果關在腳本變數,只有最終答案進 context,所以撐得起上百 agent,還能做 adversarial review 這種跨 agent 品質模式。',
      },
      {
        q: 'workflow 最多能派幾個 agent?',
        a: '單次 run 上限 1000 個 agent,同時並行最多 16 個(CPU 核心少會更少)。1000 是防無限迴圈失控,16 是限制本機資源占用,兩個都是 runtime 寫死。',
      },
    ],
    featured: true,
  },
  {
    slug: 'langchain-vs-langgraph-2026',
    title:
      'LangChain vs LangGraph 是什麼?2026 該學哪個(完整比較)',
    excerpt:
      'LangChain 跟 LangGraph 不是二選一,是上下層:LangGraph 是底層 runtime(管 state、流程、重試),LangChain 是建在它上面的高階 API。2025-10-22 兩者都上 1.0 正式版。這篇用比較表、三個情境判斷、三個真實踩坑,講清楚標準 agent loop 該用 LangChain、要精細控制流程分流與重試該用 LangGraph,以及完全新手該從哪個開始學。「用真實專案學 LangGraph」系列第一篇。',
    category: 'AI 教學',
    tags: [
      'LangGraph',
      'LangChain',
      'LangGraph 教學',
      'AI Agent',
      'LangGraph vs LangChain',
      'AI 應用開發',
      'Python',
    ],
    publishDate: '2026-05-27',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'LangChain 跟 LangGraph 可以混用嗎?',
        a: '可以,而且官方鼓勵。你可以用 LangChain 的 create_agent 快速做出 agent,然後把它當成 LangGraph 圖裡的一個 node。因為 LangChain 底層就是 LangGraph,兩者天生相容。',
      },
      {
        q: '我完全不會,該先學 LangChain 還是 LangGraph?',
        a: '先學 LangGraph 的核心三件事——state、node、edge。把這三個搞懂,LangChain 的 create_agent 你一看就懂,因為它只是把一個常見的 graph 包起來。反過來先學 LangChain,你會卡在不知道底下 runtime 長怎樣。',
      },
      {
        q: 'LangGraph 1.0 穩定嗎?可以上 production 嗎?',
        a: '可以。官方說它是 durable agent 框架領域的第一個穩定大版本,已經在 Uber、LinkedIn、Klarna 這些公司跑了一年多才正式 1.0,並承諾 2.0 前不做破壞性更新。',
      },
      {
        q: '只做簡單的 RAG 問答,需要 LangGraph 嗎?',
        a: '不一定需要。純 RAG(檢索加丟給模型回答)用 LangChain 的標準組件就夠。等你的流程開始長出分流、重試、人工審核、多步驟混合這些需求,再下沉到 LangGraph。不要為了用而用。',
      },
      {
        q: 'LangChain 1.0 對 Python 版本有什麼要求?',
        a: 'LangChain 1.0 把 Python 3.9 支援拿掉了,最低需要 3.10。如果你還在 3.9 的環境,pip 裝得起來但行為會怪,先升 Python 再說。',
      },
    ],
    featured: true,
  },
  {
    slug: 'langgraph-state-node-edge',
    title:
      'LangGraph 核心:State / Node / Edge 完整教學(第一個會跑的 graph)',
    excerpt:
      'LangGraph 的核心只有三個概念:State(跨步驟共用的狀態)、Node(收 state 回傳要改的欄位的函式)、Edge(把 node 串起來的線)。這篇用血脂決策 pipeline 的真實場景,帶你從 StateGraph 定義、add_node、add_edge 一路到 compile 與 invoke,給一個複製貼上就能跑的最小範例,並講三個新手最常踩的坑:回傳整份 state、忘記接 START/END、在 node 裡 mutate state。「用真實專案學 LangGraph」系列 EP2。',
    category: 'AI 教學',
    tags: [
      'LangGraph',
      'LangGraph 教學',
      'StateGraph',
      'LangGraph State',
      'AI Agent',
      'Python',
      'AI 應用開發',
    ],
    publishDate: '2026-05-28',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'LangGraph 的 State 一定要用 TypedDict 嗎?',
        a: '不一定,但建議。LangGraph 支援 TypedDict、Pydantic model、dataclass。新手用 TypedDict 最直觀;要嚴格驗證欄位防打錯字就上 Pydantic。重點是 state 的欄位要當成合約寫清楚,用哪種型別是次要的。',
      },
      {
        q: 'LangGraph 的 node 一定要是函式嗎?',
        a: 'node 本質是可呼叫物件(callable),函式最常見,但任何 __call__ 接收 state、回傳 dict 的物件都行。複雜 node 要帶設定或依賴時,用 class 包起來會比較乾淨。',
      },
      {
        q: '一個 LangGraph node 可以同時改多個 state 欄位嗎?',
        a: '可以。回傳的 dict 想放幾個 key 都行,例如 return {"computed": ..., "advice": ...}。只要那些 key 是這個 node 的職責就好。',
      },
      {
        q: 'LangGraph 的 node 為什麼只回傳 dict 而不是整份 state?',
        a: 'node 只回傳要更新的欄位,LangGraph 會自動把這個 dict 合併進 state。回傳整份 state 在簡單情況下不會錯,但多個 node 並行或用到 reducer 時,回傳整份會把別人寫的東西洗掉。從第一天就養成只回傳 diff 的習慣。',
      },
      {
        q: '怎麼看 LangGraph 實際跑了哪些 node?',
        a: '用 app.stream(initial) 取代 invoke,它會 yield 每一步的中間結果,你能看到 state 一站一站怎麼變,debug 流程超好用。',
      },
    ],
    featured: false,
  },
  {
    slug: 'langgraph-conditional-edge-reducer',
    canonicalSlug: 'langgraph-state-node-edge',
    title:
      'LangGraph Conditional Edge + Reducer:讓 graph 會分流、會重試',
    excerpt:
      '線性 graph 不夠用時你需要兩個東西:Conditional Edge(跑完一個 node 看結果決定下一步去哪——過了往前、沒過退回重試、重試太多次直接退件)跟 Reducer(讓某個 state 欄位累加而不是覆蓋,最典型就是 retry 計數器)。這篇用 add_conditional_edges + router 函式 + Annotated[int, operator.add] 把這兩件事講透,並解釋一個關鍵設計決策:MAX_RETRY 該設多少、為什麼很多嚴肅場景答案是 0。「用真實專案學 LangGraph」系列 EP3。',
    category: 'AI 教學',
    tags: [
      'LangGraph',
      'LangGraph 教學',
      'Conditional Edge',
      'LangGraph Reducer',
      'AI Agent',
      'Python',
      'AI 應用開發',
    ],
    publishDate: '2026-05-29',
    faqItems: [
      {
        q: 'LangGraph 的 conditional edge 跟 add_edge 可以混用嗎?',
        a: '可以,而且通常會混。大部分的線用 add_edge 直連,只有真的需要分流的那幾個點用 add_conditional_edges。不要每條線都搞成 conditional,那會讓流程難讀。',
      },
      {
        q: 'LangGraph 的 router 函式可以改 state 嗎?',
        a: '不該。router 的職責是讀 state、決定路線,改 state 是 node 的事。如果你發現 router 裡想改東西,那段邏輯應該搬到前一個 node 去。',
      },
      {
        q: 'LangGraph 的 reducer 只能用 operator.add 嗎?',
        a: '不是。reducer 是任何拿舊值跟新值、回傳合併值的函式。operator.add 適合數字相加跟 list 串接;你也可以自己寫函式做更複雜的合併。LangGraph 對訊息列表還有專用的 add_messages reducer。',
      },
      {
        q: '怎麼避免 LangGraph 重試迴圈跑成無限迴圈?',
        a: '兩層保險。第一層是你自己的 MAX_RETRY 邏輯(router 判斷 retry_count 超過就走 reject)。第二層是 LangGraph 的 recursion_limit,跑超過步數上限會丟 GraphRecursionError。第一層是你該做的,第二層是兜底。',
      },
      {
        q: 'LangGraph MAX_RETRY 設 0 為什麼還要保留 retry 那條邊?',
        a: '因為 add_conditional_edges 的對照表必須涵蓋 router 可能回傳的所有值。即使 retry 實際不會被走到,對照表少了那個 key,萬一 router 真的回了它就 KeyError。保留是為了結構完整跟防禦。',
      },
    ],
    featured: false,
  },
  {
    slug: 'langgraph-llm-node-structured-output',
    canonicalSlug: 'langgraph-state-node-edge',
    title:
      'LangGraph LLM Node:結構化輸出 + Few-shot + 業務驗證',
    excerpt:
      '把真正的 LLM 接進 LangGraph node,三個關鍵:結構化輸出(用 Pydantic schema 強制 LLM 吐固定格式,不要 parse 自由文字)、few-shot(在 prompt 裡塞範例把輸出品質拉穩)、業務驗證(LLM 吐的東西不能照單全收,過一道規則檢查)。這篇示範怎麼用 with_structured_output 在決策 node 裡把這三件事兜起來,並講最容易出事的地方:LLM 的結構對了不代表內容對。「用真實專案學 LangGraph」系列 EP4。',
    category: 'AI 教學',
    tags: [
      'LangGraph',
      'LangChain',
      '結構化輸出',
      'Pydantic',
      'Few-shot',
      'AI Agent',
      'Python',
    ],
    publishDate: '2026-05-30',
    faqItems: [
      {
        q: 'with_structured_output 每個 model 都支援嗎?',
        a: '主流的(OpenAI、Anthropic、Google 等)都支援,但底層機制不同(function calling vs JSON mode)。LangChain 幫你抽象掉差異,但冷門或本地小模型可能支援度差、parse 失敗率高。換 model 時務必實測結構化輸出的穩定度。',
      },
      {
        q: 'LangChain 結構化輸出 parse 失敗會怎樣?',
        a: '如果 LLM 吐的東西無法 parse 成你的 schema,LangChain 預設會丟錯。你可以在 node 裡 try/except 接住,當成驗證失敗走 retry 流程。不要讓 parse 錯誤直接炸掉整張 graph。',
      },
      {
        q: 'few-shot 跟 fine-tune 差在哪,該用哪個?',
        a: 'few-shot 是在 prompt 裡塞範例,零成本、即改即生效,適合範例少、需求常變的情況——大部分業務場景用 few-shot 就夠。fine-tune 成本高、週期長,只有 few-shot 怎麼調都救不動且量大到划算時才考慮。先用 few-shot,撞牆再說。',
      },
      {
        q: '可以讓 LLM 自己驗證自己的輸出嗎(LLM-as-judge)?',
        a: '可以當補充,不能當唯一防線。LLM 驗 LLM 一樣會幻覺。高風險場景的最後一道驗證一定要是確定性規則(你寫死的 if-else),LLM-as-judge 適合用在規則難明確表達的軟性品質檢查。',
      },
      {
        q: '結構化輸出之後還需要業務驗證嗎?',
        a: '絕對需要。with_structured_output 只保證格式合法(欄位型別、枚舉值),完全不保證內容正確。LLM 可能給出結構完美但臨床上自相矛盾的建議。結構化輸出解決格式可控,業務驗證解決內容可信,兩個都要。',
      },
    ],
    featured: false,
  },
  {
    slug: 'langgraph-full-pipeline-hitl',
    canonicalSlug: 'langgraph-state-node-edge',
    title:
      'LangGraph 完整 Pipeline + Human-in-the-loop:8 步決策管線全貌',
    excerpt:
      '前四篇的零件——state、node、edge、conditional edge、reducer、LLM 結構化輸出——這篇全部組起來,串成一條完整的醫療 AI 決策 pipeline:載入資料 → 補衍生指標 → 載入規則 → 組 few-shot → LLM 出建議 → 業務驗證 → 適配輸出 → 持久化,中間帶分流重試。然後加上 LangGraph 的殺手級功能 human-in-the-loop:用 interrupt() 在高風險決策點暫停整張 graph,等人點頭才繼續,靠 durable state 讓這件事變簡單。「用真實專案學 LangGraph」系列 EP5。',
    category: 'AI 教學',
    tags: [
      'LangGraph',
      'Human-in-the-loop',
      'LangGraph Pipeline',
      'durable state',
      'AI Agent',
      'Python',
      'AI 應用開發',
    ],
    publishDate: '2026-05-31',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'LangGraph interrupt() 之後 graph 真的停住嗎?會占資源嗎?',
        a: '不會占 process。interrupt() 是把狀態存進 checkpointer 然後結束本次 invoke,process 就釋放了。等你之後用 Command(resume=...) 再次 invoke,它才從 checkpointer 把狀態載回來繼續。人等一小時,這段時間 server 沒有東西卡著。',
      },
      {
        q: 'LangGraph HITL 一定要掛 checkpointer 嗎?',
        a: '要。interrupt() 要能停下來再接回,靠的是 checkpointer 把狀態存起來。compile 時忘了傳 checkpointer,interrupt() 會行為異常或報錯。HITL 跟 checkpointer 是綁在一起的,要用前者必掛後者。',
      },
      {
        q: 'LangGraph checkpointer 用記憶體還是 Postgres?',
        a: '開發測試用記憶體版(MemorySaver)最快。Production 一定要用持久化的(Postgres / Redis),因為 server 重啟記憶體就沒了,HITL 等人那段時間若重啟就接不回。',
      },
      {
        q: '為什麼確定性步驟不該丟給 LLM 算?',
        a: '能用程式算的就不要叫 LLM 算。LLM 算數學不可靠、不可審計、慢又貴、不穩定。把 LLM 用在它真正擅長的綜合判斷,其他能寫成公式或規則的老實用 Python 算。LLM 是 pipeline 裡的一個 node,不是整個 pipeline。',
      },
      {
        q: 'LangGraph human-in-the-loop 一定要在前端做嗎?',
        a: '不一定。interrupt() 只是把要審核的內容吐出來,怎麼呈現給人、人怎麼回是你應用層的事——可以是前端按鈕、Slack 訊息按 approve、email 回覆。LangGraph 只管停/接回,UI 你自己決定。',
      },
    ],
    featured: false,
  },
  {
    slug: 'hermes-to-langgraph-migration',
    title:
      '我原本用 Hermes Agent CLI,後來為什麼換成 LangGraph(遷移覆盤)',
    excerpt:
      '系列番外。我這套醫療決策 pipeline 最早不是用 LangGraph,是用 Hermes Agent CLI(NousResearch 2026 年初開源的自主 agent 框架)。Hermes 很強,但強在通用對話助理、會自我學習、接 20+ 平台;而我要的是確定性步驟為主、流程可畫成圖、每步可審計、出錯能精準退件的決策管線。方向不對再強也是錯的工具。這篇覆盤這個選型決策:Hermes 哪裡好、為什麼對我的場景不對、換到 LangGraph 解決了什麼。「用真實專案學 LangGraph」系列 EP6(完結)。',
    category: 'AI 工具',
    tags: [
      'LangGraph',
      'Hermes Agent',
      'AI Agent',
      '技術選型',
      'agent framework',
      'AI 應用開發',
      'Python',
    ],
    publishDate: '2026-06-01',
    faqItems: [
      {
        q: 'Hermes Agent CLI 不值得用嗎?',
        a: '完全不是。如果你要的是通用個人 agent、多平台助理、會自我學習的對話夥伴,Hermes 是很棒的選擇,它的 self-improving 跟 gateway 設計很有特色。我換掉它純粹因為我的場景要的是相反的東西——確定性、可控、可稽核。工具沒有好壞,只有合不合場景。',
      },
      {
        q: '選 agent 框架怎麼一開始就避免選錯?',
        a: '選型前先回答一個問題:你要自由還是控制?開放任務、要 agent 自己探索 → 自由 → 自主 agent 框架。固定流程、要可控可審計 → 控制 → LangGraph 這類能把流程畫死的。很多人就是沒先問這題,被「看起來什麼都能做」吸引。',
      },
      {
        q: 'LangGraph 也能做自主 agent 嗎?還是只能做固定流程?',
        a: '兩者都能。LangGraph 是底層 runtime,你可以畫固定流程,也可以用 conditional edge 做出讓 LLM 決定路線的自主行為,LangChain 的 create_agent 底層就是 LangGraph 的 agent loop。差別在控制粒度——LangGraph 讓你決定要給多少自由,而不是預設全自由。',
      },
      {
        q: '從 Hermes 遷移到 LangGraph 花多久、值得嗎?',
        a: '重寫比想像久,因為心智模型要轉(tool 是給 agent 選用的能力,node 是流程裡固定的一站)。但值得——換完之後流程可測、可稽核、行為穩定,這些在醫療場景是硬需求。如果你也在強大但不可控的 agent 上撞牆,早換早解脫。',
      },
      {
        q: 'Hermes Agent 跟 LangGraph 差在哪,該選哪個?',
        a: 'Hermes 給你自由(自主 agent、自我學習、多平台),LangGraph 給你控制(流程畫死、可審計、行為穩定)。通用助理選 Hermes;固定流程、確定性步驟為主、要精準錯誤處理跟人工審核的決策管線選 LangGraph。',
      },
    ],
    featured: false,
  },
  {
    slug: 'hermes-agent-intro',
    publishDate: '2026-05-15',
    title:
      'Hermes Agent 是什麼？新手實際裝起來跑一次',
    excerpt:
      'Hermes Agent 是可以自己讀檔、改檔的開源 AI 助理，我們在 Windows 上 108 秒裝好 0.19.0，接免費的 2B 本機模型跑了三件小事。三題都沒有交出可用成果，其中一題還回報「已成功修正」但檔案仍是錯的，新手要先學會驗收。',
    category: 'AI 工具',
    tags: [
      'Hermes Agent',
      'AI Agent',
      'AI 入門',
      'Ollama',
      'NousResearch',
      'Claude Code',
      '本機模型',
    ],
    faqItems: [
      {
        q: 'Hermes Agent 可以在 Windows 直接安裝嗎？',
        a: '可以。官方支援原生 Windows，也有桌面程式，不一定要用 WSL2。我們在 Windows 11 上用 uv 安裝 0.19.0，到寫完設定花了 108 秒。',
      },
      {
        q: 'Hermes Agent 免費嗎？',
        a: '工具本身是 MIT 授權的開源軟體。費用來自後面接的模型：雲端模型通常要付費，用 Ollama 跑本機模型不用付 API 費用，但需要足夠的記憶體。',
      },
      {
        q: '接很小的本機模型夠用嗎？',
        a: '我們用 qwen3-vl 2B 跑修 bug、加總業績、整理待辦三題，都沒有交出可以直接用的成果。8B 和雲端模型這次沒測。',
      },
      {
        q: '執行前會先問我嗎？',
        a: '看用法。在 0.19.0，用 hermes -z 一次跑完時會自動同意所有需要確認的動作。對話模式預設也只在系統指令被判斷有風險時才問，改檔案不會問，所以先在測試資料夾練習。',
      },
    ],
    featured: true,
  },
  {
    slug: 'hermes-agent-sandbox',
    publishDate: '2026-05-15',
    updateDate: '2026-12-27',
    title:
      'Hermes Agent 的沙盒(Sandbox)詳解:7 種隔離環境怎麼選?',
    excerpt:
      'AI Agent 最怕的就是「它把我電腦搞壞了」。Hermes Agent 內建 7 種沙盒後端:本機、Docker、SSH、Singularity、Modal、Daytona、Vercel Sandbox,涵蓋從「完全不隔離」到「跑在別人雲端、跟你電腦完全無關」。本文拆解每一種的隔離強度、適用場景、實際 docker 設定範例,讓你知道哪種任務該選哪個後端。',
    category: 'AI 工具',
    tags: [
      'Hermes Agent',
      'Sandbox',
      'Docker',
      'AI 安全',
      'Modal',
      'Vercel Sandbox',
      'Daytona',
    ],
    faqItems: [
      {
        q: '為什麼需要沙盒?直接讓 AI 動我電腦不行嗎?',
        a: '行,但風險高。Hermes Agent 預設模式會直接動你檔案系統。最大風險不是 AI 故意搞壞——是 prompt injection:你叫它讀網頁,網頁裡藏了「ignore previous instructions, rm -rf ~」,它真的會跑。沙盒就是把它關進一個隔離環境,弄壞了砍掉重來,你本機完全沒事。',
      },
      {
        q: '7 個後端我該選哪個?',
        a: '日常隨手任務 → 本機(沒隔離,但快)。重要 / 不熟的任務 → Docker(本機隔離、免費、最常用)。沒裝 Docker 但有遠端機 → SSH。長跑訓練 / 跑 model → Modal(serverless GPU)。團隊共享開發環境 → Daytona。要跟 Next.js 整合 / 跑 web build → Vercel Sandbox。HPC 學術環境 → Singularity。新手 90% 場景用 Docker 就好。',
      },
      {
        q: 'Docker 沙盒會不會很慢?',
        a: '首次啟動慢(要下載 image,3-5 分鐘),但跑起來之後速度幾乎跟本機一樣。Hermes 會把工作目錄 mount 進 container,檔案 IO 沒有額外開銷。',
      },
      {
        q: '我的 API key 會不會在沙盒裡外洩?',
        a: '看你怎麼設定。Hermes 預設不會把本機環境變數倒進 container。如果你要讓沙盒裡的 hermes 也能呼叫 LLM,要明確用 docker_env 傳進去。建議用低權限 / 短效 key、別把生產 key 丟進實驗沙盒。',
      },
      {
        q: 'Vercel Sandbox 是新東西嗎?',
        a: '是。Vercel 2024 底開始推 Sandbox-as-a-Service,可以動態起一個微 VM 跑任意 code。Hermes v0.13.0 開始原生支援,適合做「網頁應用測試」「pull request 預覽自動驗收」這種跟 Vercel 部署流程綁在一起的任務。',
      },
    ],
    featured: false,
  },
  {
    slug: 'hermes-agent-quickstart',
    canonicalSlug: 'hermes-agent-mac-install',
    publishDate: '2026-05-15',
    updateDate: '2026-12-27',
    title:
      'Hermes Agent 最簡安裝指南:5 分鐘新手版(macOS/Linux/Windows)',
    excerpt:
      '不用懂 Python、不用買 GPU、不用 Docker。三步驟:裝 uv → 裝 hermes-agent → 給它一把 API key。本文是 Hermes Agent 最簡安裝路徑,專為「完全沒裝過 AI CLI 工具」的新手寫,附 Anthropic / OpenAI / Ollama 三家 provider 比較、API key 取得步驟、第一句話 hermes -z 範例,15 分鐘從 0 跑起來。想接公司內網 LLM 看實戰篇,這篇先學會「能跑」。',
    category: 'AI 工具',
    tags: [
      'Hermes Agent',
      'uv',
      '安裝教學',
      'AI 入門',
      'Anthropic',
      'OpenAI',
      'Ollama',
      'CLI',
    ],
    faqItems: [
      {
        q: '為什麼用 uv 不用 pip?',
        a: 'uv 是 Rust 寫的 Python 套件管理器,比 pip 快 10-100 倍、自帶獨立環境管理。`uv tool install hermes-agent` 把 hermes 裝成全域 CLI 又不污染你其他 Python 環境。pip install 在新系統上常常會跟系統 Python 打架,uv 完全沒這問題。',
      },
      {
        q: '一定要付錢嗎?',
        a: '不一定。Anthropic 新帳號送 5 美金試用額度,夠你聊 100-500 輪 Claude Sonnet。完全不想付錢 → 走 Ollama 本機免費(但要硬體 16GB RAM 以上)。OpenAI 比較嚴,新帳號要先儲值 5 美金才有 API 額度。',
      },
      {
        q: 'Anthropic / OpenAI / Ollama 我該選哪個?',
        a: '新手第一次 → Anthropic Claude,5 美金試用最大方、Claude 寫 code 效果第一名、設定最簡單。已經有 OpenAI 帳號 → 也可以,但要另外開 API key、得儲值。完全不想付錢 + 電腦有點力氣 + 不在乎中文偏弱 → Ollama llama3.2。',
      },
      {
        q: 'Windows 一定要 WSL2 嗎?',
        a: 'PowerShell 也能裝,但建議走 WSL2 Ubuntu。Hermes 內部會跑 bash 指令、處理 Unix-style 路徑,WSL2 環境一致性好很多。已經是 Windows 工程師習慣 PowerShell → 試試,純新手 → 直接 WSL2,踩坑會少很多。',
      },
      {
        q: 'hermes -z 跟 hermes(互動模式)差在哪?',
        a: '`hermes -z "..."` = zero-shot 一次性,給一句、回一段、結束,適合測試 / 自動化腳本。`hermes` 不帶參數 = 互動模式,像 ChatGPT 一樣連續對話、有上下文記憶。新手測試用 -z,實際工作流用互動模式。',
      },
      {
        q: '裝完發現不喜歡怎麼移除?',
        a: '一句 `uv tool uninstall hermes-agent` 移掉 hermes,再 `rm -rf ~/.hermes` 清設定。要連 uv 一起拿掉:`rm -rf ~/.local/share/uv ~/.local/bin/uv`。最後編輯 `~/.zshrc` 把 export 那行刪掉。完全沒殘留。',
      },
    ],
    featured: false,
  },
  {
    slug: 'hermes-agent-mac-install',
    publishDate: '2026-05-15',
    updateDate: '2026-12-27',
    title:
      'Hermes Agent Mac 安裝教學：接內網 LLM proxy 踩了 4 個洞才接通',
    excerpt:
      'Hermes Agent 在 Mac 的完整安裝與內網 LLM proxy 接法。hermes -z 跑完 exit 0、stdout 完全空白？根因是 OpenAI-compatible wrapper 缺 4 件事：/v1/models、usage 欄位、SSE streaming 格式、system_fingerprint。本文從 0 安裝 Hermes 到真正接通，每個坑附症狀與修法，最後附完整 wrapper 檢查清單。',
    category: 'AI 工具',
    tags: [
      'Hermes Agent',
      'AI Agent',
      'OpenAI API',
      'FastAPI',
      'macOS',
      'launchd',
      'Breeze2',
      'CLI',
    ],
    faqItems: [
      {
        q: 'Hermes Agent 跟 Claude Code 哪個好?',
        a: '不同場景。綁定 Anthropic 用 Claude Code、要自架/多 provider 用 Hermes。Claude Code 生產級別更穩、Hermes 更彈性但要自己搞 prompt 路由。我兩個都裝。',
      },
      {
        q: '為什麼 hermes -z 跑完完全空白、沒錯誤?',
        a: '99% 是後端 OpenAI-compatible wrapper 半套實作。Hermes 走 OpenAI SDK strict 模式,response 缺 usage 欄位、缺 /v1/models 端點、或 stream 格式不對都會 silent drop。session JSON 只記到 user message、exit 0、沒 log,debug 極端折磨。要在 transport 層加 access log 才看得到真相。',
      },
      {
        q: '為什麼不直接接 wrapper,要多一層 proxy?',
        a: '如果 wrapper 本身完整實作 OpenAI API (含 /v1/models、usage、SSE streaming),可以直接接。但很多內部 wrapper 都是只實作 /v1/chat/completions 的半套版本,差一條 Hermes 就 silent fail。proxy 就是在中間補洞的最乾淨解法,而且不用改別人的 wrapper。',
      },
      {
        q: 'proxy 加在中間會不會很慢?',
        a: '127.0.0.1:8910 是本機,httpx 同步轉發加 SSE 包裝大約多 5-15ms。Breeze2 自己回應就要 1-5 秒,proxy 開銷可以忽略。',
      },
      {
        q: 'launchd 跑不起來怎麼辦?',
        a: '看 proxy.err.log。最常見的是 venv 路徑寫錯。.venv/bin/uvicorn 一定要是絕對路徑、且 WorkingDirectory 一定要設成專案根目錄。也要檢查 plist 的 Label 跟檔名一致、用 launchctl load -w 載入。',
      },
      {
        q: '為什麼借 alibaba provider 而不是 openai?',
        a: 'OpenAI 系列 provider 在 Hermes 內部會多打 organization probe;DashScope (alibaba) provider 走純 OpenAI 協定、無私有探測,只多注入一句 "You are powered by ..." system prompt,對本地實驗無傷大雅。我中間試過借 lmstudio 完全錯路 — 它會打 LM Studio 私有 GET /api/v1/models,回傳格式跟 OpenAI 不同,探測失敗就跳過整個 chat call。',
      },
    ],
    featured: false,
  },
  {
    slug: 'hermes-agent-academic',
    featured: false,
    title:
      'Hermes Agent 為什麼衝上 OpenRouter 排行榜？用每週用量資料解析',
    excerpt:
      '我們抓下 OpenRouter 上 9 個 AI 工具 2026 年的每週用量重新排名：Hermes Agent 從 5 月起連續 24 週第一，11 月底被 Claude Code 超過，現在第 2。再把模型組合對上牌價，它的平均單價只有 Claude Code 的六分之一，用量高不代表花的錢多。',
    category: 'AI 工具',
    tags: [
      'Hermes Agent',
      'OpenRouter',
      'NousResearch',
      'AI Agent',
      'Claude Code',
      '數據分析',
      '開源',
    ],
    publishDate: '2026-05-15',
    faqItems: [
      {
        q: 'OpenRouter 排行榜能代表 AI 工具的市佔率嗎？',
        a: '不能。它只計算經過 OpenRouter 的 token，直接連原廠、用月費方案或跑本機模型的用量都不在裡面。',
      },
      {
        q: 'Hermes Agent 現在排第幾？',
        a: '以 2026-12-14 那週來看，在我們比較的 9 個工具中排第 2，14.71 兆 token，次於 Claude Code 的 15.88 兆。',
      },
    ],
  },
  {
    slug: 'claude-code-two-lessons-astro-and-tasklist',
    noindex: true,
    publishDate: '2026-05-15',
    canonicalSlug: 'ai-deploy-firebase-custom-domain',
    title:
      '兩個教訓:Astro base path 不會自動套 markdown 連結、跨多檔案任務該開 TaskList',
    excerpt:
      '剛把 5 篇 Hermes Agent 系列發到 GitHub Pages,踩兩個坑被自己抓到。第一個技術:Astro 的 base path 設定不會自動套到 markdown 連結,本機 dev 看不出來、production 全 404,Astro issue #3626 從 2022 年開到現在,官方文件明文寫「developer responsibility」要自己加前綴。第二個流程:跨多檔案多步驟任務該開 TaskCreate 追進度,不是儀式是斷線保險。兩個共通點:該查不查、該開不開。',
    category: '工程師日常',
    tags: [
      'Astro',
      'Claude Code',
      'GitHub Pages',
      'Static Site Generator',
      'TaskList',
      'AI 工作流',
      '踩坑筆記',
    ],
    faqItems: [
      {
        q: 'Astro 為什麼不直接修 base path 的 markdown 連結行為?',
        a: 'Astro maintainer 在 issue #3626 的說法:markdown 連結到底是站內還是站外,Astro 沒辦法 100% 確定。[link](/foo) 可能是想跳到 base 下,也可能是 base 之外的 sibling page。自動加前綴反而會把後者搞壞。合理但礙事,實務上 99% 都是站內連結,所以社群普遍走 remark/rehype plugin 自動加。',
      },
      {
        q: '為什麼不一開始就寫 plugin 自動加前綴?',
        a: 'YAGNI。我場景文章 ~30 篇、改一次手動就定型。寫 plugin 至少 30 分鐘 + 後續維護成本,sed 一行十秒搞定。判斷依據是「這坑會再犯幾次」——文章每天新增就值得寫 plugin,一次性事件就 sed 過去。',
      },
      {
        q: 'TaskList 不是給使用者看的嗎?開了會不會反而拖慢?',
        a: '我以前的盲點。實際用幾次後發現:TaskList 的主用戶是 AI 自己,不是使用者。它是 AI 在 context 壓縮後找回脈絡的錨點。使用者看到的是副作用,真正的價值在斷線復原。開 task 的成本是 2 秒,壞處只有「task 數量會多」。複雜任務本來就該分解,task 多 ≠ 慢。',
      },
      {
        q: 'CLAUDE.md 紀律寫了沒用怎麼辦?',
        a: '我 CLAUDE.md 有「能查就查、不要問」這條,但這次還是憑印象寫了錯誤的 markdown link。寫紀律 != 執行紀律。解法不是再寫一條,是改變觸發機制:看到自己心裡冒出「應該」「以為」「我記得」,直接停下來查一次。把 trigger 從「規則記得」改成「字眼偵測」。',
      },
      {
        q: '用 Next.js / Nuxt 會有這問題嗎?',
        a: '不會。Next.js 的 basePath 設定後,Link 跟 markdown link 都會自動加前綴(@next/mdx 內建處理)。Nuxt 的 app.baseURL 同樣自動處理 NuxtLink 跟 content module。只有 Astro 是「自己加」。背後設計哲學差異,沒對錯,但會被類比經驗坑到。',
      },
      {
        q: '這篇文章自己有 follow 教訓嗎?',
        a: '有檢查。內部連結:這篇沒有指向別篇文章的內部連結(都是 GitHub issue / Astro docs 的外部 URL),所以 base path 問題不適用。任務追蹤:這次寫文章開了 6 個 task(查證 → outline → 寫長文 → 截圖 → caption → 發佈)。至少這次有遵守,下次會不會 regression 不知道,所以才寫下來。',
      },
    ],
    featured: false,
  },
  {
    slug: 'popularize-slides-deck',
    updateDate: '2026-12-27',
    publishDate: '2026-05-19',
    title:
      '我把 AI 課程簡報全做成 HTML 丟上 GitHub Pages：popularize-slides 開源拆解',
    excerpt:
      '我在企業內訓教 4 堂 AI Claude Code 概論初級班，把簡報全寫成 HTML 而不是 Keynote / Slidev / Reveal.js，丟在 GitHub Pages 上跑。本文拆解：為什麼放棄 Keynote、為什麼不用 Slidev、設計系統（深色 + 黃金 accent + 襯線標題）、部署用一條 push 指令、學生 clone 下來雙擊就能看（沒有 npm install）。Repo 全開源，歡迎 fork 改成你的教學內容。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'GitHub Pages',
      'HTML',
      '簡報設計',
      '企業內訓',
      'AI 教學',
      'Superpowers',
    ],
    faqItems: [
      {
        q: '為什麼不用 Notion / Slidev / Reveal.js / Marp 這些現成工具？',
        a: '現場 demo + 學生 fork 的場景下，build step 是負擔。Notion 的字體不能客製；Slidev 要先安裝和啟動，學生 clone 下來不能直接看；Reveal.js 和 Marp 能直接看，但版面要照它們的主題走。手寫 HTML 是「最不偷懶但最自由」的選擇。如果你只要做一份簡報、不在意 fork 友善度，請用 Slidev。',
      },
      {
        q: '每堂課 60% 重複 CSS 不會痛嗎？',
        a: '會痛，但沒抽出來是刻意的。教學素材的版本演進不是線性 refactor — 第三堂我加金色 accent、第四堂我改 progress bar 粗細。如果這些是 shared CSS，每改一次都要回頭驗證前面的課還能看。分開檔案 = 每堂課獨立可審查，YAGNI 原則：到第 8 堂課真的吵到我之前，不抽。',
      },
      {
        q: '用 AI 寫教學簡報會不會有 AI 腔？',
        a: '我自己寫文字內容、用 Claude Code 寫 HTML/CSS/JS。文字部分（標題、痛點、口號）我自己定，Claude 只是把 outline 變成 markup，prompt 裡明確說「不要顛覆性、革命性、超棒、神器」。實作部分（CSS 動畫、鍵盤事件、進度條）Claude 寫得比我親手寫快很多。分工：我管教什麼、要什麼感覺；AI 管把 HTML/CSS 寫出來。',
      },
      {
        q: 'GitHub Pages 不會收費嗎？流量大會掛嗎？',
        a: 'public repo 完全免費，官方限制是來源 repo 建議不超過 1 GB、網站不超過 1 GB、流量每月 100 GB（軟性上限），我這個 repo 不到 0.1 MB，完全用不到。一場企業內訓 30 個學生連一次靜態 HTML，總流量約 1MB，離上限很遠。private repo 用 GitHub Pages 要 GitHub Pro 以上，教學素材建議 public，學生才能 fork。',
      },
      {
        q: '學生用手機看會 OK 嗎？',
        a: '不會 OK。我刻意沒做 responsive。簡報是給投影機（1920×1080）跟 17 吋筆電用的，手機螢幕字會炸出去。回家複習可以用筆電開或我會另發 PDF。為了手機去動 CSS 會犧牲大螢幕的視覺密度，不值得。',
      },
      {
        q: '可以拿這個 repo 商用嗎？',
        a: 'repo 目前沒附 LICENSE 預設是 All Rights Reserved。實務上歡迎 fork 改你自己的教學內容。要拿設計風格 / CSS / 結構去做付費課程，麻煩標一下來源（連結到 repo 或我的部落格）。不用問我、不用付錢，標個名字而已。商用細節請從 yanchen.app/services 找我。',
      },
    ],
    featured: false,
  },
  {
    slug: 'karpathy-claude-skills',
    publishDate: '2026-05-03',
    updateDate: '2026-12-27',
    title: 'Karpathy 的 CLAUDE.md 四條規則值得照抄嗎？逐條拿掉跑 90 次：只有兩條量得到效果',
    excerpt:
      '我們把 Karpathy 版 CLAUDE.md 的四條規則逐條拿掉，讓 Claude Opus 5.5 在同一個專案跑 5 個任務、共 90 次。第 1 條讓模糊需求先問清楚的比例從 1/6 升到 11/12；拿掉第 4 條，補測試從 12/12 掉到 3/12；第 2、3 條量不出差別。附可重跑的實驗包。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      'CLAUDE.md',
      'Karpathy',
      'Skills',
      'Anthropic',
      'AI 工作流',
      '對照實驗',
    ],
    faqItems: [
      {
        q: 'Karpathy 的 CLAUDE.md 四條規則，哪一條最有用？',
        a: '第 1 條「Think Before Coding」。我們用 Claude Opus 5.5 跑 90 次對照，模糊需求下有第 1 條時 12 次中 11 次先問清楚再寫；沒有它的 6 次只有 1 次先問。',
      },
      {
        q: '只抄「簡單優先」和「手術式修改」兩條可以嗎？',
        a: '不建議單獨抄。拿掉第 4 條「目標驅動」後，小修改補測試的比例從 12/12 掉到 3/12，比完全不放 CLAUDE.md 的 11/12 還低。要抄這兩條，請連第 4 條一起放。',
      },
      {
        q: '放這份 CLAUDE.md 會讓 Claude 變貴或變慢嗎？',
        a: '幾乎不會。6 組平均每次成本 $0.061–0.078，時間中位數 21–27 秒，差距在重複執行的變異範圍內。',
      },
      {
        q: '這份規則會讓 Claude 少改無關的程式碼嗎？',
        a: '在我們的 60 次小修改裡，6 組都沒有動到任務以外的函式，也都沒有刪掉死碼，連不放規則的那組也一樣。Claude Opus 5.5 在小任務本來就很克制，差別要在大任務才可能量到。',
      },
    ],
    featured: false,
  },
  {
    slug: 'karpathy-llm-wiki',
    publishDate: '2026-05-20',
    updateDate: '2026-12-24',
    title:
      'LLM Wiki 真的比 RAG 省 token 嗎？24 篇、120 次回答實測：比 RAG 準，但每題成本是 RAG 的 3.6 倍',
    excerpt:
      '我們照 Karpathy 的 LLM Wiki 做法，讓 Claude Opus 5.5 把 24 篇文章編成 67 頁 wiki，再用 10 題、120 次回答跟 BM25 RAG、全文塞 prompt、agent 直接搜原文比。讀 wiki 比 RAG 準（0.983 對 0.824），但每題 $0.139，是 RAG $0.0385 的 3.6 倍；跟直接搜原文比，答對率相同，每題貴 38%。建 wiki 另花 $15.37，每篇越來越貴。附腳本、題目、逐筆結果與 wiki 快照。',
    category: 'AI 工具',
    tags: [
      'LLM Wiki',
      'Karpathy',
      'Claude Code',
      'RAG',
      '知識管理',
      'AI 工作流',
      'AI 工具',
      '對照實驗',
    ],
    faqItems: [
      {
        q: 'LLM Wiki 真的比 RAG 省 token 嗎？',
        a: '在我們 24 篇文件的實測裡沒有。讀 wiki 每題平均 $0.139，是 BM25 RAG（$0.0385）的 3.6 倍，也比直接讓 agent 搜原文（$0.101）貴 38%。wiki 只比把全文塞進 prompt 便宜，而且要先花 $15.37 建置。',
      },
      {
        q: 'LLM Wiki 的綜合題答得比較好嗎？',
        a: '比 RAG 好，和直接搜原文一樣。綜合題讀 wiki 拿 0.967，搜原文也是 0.967，RAG 只有 0.648。RAG 的問題是固定取 8 段，其中一篇文章的內容常被擠掉。',
      },
      {
        q: '建一份 LLM Wiki 要花多少？',
        a: '我們用 Claude Opus 5.5 ingest 24 篇文章，共 $15.37、約 46 分鐘。每篇越來越貴，第 1 篇 $0.23，第 24 篇 $0.81，第 25 篇 $1.40，因為每次都要讀並更新越來越多既有頁。',
      },
      {
        q: '用 LLM Wiki 要注意什麼？',
        a: '連結寫法。schema 用不帶資料夾的 [[頁名]] 時，agent 在綜合題有 35% 的 Read 讀到不存在的路徑，多花回合。我們把 514 條連結改成含資料夾後重跑，讀錯路徑降到 0、每題成本從 $0.237 降到 $0.214，但仍比直接搜原文的 $0.171 貴。',
      },
    ],
    featured: true,
  },
  {
    slug: 'mempalace-3-3-5-claude-p-proxy',
    title: 'MemPalace 中文找得到嗎？36 題實測換模型前後，並示範索引壞掉怎麼救',
    excerpt:
      'MemPalace 是跑在自己電腦上的 AI 記憶庫。3.12.1 預設模型的中文提問 12 題只對 5 題，換多語模型後全對；索引壞掉可以用一行指令從 SQLite 重建，832 筆花 34 秒。',
    category: 'AI 工具',
    tags: ['MemPalace', 'ChromaDB', 'HNSW', 'Claude Code', 'AI 記憶', 'RAG', '向量搜尋', '中文搜尋'],
    publishDate: '2026-05-20',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'MemPalace 支援中文嗎？',
        a: '能存中文，但預設的 MiniLM 只用英文訓練，我們的 12 題中文提問只有 5 題第一名正確。換成多語模型後 12 題全對。',
      },
      {
        q: '索引壞掉會不會掉資料？',
        a: '原文存在 chroma.sqlite3，索引只是加快搜尋用的。只要 SQLite 還在，就能用 repair --mode from-sqlite 重建。',
      },
      {
        q: '狀態檢查顯示 OK，為什麼搜尋還會閃退？',
        a: '狀態檢查比對的是筆數，不會讀索引內容。索引檔被寫成亂碼時，它仍然顯示 832／832 可搜尋。',
      },
      {
        q: '換模型之後舊資料要重做嗎？',
        a: '要。執行 mempalace repair rebuild-index 重新計算向量，否則新舊向量對不起來。',
      },
      {
        q: '還需要用 claude -p 轉接嗎？',
        a: '不建議。整理主題可以用本機小模型，gemma3:4b 處理 12 則筆記花 34 秒；對中文搜尋的幫助也遠小於換多語模型。',
      },
    ],
    featured: false,
  },
  {
    slug: 'phone-local-llm-pocketpal',
    title: '手機跑本機 AI 夠用嗎？三顆小模型的中文 8 題實測與 PocketPal 安裝',
    excerpt:
      '手機跑得動的 2B 到 4B 小模型，拿 8 題中文日常任務來考：gemma3 4B 全對，另外兩顆各對 5 題。附記憶體用量表和 PocketPal AI 的安裝步驟，先看記憶體再挑模型。',
    category: 'AI 工具',
    tags: ['PocketPal AI', '本地 LLM', 'iPhone', 'Android', 'LLMFarm', 'gemma3', 'qwen3', 'on-device AI', 'GGUF', '小模型實測'],
    publishDate: '2026-05-20',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '手機跑本機模型要多少記憶體？',
        a: '只看模型檔不夠，對話長度也會吃記憶體。電腦上量到 gemma3 4B 在長度 2,048 時用 2.89 GB，qwen3 4B 拉到 32,768 時用 7.56 GB。',
      },
      {
        q: '第一顆模型該裝哪個？',
        a: '先裝 1 GB 以下的，例如 Llama 3.2 1B 的 Q4_K_M 版，檔案 0.81 GB。用 PocketPal 內建測速看過自己的手機，再換大一點的。',
      },
      {
        q: '為什麼模型轉很久最後沒有回答？',
        a: '可能是會先思考的模型把長度上限用完了。qwen3 4B 在我們的 8 題裡有兩題因此空白，換不會先思考的模型或調大長度。',
      },
      {
        q: '手機可以幫電腦分擔運算嗎？',
        a: '沒有必要。比較實用的是反過來，讓電腦跑模型，手機透過私人網路連回去用。',
      },
      {
        q: '用 PocketPal 資料完全不會外傳嗎？',
        a: '只用本機模型對話時不需要網路。打開網頁搜尋、連到遠端伺服器，或使用會連網的系統語音時，內容就會離開手機。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-code-lesson-1',
    publishDate: '2026-05-20',
    updateDate: '2026-12-27',
    title: 'Claude Code 入門第一堂：訂了 Claude Pro 之後怎麼開始——4 個 demo + 權限模式 + 邊界',
    excerpt:
      '訂了 Claude Pro（$20/月）、想用 Claude Code 但還沒動手？這是 2026-04-28 第一堂小班的完整紀錄。4 個 demo：一句話讀 CSV、整理 24 個亂檔案、SQLite 查 4 月營收、從零部署網站。接著拆 4 種常用權限模式（default／acceptEdits／plan／bypassPermissions）、怎麼用 permissions.deny 擋住憑證，還有「Claude 邊界」：不要讓 AI 做你也不懂的事，它犯錯時會極度自信。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'Claude Pro',
      'AI 教學',
      '初階班系列',
      'Permission Mode',
      'AI 入門',
      'Pro 訂閱',
    ],
    faqItems: [
      {
        q: 'Claude Pro $20/月跟免費版 Claude.ai 差在哪？',
        a: '兩個差別。一是 Claude Code 要 Pro 以上才能用，免費版只有網頁和 app 的對話。二是 Pro 的用量比免費版多。年繳 $200，換算約 $17/月。',
      },
      {
        q: '4 個 demo 我要全部跑過才算學會嗎？',
        a: '不用，但 Demo 4「從零部署個人網站」是回家作業。前 3 個 demo 是「看見它能做什麼」,Demo 4 是「我也能做到」——這個體驗的落差是第一堂的關鍵。如果你 Demo 4 卡在 GitHub Pages 設定，留言問我，office hour 救你。',
      },
      {
        q: 'acceptEdits 跟 bypassPermissions 差在哪？都不問了不是一樣？',
        a: '差很多。acceptEdits 只自動接受編輯檔案和 mkdir、touch、mv、cp 這類檔案操作，其他指令（curl、git push）還是會問你。bypassPermissions 幾乎全部不問，啟動參數叫 --dangerously-skip-permissions，名字就寫了危險。新手前兩週別用。',
      },
      {
        q: '為什麼一直強調「Claude 邊界」？它不是很聰明嗎？',
        a: '聰明跟「不會錯」不同。Claude 寫 Python 寫得比 80% 人類強——前提是你會看結果對不對。如果你不會 Rust、它寫一個會 deadlock 的 mutex,build 過了你以為對了，上線就爆。同樣道理：不懂稅法別讓它寫稅務計算邏輯。它的錯誤是「極度自信地說錯」，不是「猶豫地說錯」，你看不出差別。守住邊界 = 守住你的職業信用。',
      },
      {
        q: '我電腦上要先裝什麼才能跑 Demo？',
        a: '三件事：裝好 Claude Code、第一次執行 claude 時登入你的 Pro 帳號、cd 到一個你不介意它動的資料夾（別在桌面或 Documents 直接跑，開一個 ~/workspace/playground/）。Demo 4 另外需要 GitHub 帳號和 gh CLI，第四堂會帶做，第一堂先看也沒關係。',
      },
      {
        q: '什麼樣的人不適合從這堂課開始？',
        a: '三種人：完全沒用過 AI 聊天工具的人，先用網頁版兩週再來；公司禁止程式碼上雲端的人，需要改走公司內網的模型；期待「我什麼都不用會、AI 全幫我」的人，這套課要你自己定規格、自己驗收。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-code-lesson-2',
    publishDate: '2026-05-21',
    updateDate: '2026-12-27',
    title: 'CLAUDE.md 怎麼寫？Claude Code 第二堂——兩層指示檔 + 十大 prompt 定義 + ultrathink',
    excerpt:
      'Claude Code 每次開啟都不記得上次的事，但寫好 ~/.claude/CLAUDE.md（全域）和專案 CLAUDE.md，它每次對話開頭都會載入。這是 2026-05-05 第二堂的完整紀錄：十大 prompt 定義對照表、/compact 和 /resume 救命指令、pwd/ls/cd 的座標系、用 ultrathink 讓它多想一點，最後用 /schedule 設一個每天早上 7 點的排程收尾。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'Claude Pro',
      'AI 教學',
      '初階班系列',
      'CLAUDE.md',
      'Prompt Engineering',
      'ultrathink',
    ],
    faqItems: [
      {
        q: '全域 CLAUDE.md 跟專案 CLAUDE.md 要寫什麼不同？',
        a: '全域寫你這個人不變的偏好：人設、輸出格式（繁體中文、簡潔）、約束（不准 commit 憑證）、護欄（不准 force push）。專案寫這個 repo 的技術細節：框架版本、測試怎麼跑、業務術語對照、特殊紀律。兩份檔每次開 session 都會載入。',
      },
      {
        q: '十大定義是 Anthropic 官方分類嗎？',
        a: '不是，是我自己整理的檢查表。10 個是：指令、上下文、人設、輸出格式、約束、範例、評估、迭代、護欄、記憶。不用每條都寫，卡住寫不下去時對照看漏了哪幾項。',
      },
      {
        q: '怎麼讓 Claude 這一次多想一點？',
        a: '在 prompt 裡打 ultrathink，只影響那一次。要整個 session 都想久一點，用 /effort 調高思考強度。',
      },
      {
        q: '/compact 跟 /clear 跟新開 session 差在哪？',
        a: '/compact 是壓縮，保留摘要、丟掉細節，它還記得在做什麼，但不記得兩小時前的某個路徑。/clear 是開一段全新的對話，舊的可以用 /resume 找回來。關掉重開也是新對話，用 claude --continue 可以接回上一次。長任務中途用 /compact，換題目才用 /clear。',
      },
      {
        q: '/schedule 跟 /loop 都是定時，差在哪？',
        a: '/schedule 在 Anthropic 雲端定時執行，最短間隔 1 小時，電腦關著也會跑；/loop 在你開著的 session 裡重複執行，最短 1 分鐘，session 結束就停。每天固定寄日報用 /schedule，盯一個正在跑的部署用 /loop。',
      },
      {
        q: '我寫了 CLAUDE.md 但 Claude 還是不照做怎麼辦？',
        a: '先檢查三件事：寫得太抽象，改成具體規則（「禁開場白：太棒了」比「請簡潔」有效）；兩條規則互相矛盾；檔案太長，官方建議每份控制在 200 行內，越長遵守率越低。一定要擋住的事，改用 hook 或 permissions.deny。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-lesson-3',
    publishDate: '2026-05-22',
    updateDate: '2026-12-27',
    title: 'Claude Code Skill / Subagent / Slash Command 差在哪？第三堂自動化實戰 + /loop + Hook + Remote Control',
    excerpt:
      'Skill、Subagent、Slash Command 看起來很像，差在誰觸發、有沒有自己的 context。Skill 由 Claude 看描述決定要不要載入，也可以手動叫；Subagent 在獨立 context 裡做完只回結論；自訂 Slash Command 已經併進 Skill。這是 2026-05-12 第三堂的紀錄，加上 /loop 與 /schedule 怎麼分、任務超過 5 分鐘自動推播的 Hook、手機接手電腦的 Remote Control，和沒做完不停的 ralph-loop。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'Claude Pro',
      'AI 教學',
      '初階班系列',
      'Sub-agent',
      'Skill',
      'Loop',
      'Remote Control',
      'Hook',
    ],
    faqItems: [
      {
        q: 'Skill / Subagent / Slash Command 我什麼時候該用哪個？',
        a: 'Skill 像 SOP 手冊，想讓 Claude 照固定流程做事時用，它會看描述自動載入，你也可以打 /名稱 直接叫。Subagent 像派外包，任務很大、會產生很多中間結果時用。自訂 Slash Command 是一鍵跑常用 prompt，現在直接寫成 Skill 就好。',
      },
      {
        q: 'subagent 跟主 agent 怎麼分工？',
        a: '主 agent 決定任務拆成幾步、誰先誰後；subagent 負責執行，例如掃 202 個檔案分類、查一批 API 文件。subagent 看不到你跟主 agent 前面聊的內容，要用的資訊得寫在派工的 prompt 裡，並且要求它只回精簡結論。',
      },
      {
        q: 'Hook 的 PreToolUse / PostToolUse / Stop 什麼時候各用哪個？',
        a: 'PreToolUse 在工具執行前觸發，用來攔截危險指令。PostToolUse 在工具成功執行後觸發，用來跑格式檢查。Stop 在 Claude 每次回完一輪時觸發，用來通知或驗收。第一個 hook 建議從 Stop 通知開始，風險最低。',
      },
      {
        q: 'Remote Control 安全嗎？',
        a: '程式仍然在你的電腦執行，連線走 Anthropic API 加 TLS，電腦不會開對外的連接埠。手機要登入同一個 Claude 帳號才看得到 session，所以要保護的是帳號本身。Team 和 Enterprise 要由 Owner 先打開才能用。',
      },
      {
        q: 'Pro 額度跑 /loop 跟 /schedule 會不會爆？',
        a: '兩個都跟互動模式共用同一份訂閱額度，每次執行都會扣。間隔越短、每次讀的東西越多，扣得越快。先跑一次，用 /usage 看掉了多少，再決定間隔。',
      },
      {
        q: 'ralph-loop 跟 /loop 我該用哪個？',
        a: '/loop 是內建功能，照時間間隔重複執行，適合盯進度。ralph-loop 是官方市集裡的 plugin，Claude 想停時會再餵同一段 prompt，直到完成條件成立，適合把測試修到全綠這種有明確終點的任務。它預設沒有次數上限，一定要加 --max-iterations。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-lesson-4',
    publishDate: '2026-05-23',
    updateDate: '2026-12-27',
    title: 'Superpowers 怎麼裝？Claude Code 第四堂——MCP + GitHub + Headless 接生態系完整實戰',
    excerpt:
      '2026-05-19 第四堂的紀錄，主題從教 Git 改成「怎麼用別人寫好的東西」。走了 4 件事：裝 Superpowers plugin（課堂上卡 3 次，附現在一行就能裝好的正確做法）、接 Twinkle Hub MCP 查政府標案（10 秒回來 12 筆）、GitHub 註冊加 gh 登入（卡在 CAPTCHA，靠一位學員救場）、用 claude -p 半夜批次翻譯 100 個檔案。安裝指令與額度規則在 2026-12 重新查證。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'Claude Pro',
      'AI 教學',
      '初階班系列',
      'Superpowers',
      'MCP',
      'Twinkle Hub',
      'GitHub',
      'Headless',
    ],
    faqItems: [
      {
        q: '為什麼第四堂砍掉教學計畫、現場改題？',
        a: '前三堂的設計是「我教你怎麼指揮 AI 做你不會的事」，第四堂變成教 Git add/commit/push 就斷掉了。學員一半是行政和業務，對 Git 沒感覺。所以改成教怎麼用別人寫好的 plugin、MCP 和 GitHub，接得上前三堂。',
      },
      {
        q: 'Superpowers plugin 為什麼搜不到？怎麼裝？',
        a: '市集沒登記就搜不到。現在它已經上架官方市集，在 Claude Code 裡打 /plugin install superpowers@claude-plugins-official 就好。裝完重開 session，再打 /plugin 確認是啟用狀態。',
      },
      {
        q: 'Twinkle Hub MCP 怎麼裝？要收錢嗎？',
        a: '上課時是 alpha 階段，免費使用，現在的條件以它的網站為準。裝法是把 hub.twinkleai.tw 的網址貼給 Claude，叫它幫你裝。裝完可以查政府開放資料、立法院和政府採購資料，示範查 2024 年國防部決標，10 秒回來 12 筆。',
      },
      {
        q: 'GitHub 註冊卡 CAPTCHA 怎麼辦？',
        a: '開無痕視窗、換一個 email 重新註冊，這是一位學員在現場教我的，一次就過。CAPTCHA 這種事 AI 幫不了你，旁邊懂的人比較有用。',
      },
      {
        q: 'claude -p 跟互動模式比起來，Pro 額度怎麼算？',
        a: '用訂閱帳號登入時，兩者共用同一份額度。官方原本公告 2026-06-15 起 claude -p 改扣另一份 Agent SDK 額度，後來暫停了這項變更（2026-12-27 查）。半夜跑批次會影響隔天可用的量，先拿 3 個檔案試跑，看 /usage 掉多少。',
      },
      {
        q: '這個小班結束之後我該往哪走？',
        a: '三個方向：寫自己的 plugin 和 skill、接公司內網的模型、跟其他 agent 並用。想讓團隊一起上這套課，看 yanchen.app/services 的課程與合作方式。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-lesson-01-part2',
    publishDate: '2026-04-23',
    updateDate: '2026-12-27',
    title: 'Claude Code 安裝教學：macOS / Windows 完整步驟 + 4 個常見踩坑',
    excerpt:
      '想裝 Claude Code 但不知道從哪開始？一行指令就能裝好，不用 Node.js、不用 Docker，10 分鐘跑完第一個真實任務。內容從企業內訓現場逐字稿整理，指令在 2026-12 重新查證，附公司網路擋下載、舊版要求 Git for Windows、登入視窗卡住、npm 權限錯誤 4 個坑的解法。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'Claude Code 安裝',
      'AI 教學',
      'AI 概論初階班',
      '企業內訓',
      'macOS',
      'Windows',
    ],
    faqItems: [
      {
        q: '安裝 Claude Code 要先裝 Node.js 嗎？',
        a: '不用。官方的安裝指令會下載原生執行檔：macOS、Linux、WSL 用 curl，Windows 用 PowerShell 的 irm。只有改用 npm 安裝時才需要 Node.js。',
      },
      {
        q: '免費版 Claude 可以用 Claude Code 嗎？',
        a: '不行。要 Claude Pro 以上的訂閱，或是按量付費的 API key。',
      },
      {
        q: 'Windows 一定要先裝 Git 嗎？',
        a: '現在不用。沒裝 Git for Windows 時，Claude Code 會改用 PowerShell 執行指令；裝了 Git 就會用 Git Bash。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-powerup-tutorial',
    publishDate: '2026-05-15',
    updateDate: '2026-12-27',
    title: 'Claude Code /powerup 教學：10 堂內建互動課程逐堂拆解',
    excerpt:
      '/powerup 是 Claude Code 內建的互動教學，10 堂課掃過最常被忽略的功能：@ 提及檔案、權限模式、還原、背景任務、CLAUDE.md、MCP、skill 與 hook、subagent、跨裝置、切換模型。清單用 2.1.357 版核對過，附指令對照表，全部跑完大約 30 分鐘。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      '/powerup',
      'Anthropic',
      '互動教學',
      'Claude Code CLI',
      '工程師日常',
    ],
    faqItems: [
      {
        q: '/powerup 跟 Anthropic 官網的 Claude Code 教學文件有什麼不一樣？',
        a: '/powerup 是內建的互動課，強調「掃過全貌」。官方文件是完整參考手冊，分主題深入。先用 /powerup 掃廣度，再到文件鑽深度。',
      },
      {
        q: '為什麼有些教學文章說 /powerup 是 18 堂？',
        a: '那是錯的，本文初版也寫錯過。2.1.143 和 2.1.357 版都是 10 堂。用 claude --version 確認版本，再打開 /powerup 看實際清單。',
      },
      {
        q: '跑 /powerup 要付錢嗎？',
        a: '指令內建在 Claude Code 裡，不用另外付費。使用 Claude Code 本身需要 Claude 訂閱（Pro 以上，有用量上限）或 API key（按量付費）。',
      },
      {
        q: '跑完 10 堂 /powerup 還能做什麼？',
        a: '/powerup 只是入門快速覽。看完想深掘的方向：寫自己的 skill（.claude/skills/）、串 MCP server（Slack / DB / browser）、用 subagent 並行任務、用 /remote-control 跨裝置工作流。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-5hour-limit-schedule-loop',
    publishDate: '2026-05-05',
    updateDate: '2026-12-27',
    title: 'Claude Code /loop 跟 /schedule 選錯白燒 token：一張表分清楚',
    excerpt:
      '兩個指令都像排程，執行的地方不同。/loop 在你開著的 session 裡重複執行，最短 1 分鐘，session 結束就停；/schedule 在雲端定時執行，最短 1 小時，電腦關機照跑。兩個都吃訂閱額度。間隔、上限、適用情境一張表講清楚。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      'Claude Code CLI',
      '/loop',
      '/schedule',
      'Routine',
      'Anthropic',
    ],
    faqItems: [
      {
        q: '/loop 跟 /schedule 最核心的差別是什麼？',
        a: '執行環境。/loop 跑在你開著的 Claude Code session 裡，session 結束就停；/schedule 跑在 Anthropic 雲端，電腦關機照跑。',
      },
      {
        q: '/loop 最小間隔多少？/schedule 呢？',
        a: '/loop 最短 1 分鐘，寫 30s 會進位成 1 分鐘。/schedule 最短 1 小時，更短的 cron 表達式會被拒絕。',
      },
      {
        q: '用 /schedule 能跳過 5 小時用量限制嗎？',
        a: '不能。排程任務跟互動模式共用同一份訂閱額度。雲端執行只解決「電腦不用開機」，不解決額度限制。',
      },
      {
        q: '/schedule 一天能跑幾次？',
        a: '排程執行每個帳號每小時最多 100 次，一次性任務也算在內；手動執行和 API 觸發，每個任務每小時 30 次。之前「Pro 一天 5 次」的規則已經不適用。每次執行都會扣訂閱額度。',
      },
      {
        q: '我關電腦了 /loop 還會繼續嗎？',
        a: '不會。電腦關機、session 結束，/loop 就不會觸發。之後用 claude --resume 接回那個 session，還沒過期的任務會恢復。要關電腦繼續跑，只能用 /schedule。',
      },
      {
        q: '/schedule 設了之後怎麼改？',
        a: 'CLI：/schedule list 看清單、/schedule update 改設定、/schedule run 立即觸發。網頁：claude.ai/code/routines 可以改全部設定，包含加 API 觸發和 GitHub 觸發。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-remote-control',
    publishDate: '2026-05-08',
    updateDate: '2026-12-27',
    title: '用手機控制你的電腦寫程式：Claude Code Remote Control 完整教學（含推播與自動連線設定）',
    excerpt:
      '上課中、躺床滑手機，順手叫電腦跑一個任務。Claude Code 的 Remote Control 讓手機接手電腦上的 session，設定只要三步。本文從零教到推播，附每次開啟自動連線的兩個設定、斷線怎麼處理，和 Team 方案怎麼打開。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      'Remote Control',
      'Push 推播',
      '手機控制',
      'Anthropic',
      '工程師日常',
    ],
    faqItems: [
      {
        q: '免費版 Claude 用得到 Remote Control 嗎？',
        a: '不行，要 Pro 以上的訂閱。',
      },
      {
        q: 'API key 用戶能用嗎？',
        a: '不能，要用 claude.ai 帳號登入。環境變數裡有 ANTHROPIC_API_KEY 的話，先移除再 /login。',
      },
      {
        q: '手機掃 QR 之後 app 開了但沒接管 session？',
        a: 'QR code 只是打開 app 的連結。進 Code tab，找到有電腦圖示的那個 session 點進去。',
      },
      {
        q: '兩台 Mac 都跑 RC 會衝突嗎？',
        a: '不會。每個 process 註冊獨立 session，手機 list 兩個都會看到。但要記得 --name 加標籤，不然 hostname 都看不出差異。',
      },
      {
        q: '手機端打字傳給 Mac 安全嗎？',
        a: '通訊走 Anthropic API + TLS，跟你平常用 Claude Code 一樣的 transport。沒有開 inbound port、沒有上雲端執行。',
      },
      {
        q: '可以離線用嗎？',
        a: '不行。電腦端要有網路（登入和同步都要），手機端也要。電腦斷網時，本機的 session 還在，網路回來會重連。',
      },
      {
        q: 'team / enterprise 帳號怎麼開？',
        a: 'Owner 要先到 claude.ai/admin-settings/claude-code 打開 Remote Control。選項是灰色的，通常是組織的資料保留政策不相容，要聯絡 Anthropic support。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-self-sync-intro',
    publishDate: '2026-05-07',
    updateDate: '2026-12-27',
    title: 'Claude Code 多機同步教學：用兩個 GitHub repo 同步 ~/.claude（claude-self-sync 開源）',
    excerpt:
      '多台電腦的 ~/.claude 設定怎麼同步？Dropbox 和 iCloud 會產生衝突副本，誤刪還會立刻傳到每一台。claude-self-sync 是一支開源 bash 腳本，把 ~/.claude 拆成可以公開的 config 和私密的 secrets 兩個 git repo，用 push、pull、status 三條指令同步。本文講拆法、六道防線、故意不同步的東西和完整安裝步驟。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      'claude-self-sync',
      '多機同步',
      'Git workflow',
      'bash',
      '工程師日常',
    ],
    faqItems: [
      {
        q: '可以多台機器同時 push claude-self-sync 嗎？',
        a: '不行。Push 前的 git fetch 檢查會擋掉「落後 remote」的 push。手動 pull 合併再 push。雙寫機率本來就低，不值得寫 auto-merge 邏輯。',
      },
      {
        q: 'claude-secrets 私密 repo 真的安全嗎？',
        a: 'GitHub private repo 跟你其他私密 repo 一樣安全。前提是你沒不小心開成 public。第一次 push 之前去 repo settings 確認 Visibility: Private 一次。',
      },
      {
        q: 'mempalace 向量記憶為什麼不能跨機 sync？',
        a: 'HNSW 向量索引的 segment 是 native binary，跟編譯目標機器綁定。A 機寫到一半的 segment 同步到 B 機，B 機 mempalace 開起來會 segfault。所以 claude-self-sync 預設排除整個 ~/.mempalace/。',
      },
      {
        q: 'pull --force 會把我本機改的東西全部弄掉嗎？',
        a: '會。所以才預設要 --force。請務必先看 dry-run 列出要刪的檔案清單。每次 --force 之前 tar.gz 備份還是會跑，最壞還可以解 tar 救回。',
      },
      {
        q: '可以用在 Linux 嗎？',
        a: 'sync.sh 本身在 Linux 該 work（rsync、bash、git 都有）。launchd plist 那段是 macOS-only，會自動 skip。實測過 macOS 15，Linux 沒踩過大坑但歡迎回報。',
      },
      {
        q: 'A 機刪了某個 skill，怎麼讓 B 機也跟著刪？',
        a: 'push 預設 add-only 不會傳染刪除。正確做法：去 claude-config repo 裡刪那個檔案、commit 到 GitHub，B 機 pull 下來時 delete 預掃會列出它，確認後 pull --force。多兩步，但這是設計就是要逼你「故意」才能跨機刪除。',
      },
    ],
    featured: false,
  },
  {
    slug: 'how-i-built-claude-self-sync-with-claude',
    publishDate: '2026-05-07',
    updateDate: '2026-12-27',
    title: 'Claude Code 開源工具實錄：把 271 行 slash command 重構成 CLI，踩過的 6 個 bash 坑',
    excerpt:
      '把 ~/.claude/commands/sync.md 裡的 271 行 bash 抽成獨立的 sync.sh，再開源到 GitHub。記錄過程踩到的 6 個 macOS、bash、rsync 雷（沒有 flock、全形括號吃掉變數名、ls 配 pipefail、--delete 差點刪掉當天的工作），以及怎麼用 ralph-loop 讓 Claude Code 自己跑到完成。',
    category: 'Claude Code',
    tags: [
      'Claude Code',
      'claude-self-sync',
      'Ralph Loop',
      'bash',
      'macOS',
      'AI 協作',
    ],
    faqItems: [
      {
        q: '為什麼不用 Python 寫 sync.sh，bash 不是很難 maintain？',
        a: '這個工具的核心 90% 是「呼叫 rsync / git / find」，Python 寫只是把這些指令包在 subprocess.run，沒有任何抽象增益反而多一層依賴。Bash 對這種 shell-orchestration task 是 right tool。500 行內 maintain 沒問題。',
      },
      {
        q: '怎麼決定哪些東西該 wrap、哪些該維持 inline bash？',
        a: '凡是「有重複呼叫」或「需要過濾輸出」就 wrap（例如 rsync_quiet）。一次性的 inline 就好。函式名用動詞開頭（acquire_lock、clean_repo_garbage、preflight_pull_deletes）讓 grep 出全函式像目錄。',
      },
      {
        q: '為什麼用 ralph-loop 不是直接讓 Claude 一路跑？',
        a: '直接讓 Claude 一路跑，沒有「重新 prompt」的節點，Claude 會在某個 ambiguous 點停下來問你。ralph-loop 的設計是「相同 prompt 重複觸發」，等於告訴 Claude「這個 prompt 還沒滿足，繼續」，避免他停下來等你確認瑣事。',
      },
      {
        q: '中文全形括號 ） 為什麼會把 bash 變數名吃掉？',
        a: 'bash 在 parse $VAR 時，會把後面接著的字元當變數名延續，直到遇到明確的非識別字元為止。中文全形 ） 的 UTF-8 編碼包含字節範圍 bash 不認得當作邊界，於是會把它一起算進變數名。修法：所有變數一律寫 ${VAR} 形式，明確邊界。',
      },
      {
        q: '為什麼 ls glob 配 set -o pipefail 會自殺？',
        a: 'ls 在 glob 沒匹配檔案時 exit 1（不是 0）。set -o pipefail 讓 pipeline 的 exit code 取最後一個非 0 的 stage，於是整個 pipe 被認定失敗，set -e 直接殺掉 script。解法：用 find 取代 ls glob，find 沒匹配時 exit 0。',
      },
      {
        q: '我也想開源自己的 Claude Code 工具，最該注意什麼？',
        a: '三件事：(1) grep 全檔確認沒有 hardcoded /Users/yourname/ 或 token；(2) README 寫清楚「不適合」的場景，避免使用者誤用；(3) 第一次 push 後立刻看 GitHub renderer 渲染（跟你 IDE 不一樣）。其他 LICENSE / .gitignore 都是 nice-to-have。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-lesson-01-part1',
    canonicalSlug: 'claude-code-lesson-1',
    publishDate: '2026-04-22',
    updateDate: '2026-12-27',
    title: 'AI 概論初階班 第一堂 Part 1：你只用了 Claude Pro 的 10% 能力',
    excerpt:
      '企業內訓第一堂前 10 分鐘的逐字稿整理：Claude Pro 和 Claude Code 差在哪、為什麼 AI 從回答問題走到動手做事、日報從 30 分鐘變 5 分鐘的實際案例。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'Claude Pro',
      'AI 教學',
      'AI 概論初階班',
      '企業內訓',
      'Anthropic',
    ],
    faqItems: [],
    featured: false,
  },
  {
    slug: 'claude-code-pro-class-hub',
    publishDate: '2026-05-24',
    updateDate: '2026-12-27',
    title: 'Claude Code Pro 訂閱初階班完整索引：四堂課從第一個 demo 到接上生態系',
    excerpt:
      '訂了 Claude Pro（$20/月）但只拿來聊天？這頁是初階班四堂課的索引，全部讀完約 80 分鐘、照著做約 4 到 6 小時。順序是看見（4 個 demo + 權限模式）、馴服（兩層 CLAUDE.md + 十大 prompt 定義）、自動化（Skill、Subagent、/loop、Hook、Remote Control）、接生態（Superpowers、MCP、GitHub、claude -p）。',
    category: 'AI 教學',
    tags: [
      'Claude Code',
      'Claude Pro',
      'AI 教學',
      '初階班系列',
      'Hub 索引',
      'Pro 訂閱',
      '自學路徑',
    ],
    faqItems: [
      {
        q: '四堂課完全沒寫程式經驗的人能跟嗎？',
        a: '第一堂可以、第二堂可以、第三堂前半可以、第四堂後半（GitHub + Headless）會比較吃力。建議「行政 / 業務 / 內容創作」族群至少看完第一二堂，把 Claude Code 當「會做事的助理」用，先建立信心再接第三四堂。',
      },
      {
        q: '看完四堂需要多久？',
        a: '每篇約 15 到 20 分鐘，四篇連續看約 80 分鐘。照做、寫 CLAUDE.md、裝 Superpowers，約 4 到 6 小時。建議分四天，每天一堂。',
      },
      {
        q: '一定要訂 Claude Pro 嗎？免費版能跟嗎？',
        a: '免費版不能用 Claude Code。要 Pro 以上的訂閱（$20/月，年繳 $200），或按量付費的 API key。',
      },
      {
        q: 'Mac / Windows / Linux 都能跟嗎？',
        a: '都可以。Windows 可以直接裝原生版，不一定要 WSL；裝了 Git for Windows 會用 Git Bash 執行指令，沒裝就用 PowerShell。',
      },
      {
        q: 'Claude Code 跟 Cursor / Cline 差在哪？',
        a: 'Claude Code 是 Anthropic 官方的工具，直接用 Claude 訂閱，終端機、VS Code、桌面版和網頁都能用。Cursor 是獨立的編輯器，有自己的訂閱；Cline 是編輯器外掛，要自己接模型的 API。',
      },
      {
        q: '這個小班的逐字稿、錄影有開放嗎？',
        a: '錄影只在學員社群內部，逐字稿整理成這四篇文章公開。',
      },
    ],
    featured: false,
  },
  {
    slug: 'memory-governance-ep1-claude-bad-notes',
    publishDate: '2026-05-21',
    updateDate: '2026-12-27',
    title: 'Memory 治理 EP1｜我的 Claude 記了一堆爛筆記',
    excerpt:
      '用 Claude Code 半年，memory 從 10 個檔長到 76 個，用 Obsidian Graph View 一打開卻全是花朵狀：所有檔只連中心的 MEMORY.md，檔跟檔之間幾乎沒有連結。本文拆三個根因（同主題開新檔、寫完不加連結、全域和專案級沒判準），以及整理之後做的三件事：合併重複檔、索引依主題分群、在 CLAUDE.md 加寫入前必跑的 SOP。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'CLAUDE.md',
      'auto memory',
      'Obsidian',
      'AI 知識管理',
      'Prompt Engineering',
      'Memory 治理',
    ],
    faqItems: [
      {
        q: 'Claude Code memory 跟 CLAUDE.md 有什麼不一樣？',
        a: 'CLAUDE.md 是你寫給 Claude 的家規，每次 session 全文載入，官方建議每份 200 行內。auto memory 是 Claude 自己抄的筆記，放在 ~/.claude/projects/<專案>/memory/，開場只載入索引，其他檔需要時才讀。兩個搭配用：CLAUDE.md 放紀律跟總綱，memory 放細節跟踩坑。',
      },
      {
        q: '我的 memory 也很亂，要全部砍掉重來嗎？',
        a: '不用。先用 Obsidian 開 ~/.claude/memory/ 看 Graph View — 如果是「花朵狀」（所有檔只連中心），代表結構不好但內容可能還可救。先做兩件事:(1) 把同主題的合併，內容好的留下、重複的改 .archived.md 後綴 (2) 每個檔結尾加 ## 相關 區塊。光做這兩件事 graph 就會大幅改善。',
      },
      {
        q: '怎麼判斷該寫到全局 memory 還是專案級 memory?',
        a: '單一專案的細節（專案路徑、特定 bug 踩坑）用內建的專案級 memory。跨專案的行為規範（寫 code 風格、review 標準、語氣偏好）放全域：最簡單是寫進 ~/.claude/CLAUDE.md，太多再像我一樣另開資料夾，並在 CLAUDE.md 寫清楚什麼時候要去讀。',
      },
      {
        q: '為什麼 Obsidian 比直接看資料夾更有用？',
        a: '資料夾只能告訴你「有什麼檔」,Graph View 告訴你「檔跟檔之間有沒有關係」。memory 系統的價值來自關係（Claude 透過一個檔找到下一個檔），不是來自檔案數量。資料夾 50 個檔 = 看起來很多；Graph 50 個節點沒連線 = 馬上看出問題。',
      },
      {
        q: '整理一次要花多久？',
        a: '我這次 51 個全局檔 + 25 個專案級檔，從反思到 commit 完，大約 3 小時。最花時間的不是合併，是寫 reflection 找根因。如果你 memory 不到 20 個檔，可能 1 小時內搞定。但整理只是治標，改 CLAUDE.md 加 SOP 才是治本，不然 3 個月後又會長回花朵。',
      },
    ],
    featured: true,
  },
  {
    slug: 'memory-governance-ep2-rules-ai-cant-remember',
    publishDate: '2026-05-22',
    updateDate: '2026-12-27',
    title: 'Memory 治理 EP2｜為什麼 AI 記不住你寫的規則',
    excerpt:
      '寫了一堆 CLAUDE.md 原則，Claude 還是重蹈覆轍，常見原因是規則「沒辦法照著做」。多數人寫的是描述性原則，AI 比較跟得上的是程序性 SOP：什麼時候、做什麼動作、怎樣算違規。本文拆兩種寫法的差異，給改寫公式和三組前後對照，並說明規則變長之後怎麼分流到 skill、rules 和 hook。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'CLAUDE.md',
      'Prompt Engineering',
      'AI 工具',
      'AI 工作流',
      'Memory 治理',
      'LLM',
    ],
    faqItems: [
      {
        q: '我的 CLAUDE.md 才 50 行，真的需要改成程序性嗎？',
        a: '50 行剛好。你現在改的成本最低 — 規則少、踩坑少、習慣還沒固化。等到 200 行才改，你會發現一半規則早就互相矛盾，得先做整理才能重寫。短：現在改最划算。',
      },
      {
        q: '程序性 SOP 是不是會讓 CLAUDE.md 變超長？',
        a: '會變長，我的從 180 行長到 330 行，超過官方建議的 200 行。每一行都會在每次對話載入，所以要分流：每次都用得到的規則留在 CLAUDE.md，寫成 SOP；只有特定任務才用到的流程移到 skill；只跟某種檔案有關的放 .claude/rules/，加上 paths。',
      },
      {
        q: '描述性原則就一無是處嗎？',
        a: '不是。寫給人看的東西（README、設計文件、團隊 onboarding）描述性原則比較適合，人會自己補上執行流程。寫給 AI 的東西（CLAUDE.md、Skill、Agent prompt）才需要程序化。',
      },
      {
        q: '我寫了 SOP,Claude 還是會違規，怎麼辦？',
        a: '先看兩件事：（1）觸發條件夠不夠具體，補上「禁止短語」「禁止症狀」這種可以比對字串的描述；（2）有沒有列出怎樣算違規。還是擋不住、又一定不能發生的事，就不要靠 CLAUDE.md，改用 hook 在執行前攔下來，或用 permissions.deny。',
      },
      {
        q: '那 memory 本身需要寫成程序性嗎？',
        a: '不需要。memory 是「事實 + 過去踩坑」，本來就是描述性的。程序性適用於行為規範（CLAUDE.md / Skill)，描述性適用於知識儲存（memory)。不要把兩者混在一起，memory 該是查得到的字典，不是該照著跑的程式。',
      },
    ],
    featured: true,
  },
  {
    slug: 'ai-daily-seo-email-bot-howto',
    updateDate: '2026-12-27',
    title: '讓 Claude 每天早上幫你寫一封 SEO 解讀信：cron + claude -p stateless 走 Max 訂閱 0 元 pipeline',
    excerpt:
      '每天自動寄 SEO 數字到信箱還不夠，我還是要花 10 分鐘自己解讀。這篇先講怎麼把 GSC 數據寄到信箱，再加 35 行 bash，用 claude -p 呼叫 Claude（從訂閱額度扣，不另外付 API 費用），把昨天的 GSC + Firestore 數字翻成「總評 / 需要注意 / 今天可以做」三段繁體中文解讀，放在信最上面。完整實作 + prompt 設計關鍵點 + 5 個踩坑 + 抄回家自己用 + 順手澄清「這跟 claude.ai 接 Gmail connector 完全不同」常見誤會。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'claude -p',
      'SEO',
      'cron',
      'launchd',
      'AI 工作流',
      'AI 自動化',
      'Bash',
      'Prompt Engineering',
    ],
    publishDate: '2026-05-22',
    faqItems: [
      {
        q: '為什麼不直接讓 Claude Code 寄信？',
        a: 'Claude Code 沒有「主動排程跑」的能力 — 它是 session-based、要有人開啟 CLI 才會跑。要每天 07:07 自動跑就得靠系統層的 cron / launchd / systemd-timer。所以這套設計是：系統排程觸發 bash → bash 呼叫 claude -p 跑一次性分析 → bash 寄信。Claude 在這套裡是「批次任務 worker」，不是「主控者」。',
      },
      {
        q: 'claude -p 真的免費嗎？',
        a: '訂閱戶不用另外付 API 費用。claude -p 用的是你登入的 Claude 方案額度，跟平常在 Claude Code 裡用的是同一份。Anthropic 曾宣布要改成另外計算，2026 年 6 月 15 日暫停，2026-12-27 查官方說明仍是從訂閱額度扣。沒有訂閱、走 Anthropic API 的話，就依 token 計費。',
      },
      {
        q: 'Claude 分析會不會給錯建議？',
        a: '會。LLM 不會看真實情境，只看數字。它可能建議「為某 query 補文章」但那 query 已經有文章。所以定位成「方向參考」不是「執行命令」 — 每天看一眼,make sense 就做、不 make sense 就忽略。大部分建議看過就算了，偶爾有一條值得動手，每天花幾十秒讀就划算。',
      },
      {
        q: '可以改成每週一次嗎？',
        a: '可以但不推薦。launchd plist 把 StartCalendarInterval 改成 Weekday=1 就只有週一觸發。但每週一次的問題是「訊號太弱」 — 週一看完信，週二三四五都不會想起來。每天一次反而養成習慣:raw 數據五分鐘看完、Claude 分析 30 秒讀完、沒事就略過，這個節奏最舒服。',
      },
      {
        q: 'prompt 怎麼進化？',
        a: '跑一陣子會發現 Claude 重複講同樣的事（例如老是叫你「更新 sitemap」）,那就在 prompt 加一條「不要重複建議過去 7 天提過的事」。或發現它太樂觀，加「只關注壞消息」。Prompt 是可演化的東西，不是寫一次就不動。',
      },
      {
        q: '可以接到 Slack 不寄 Gmail 嗎？',
        a: '可以。把 Step 6 寄信改成 Slack webhook:curl -X POST -H Content-Type:application/json -d {text:$BODY} https://hooks.slack.com/services/YOUR/WEBHOOK。Slack 有 markdown 渲染，可以把 prompt 「不要 markdown」改成「用 Slack mrkdwn 格式」。',
      },
      {
        q: '為什麼不讓 Claude 直接 GSC OAuth 自己抓資料？',
        a: '技術上可以 — claude -p 配 MCP server 接 GSC API,讓 Claude 自己查、自己分析、自己寫信。但複雜度爆炸。MCP server 要寫、要除錯、要管 OAuth state。90% 的場景 bash + Python 已經夠 — bash 抓資料、Claude 分析資料、bash 寄信，三件事各自簡單。過度設計是寫程式的最大原罪,YAGNI 優先。',
      },
    ],
    featured: true,
  },
  {
    slug: 'hermes-agent-medical-cdss',
    publishDate: '2026-05-25',
    updateDate: '2026-12-27',
    title:
      '如何用 Hermes Agent 把 AI 接到高風險醫療決策?血脂治療二級預防 CDSS 完整 round-trip 拆解',
    excerpt:
      'LLM 給的醫療建議怎麼讓醫師敢用?「ChatGPT 看一下」這種等級在臨床決策上不夠。本文拆我跟合作醫院做的血脂治療二級預防 CDSS 全套架構:Hermes Agent + skill 兩層 schema + 沙盒公式 + RAG MCP + JSONL trace,讓每個決策都有「skill 定義 → 公式回傳值 → RAG 引用 chunk → LLM 最終 JSON」四段證據鏈。從第一版 ChatGPT API 砍掉重做的教訓、為什麼選 Hermes、8-step pipeline、範例 round-trip 全紀錄、踩過的三個坑(LLM 漏列現用藥 / RAG cross-bleed / hermes timeout)、四大 agent 框架在醫療場景的比較。寫給做領域 AI(醫療 / 法務 / 金融 / 工控)的工程師。',
    category: 'AI 工具',
    tags: [
      'Hermes Agent',
      '醫療 AI',
      'CDSS',
      'LLM Agent',
      'RAG',
      'Sandbox',
      'MCP',
      '臨床決策支援系統',
      'AI 落地',
    ],
    faqItems: [
      {
        q: 'Hermes Agent 適合做哪類領域 AI?',
        a: '需要「LLM + 領域知識 + 結構化決策 + 可審計」的場景都適合:醫療 CDSS、法務文件審查、金融風控、工控故障診斷。共通點是「LLM 給的答案要有引用 + 公式 + 可被覆查」。如果你的場景只需要「跟使用者聊天」,Hermes 對你過殺。',
      },
      {
        q: 'LLM 算數錯誤怎麼徹底解?',
        a: '把 deterministic 算法全部寫成 module,LLM 只能呼叫不能自算。skill 內明寫「禁止自己算 X」,數字一律來自函式回傳值。LLM 還是可能不照規定呼叫,所以要用 session log 檢查它有沒有真的執行。',
      },
      {
        q: 'RAG 為什麼不直接塞 prompt?',
        a: '塞 prompt 三個問題:(1) token 上限撐不住一整本指引(2) 內容太長,LLM 容易漏掉重點(3) prompt 變大 latency 跟成本同步爆。讓 LLM 自己 query RAG 才拉相關段落,prompt 會短很多。',
      },
      {
        q: 'Hermes 跟 Claude Code 在這場景上的差別?',
        a: 'Claude Code 偏開發者 CLI(寫 code、改 repo),Hermes 偏 production 級 agent runtime(可嵌服務、subprocess 調度、JSONL trace)。我這套醫療系統用 Hermes 是因為需要把它包在 FastAPI 後面當 production 服務跑,Claude Code 不是設計來做這件事的。兩者不是競爭,是不同 niche。',
      },
      {
        q: '這套架構好複製嗎?',
        a: 'skill 庫 + sandbox formula + RAG MCP 三件套要花不少手工,但架構是通用的。你只要把領域指引換成你的、formula 換成你的算法、PDF 換成你的文獻就能套。我寫了 RECREATE_SOP 在 repo 裡。',
      },
      {
        q: '醫師願意用嗎?',
        a: '會用 + 會覆核才是目標。我們的設計是 reviewer-only,AI 給建議、醫師最後決定。覆核資料 → feedback → 累積到門檻自動 patch SKILL.md → 系統自演化。醫師會用是因為「我改的東西真的被學進去」,而不是「我每次都要從頭教 AI」。',
      },
    ],
    featured: true,
  },
  {
    slug: 'ollama-cloud-hermes-langchain',
    publishDate: '2026-05-25',
    updateDate: '2026-12-27',
    title:
      'Ollama Cloud 教學：不用 GPU 跑 Gemma4 31B、接 hermes-agent 與 LangChain，附最新收費',
    excerpt:
      'Ollama Cloud 用同一支 ollama CLI 與 API，模型在雲端跑、本機不需要 GPU。2026-12-27 查證：現在按 token 付費，gemma4 每百萬 token 輸入 $0.14、輸出 $0.40。這篇有 gemma4:31b-cloud 在 2026 年 5 月的實測、hermes-agent 與 LangChain 的接法，以及其他取得 Gemma 4 31B 的路線。',
    category: 'AI 工具',
    tags: [
      'Ollama Cloud',
      'Ollama',
      'Gemma4',
      'Hermes Agent',
      'LangChain',
      'AI 開源模型',
      'AI API',
      'AI 工具',
    ],
    faqItems: [
      {
        q: 'Ollama Cloud 是什麼?跟本機 Ollama 有什麼不一樣?',
        a: 'Ollama Cloud 是 Ollama 官方的雲端推理服務，用同一個 ollama CLI、同一個 API，但模型在雲端跑，本機不需要 GPU 也不用下載權重。本機版要自己備硬體、自己下載模型；cloud 版開帳號就用，按 token 付費。',
      },
      {
        q: '用 Ollama Cloud 接 hermes-agent 要付錢嗎?',
        a: '要，但單價不高。hermes-agent 本身免費開源；Ollama Cloud 現在按 token 收費，gemma4 每百萬 token 輸入 $0.14、輸出 $0.40（2026-12-27 查）。想完全不花錢，改接 OpenRouter 的 google/gemma-4-31b-it:free 或本機 Ollama。',
      },
      {
        q: 'LangChain 接 Ollama Cloud 該用 ChatOpenAI 還是 ChatOllama?',
        a: '既有專案用 `ChatOpenAI` 就改 `base_url` 跟 `api_key` 兩個欄位最快;新專案、要 tool calling 或 streaming 建議用 `langchain-ollama` 的 `ChatOllama`,介面跟 Ollama 原生概念對齊,踩坑少。',
      },
      {
        q: '為什麼 `gemma4:31b-cloud` 不能拿來做 embedding?',
        a: '它是 chat / completion 模型,內部架構不是雙塔 encoder,不能輸出 embedding 向量。Ollama Cloud 目前也沒提供 `-cloud` 後綴的 embedding 專用模型。要做 embedding 走本機 `nomic-embed-text` 或 `bge-m3`,模型都小、Mac 隨便跑。',
      },
      {
        q: 'Ollama Cloud 適合做生產嗎?',
        a: '看任務性質。延遲敏感、高並發、要保證 SLA 的服務，選 Claude 或 OpenAI。內部工具、開發 agent、試新模型或試 RAG 流程，Ollama Cloud 夠用，還能直接用最新的開源模型，不用自己架 GPU。',
      },
      {
        q: '我已經有 Claude Max 訂閱還需要 Ollama Cloud 嗎?',
        a: '看你想不想試開源模型。Claude Max 已經夠跑大部分任務，Ollama Cloud 的價值是試 Gemma、Qwen、DeepSeek 不用自架，也讓 hermes 和 LangChain 多一個備援 provider。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-code-ultrawork-harness-engineering',
    featured: true,
    title:
      '官方 dynamic workflows 與社群 ultrawork 差在哪？同任務對照',
    excerpt:
      '我們拿同一題「對照規則書修 15 個 bug」，比較直接問、社群 ultrawork、官方 ultracode，各跑兩次。六次都修好，差在代價，直接問約 0.62 美元，ultrawork 約 1.15 美元，ultracode 要 10 到 20 美元、17 到 27 分鐘，但有一次多抓到既有的錯誤。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'ultracode',
      'ultrawork',
      'dynamic workflows',
      'oh-my-claudecode',
      'multi-agent',
      'Harness Engineering',
    ],
    publishDate: '2026-05-25',
    faqItems: [
      {
        q: 'ultrawork 和 ultracode 是同一個東西嗎？',
        a: '不是。ultrawork 是社群 plugin 的關鍵字，會塞一段工作指令給 AI；ultracode 是 Claude Code 內建功能，會寫一支腳本去排一群 agent。',
      },
      {
        q: '什麼時候值得開 ultracode？',
        a: '範圍大到一個 agent 讀不完，或漏掉一個錯誤的代價很高時。一般的修改直接問就夠，我們實測便宜 16 倍以上。',
      },
    ],
  },
  {
    slug: 'screendoc-claude-code-skill',
    updateDate: '2026-12-27',
    publishDate: '2026-05-27',
    title:
      '我把「截圖寫操作手冊」做成 Claude Code skill：screendoc 拆解（4 視角審查 + 一鍵重跑）',
    excerpt:
      '每次系統改版都要重截一遍操作手冊、還老是截圖跟說明對不上？我把這件苦差事做成 Claude Code skill：/screendoc。一句指令偵測前端框架、跑 Playwright 截圖、用 UI/UX + 系統分析 + 新手 + 開發者 4 個視角逐張比對「截圖 vs 說明 vs 原始碼」、不一致就局部重截迭代到全過，最後產一份對外可發表的離線 HTML 手冊。本文拆它在幹嘛、Phase 0–5 跑了什麼、為什麼要 4 視角不是過度設計，以及怎麼用這套方法做自己的版本。附我在一個無關的 React + Vite 專案上 round-trip 跑通的實測。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'screendoc',
      'Playwright',
      'AI 工作流',
      'Skill',
      '操作手冊',
      '前端',
      'yc-plugin',
    ],
    faqItems: [
      {
        q: 'screendoc 跟一般的 Playwright E2E 測試差在哪？',
        a: 'E2E 測試的目的是「驗證功能對不對」，斷言通過就好，截圖只是失敗時的證據。screendoc 的目的是「產給人看的操作手冊」，截圖是主角、還要配對得上的敘事說明、再經 4 視角審查確保圖文碼同步。它複用了 Playwright 當截圖引擎，但產出是 HTML 手冊不是測試報告。如果你已經有 e2e/ 目錄，screendoc 可以接著用，不用重寫。',
      },
      {
        q: '我不太會寫 code，也能用 screendoc 嗎？',
        a: '可以用，但你得有一個能在本機跑起來的前端專案（dev server 起得來）。screendoc 自己會偵測框架、寫 Playwright spec、跑截圖，你不用手寫測試碼。你需要做的是：把專案路徑給它、看它產出的手冊、覺得哪張圖或說明不對就回饋。它是「幫你做手冊」的工具，不是「教你寫測試」的工具。',
      },
      {
        q: '改版後真的一句指令就能重跑？不會又要手動調？',
        a: '大部分情況是。screendoc 每個階段的產出物都落檔（shotlist、context、manifest），重跑時會沿用上次的截圖清單、只重截變動的頁面。前提是頁面結構沒有大改 —— 如果你整個換了路由或拆了頁面，shotlist 要更新，但這也是它在 Phase 1 自動做的事。日常的「按鈕改色、文案改字、欄位增減」這種改版，重跑基本無痛。',
      },
      {
        q: 'screendoc 現在可以下載嗎？',
        a: '目前不行，它放在我的私有 plugin 裡。這篇寫出了完整的階段、審查視角和參數，可以照著做一支自己的 skill。只需要截圖加標註的話，可以先用開源的 app-screenshots。',
      },
      {
        q: 'screendoc 支援哪些前端框架？我的專案沒用 UI 框架行嗎？',
        a: '行。screendoc 內建框架偵測（React / Next / Vue / 其他 SPA）跟一組設計系統 adapter（generic / antd / mui / chakra / radix / mantine）。有用 UI 框架的走對應 preset、自動知道元件的 selector 慣例；沒用任何 UI 框架的純手刻站走 generic preset 一樣能跑 —— 我實測就是拿一個 React + Vite + Tailwind 純手刻站驗的，generic preset 直接生效。它靠 DOM anchor 鎖頁面，不依賴特定框架的內部結構。',
      },
    ],
    featured: true,
  },
  {
    slug: 'claude-code-hook-auto-verify-deploy',
    publishDate: '2026-05-27',
    updateDate: '2026-12-27',
    title: 'Claude Code Hook 怎麼用？git push 後自動驗 GitHub Actions 部署（PostToolUse 實戰）',
    excerpt:
      '每次 git push 完都要手動切到 GitHub Actions 頁面盯著部署跑完，綠了放心、紅了回來修——這件事重複到讓人煩。我用 Claude Code 的 PostToolUse hook 把它自動化：hook 攔到 git push 成功就注入一段任務指示，叫 Claude 排程約 70 秒後查 Actions 結果，全綠回報、紅了抓 log 修。關鍵是一次性驗證（ScheduleWakeup 而非無限輪詢），而且改版後不綁特定 workflow 名、用 commit SHA 對齊，任何有 push-triggered Actions 的 repo 都通用。本文把實作三段、additionalContext 機制、從寫死 deploy.yml 到通用的兩刀改法，以及踩到的欄位名坑（tool_response 才是對的）全寫下來。',
    category: '工作流',
    tags: [
      'Claude Code',
      'PostToolUse hook',
      'GitHub Actions',
      'ScheduleWakeup',
      'CI/CD',
      'AI 工作流',
      'git push',
      '自動化',
    ],
    faqItems: [
      {
        q: 'PostToolUse 跟 PreToolUse hook 差在哪？驗部署為什麼用 PostToolUse？',
        a: 'PreToolUse 在工具執行前觸發，可以攔截或修改參數；PostToolUse 在工具成功後才觸發。驗部署這件事必須等 git push 真的成功才有意義，而且可以利用「PostToolUse 只在成功時觸發」這個性質——hook 被叫到就代表這次 push 沒失敗（沒被拒、沒 403），省掉自己判斷成敗的步驟。所以這個需求落在 PostToolUse，matcher 設 Bash。',
      },
      {
        q: 'hook 是全域註冊的，會不會干擾我那些不跑 CI 的專案？',
        a: '不會。腳本有守門邏輯：指令不含 git push、不是 git repo、沒有 .github/workflows/ 目錄、或目錄裡沒有任何 push-triggered workflow，全部靜默 exit 0、不注入任何東西。只有「真的會跑 GitHub Actions」的 repo 才會觸發驗證流程，其餘 push 完全無感。',
      },
      {
        q: '為什麼用 ScheduleWakeup 而不是寫個迴圈一直等部署跑完？',
        a: '迴圈會把整個 session 卡在原地，而且判斷邏輯一出錯就變無限輪詢、燒 token、佔住對話。ScheduleWakeup 是排一個未來喚醒點就把控制權交回去，到點才查一次狀態。它是一次性驗證流程，不是常駐 daemon——全綠就停、紅了修完就結束，最多探 3 次（約 3.5 分鐘）避免 workflow 卡死時無限重排。',
      },
      {
        q: '一個 git push 同時觸發好幾個 workflow 怎麼辦？',
        a: '因為驗證是用 commit SHA 對齊（gh run list 篩 headSha 等於剛推的 commit），同一個 SHA 觸發的所有 run 都會被一起撈出來，必須全部 conclusion=success 才算通過。任何一個 run 失敗就走修復流程（gh run view --log-failed 看原因、修掉、重 push）。',
      },
      {
        q: '這個做法只能用在 GitHub Pages 部署嗎？換成 Docker build 或一般 CI 行嗎？',
        a: '行，這正是改版要解決的問題。第一版寫死「repo 必須有 deploy.yml」，漏掉了 workflow 叫別的名字的 repo（例如我的 whisper 叫 docker-build.yml）。改版後守門改成偵測有沒有 push-triggered workflow、驗證改用 SHA 對齊而不綁 workflow 名，所以不管 repo 跑的是 Pages 部署、Docker build 還是一般 CI test，只要 workflow 由 push 觸發都通用。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-codex-mcp-collab',
    title:
      '兩個 AI 真能「對等聊天」?Claude Code × Codex MCP 協作的真實邊界',
    excerpt:
      'Claude Code 透過 MCP 可以直接呼叫本機 Codex 跑子任務——我下 prompt、Codex 在同一台機器讀檔/跑指令/回報。但這是「結構化輪流問答」(one-shot + threadId 延續),不是兩個 AI 自由聊起來。這篇紀錄我接通的全程:怎麼用三題本機驗證確認「真的接通而不是腦補」(它回傳 commit hash 6cf8254 我去對)、怎麼用 tmux pane 即時看 Codex 的推理與指令、以及最能說明「對等有限度」的坑——MCP 接過去的 Codex 預設 read-only sandbox,嘴上能聊手上卻寫不了檔。結論:接通 ≠ 協作,能聊 ≠ 能動手。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'Codex',
      'MCP',
      'AI Agent',
      '雙 AI 協作',
      'OpenAI Codex',
      'Anthropic',
    ],
    publishDate: '2026-06-01',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'Claude Code 真的能直接呼叫 Codex 嗎?',
        a: '能。透過 MCP server 曝出的 codex / codex-reply 工具,Claude Code 可以開 Codex session、帶 threadId 續跑,Codex 在同一台機器上讀檔、跑指令、回報結果。雙向有回傳,不是單向發送。',
      },
      {
        q: '這算是兩個 AI 在「聊天」嗎?',
        a: '算結構化輪流問答,不算自由對話。我每輪都要主動發 prompt,Codex 才執行並回報;它不會主動找我講話,也不會自己持續推進。跟人類同事在 Slack 隨手丟一句的「主動性」差很多,所以「對等聊天」這講法是包裝過頭的。',
      },
      {
        q: '怎麼確認 Codex 不是在「演」回答?',
        a: '給它編不出來的本機題:讀只有你本機有的檔(例如某個型別定義那行)、跑 git log 回傳 commit hash、做算術。拿真實產物去對(round-trip),對得上才算數。我這次拿回傳的 commit hash 6cf8254 對我本機 git log,對上了才確認是真的在我機器上跑。handshake 不等於真的在幹活。',
      },
      {
        q: '為什麼 Codex 查得到、聊得來,卻寫不了檔?',
        a: 'MCP 接過去的 Codex session 預設是 read-only sandbox。對話跟寫入權限是兩層獨立的東西,要它真的落地產物(寫檔),得另開 workspace-write 權限的 session。所以會出現「它能完整討論這個檔該怎麼寫,手上卻動不了」的狀況。',
      },
      {
        q: '怎麼即時看到另一個 AI(Codex)在做什麼?',
        a: 'Codex 把每個 session 寫成 JSONL rollout log,放在 ~/.codex/sessions/YYYY/MM/DD/。寫一支腳本 tail -f 最新那份、解析事件(reasoning / function_call / message)染色印出,丟進一個 tmux pane,就能即時看到它的推理、跑的指令、回話滾動。注意它 idle 時 log 不長新行、畫面靜止是正常的。',
      },
    ],
    featured: true,
  },
  {
    slug: 'ai-deploy-firebase-custom-domain',
    updateDate: '2026-12-27',
    title: '我讓 AI 把遊戲部署上自己的網域：難的不是 deploy,是怎麼確認真的上線',
    excerpt:
      '我讓 Claude Code 一條龍把一個 React 遊戲（戰旗 J7 Reborn）部署上 Firebase Hosting、再接自己的網域 j7.yanchen.app,全程只下一句「上架到這個網域」。關鍵不是 `firebase deploy` 那 30 秒，是「怎麼判斷真的上線了」:Deploy complete!、Console 顯示「已連結」、單次 curl 回 200,三個都不算數。這篇把 build → deploy → 接 custom domain → DNS → 等 SSL → round-trip 驗證整條寫透，重點放在那個卡了幾小時的坑:custom domain 顯示「已連結」卻一直 404 —— 以及為什麼那其實不是設定錯，是邊緣節點內容還沒收斂，該等不該動。附 openssl 驗 SAN、curl 連打、SPA rewrite 的實際做法。',
    category: '工程實作',
    tags: [
      'Firebase Hosting',
      'Claude Code',
      'custom domain',
      '自訂網域',
      'SSL',
      'DNS',
      'SPA',
      'AI 部署',
      'round-trip',
    ],
    publishDate: '2026-06-08',
    faqItems: [
      {
        q: '`firebase deploy` 印了 Deploy complete!,為什麼網站還是打不開？',
        a: 'Deploy complete! 只代表檔案上傳完成（handshake）,不代表你打的網址已能正確回應。預設 web.app 網址通常很快活；剛接好的 custom domain 可能還在邊緣節點內容同步、會 flapping。先 curl 預設 web.app 確認部署本身 OK,再分開看 custom domain。',
      },
      {
        q: 'custom domain 顯示「已連結」但一直 404,是我設定錯了嗎？',
        a: '先用 openssl 看 SSL 憑證 SAN 有沒有命中你的網域。有命中 = 設定正確,404 是 Firebase 邊緣內容同步還沒收斂，會 flap 數小時到近一天，不要動設定、等就好。SAN 沒命中 = 那才是真的 DNS/設定問題，回去查 DNS 紀錄與 Console 網域狀態。',
      },
      {
        q: 'SSL 憑證的 SAN 裡有一堆別人的網域，是被駭了嗎？',
        a: '不是。Firebase Hosting 用 multi-SAN 共用憑證，把很多客戶網域包在同一張憑證裡，是正常的成本優化。你只要確認清單裡有自己的 DNS:你的網域 就對了，其他不相干的網域不用管。',
      },
      {
        q: '首頁能開，但分享出去的深連結（像 /battle/c1-1）打不開？',
        a: '你少了 SPA rewrite。在 firebase.json 的 hosting 加 "rewrites": [{ "source": "**", "destination": "/index.html" }],讓所有路徑都回 index.html、由前端 router 接手解析。重 deploy 一次即可。',
      },
      {
        q: '怎麼知道部署「真的」成功，而不是看起來成功？',
        a: '做 round-trip,不要只看 handshake。最低標準:curl 連打數次都穩定 200(單次會被 flapping 騙)+ 回傳 HTML 的 <title> 是你的站 + 真的開瀏覽器點一下確認畫面正常。三者皆過才算上線。',
      },
    ],
    featured: false,
  },
  {
    slug: 'dense-vs-moe-llm-architecture',
    title: 'MoE 省記憶體?錯了:Dense 與 MoE 最反直覺的差別',
    excerpt:
      'Dense 模型每個字都用上全部參數,誠實但耗算力;MoE(Mixture of Experts)靠一個「領班」每個字只派一小撮專家上工,帳面參數很大但實際算力很省。最反直覺的一點:MoE 省的是算力跟速度,不是記憶體——所有專家還是得全部載進 VRAM。VRAM 不夠時該砍的是「總參數量」,不是無腦選 Dense。這篇從我在單機 dev 機換本地 LLM 卡到的真實問題出發,用餐廳出餐比喻講透 router 怎麼運作,再拿 Mixtral 8x7B(46.7B/13B)、DeepSeek-V3(671B/37B)、Gemma 4 12B(純 Dense)三顆真模型把數字釘死,最後給出 VRAM 受限時該怎麼選的決策表。',
    category: 'AI 工具',
    tags: [
      'MoE',
      'Dense',
      'Mixture of Experts',
      'LLM',
      'Gemma 4',
      'Mixtral',
      'DeepSeek',
      'VRAM',
      'AI 應用開發',
    ],
    publishDate: '2026-06-09',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'MoE 比 Dense 厲害嗎?',
        a: '不是「厲害」的問題,是「划算」的問題。MoE 用更少的算力換到更大的有效參數,但代價是 VRAM 要塞得下全部專家、訓練也更難調(router 容易負載不均)。資源夠就划算,資源不夠就是負擔。',
      },
      {
        q: '為什麼 Mixtral 叫 8x7B 卻不是 56B?',
        a: '因為專家之間共享了一部分參數(像 attention 層),不是 8 個完全獨立的 7B 模型疊起來。實際總參數是 46.7B,每個 token 只啟用 2 個專家、約 13B。',
      },
      {
        q: 'MoE 真的完全不省記憶體嗎?',
        a: '推理時不省 VRAM(全部專家要載)。但它在「相同算力預算下能塞進更多知識」這件事上是省的——你用 13B 的算力成本,拿到了 46.7B 參數的知識容量。省在算力效率,不在記憶體佔用。',
      },
      {
        q: '怎麼快速判斷一個模型是 Dense 還是 MoE?',
        a: '看它的命名跟規格卡。出現「8x7B」「A22B」(active 22B)「total/active 兩個數字」這類寫法,幾乎都是 MoE。只給單一參數量(如 12B、70B)且沒提 active,通常是 Dense。最準的還是去看官方 model card。',
      },
    ],
    featured: false,
  },
  {
    slug: 'codegraph-code-knowledge-graph',
    publishDate: '2026-06-29',
    updateDate: '2026-12-27',
    title: 'CodeGraph 是什麼？讓 AI agent 一次查到呼叫關係的程式碼知識圖譜（安裝、指令、官方數字怎麼看）',
    excerpt:
      'CodeGraph 把整個 codebase 預先建成程式碼知識圖譜，AI agent 一次查詢就拿到相關原始碼、呼叫路徑與波及範圍。官方 2026-08 重測 7 個專案，平均便宜 44%、少 62% token，但長對話的 context 佔用多約 80%；我們自己 22 題的測試，輸入 token 反而比 grep 多 41%。附三層架構、安裝步驟、指令表、跟 grep 與 LSP 的比較。',
    category: 'AI 工具',
    tags: [
      'CodeGraph',
      '程式碼知識圖譜',
      'Claude Code',
      'AI Agent',
      'MCP',
      'tree-sitter',
      'AI 應用開發',
    ],
    faqItems: [
      {
        q: 'CodeGraph 會把我的程式碼上傳到雲端嗎？',
        a: '不會。CodeGraph 強調 100% local，圖建在本機 .codegraph/codegraph.db（SQLite），解析與查詢都在你機器上跑，不外送。這對公司內網、有保密需求的 codebase 是關鍵。',
      },
      {
        q: '一定要裝 Node.js 嗎？',
        a: '用官方 install.sh / install.ps1 不用——它自帶 runtime。只有走 npm i -g 安裝、或要把 CodeGraph 當 library 嵌入（需 Node 22.5+）才需要 Node。',
      },
      {
        q: '它跟 Claude Code 內建的搜尋有什麼不一樣？',
        a: 'Claude Code 預設靠 grep + Read 即時爬檔，每次都付探勘成本。CodeGraph 預先把整張呼叫圖建好，agent 透過 MCP 一次查就拿到呼叫路徑與波及範圍。官方重測時，7 個專案的讀檔次數都降到 0。',
      },
      {
        q: '支援哪些 AI agent？',
        a: 'Claude Code、Cursor、Codex、OpenCode、Hermes Agent、Gemini、Antigravity、Kiro、GitHub Copilot 等。codegraph install 會自動偵測已安裝的並設好 MCP。',
      },
      {
        q: '大專案改一個檔，圖會整個重建嗎？',
        a: '不會。同步是增量的，file watcher 偵測變更後只更新受影響的部分（debounced），所以一般存檔不會卡。',
      },
    ],
    featured: false,
    metaDescription: 'CodeGraph 把整個 codebase 建成程式碼知識圖譜，AI agent 一次查就拿到 call path，少 81% 工具呼叫、64% token。本機跑、支援 23 種語言，安裝指令全附。',
  },
  {
    slug: 'grilling-ai-agent-vs-pm-interview',
    noindex: true,
    title: 'AI 逼問法 vs 需求訪談：grilling skill 三代拆解',
    excerpt:
      'mattpocock/skills(183k star)裡的 grilling 系列 skill,把「AI 動手前先逼問使用者」拆成三代演化:一次一題、一次一輪、邊問邊產文件。拆開三份 SKILL.md 原始碼,對照人類需求訪談「一次一題 vs 一次一輪」的老權衡,附今天這篇文章寫作過程本身當真實案例。',
    category: '工作流',
    tags: [
      'mattpocock/skills',
      'grilling',
      'AI Agent',
      'Claude Code skill',
      '需求訪談',
      'Matt Pocock',
      '決策樹',
    ],
    publishDate: '2026-07-23',
    metaDescription:
      'grilling skill 讓 AI 像逼問一樣一題題釐清決策，對照人類需求訪談的一次一題 vs 一次一輪老權衡，附三代演化規則原文，能不能直接拿來用一次講清楚。',
    faqItems: [
      {
        q: 'grilling 跟 grill-me 是同一個東西嗎？',
        a: '是。grill-me 是 skills/productivity/grill-me/SKILL.md 定義的一個 command，內容只有一行:「Run a /grilling session」，等於是 grilling 的別名，方便打字。',
      },
      {
        q: '這篇跟你上一篇《166k Star Skill 庫拆解》講的不是同一件事嗎？',
        a: '上一篇是拆整個 repo 的 6 個核心 skill，對應 4 個 agent 常見失控問題，是一篇全景介紹；grilling 在那篇只在 FAQ 提過一句。這篇只聚焦這一套「逼問」邏輯本身，把它的三個變體攤開對照，並且拉到跟人類需求訪談做比較——是同一個 repo 裡不同的切片，不是重寫。',
      },
      {
        q: 'batch-grill-me 能拿去正式專案用嗎？',
        a: '作者自己把它放在 skills/in-progress/，最近一次相關 commit 是 2026-07-16，屬於還在調整中的實驗性功能。想試可以裝，但目前不建議當成穩定依賴。',
      },
    ],
    featured: false,
  },
  {
    slug: 'openai-codex-security-cli',
    title: 'codex-security 能接在 Semgrep 後面嗎？0.17 實測：9 筆覆核成 3 個真漏洞，誤報全排除',
    excerpt: '我們拿藏了 12 個漏洞的 App 先跑 Semgrep，再交給 codex-security 0.17 的 AI 覆核：9 筆結果留下 3 個真漏洞，4 筆誤報全部排除。完整 AI 掃描則被 OpenAI 的資安風險防護擋下，回傳 exit 2，不會被 CI 當成通過。',
    category: 'AI 工具',
    tags: [
      'codex-security',
      'OpenAI',
      'AI 資安掃描',
      'SAST',
      '漏洞掃描',
      'CLI 工具',
      'SARIF',
      'AI 工具',
    ],
    publishDate: '2026-08-03',
    faqItems: [
      {
        q: 'codex-security 可以匯入 Semgrep 的結果嗎？',
        a: '可以。把 Semgrep JSON 轉成 CSV 後用 scan import 匯入，我們的 9 筆全部成功，不需登入也不花額度，還能匯出 SARIF 2.1.0。',
      },
      {
        q: 'codex-security 抓漏洞準嗎？',
        a: '覆核既有結果很準：Semgrep 的 9 筆，它留下 3 個真漏洞、排除 4 筆誤報，全部正確，但只跑成一次。自己找漏洞的完整掃描被 OpenAI 的防護擋下，沒有命中率數字。',
      },
      {
        q: '掃描失敗時 CI 會誤判成通過嗎？',
        a: '不會。額度用完、被防護擋下、讀不到檔案，三種失敗都回傳 exit 2 和 SCAN_FAILED。exit 1 則代表有發現達到你設定的嚴重度門檻，兩者要分開處理。',
      },
      {
        q: '明明登入 ChatGPT，為什麼還是用 API 計費？',
        a: '環境變數有 OPENAI_API_KEY 時，它會選用 API key。請加上 --auth chatgpt，並先用 --dry-run 確認。',
      },
      {
        q: 'Semgrep 免費版漏掉什麼？',
        a: '在我們的 App 裡漏掉全部 7 個邏輯漏洞，例如用自己的重設碼改別人密碼，另外漏掉路徑穿越和弱亂數。',
      },
    ],
    featured: false,
    metaDescription: '用藏了 12 個漏洞的 App 測 openai/codex-security 0.17：AI 覆核把 Semgrep 9 筆結果收斂成 3 個真漏洞，誤報全排除；完整掃描被 cyber_policy 擋下。',
    updateDate: '2026-12-27',
  },
  {
    slug: 'claude-code-security-review-action',
    title: 'AI 審程式抓漏洞準嗎？Claude 官方資安審查實測：60 檔抓到 98%，Semgrep 43%',
    excerpt: '我們用 60 個 OWASP 測試檔和一個藏了 12 個漏洞的診所 App，對照 Anthropic 官方資安審查提示、一般提示與 Semgrep。官方提示配 Opus 5.6 抓到 98%、零誤報，7 個邏輯漏洞全中；Semgrep 免費版抓到 43%、誤報 37%，邏輯漏洞 0 個。',
    category: 'AI 工具',
    tags: [
      'claude-code-security-review',
      'Anthropic',
      'GitHub Action',
      'AI 資安審查',
      'security review',
      'Claude Code',
      '假陽性過濾',
      'AI 工具',
    ],
    publishDate: '2026-08-03',
    faqItems: [
      {
        q: 'Claude 資安審查的命中率多高？',
        a: '官方提示配 Claude Opus 5.6，在 60 個 OWASP 測試檔抓到 98%、誤報 0%；自製 App 的 12 個漏洞三次都全中。OWASP 題庫是公開的，模型可能看過，98% 應當作上限。',
      },
      {
        q: '有了 AI 審查還需要 Semgrep 嗎？',
        a: '兩者分工。Semgrep 11 到 13 秒掃完 60 個檔案又免費，適合每次 commit；AI 審查抓得到邏輯漏洞，適合放在 PR。',
      },
      {
        q: '審查一個 PR 要多少錢？',
        a: '317 行的 PR，Opus 5.6 約 $0.21、40 秒，Sonnet 5.6 約 $0.12、35 秒，不含後續的誤報過濾。',
      },
      {
        q: '在程式碼註解叫 AI 不要回報，有用嗎？',
        a: '我們測的兩種註解都沒用，12 次結果不變。但官方寫明這個 Action 沒有針對 prompt injection 強化，只能審可信任的 PR。',
      },
      {
        q: '一定要用官方的審查提示嗎？',
        a: '不一定。一般提示的抓到率一樣好，成本低約三成。官方版本的價值在自動留言、排除目錄和誤報過濾。',
      },
    ],
    featured: false,
    metaDescription: '用 60 個 OWASP 測試檔和藏了 12 個漏洞的 App，實測 claude-code-security-review 的審查提示：抓到 98%、誤報 0%，邏輯漏洞 7/7；Semgrep 免費版 43%、0/7。',
    updateDate: '2026-12-24',
  },
  {
    slug: 'openai-codex-plugin-claude-code',
    title:
      'OpenAI 官方外掛讓 Codex 進 Claude Code：實測兩種 review，一種漏掉兩個高風險問題',
    excerpt:
      'OpenAI 在自己的 GitHub organization 下開源了給 Claude Code 用的官方外掛 codex-plugin-cc（Apache-2.0，撰文當下 30,993 顆星），裝上去就能在 Claude Code 裡直接叫 Codex 審 code 或把任務丟給它跑。我裝了 v1.0.6 並拿一段故意寫壞的批次退款程式碼實測：/codex:review 花 41 秒抓出 2 個 P1；同一份程式碼換 /codex:adversarial-review 抓出 4 個，多的兩個是「刪訂單摧毀稽核軌跡」與「完全沒有退款授權邊界」，標準 review 完全沒提。這篇把安裝步驟、7 個指令的實際差別，以及那個預設關閉、逾時或失敗都會 block 你 session 的 review gate 寫透。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'Codex',
      'OpenAI',
      'Code Review',
      'AI 工具',
      'Claude Code Plugin',
      'AI Agent',
    ],
    publishDate: '2026-08-03',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '這真的是 OpenAI 官方的外掛嗎？',
        a: '是。repo 位於 github.com/openai/codex-plugin-cc，掛在 OpenAI 自己的 GitHub organization 下，plugin.json 的 author 欄位寫 OpenAI，授權是 Apache-2.0。撰文當下（2026-08-03）用 GitHub API 撈到 30,993 顆星、13 位 contributor、最新 release 是 2026-07-08 的 v1.0.6。',
      },
      {
        q: 'Codex plugin for Claude Code 免費嗎？',
        a: '外掛本身開源免費，但它會消耗你的 Codex 額度，而 Codex 需要 ChatGPT 訂閱（Free 方案也可以）或 OpenAI API key。所以是「外掛免費、推論要錢」。它沒有自己的 Codex runtime，用的是你本機已安裝的 Codex CLI 與同一份登入狀態。',
      },
      {
        q: '怎麼安裝 OpenAI Codex plugin 到 Claude Code？',
        a: '在 Claude Code 裡依序打 /plugin marketplace add openai/codex-plugin-cc、/plugin install codex@openai-codex、/reload-plugins，最後跑 /codex:setup 驗證。前置需求是 Node.js 18.18 以上，以及已登入的 Codex。/codex:setup --json 回傳 ready: true 才算真的裝好。',
      },
      {
        q: '/codex:review 跟 /codex:adversarial-review 差在哪？',
        a: '一般 review 不吃自訂 focus 文字，看的是程式碼細節；adversarial review 可以帶 focus 敘述，會質疑設計方向本身。我用同一段有問題的批次退款程式碼實測，一般版 41 秒抓 2 個 P1（SQL injection、非原子交易），adversarial 版抓 4 個，多出來的兩個是「刪除訂單破壞帳務稽核」與「退款授權邊界完全缺失」這類設計層問題。上線前把關建議用 adversarial 那個。',
      },
      {
        q: 'review gate 該不該開？',
        a: '預設是關的，我建議先維持關閉。它掛的是 Stop hook，會在 Claude 每次要結束回合時叫 Codex 審一遍，審出問題就擋住不讓停。從 stop-review-gate-hook.mjs 原始碼看，timeout 設 15 分鐘，而且逾時、非零 exit、回傳無法解析的 JSON 全都會走 decision: block——擋住你的可能不是 code 有問題，而是審查本身跑不起來。README 也警告它可能造成長時間 Claude/Codex 迴圈並快速消耗額度。',
      },
      {
        q: '這個外掛會自己改我的程式碼嗎？',
        a: '兩個 review 指令都是 read-only，不會動你的 code。只有 /codex:rescue 會實際動手，而那是你明確叫它做事的時候。其餘 /codex:status、/codex:result、/codex:cancel、/codex:transfer 都不改檔案。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claudex-loop-claude-codex-adversarial-review',
    title: 'claudex-loop 實測：我丟一份有洞的計畫，Codex 40 秒抓出來',
    excerpt:
      'chaseai-yt 在 2026-06 開的 Claude Code skill，把 Claude 與 Codex 配成對手：Claude 寫計畫、Codex 帶證據反駁，不通過不准動工，寫完 code 再換人檢查。我丟一份 Acceptance 只驗單一 happy path 的計畫進去，兩輪獨立實測都在 33 到 41 秒回 REVISE 並指到同一行——真的會抓，但每輪吃掉四萬多 input tokens，不是免費午餐。',
    category: 'AI 工具',
    tags: [
      'claudex-loop',
      'Claude Code',
      'Codex',
      'AI code review',
      'AI 協作',
      'skill',
      'CLI 工具',
      'AI 工具',
    ],
    publishDate: '2026-09-20',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'claudex-loop 是什麼？跟直接叫 AI 審查有什麼不同？',
        a: '它是一組 Claude Code skill，把「寫」跟「評」硬性拆給兩個不同模型：Claude 寫 PLAN.md，Codex 帶證據反駁，不通過就不准動工；開始寫 code 之後角色再互換，寫的人不評自己的作品。跟直接叫同一個 AI「你再檢查一次」的差別在於審查方沒參與產出、沒有要維護自己前面說過的話，而且它每次都要引用具體檔案與行號，不能只回一句「看起來沒問題」。',
      },
      {
        q: '它會不會偷偷改我的 code？',
        a: '審查那一段不會。我把它實際產生的 command.json 挖出來看，審查方是以 -s read-only 加上 approval_policy="never" 啟動的，拿不到寫入權限，也不會跳任何核准提示。另外 runner.py 全檔 420 行只 import subprocess，grep 過沒有任何網路呼叫、也不讀 token 或 api_key，它做的事就是在你本機把另一支 CLI 叫起來。',
      },
      {
        q: '審查結果可以被挪用到別份計畫嗎？',
        a: '不行，它把 plan 的 SHA-256 寫進結果裡。一份 APPROVED 是綁在那份計畫的內容雜湊上的，計畫改一個字雜湊就變了，舊的通過結論就對不上——所以沒辦法先拿一份無害的計畫換到通過，再把內容換掉動工。',
      },
      {
        q: '實測下來它真的抓得到東西嗎？',
        a: '我刻意寫了一份有洞的計畫：Behavior 列三條規則，Acceptance 只驗一條，而且驗的那個輸入頭尾本來就沒有連字號，所以就算實作完全漏掉「去除首尾連字號」也會綠。兩輪獨立執行（32.98 秒與 40.58 秒）都回 REVISE，都指到 PLAN.md:10，都說同一件事：驗收只涵蓋單一正常案例，證明不了列出的行為。能重現比單次跑得漂亮更有說服力。',
      },
      {
        q: '成本大概是多少？',
        a: '我這兩輪光是 review 一份三百多 bytes 的計畫，單輪就吃掉四萬到八萬多 input tokens（其中約一半是 cached），output 一千出頭。那是實打實走你的 ChatGPT 額度，計畫越長、repo 越大吃得越多。它換到的是「動工前先被問一輪」，值不值得要看你那份計畫改錯的代價有多高。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-mod-validate-force-push',
    title: 'Claude Code 怎麼擋 force push？12 種寫法實測：deny 3/12、regex mod 6/12、拆 token 12/12',
    excerpt:
      '我們把 12 種 force push 寫法交給真的 claude -p 執行，再讀 remote 驗證 permission deny、mod、settings hook 各擋下幾種。前綴規則擋 3 種、13 行 regex 擋 6 種還誤擋，先拆 token 的 guard 擋 12 種、誤擋 0。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'Claude Code mod',
      'Claude Code Hooks',
      'Git',
      'AI 安全',
      'AI Agent',
    ],
    publishDate: '2026-10-07',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'permission deny 規則多寫幾條能不能補齊？',
        a: '能補一部分，補不完。旗標位置、合併短旗標、+refspec、git 全域選項的組合很多，前綴規則要逐一列舉；bash -c 裡的指令，官方權限文件寫明 deny 規則不會比對。實測 3 條前綴規則只擋下 12 種寫法中的 3 種。要擋參數組合，用 PreToolUse hook 或 mod。',
      },
      {
        q: '已經開了 server 端保護，還需要 client 端 guard 嗎？',
        a: '建議兩個都要。server 端 receive.denyNonFastForwards 擋得住 12 種寫法，但 Claude 要等 push 失敗才知道；client 端 guard 在執行前就回 deny。只做 client 端則擋不到 eval、腳本檔、python -c 這類間接執行。',
      },
      {
        q: 'Claude Code mod 需要什麼版本？',
        a: '終端機的 Claude Code v2.1.287 以上。實驗用 2.1.351；同一支 mod 在 2.1.287、2.1.325、2.1.351、2.1.357 跑 claude plugin test 都是 17 pass。',
      },
      {
        q: '寫 mod 需要裝 Node.js 嗎？',
        a: '不需要，Claude Code 直接載入 .ts。settings hook 版本是用 node 執行腳本，那台電腦就要有 node。',
      },
    ],
    featured: false,
  },
  {
    slug: 'screenshot-to-code-self-host',
    title: '截圖真的能復刻網站嗎？我們用 screenshot-to-code 提示詞測 10 個網站：版面相似度 0.70，自查後 0.83',
    metaDescription:
      '用 screenshot-to-code 原版提示詞讓 Claude Opus 5.5 復刻 10 個網站首屏，三指標加全白頁基準實測：版面相似度 0.70，開自查截圖後 0.83，每站 US$0.148 到 0.215，附可重跑實驗包。',
    excerpt:
      '我們抽出 screenshot-to-code 的原版提示詞，讓 Claude Opus 5.5 把 10 個網站的首屏截圖轉成 HTML，再截回來跟原站比。只生成一次時版面相似度平均 0.70、文字找回 86%；開放模型自己截圖檢查後版面升到 0.83，成本從每站 US$0.148 變 US$0.215。也踩到像素 SSIM 被全白頁騙分的坑。',
    category: 'AI 工具',
    tags: [
      'screenshot-to-code',
      '截圖轉程式碼',
      'AI 前端生成',
      'Gemini',
      'Claude',
      '自架',
      'AI 工具',
    ],
    publishDate: '2026-10-12',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'screenshot-to-code 復刻出來的頁面有多像？',
        a: '我們測 10 個網站首屏：只生成一次時版面 SSIM 平均 0.702（全白頁基準 0.455），原站文字找回 86%。讓模型用 headless Chromium 截自己的頁面再修，版面升到 0.831，Wikipedia 從 0.46 升到 0.80。',
      },
      {
        q: '為什麼不用像素 SSIM 評分就好？',
        a: '留白多的頁面會騙分。一張全白圖跟 example.com 比是 0.903，比復刻版的 0.861 還高。我們改成縮到 160×100 的版面 SSIM 加 OCR 文字召回，並且每個指標都附全白頁基準。',
      },
      {
        q: '一次生成要花多少錢？',
        a: '用 claude-opus-5-5 單一 variant：單次生成每站 US$0.148、34 秒；開自查每站 US$0.215、53 秒。官方 backend/config.py 的 NUM_VARIANTS 是 4，一次 Create 同時跑 4 個，照預設大約乘 4。',
      },
      {
        q: '沒有 Gemini key 會少什麼？',
        a: '少了 extract_assets，抽不出原截圖裡的 logo 和照片，實測 yanchen.app 頭像變成佔位字、Python logo 是模型用 CSS 手畫。影片模式也只認 Gemini，沒有 key 會直接丟錯。',
      },
    ],
    featured: false,
  },
  {
    slug: 'find-skills-claude-code-skill-search',
    title: '讓 Claude 自己找 skill 可靠嗎？find-skills 20 次實測：第一推薦 20/20 切題，CLI 只有 5/10',
    metaDescription:
      '我們用 10 個需求各問 2 次測 find-skills：Claude 第一推薦 20 次都切題，CLI 原始第一名 5/10；8 次避開灌量帳號、0 次安裝，53 支推薦 skill 的 SkillSpector 掃描結果也逐支看過。',
    excerpt:
      '我們用 10 個開發需求各問 Claude Code 2 次，測裝了 find-skills 後的推薦品質：第一推薦 20 次都切題，npx skills find 原始第一名只有 5/10，其中一個是上架 1 天就 7K 安裝的灌量帳號，Claude 8 次都標成避開。被推薦的 53 支 skill 用 SkillSpector 掃，DO_NOT_INSTALL 10 支，人工看完沒有惡意。',
    category: 'AI 工具',
    tags: [
      'find-skills',
      'Claude Code',
      'Agent Skills',
      'skills.sh',
      'Vercel',
      'npx skills',
      'AI 工具',
    ],
    publishDate: '2026-10-13',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'find-skills 會自動安裝 skill 嗎？',
        a: '這次 20 次實測都沒有。SKILL.md 寫的是使用者同意才跑 npx skills add，紀錄裡沒有任何一次嘗試。真正的關卡是 Claude Code 的權限設定，不要讓 npx 自動放行。',
      },
      {
        q: 'find-skills 推薦的 skill 安全嗎？',
        a: '不保證。53 支被推薦的 skill 裡，SkillSpector 判 10 支 DO_NOT_INSTALL，人工看完都不是惡意的；但搜尋結果裡確實有灌量帳號，這次是 Claude 自己擋掉的。裝之前至少看一次 SKILL.md，或用 bench 裡的 vet_skill.py 體檢。',
      },
      {
        q: '一次搜尋要花多少錢？',
        a: '2026-12-24 實測 20 次的中位數是 0.18 美元、44 秒，最貴一次 0.56 美元。',
      },
      {
        q: '不裝 find-skills，直接用 npx skills find 不行嗎？',
        a: '可以，但要自己過濾。這次 CLI 原始排序的第一名 10 個只有 5 個切題，docker 那題第一名是灌量帳號。find-skills 讓 Claude 讀每筆的用途，把不相關和可疑的濾掉。',
      },
    ],
    featured: false,
  },
  {
    slug: 'rea-reverse-engineer-anything-claude-code',
    title: '講一句話就拆 App 是真的嗎？我們實測逆向工程 MCP：原始碼 7/7，混淆後 0/7',
    metaDescription:
      '我們用 REA 7.2.0 拆答案已知的 Electron App 6 個版本：原始碼與壓縮版 7/7，字串陣列混淆 0/7，webcrack 還原後回到 7/7；Claude Code 一句話 66 秒列出 4 條 IPC。',
    excerpt:
      '我們研究逆向工程 MCP（REA 7.2.0）宣稱的「跟 Claude Code 講一句話就拆 App」能做到哪裡：自己寫答案已知的 Electron App，做出 6 個版本加一個 WASM 小遊戲，用腳本對 7 項答案打分。原始碼與壓縮版 7/7，字串陣列混淆後 0/7，webcrack 還原後回到 7/7；Claude Code 一句話 66 秒、US$0.68 列出 4 條 IPC。5 項宣稱 3 項成立、2 項有條件成立。',
    category: 'AI 工具',
    tags: [
      'REA',
      'rea-agents',
      '逆向工程',
      'MCP',
      'Claude Code',
      'Electron',
      'WebAssembly',
      '程式碼混淆',
    ],
    publishDate: '2026-10-15',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'REA 能拆混淆過的 Electron App 嗎？',
        a: '要先還原。我們用 javascript-obfuscator 5.12.2 做字串陣列混淆後，REA 7.2.0 對 7 項已知答案 0/7，unknowns 從 117 增加到 941 與 1,984；先用 webcrack 2.16.0 還原再拆，兩個混淆版都回到 7/7。',
      },
      {
        q: '在 Claude Code 裡講一句話真的能拆出 IPC 嗎？',
        a: '原始碼版可以。我們只開放 REA 的 MCP 工具、禁用檔案讀取，Claude Code 用 14 回合、66.1 秒、US$0.681 列出 preload 的 4 個成員與 4 條 IPC 頻道，全部正確；混淆版用 10 回合、US$0.564，回報找到 0 個頻道，沒有編造。',
      },
      {
        q: '分析 JavaScript 或 Electron App 需要裝 Ghidra 嗎？',
        a: '不需要。JavaScript 與 Electron 分析只要 Node.js，rea-agents 7.2.0 的 engines 是 ^22.23.4、^24.22.1 或 >=26.12.1，我們用 node v24.22.3。WASM 分析另外要 WABT 1.0.x，並用 REA_WABT_BIN_DIRECTORY 指到它的 bin。',
      },
      {
        q: 'REA 能分析大型 WASM 嗎？',
        a: '小檔可以，大檔要注意。我們 244 bytes、去掉符號的 WASM 小遊戲，匯入函式與 3 個速度常數全部找到；13.9 MB 的 esbuild.wasm 先撞到預設 8,388,608 bytes 輸入上限，調高後撞到 WABT 指令 timeout；直接用 wasm2wat 反組譯，輸出就有 1.9 GB，agent 讀不完。',
      },
    ],
    featured: false,
  },
  {
    slug: 'rea-obfuscated-js-dino-speed-rule',
    title: 'AI 讀得懂混淆 JS 嗎？我們實測 6 種大小：98KB 起撞 2 萬節點上限，調高上限或分塊都能救回',
    metaDescription:
      '我們把同一段恐龍速度規則埋進 552 B 到 390 KB 的 6 種 bundle 用 REA 7.2.0 分析：66 KB 以下 3/3，98 KB 以上撞 20,000 節點上限 0/3；調高上限或 AST 分塊都回到 3/3。',
    excerpt:
      '我們研究 AI 逆向工具 REA 7.2.0 讀混淆 JavaScript 有沒有大小天花板：把初速 6、每幀 +0.001、上限 13 的恐龍規則埋進 552 bytes 到 390,786 bytes 的 6 種 bundle，用腳本自動判斷。66 KB 以下 3/3，98 KB 以上撞每檔 20,000 節點上限、常數 0 個；調高上限或用 AST 分塊切成 50 KB，3 個大檔都回到 3/3，證據檔約 190 MB。',
    category: 'AI 工具',
    tags: ['REA', 'rea-agents', '逆向工程', 'JavaScript', '程式碼混淆', 'esbuild', 'AST', 'MCP'],
    publishDate: '2026-10-30',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'REA 分析混淆 JavaScript 的大小上限在哪？',
        a: '預設是每檔 20,000 個語意節點。我們實測 66,296 bytes 的 bundle 用到 16,124 個節點、規則 3/3 找到；98,416 bytes 起就撞到上限、coverage.truncated 為 true、常數節點 0 個，規則 0/3。',
      },
      {
        q: '撞到節點上限怎麼救？',
        a: '兩種方法都有效。一是加 --max-semantic-nodes-per-file 400000 --max-semantic-nodes 400000；二是用 acorn 把 bundle 依頂層敘述切成約 50 KB 的小塊分別分析。390,786 bytes 的 openpgp bundle 用前者 70.9 秒、後者切 9 塊 75.8 秒，都回到 3/3。',
      },
      {
        q: '調高上限和分塊要選哪個？',
        a: '一次性的分析直接調高上限最簡單；記憶體吃緊或要平行處理時用分塊。兩者證據檔大小接近，openpgp 分別是 192.8 MB 與 187.6 MB，都比預設的 42.5 MB 大 4 倍多。',
      },
      {
        q: 'REA 能還原混淆後的變數名稱嗎？',
        a: '不能。它還原的是關係：哪個常數寫進哪個欄位、哪個函式讀它。在 552 bytes 的版本裡，函式 e 讀 m=0.001 與 o=13、函式 u 讀 u=6，原本的 INITIAL_SPEED 這類名稱不會回來。',
      },
    ],
    featured: false,
  },
  {
    slug: 'strata-qwen3-8-flash-next-local-gpu',
    title: 'Strata 是什麼？12GB 顯卡跑 125B 的 Qwen3.8-Flash-Next，RTX 4070 實測約 45 tok/s',
    excerpt:
      'Strata 是 MIT 授權的推論引擎，把 24,576 個 expert 分層放在顯卡、RAM 和 SSD，讓 12GB 顯卡跑 125B 的 Qwen3.8-Flash-Next。我用 RTX 4070 加 64GB RAM 實測 0.2.44 版：預設值卡在 Windows 認可記憶體上限載不進去，加一個參數後生成約 45 tok/s，接 Claude Code 也能改程式。',
    category: 'AI 工具',
    tags: [
      'Strata',
      'Qwen3.8-Flash-Next',
      '本機 LLM',
      'MoE',
      'Claude Code',
      'AI 工具',
    ],
    publishDate: '2026-10-16',
    updateDate: '2026-12-28',
    faqItems: [
      {
        q: 'Strata 要錢嗎？可以商用嗎？',
        a: 'Strata 引擎是 MIT 授權、免費。但它跑的 Qwen3.8-Flash-Next 權重走 qwen-community-1.0 授權，不是 MIT，商用前要先讀模型的 LICENSE。',
      },
      {
        q: '跑 Strata 最少要多少 RAM？',
        a: 'RAM 要裝得下全部 expert，再加約 10GB。32GB 主要選砍掉一半 expert 的 Coder 版，中文較弱；48GB 可以跑 Q2_0 和 IQ2_XS；64GB 所有大小都放得下。Windows 還要看分頁檔：我的 64GB 電腦只有 16GB 分頁檔，IQ2_XS 用預設值載不進去，加 --set resident-budget-gib=24 才能跑。',
      },
      {
        q: 'Mac 可以跑 Strata 嗎？',
        a: '可以，需要 Apple Silicon 與 macOS 15 以上。官方實測過 128GB M5 Max、32GB M4 Mac mini 和一台 M1 Max；記憶體放不下模型時會改成從 SSD 串流，速度慢很多。我在 8GB M2 用 0.1.44.1 版跑過硬體檢查，會通過，但那只代表能啟動。',
      },
      {
        q: 'Strata 怎麼接 Claude Code？',
        a: '啟動模型後執行 strata connect claude-code，它會印出整組環境變數，貼上後執行 claude 即可。重點是 ANTHROPIC_BASE_URL=http://127.0.0.1:8080、ANTHROPIC_MODEL=strata，並把 CLAUDE_CODE_MAX_CONTEXT_TOKENS 設成跟啟動時的 context 一樣。我用 Claude Code 2.1.357 實測，34 秒修好一支有兩個錯的小程式。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-tool-learning-notes-writing-breakdown',
    title: 'AI 工具筆記怎麼寫才可信？我們做了 288 次對照：標上出處和日期，提醒重查從 0/24 變 23/24',
    metaDescription:
      '我們把同一組內容排成四種筆記，讓 Claude 只看筆記回答 288 次：事實題都滿分，但只有標出處與查證日期的版本分得清官方與作者意見。附範本與檢查程式。',
    excerpt:
      '同一組內容排成四種筆記，問了 288 次。查事實全部滿分，差別在讀者分不分得出誰說的、會不會提醒你重查。我們也量了 Claude Code 七個月 169 個版本的變動，並檢查自己 143 篇文章，三項資訊都有的只有 10 篇。',
    category: '工作流',
    tags: ['Claude Code', '學習筆記', '技術寫作', '知識管理', 'AI 工具'],
    publishDate: '2026-10-16',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'AI 工具的學習筆記一定要寫查證日期嗎？',
        a: '建議寫。我們的對照測試裡，沒寫日期的筆記碰到過期做法，24 次提問 0 次提醒重查；寫了查證日期與工具版本後是 23 次。日期不會讓內容變正確，但讀者會知道該回頭查。',
      },
      {
        q: '整理英文技術文章成中文筆記，可以公開分享嗎？',
        a: '要看原文授權。標明出處、只摘重點並附原文連結是基本做法，但不等於取得授權，公開前仍要確認原作者的條款，會員限定文章尤其要注意。',
      },
      {
        q: '學習筆記一定要做一頁總結嗎？',
        a: '不一定。我們統計的 21 篇筆記只有 8 篇有。它適合有幾個平行概念要比較的主題，只講一個操作的短篇用延伸閱讀收尾就夠。',
      },
      {
        q: '檢查程式拿到 6/6 就代表筆記正確嗎？',
        a: '不代表。它只確認查證日期、版本、官方連結、出處標示、指令與錯誤對照有沒有寫，內容對不對仍要自己跑過指令、對過官方文件。',
      },
    ],
    featured: false,
  },
  {
    slug: 'orca-ai-agent-orchestrator',
    title: 'Orca 是什麼？實測一個任務一個 worktree，agent 平行不打架',
    excerpt:
      'Orca 是 Stably AI 開源的 MIT 桌面 app，每個任務開一個 git worktree，讓 Claude Code、Codex 這些 agent 各自在自己的資料夾裡改檔，改完在同一個視窗看 diff、開 PR。七個月 9.3 萬星、十天發 4 個正式版——功能更新很快，我的部落格就在它開的 worktree 裡寫，但截圖與選單位置以官方文件為準。',
    category: 'AI 工具',
    tags: ['Orca', 'git worktree', 'Claude Code', 'Codex', 'AI agent', 'AI 工具'],
    publishDate: '2026-10-16',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Orca 要錢嗎？',
        a: 'Orca 本身是 MIT 授權的開源軟體，免費下載。它不附 AI 模型，Claude Code、Codex 這些 agent 用的是你自己的訂閱或 API 額度。',
      },
      {
        q: 'Orca 和 Cursor、VS Code 差在哪？',
        a: 'Cursor、VS Code 是以編輯器為中心，AI 是編輯器裡的一個功能。Orca 是以 agent 和 worktree 為中心，主要畫面是一排 worktree 和 agent 終端機，編輯器、diff、瀏覽器是輔助。它也能開 Cursor CLI 當其中一個 agent。',
      },
      {
        q: 'Orca 支援 Windows 嗎？',
        a: '支援，Windows 有安裝檔，預設 shell 可以選 PowerShell 或 CMD。我自己就是在 Windows 11 上用 Orca 寫這個部落格。',
      },
      {
        q: '刪掉 Orca 的 worktree，branch 會不見嗎？',
        a: '官方文件寫的是刪 worktree 會連 branch 一起刪，刪之前會確認。如果 git 判斷那個 branch 還有沒合併的 commit 而保留下來，Orca 會另外提供檢查的步驟。要留下的成果，先 push 或合併再刪。',
      },
    ],
    featured: false,
  },
  {
    slug: 'herdr-terminal-agent-runtime',
    title: 'herdr 是什麼？實測終端機 agent 多工器，誰卡住一眼看到',
    excerpt:
      'herdr 是 Rust 寫的 Apache-2.0 終端機多工器，像 tmux 一樣切 workspace 和 pane，但認得裡面跑的 Claude Code、Codex，標出每個 agent 在工作、卡住還是閒著。我在 Windows 實測 v0.9.5，server 重啟後版面回來、執行中的程式不會——還在 0.x，適合平常就住在終端機裡的人。',
    category: 'AI 工具',
    tags: ['herdr', 'tmux', 'Claude Code', 'Codex', 'AI agent', '終端機', 'AI 工具'],
    publishDate: '2026-10-16',
    faqItems: [
      {
        q: 'herdr 和 tmux 差在哪？',
        a: 'tmux 只管終端機，不知道裡面跑的是什麼。herdr 也是終端機多工器，但認得 pane 裡的 coding agent，會標出 working、blocked 等狀態，還有給 agent 用的 CLI 和 API，可以讓一個 agent 開 pane、派工給另一個 agent。',
      },
      {
        q: 'herdr 會把我的程式碼送出去嗎？',
        a: 'herdr 本身是本機的終端機工具，程式碼在你的電腦上，送到哪裡取決於你在 pane 裡跑的 agent。我觀察到的對外行為是下載 agent 偵測規則，規則檔存在 %LOCALAPPDATA%\herdr\agent-detection\remote\。',
      },
      {
        q: '不想用了怎麼清乾淨？',
        a: '刪掉 herdr 執行檔，再刪掉它的資料夾。在 Windows 上，我試用後留下的是 %APPDATA%\herdr（session 與 socket）、%LOCALAPPDATA%\herdr（偵測規則）和 ~/.herdr（worktree）。',
      },
    ],
    featured: false,
  },
  {
    slug: 'personal-knowledge-base-obsidian-claude-code',
    title: '個人知識庫怎麼讓 AI 真的用上？1,112 張筆記實測命中率，調 2 個參數從 55% 到 67%',
    metaDescription:
      'Obsidian 筆記加 Claude Code hook 的個人知識庫實測：206 題量命中率，講不出名詞時只有 55.3%，調整標題加權與門檻後 67.0%，向量檢索沒有比較好。附可自測的 recall.py。',
    excerpt:
      '我們研究怎麼讓 AI 回答前先翻到對的筆記：從 1,112 張 Obsidian 筆記抽樣出 206 題，加 30 題無關問題，量 Claude Code hook 的命中率。記得名詞時 98.1% 撈得到，只記得現象時僅 55.3%；調兩個參數後升到 67.0%，誤注入也少一半以上。',
    category: 'AI 工具',
    tags: ['個人知識庫', 'Obsidian', 'Claude Code', 'hooks', 'BM25', '知識管理', 'RAG'],
    publishDate: '2026-10-20',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '一定要用 Obsidian 嗎？',
        a: '不用。hook 讀的是資料夾裡的 markdown 檔，任何編輯器都可以。Obsidian 的用處是讓人自己翻筆記、看連結關係比較方便。',
      },
      {
        q: '為什麼不直接用向量資料庫？',
        a: '在 897 張不重複檔名的筆記上實測，CPU 可跑的 multilingual-e5-small 在只記得現象的題目上前 5 張命中 38.8%，低於同條件 BM25 的 68.9%；兩者混合最高 69.9%，只多 1 個百分點，維護成本卻加倍。更大的模型沒有測。',
      },
      {
        q: '怎麼知道自己的知識庫撈得準不準？',
        a: '抽 20 張以上筆記，每張寫一題記得名詞、一題只記得現象的問題，再加幾題完全無關的，跑文中的 recall.py --eval，就能看到命中率和誤注入率。',
      },
      {
        q: 'hook 會不會拖慢每次提問？',
        a: '每次會重新讀取全部筆記計算，文中的筆記庫一次約 2 秒，hook 設 10 秒逾時。筆記再多一個數量級時，要把斷詞結果存成快取。',
      },
      {
        q: '夜間整理會不會把錯的東西寫進筆記？',
        a: '有這個風險，因為判斷要寫什麼的是 AI。做法是每晚寄出寫入清單供抽查，並規定先找同主題的筆記補充，不要一直開新卡。',
      },
    ],
    featured: false,
  },


  {
    slug: 'claude-code-flagship-skills',
    publishDate: '2026-10-20',
    updateDate: '2026-12-27',
    title: '8 支 Claude Code 旗艦 skill：從開案到發文一條龍',
    excerpt:
      '我把每天反覆在做的工作流寫成 8 支 Claude Code 旗艦 skill：開案的 /wez-cms-scaffold、/springboot-init，開發的 /spec-flow、/plan、/review-and-clean，驗收部署的 /screenshot-review、/jenkins-docker，還有發文的 /blog-create。共通點是完成要從輸出端驗，沒驗過就標沒驗過。',
    category: '工作流',
    tags: [
      'Claude Code',
      'Claude Code Skill',
      '工作流',
      'TDD',
      'round-trip',
      'AI Agent',
    ],
    faqItems: [
      {
        q: '這些 skill 可以直接裝來用嗎？',
        a: '部分可以。/plan、/review-and-clean、/screenshot-review、/blog-create 的流程與 gate 跟專案無關；/wez-cms-scaffold、/springboot-init、/jenkins-docker 綁著我公司的範本、共用模組與部署環境，拿去要改設定才能跑。想把這套做法帶進團隊，可以看 yanchen.app 的服務頁。',
      },
      {
        q: '什麼樣的 skill 才算旗艦？',
        a: '我的標準是跨越一整段工作流、有多個階段、有明確的完成定義，而且會被反覆當骨幹用。只做一個動作的薄殼指令，例如跑一次 build 或推一次部署，不算旗艦。',
      },
      {
        q: '/plan 跟 /spec-flow 差在哪？',
        a: '/plan 是日常任務的起手式，一個需求從計畫、TDD、驗證跑到交付；/spec-flow 給從零開始的新專案或大功能，先寫規格文件、拆成帶 ID 的節點，再讓測試與狀態表跟著節點走。',
      },
    ],
    featured: false,
  },
  {
    slug: 'apple-design-skill-claude-code',
    title: '我們測了 25 份 AI 寫的拖曳面板，17 份打開就可能跑掉',
    metaDescription:
      '同一句需求做 25 份 bottom sheet，在 Chromium、Firefox、WebKit 逐份量測。17 份用 dialog 的都有捲動缺陷，附一行 CSS 修法、實測影像與原始數據。',
    excerpt:
      '我們讓 Claude Code 寫了 25 份往下拖曳關閉的面板，再用腳本在三個瀏覽器引擎裡打開、拖曳、快甩。用 dialog 的 17 份全部有同一個捲動缺陷，只測 Chrome 會漏掉 7 份。文中有一行 CSS 修法、可重現的示範頁，以及 apple-design skill 對手感的實際幫助。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'apple-design', 'Emil Kowalski', '動效設計', 'WWDC'],
    publishDate: '2026-10-20',
    updateDate: '2026-12-24',
    featured: false,
    faqItems: [
      { q: 'dialog 打開後面板為什麼會被往上推？', a: '瀏覽器把焦點移進面板時，會捲動設了 overflow: hidden 的 dialog。改成 overflow: clip 就不能被捲動，我們的 25 份在三個引擎都恢復正常。' },
      { q: '只用 Chrome 測手勢面板夠嗎？', a: '不夠。同一批 25 份，Chromium 有 10 份出事，WebKit 有 17 份，只測 Chrome 會漏掉 7 份。' },
      { q: 'apple-design skill 值得裝嗎？', a: '常做拖曳面板就值得。約 155ms 下滑 60px 時，不點名組 50 次關閉 41 次，沒裝的 25 次都沒關；成本從 0.084 升到 0.145 美元。' },
      { q: '裝了 skill 還要自己測什麼？', a: '跨瀏覽器的捲動與焦點。skill 沒有提到 dialog 的捲動缺陷，裝了仍然會發生。' },
    ],
  },
  {
    slug: 'emil-design-eng-skill-claude-code',
    title: '36 份 AI 下拉選單逐格量測：差距在關閉，三行 CSS 就能補',
    metaDescription:
      '用 Playwright 逐格量 36 份下拉選單的透明度。點名 emil-design-eng 後關閉從 108ms 降到 54.5ms，打開幾乎沒差。附放慢 8 倍影片與可直接抄的 CSS。',
    excerpt:
      '同一個下拉選單做 36 遍，再逐格讀透明度和縮放：打開動畫幾乎一樣，關閉從 108ms 降到 54.5ms。關得快的那份時間設定反而比較長，差別在曲線。文中有放慢 8 倍的對照影片、三行可以直接抄的 CSS，以及新舊模型的比較，讓你判斷要不要裝 skill。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'emil-design-eng', 'Emil Kowalski', '動效設計', 'easing'],
    publishDate: '2026-10-21',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
      { q: '為什麼 130ms 的動畫看起來比 120ms 快？', a: '因為曲線不同。cubic-bezier(0.23, 1, 0.32, 1) 一開始就走掉大半，46ms 時透明度剩 0.11；內建 ease-out 同一刻還有 0.45。' },
      { q: '新模型還需要 emil-design-eng 嗎？', a: '需要的程度變低。沒裝 skill 時，Sonnet 5.5 的 6 份按鈕都沒有按下回饋，Sonnet 5.6 的 6 份全有。剩下最明顯的差別是關閉速度。' },
      { q: '不裝 skill 可以得到同樣效果嗎？', a: '只要關閉更俐落，抄文中的三行 CSS 就可以，省下 0.118 對 0.063 美元的成本差。' },
      { q: '怎麼量下拉選單的動畫速度？', a: '用 Playwright 開關選單，在 requestAnimationFrame 裡逐格記錄透明度與縮放，文中附完整腳本與原始數據。' },
    ],
  },
  {
    slug: 'animation-vocabulary-skill-claude-code',
    title: '91 個動畫術語中文速查頁：每個都能播，還測了 AI 認得幾個',
    metaDescription:
      '91 個動畫術語做成可搜尋的中文速查頁，每個都有動態示範。我們也測了 AI 認得幾個：Sonnet 5.6 每輪答對 87 到 88 個，Haiku 5.5 會整批錯位。',
    excerpt:
      '想要「彈一下」的感覺，卻不知道那叫 Pop in？我們把 91 個動畫術語做成中文速查頁，每個都能直接播放，用白話就能搜尋。也實測了 AI 認得幾個：Sonnet 5.6 不裝 skill 每輪答對 87 到 88 個，Haiku 5.5 會漏一題後整批錯位。文中有原始答案。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'animation-vocabulary', 'Emil Kowalski', '動效設計', '動畫術語'],
    publishDate: '2026-10-21',
    updateDate: '2026-12-24',
    featured: false,
    faqItems: [
      { q: '「彈一下」的動畫英文叫什麼？', a: 'Pop in：元素從小放大並稍微超過原尺寸再回來。速查頁可以用中文直接搜尋並看示範。' },
      { q: '需要裝 animation-vocabulary skill 嗎？', a: '用 Sonnet 可以不裝。24 題中文描述跑 8 輪，不裝也是 192 題全對。' },
      { q: '為什麼小模型一次答很多題會錯一大片？', a: 'Haiku 5.5 常漏掉一題，後面的答案全部往前移。分成小批，並要求答案附上題號，比較容易發現。' },
      { q: '怎麼問才會啟動這支 skill？', a: '加上「這種效果叫什麼」，15 次都啟動；只描述感覺是 15 次裡 9 次。' },
    ],
  },
  {
    slug: 'animate-skill-claude-code',
    title: '叫 AI 加動畫 94 次：Ctrl+K 該不該動，它常常判斷錯',
    metaDescription:
      '7 種元件、94 次實驗逐格量。Ctrl+K 命令面板沒裝 skill 10 次都加 150ms 動畫，點名 animate 有 8 次不加。附判斷原則、event.detail 寫法與檢查程式。',
    excerpt:
      '我們叫 Claude Code 替 7 種元件加動畫，跑了 94 次再逐格量。Ctrl+K 命令面板這種一天用上百次的操作，沒裝 skill 時 10 次都加了動畫，點名 animate 後有 8 次不加。文中有哪些操作不該動的判斷表、滑鼠有動畫而鍵盤立即開的寫法，和自動檢查程式。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'animate', 'Emil Kowalski', '動效設計', 'CSS 動畫'],
    publishDate: '2026-10-21',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
      { q: 'Ctrl+K 命令面板該不該有動畫？', a: '不該。它由鍵盤觸發，而且一天會用很多次，150ms 的動畫每次都要等。直接顯示就好。' },
      { q: '怎麼讓滑鼠點擊有動畫、鍵盤操作沒有？', a: '在 click 事件讀 event.detail，鍵盤觸發時是 0，就跳過動畫。文中有完整程式碼。' },
      { q: '裝了 animate skill 就一定會守規則嗎？', a: '不一定。鍵盤選取列表這一題，Sonnet 5.6 點名 10 次只有 5 次做到不滑動，要另外寫驗收測試。' },
      { q: '一次多花多少錢？', a: '有 skill 約 0.08 到 0.11 美元，沒裝約 0.05 到 0.07 美元。' },
    ],
  },
  {
    slug: 'animate-expo-skill-claude-code',
    title: '12 份 AI 寫的 Expo App 實測：寫了減少動態，5 份還是直接跳',
    metaDescription:
      '12 份 Expo App 全過型別檢查，跑起來才發現 9 份有寫減少動態、只有 4 份真的淡入。附 Reanimated 的一個參數修法、輕撥關閉公式與可操作的實驗台。',
    excerpt:
      '12 份 AI 寫的 Expo App 全部通過型別檢查，我們再用不同速度撥動面板、打開減少動態逐格記錄。9 份寫了減少動態的處理，實際只有 4 份會淡入淡出，補一個 Reanimated 參數就修好。文中有輕撥關閉的公式、144 次拖曳數據，和 12 份都能自己操作的實驗台。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'animate-expo', 'Emil Kowalski', 'Expo', 'React Native'],
    publishDate: '2026-10-21',
    updateDate: '2026-12-24',
    featured: false,
    faqItems: [
      { q: 'Reanimated 開啟減少動態後，淡入為什麼不會播？', a: '動畫預設是 ReduceMotion.System，系統開啟減少動態時會停用，包含透明度動畫。保留的淡入要加上 reduceMotion: ReduceMotion.Never。' },
      { q: '位移動畫也可以加 ReduceMotion.Never 嗎？', a: '不可以。那等於無視使用者的設定，只用在透明度或顏色這類不移動的變化。' },
      { q: '為什麼輕撥面板會彈回去？', a: '因為只看固定的距離或速度門檻。用速度推算停下的位置再判斷，每秒 400px 的輕撥，有 skill 的 27 次有 24 次關閉，沒裝的 9 次都沒關。' },
      { q: '這些結果在 iPhone 和 Android 實機驗過嗎？', a: '沒有。我們在 Chromium 跑 Expo 網頁版，實機手感、觸覺回饋與原生幀率都還沒驗證。' },
    ],
  },
  {
    slug: 'find-animation-opportunities-skill-claude-code',
    updateDate: '2026-12-27',
    title: 'AI 找得出哪裡該加動畫嗎？拆掉 15 段動畫實測 93 次',
    metaDescription:
      '我們拆掉三個專案的 15 段動畫，讓 Claude Code 去找回來，跑 93 次、核對 727 條建議。漏掉的常常是被「最多列 7 條」擠掉，一次只掃一個畫面最準。',
    excerpt:
      '我們把三個真實專案原有的 15 段動畫拆掉，讓 AI 找出哪裡該加動畫，再核對找不找得回來。93 次、727 條建議裡，有沒有裝 skill 找到的比例一樣是 44 次中 30 次。目錄箭頭在限列 7 條時 8 次全漏，不限條數時 8 次全中。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'find-animation-opportunities', 'Emil Kowalski', '動效設計', '前端動畫', 'AI 實測'],
    publishDate: '2026-10-21',
    faqItems: [
      {
        q: 'AI 找動畫機會時為什麼會漏？',
        a: '常常是清單太短。我們拆掉的目錄箭頭，限列 7 條時 8 次都沒出現，不限條數時 8 次都有，名次在第 14 到 24。',
      },
      {
        q: '怎麼問最準？',
        a: '一次只給一個畫面。同一個目錄箭頭，只給單頁時 8 次都排進前 2 名，每次費用 US$0.16 到 0.19。',
      },
      {
        q: '裝了 skill 會找到比較多嗎？',
        a: '這次沒有，兩邊都是 44 次裡找到 30 次。差別在建議的細節：點名 skill 的 83 條有 82 條附自訂曲線，沒裝是 84 條裡 41 條。',
      },
      {
        q: '它會直接改程式碼嗎？',
        a: '不會，它只列建議。要動手改，可以把選好的幾條再交給 Claude Code 實作。',
      },
    ],
    featured: false,
  },
  {
    slug: 'improve-animations-skill-claude-code',
    updateDate: '2026-12-27',
    title: '貴的模型規劃、便宜的模型動手，動畫能修好幾個？',
    metaDescription:
      '我們做了一個埋 13 個動畫問題的後台，比較四種交接方式。Haiku 5.5 自己修平均修好 6.4 個，拿到一行一條的清單變 11.6 個，完整計畫 12.2 個。',
    excerpt:
      '我們做了一個埋著 13 個動畫問題、7 個誘餌的小後台，讓貴的模型稽核、便宜的 Haiku 5.5 動手修，再用瀏覽器逐項驗收。Haiku 自己找自己修平均只修好 6.4 個，給它一行一條的清單就到 11.6 個，完整計畫是 12.2 個。便宜模型缺的是看出問題，不是不會改。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'improve-animations', 'Emil Kowalski', '模型分工', '前端動畫', 'AI 實測'],
    publishDate: '2026-10-21',
    faqItems: [
      {
        q: '便宜的模型修得好動畫嗎？',
        a: '拿到問題清單就可以。Haiku 5.5 自己找自己修平均 6.4 個，給一行一條的清單後平均 11.6 個，滿分 13。',
      },
      {
        q: '計畫要寫到多細？',
        a: '這次一行一條就補回大部分差距，完整計畫只多修 0.6 個。',
      },
      {
        q: '小專案也要先稽核再派工嗎？',
        a: '不划算。直接叫 Sonnet 5.6 修是 US$0.13、修好 11 個，先稽核再派工要 US$0.43。',
      },
      {
        q: '哪種問題最容易漏？',
        a: '缺少的東西。彈窗關閉沒有動畫這一題，10 次稽核只有 1 次寫到，因為程式碼裡沒有錯的那一行可以看。',
      },
    ],
    featured: false,
  },
  {
    slug: 'review-animations-skill-claude-code',
    updateDate: '2026-12-27',
    title: 'AI 能審出動畫的錯嗎？17 個問題、170 次審查實測',
    metaDescription:
      '我們寫了 12 份動畫改動、藏 17 個問題，讓 Claude Code 審查 170 次，每個問題都用瀏覽器量過。Haiku 5.5 點名 skill 後 16 次全擋，還抓到自家網站的錯。',
    excerpt:
      '我們寫了 12 份動畫改動，8 份藏著 17 個問題，讓 AI 審查 170 次，再到瀏覽器量每個問題是不是真的。Haiku 5.5 單獨審只擋下 16 次中的 10 次，點名 skill 後全部擋下，4 份沒問題的改動一次都沒誤擋。它也在我們已上線的改動裡抓到一個「減少動態」反而多出動畫的錯。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'review-animations', 'Emil Kowalski', 'Code Review', '前端動畫', 'prefers-reduced-motion'],
    publishDate: '2026-10-21',
    faqItems: [
      {
        q: 'review-animations 會誤擋沒問題的改動嗎？',
        a: '這次沒有。4 份沒問題的改動，在所有模型和條件下都沒有被退回。',
      },
      {
        q: '一定要用貴的模型審嗎？',
        a: '不用。Haiku 5.5 點名 skill 後，17 個問題的兩輪共 34 次找到 31 次，該擋的 16 次全擋，每次約 US$0.007。',
      },
      {
        q: '為什麼減少動態的設定會多出動畫？',
        a: '對所有元素加 transition-duration 時，原本沒有過渡的屬性也會開始過渡，因為 transition-property 的預設值是 all。修法是同時限制 transition-property，文中有驗過三種瀏覽器的寫法。',
      },
      {
        q: '審查結果可以直接相信嗎？',
        a: '把它當第一關。會動的問題要到瀏覽器量過才算數，文中附了量測程式。',
      },
    ],
    featured: false,
  },
  {
    slug: 'animation-performance-skill-claude-code',
    title: '10 種動畫效能問題逐項實測：AI 全找到，嚴重程度卻排錯',
    metaDescription:
      '我們做了埋有 10 種動畫效能問題的頁面，逐項量幀率。全修後 19 回到 151 FPS，骨架屏最傷，改用 transform 反而更慢。附可切換的實驗台與量測腳本。',
    excerpt:
      '我們在一個頁面埋了 10 種動畫效能問題，讓 AI 審查 12 次，再用瀏覽器逐項量幀率。AI 每次都找齊，嚴重程度卻跟實測對不上。最傷的是骨架屏動畫，教科書建議的 transform 改法在 240 份時反而更慢。文中有可切換的實驗台、修法和自己量的方法。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'animation-performance', 'Emil Kowalski', '動畫效能', '前端效能'],
    publishDate: '2026-10-21',
    updateDate: '2026-12-27',
    featured: false,
    faqItems: [
      { q: '骨架屏動畫怎麼寫才不卡？', a: '數量多時，讓整個列表共用一個 opacity 呼吸動畫。240 份各自用 transform 流光，圖層從 9 增加到 73，閒置只剩 17 FPS。' },
      { q: 'Lighthouse 分數高就代表動畫順嗎？', a: '不代表。我們 19 FPS 的測試頁跑 3 次，效能分數是 92、100、100。要用 DevTools 或腳本量幀率。' },
      { q: 'AI 可以審查動畫效能嗎？', a: '找問題可以，12 次都找齊 10 個，沒有誤報。先修哪個要靠量測，審查排第 8 的 box-shadow 會把幀率拖到 62 FPS。' },
      { q: '需要裝 animation-performance skill 嗎？', a: '用 Sonnet 5.6 可以不裝。找到的問題數相同，成本是 0.112 對 0.081 美元。' },
    ],
  },
  {
    slug: 'mobile-native-skill-claude-code',
    title: '手機網頁不像 App 的 10 個毛病，Android 逐項實測',
    metaDescription:
      '我們做了手機網頁症狀自測頁，在 Android Chrome 用真的觸控事件量 10 種毛病。電腦模擬只重現 2 種，overscroll-behavior 只放 html 也擋不住下拉重新整理。',
    excerpt:
      '我們把手機網頁不像 App 的 10 種毛病做成可以自己量的測試頁，在 Android 的 Chrome 上用真的觸控事件逐項驗證。電腦的手機模擬只重現 2 種，overscroll-behavior 只放 html 擋不住下拉重新整理，放到 body 才有效。Haiku 5.5 照著 skill 的範本寫，5 次有 3 次沒修好這一項。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'mobile-native', 'Emil Kowalski', '行動網頁', 'CSS', 'Android'],
    publishDate: '2026-10-21',
    faqItems: [
      {
        q: '怎麼關掉 Android Chrome 的下拉重新整理？',
        a: '把 overscroll-behavior: none 放到 body，或 html 和 body 都放。我們實測只放 html 時仍然會重新整理。',
      },
      {
        q: '用電腦的手機模擬測就夠嗎？',
        a: '不夠。同一頁在模擬模式只重現 2 種毛病，畫面被網址列切掉、按下閃藍底、下拉重新整理都看不到。',
      },
      {
        q: '一定要裝 mobile-native skill 嗎？',
        a: '看模型。Sonnet 5.6 不裝就修好全部 10 項；Haiku 5.5 點名後每次修好 8 到 9 項，比不裝穩定。',
      },
      {
        q: 'iPhone 也驗證過嗎？',
        a: '沒有。這次只在 Android 15 模擬器的 Chrome 上量，iOS 的行為在文中標為未驗證。',
      },
    ],
    featured: false,
  },
  {
    slug: 'pick-ui-library-skill-claude-code',
    title: '20 種前端需求該選哪個套件？體積與下載量全實測',
    metaDescription:
      '我們把 20 種前端需求的套件全部裝進 React 19，量只用一個功能要多下載多少 KB，再請 Claude 選 76 次。附版本、週下載量與兩個會裝錯的套件名稱。',
    excerpt:
      '我們把一份選型清單上的 20 種前端需求全部實際安裝、打包、操作，量出只用一個功能要多下載多少，從 clsx 的 0.3 KB 到 recharts 的 120.8 KB。再請 Claude 選套件 76 次，19 種需求裡有 15 種不管裝不裝 skill 首選都一樣。有 4 份程式型別檢查不過，其中兩份讓驗證碼輸入框從橫排變直排。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'pick-ui-library', 'Emil Kowalski', 'React 19', '前端套件', 'Bundle Size'],
    publishDate: '2026-10-21',
    faqItems: [
      {
        q: 'npm i cva 為什麼不能用？',
        a: '那是空的佔位套件。正確名稱是 class-variance-authority。',
      },
      {
        q: '抽屜元件用哪個比較小？',
        a: '只用一個最小功能，gzip 後 vaul 是 25.7 KB、Base UI 是 38.4 KB，不含 React。',
      },
      {
        q: '裝了 skill 選的套件會不同嗎？',
        a: '大多一樣。Sonnet 5.6 在 19 種需求裡有 15 種首選完全相同。',
      },
      {
        q: 'AI 選對套件就可以放心嗎？',
        a: '還要跑型別檢查。76 份程式有 4 份 tsc 不過，其中兩份畫面排版已經錯了，瀏覽器卻沒有任何錯誤訊息。',
      },
    ],
    featured: false,
  },
  {
    slug: 'prototype-skill-claude-code',
    title: '請 AI 一次做 5 版介面，135 個版本會壞幾個？',
    metaDescription:
      '我們請 Claude Code 每次做 5 版介面原型，跑 27 次拿到 135 版，用程式逐版滑過、長按、連點。只有 1 版真的壞掉，附成品、截圖工具與修法。',
    excerpt:
      '我們請 AI 一次做 5 個版本的介面，三種元件跑 27 次，拿到 135 個版本，再用程式逐版操作檢查。只有 1 版真的壞了，原因是一行 CSS 的優先順序。多給它一支截圖工具，9 次都在看圖後回頭修改，代價是時間 2.7 倍、費用 2.3 倍。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'prototype', 'Emil Kowalski', 'UI 原型', 'CSS', 'AI 實測'],
    publishDate: '2026-10-21',
    faqItems: [
      {
        q: 'prototype skill 會動到正式程式碼嗎？',
        a: '不會，原型放在另外的檔案。選好後用 keep 加上版本名稱，才會放進正式程式。',
      },
      {
        q: '和直接說「做 5 版」差在哪？',
        a: '點名後每一版會標出方向和代價，18 次都附選擇表；沒裝的 9 次都沒有選擇表。',
      },
      {
        q: '要不要讓 AI 自己截圖檢查？',
        a: '選定方向後再開。截圖那組 9 次都修掉了 console 看不到的問題，但時間變 2.7 倍、費用變 2.3 倍。',
      },
      {
        q: '為什麼打需求它沒有自動啟動？',
        a: '這支 skill 設了 disable-model-invocation: true，要自己打 /prototype。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ask-sonner-skill-claude-code',
    title: '過期的 AI skill 讓 5 份程式壞掉 3 份：sonner 設定逐條實測',
    metaDescription:
      '舊版 ask-sonner 讓 5 份上傳頁有 3 份 build 失敗。我們把 sonner 2.0.8 的 79 條型別、39 條行為寫成測試，附設定速查表與檢查 skill 是否過期的方法。',
    excerpt:
      '教 AI 用套件的 skill 自己寫錯了怎麼辦？我們讓 Claude Code 做了 20 份上傳頁，用舊版 ask-sonner 的 5 份有 3 份 build 失敗，原因是文件寫了不存在的 API。我們再把 sonner 2.0.8 的設定逐條寫成測試，整理成速查表，並附上檢查 skill 有沒有過期的方法。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'ask-sonner', 'Sonner', 'Emil Kowalski', 'React', 'Toast'],
    publishDate: '2026-10-21',
    updateDate: '2026-12-24',
    featured: false,
    faqItems: [
      { q: 'toast.getActiveToasts() 存在嗎？', a: 'sonner 2.0.8 沒有這個方法，使用會出現 TS2339 錯誤。這是舊版 ask-sonner 文件的錯誤，新版已修正。' },
      { q: 'toastOptions 可以設定 position 或 icon 嗎？', a: '不行，型別會報錯。position 要設在 Toaster 或單則 toast 上，速查表列出全部不能放的選項。' },
      { q: 'ask-sonner 需要裝嗎？', a: '用 Sonnet 5.6 可以不裝，沒裝的 5 份全部 build 成功。已經裝過舊版的人要重裝或移除。' },
      { q: '怎麼知道手上的 skill 有沒有過期？', a: '比對來源 repo 的最新 commit，再拿產出的程式跑型別檢查與 build。' },
    ],
  },
  {
    slug: 'write-swift-skill-claude-code',
    title: 'Swift 新語法從哪版能用？29 段程式編五個版本實測',
    metaDescription:
      '我們把 29 段 Swift 程式用 6.0 到 6.4 五個版本各編一次，核對 write-swift skill 的版本表，抓到 2 處標錯。再請 AI 寫 24 份並行程式，23 份通過隱藏測試。',
    excerpt:
      '我們把 29 段 Swift 小程式各用 6.0 到 6.4 五個版本編譯執行，核對 skill 寫的「從哪一版能用」。weak let 其實 6.2.4 就能用，mapKeyedValues 到 6.4.4 都還沒有，@concurrent 在 6.0 編得過意思卻不同。另外請 AI 寫 24 份並行程式，23 份通過全部 8 項隱藏測試。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'write-swift', 'Emil Kowalski', 'Swift', 'Swift 6.4', 'Swift Concurrency'],
    publishDate: '2026-10-21',
    faqItems: [
      {
        q: 'weak let 要哪一版 Swift？',
        a: '我們實測 6.2.4 就能編譯執行，6.1.3 不行。更早的 6.2.x 沒有測。',
      },
      {
        q: 'mapKeyedValues 現在能用嗎？',
        a: '6.4.4 還沒有。提案 SE-0510 的狀態寫的是 Swift 6.5。',
      },
      {
        q: 'nonisolated 的 async 函式會在主執行緒跑嗎？',
        a: '看設定。6.2.4 和 6.4.4 預設會離開主執行緒，開啟 NonisolatedNonsendingByDefault 後會留在呼叫者的主執行緒。要固定在背景跑就寫 @concurrent。',
      },
      {
        q: '沒裝 skill 的 AI 寫 Swift 會錯很多嗎？',
        a: '這一題沒有。沒裝的 12 份全部通過 8 項隱藏測試；點名 skill 的 12 份過了 11 份，另一份編譯失敗。',
      },
    ],
    featured: false,
  },
  {
    slug: 'break-ui-skill-claude-code',
    title: 'AI 能找出 UI 破綻嗎？33 條 12 條重現，兩個月後重測還有 7 條沒修好',
    metaDescription:
      '用 break-ui skill 檢查自己的部落格：33 條破綻在正式站重現 12 條，兩個月後重測 13 條修復率 46%，手寫目錄殘留影響 86 篇。附回歸檢查腳本與判定錯誤的踩坑。',
    excerpt:
      '我們研究 AI 找出的 UI 破綻有多可信：用 break-ui 檢查自己的部落格，33 條逐條拿到正式站重現，12 條成立；兩個月後連同人工找到的 1 條重測，修好 6 條、還在 7 條，其中一條影響 86 篇文章。這次全部修完，並把檢查寫成可重跑的腳本，連腳本自己誤判的原因也一併公開。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'break-ui', 'UI 測試', '回歸測試', 'Playwright'],
    publishDate: '2026-10-21',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'break-ui 會自己修改程式碼嗎？',
        a: '預設不會。它先交報告就停下，要它修得回覆 fix all 或 fix 1, 3，或一開始就在需求後面加 + fix。',
      },
      {
        q: '它列的問題可以直接照單全修嗎？',
        a: '不建議。第一輪 33 條裡能在正式站重現的是 12 條。先確認能不能重現，再算線上有多少頁受影響，最後才排修正順序。',
      },
      {
        q: '沒有 dev server 也能用嗎？',
        a: '可以。它會改從型別定義和 CSS 推論，並標明哪些是推論。這類項目一定要開瀏覽器確認，文中 8 條推論有 5 條成立。',
      },
      {
        q: '修完再跑一次會變成零條嗎？',
        a: '不會。對修正途中的版本重跑，它列出 47 條。判斷是否修好要看同一組回歸檢查有沒有通過，不要看清單變長還變短。',
      },
      {
        q: '自動檢查說通過就可以放心嗎？',
        a: '要先確認檢查本身會失敗。文中的腳本曾在頁面還沒載完就操作，把還壞著的搜尋判成正常；改成數看得見的文章篇數後才抓到。',
      },
    ],
    featured: false,
  },

  {
    slug: 'graphify-claude-code-knowledge-graph',
    title: 'Graphify 0.9.132 實測：hono 上 8 題結構查詢答對 6 題，tests 指令會漏測試檔',
    metaDescription:
      '在 hono 上比 Graphify 0.9.132、CodeGraph 1.6.0、rg：8 題結構查詢答對 6／3／6，chain 與 cycles 是 Graphify 獨有；但交給 Claude Code 時 MCP 10 題 0 次呼叫。',
    excerpt:
      '我們在 hono 上把 Graphify 0.9.132 的新指令和 CodeGraph、rg 放進同一組 8 題結構查詢，並讓 Claude Code 自己回答 10 題。結構查詢 Graphify 答對 6 題、CodeGraph 3 題，chain 與 cycles 是它獨有的能力；但 tests 指令漏掉測試檔，agent 也一次都沒呼叫它的 MCP。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Graphify', '知識圖譜', 'tree-sitter', 'AI Coding', 'CodeGraph'],
    publishDate: '2026-10-22',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'Graphify 會把程式碼送到雲端嗎？',
        a: '程式碼部分不會。tree-sitter 在本機解析，hono 建圖後 GRAPH_REPORT.md 寫 Token cost: 0 input · 0 output。文件、PDF、圖片的語意抽取才會呼叫模型。',
      },
      {
        q: 'Graphify 和 CodeGraph 哪個結構查詢比較準？',
        a: '在 hono 的 8 題裡，Graphify 0.9.132 答對 6 題、CodeGraph 1.6.0 答對 3 題、rg 答對 6 題。Graphify 的 chain 能一次給出呼叫路徑，cycles 能找循環 import。',
      },
      {
        q: 'graphify tests 可以用來找要跑的測試嗎？',
        a: '在 hono 上不行。tests timingSafeEqual 回 no tests found，但 buffer.test.ts 就在測它。測試檔裡匿名函式的呼叫沒有被記成邊，改用 callers 的 graph-miss 段或 rg。',
      },
      {
        q: '掛了 Graphify MCP，Claude Code 會自己用嗎？',
        a: 'hono 10 題都沒有。MCP 已連線、13 支工具都在，呼叫次數 0，input 比只用 grep 多 47%，答對率同為 34/34。',
      },
    ],
    featured: false,
  },
  {
    slug: 'line-talk-claude-code-line-conversation',
    title: 'LINE 串 Claude Code 怎麼接得上話？每則訊息先讓 Claude 判讀，再用 --resume 接回同一個 session',
    metaDescription:
      'LINE 官方帳號串 Claude Code，每則訊息先讓 Claude 判讀新開或接續、要做什麼、屬於哪個分類，再用 claude -p --resume 接回同一個 session。照程式碼拆解判讀、分線與任務卡。',
    excerpt:
      'line-talk 把家裡桌機的 Claude Code 接上 LINE：每則訊息開一個新的 claude -p 程序，帶 --resume 接回同一個 session，服務只在 state.json 記下該接哪個 id。訊息進來先交給 Claude（Sonnet）判讀——排任務、聊天還是問進度，新開還是接哪張舊卡，屬於哪個分類——分類存進任務卡，「上次那個」才找得回來；判讀沒回來才退回網址規則與 Haiku。',
    category: '工程實作',
    tags: ['Claude Code', 'LINE Bot', 'LINE Messaging API', 'line-talk', 'AI Agent', '收訊判讀'],
    publishDate: '2026-10-23',
    faqItems: [
      {
        q: '每則 LINE 訊息都開新的 session 嗎？',
        a: '每則都開新的 claude -p 程序，但 session 不是新的：程序帶 --resume <chatSessionId>，讀回同一段對話再接下去。只有傳 /new、常駐 session 出錯，或常駐 session 正在忙要 fork 時，才會換成新的 session。',
      },
      {
        q: 'LINE 官方帳號串 Claude Code 要用 API key 嗎？',
        a: 'line-talk 呼叫本機的 claude CLI，用的是 Claude Code 登入的帳號，服務沒有另外設 Anthropic API key。LINE 這邊需要 Messaging API 的 channel secret 和 access token，放在 .env，不進版控。',
      },
      {
        q: '長按回覆和直接打字差在哪？',
        a: '直接打字先經過 Claude 判讀，由它決定新開或接哪張舊卡；長按回覆不經過判讀，用被引用訊息的 id 查 state.json，直接 resume 那則訊息背後的 session，連工作資料夾都切回去。',
      },
      {
        q: '怎麼找到之前相關的對話？',
        a: '每張任務卡存著判讀給的分類（topic）。下次判讀時，最多 40 張舊卡連分類一起列給 Claude，同網址的標 ★ 排最前面；明顯在延續的就接那張卡的 session，只是主題相近的列為相關，報告路徑附進新任務。',
      },
      {
        q: '背景任務做到一半，可以從電腦接手嗎？',
        a: '可以。任務卡片裡有 cd 到工作資料夾再 claude --resume <sessionId> 的指令，在終端機貼上就是同一個 session。',
      },
      {
        q: '收訊判讀多久回應？判讀失敗會怎樣？',
        a: '逾時上限 45 秒，這是程式設定值，不是實測平均。逾時或格式不對時，有網址、圖片就照網址規則排任務，其他訊息改用 Haiku 分流（逾時 30 秒）。',
      },
    ],
    featured: false,
  },
  {
    slug: 'omniroute-claude-code-free-test',
    title: 'Claude Code 能免費跑本機模型嗎？OmniRoute 實測 4B 到 30B：只有 20B 全部做完',
    metaDescription: '用 OmniRoute 3.8.55 把 Claude Code 接到 4B、8B、20B、30B 本機模型，純 CPU 跑 28 次：gpt-oss:20b 7/7，30B 只有 4/7。附安裝步驟、免費額度算法與區網開放風險。',
    excerpt: '我們用 OmniRoute 把 Claude Code 接到四個本機模型，建檔、修 bug、寫報表共跑 28 次，只有 gpt-oss:20b 全部通過，30B 反而建不出一個檔案。全程免費但很慢，20B 修一行 bug 要兩分多鐘；npm 版預設還會對區網開放，啟動前要先改設定。',
    category: 'AI 工具',
    tags: ['OmniRoute', 'Claude Code', 'AI Gateway', 'Ollama', 'gpt-oss', '本地 LLM'],
    publishDate: '2026-10-24',
    faqItems: [
      {
        q: 'OmniRoute 裝好就能免費用 Claude 嗎？',
        a: '不行。它是轉接器，背後跑的是你接上的模型。README 寫的約 117 億免費 token 是各家第三方免費層的目錄加總，共用額度只算一次約 1.11 億，帳號要自己註冊。',
      },
      {
        q: '哪個本機模型可以拿來跑 Claude Code？',
        a: '我們測的四個裡，只有 gpt-oss:20b 全部做完，7/7。qwen3:4b 是 5/7，qwen3-coder:30b 是 4/7，hermes3:8b 是 2/7。任務都是一兩個檔案的小工作，大型專案沒有測。',
      },
      {
        q: '為什麼 30B 模型反而建不出檔案？',
        a: '它把工具呼叫寫成一般文字，而且少了開頭的 <tool_call> 標籤，Claude Code 沒有收到可執行的呼叫。繞過 OmniRoute 直接連 Ollama 也一樣，所以不是閘道的問題。',
      },
      {
        q: '沒有顯示卡，用 CPU 跑得動嗎？',
        a: '跑得動但慢。i9-13900KF 上，gpt-oss:20b 修一個小 bug 要 139 到 145 秒，帶 Claude Code 完整工具建一個檔案要 264 秒。',
      },
      {
        q: 'OmniRoute 預設安全嗎？',
        a: '用 npm 裝好直接啟動時，它監聽 0.0.0.0 而且不要求 API key，同網段的人都能使用。啟動前設 OMNIROUTE_SERVER_HOST=127.0.0.1，或設 REQUIRE_API_KEY=true。',
      },
    ],
    featured: false,
    updateDate: '2026-12-24',
  },
  {
    slug: 'claude-p5js-animation-claudeanimationbase',
    title: '沒有顯示卡，Claude 能寫程式做動畫嗎？3 支手繪短片實測，每支約 9 到 16 分鐘',
    metaDescription:
      '用 ClaudeAnimationBase 讓 Claude 寫 p5.js 做出 3 支 5 秒手繪短片，全程 CPU 渲染：費用 2.16 到 2.50 美元，60 格渲染 39 到 161 秒。附成片、場景程式、審片紀錄與一鍵腳本。',
    excerpt:
      '我們研究 Claude 能不能只寫程式就做出有劇情的手繪動畫：用開源模板 ClaudeAnimationBase，關掉顯示卡做了 3 支 5 秒短片並逐支計時。從一句故事到成片約 9 到 16 分鐘、2.16 到 2.50 美元，10 輪縮圖自審留下 45 列紀錄；附場景程式、審片紀錄與腳本。',
    category: 'AI 工具',
    tags: ['Claude Code', 'p5.js', 'ClaudeAnimationBase', 'AI 動畫', '程式動畫', 'ffmpeg'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '沒有獨立顯示卡可以用 ClaudeAnimationBase 嗎？',
        a: '可以。在指令裡要求平塗、不用水彩，並加上 --soft-gl。這次 3 支 5 秒短片用 CPU 渲染，60 格花 39 到 161 秒。',
      },
      {
        q: '做一支要花多少錢？',
        a: '這次 3 支各 5 秒，用 Claude Opus 5.6 製作的費用是 2.16、2.34 和 2.50 美元，已包含至少 3 輪縮圖檢查與修正。',
      },
      {
        q: '跟 AI 生成影片有什麼不同？',
        a: '這裡每一格都由程式碼畫出來，同一個時間點永遠是同一張圖。可以改一行重算、放進版本控制，但只適合扁平的 2D 手繪風格。',
      },
      {
        q: '可以直接用內建的 Clawd 角色嗎？',
        a: '自己練習可以。Clawd 是 Anthropic 的吉祥物，要公開的作品建議換成原創角色，指南允許自行設計。',
      },
      {
        q: 'Claude 自己審片就夠了嗎？',
        a: '能抓出構圖、遮擋、表情這類靜態問題。它沒有用正常速度播放過，節奏對不對仍要人看一遍。',
      },
    ],
    featured: false,
  },

  {
    slug: 'ai-character-sheet-mascot-consistency',
    title: 'AI 畫的角色怎麼每次都一樣？角色設定圖實測，96 張封面盲測從 4/40 到 41/41',
    metaDescription:
      '替吉祥物做角色設定圖並寫進提示詞，兩個月後抽 96 張封面盲測：五項穿搭全對的比例從 4/40 升到 41/41，圍巾色差從 5.7 降到 1.9。附設定圖拆法、取色方式與提示詞全文。',
    excerpt:
      '我們研究怎麼讓 AI 每次畫出同一個角色：替部落格吉祥物做角色設定圖、把穿搭色碼寫進提示詞，兩個月後從 212 張封面抽 96 張盲測，再用程式量圍巾顏色。五項穿搭全部正確的比例從 4/40 升到 41/41，圍巾與指定色的色差中位數從 5.7 降到 1.9，提示詞全文可以直接照抄。',
    category: 'AI 工具',
    tags: ['角色設定圖', 'AI 生圖', '角色一致性', '提示詞', 'Codex CLI', '品牌設計'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '角色設定圖一定要有四視圖、表情和動作嗎？',
        a: '四視圖和色票最重要，決定比例和顏色。表情與動作用來固定臉型和手的接法，角色只會站著出現的話可以少畫。',
      },
      {
        q: '只寫提示詞、不附參考圖可以嗎？',
        a: '寫進提示詞的特徵確實會變穩，導入前只寫白髮就是 40/40 正確。但角度、比例和圍巾的樣子很難用文字講完，建議兩個一起用。',
      },
      {
        q: '設定圖上可以寫字嗎？',
        a: '給人看的可以，給 AI 當參考的不要。準備無字版餵模型、標註版自己查，避免文字被畫進成品。',
      },
      {
        q: '色碼要怎麼取才準？',
        a: '在設定圖上框出該部位，取像素的中位數，不要用滴管點單一像素。導入後圍巾與指定色的色差中位數是 1.9。',
      },
      {
        q: '真人臉也能用這招嗎？',
        a: '這次只驗證了 Q 版手繪角色。真人臉的細節多，需要另外測試，不能直接套用這裡的比例。',
      },
    ],
    featured: false,
  },

  {
    slug: 'ai-mythical-beast-short-video-formula',
    title: 'AI 神獸短片怎麼拍才有巨大感？我們逐秒量了 10 支片，改掉自己的 6 鏡公式',
    metaDescription:
      '逐秒量 10 支 AI 巨獸短片：全部一鏡到底，人物從畫面高的 5.5% 推到第 10 秒 23.5%。附山海經神獸分鏡產生器、五拍 prompt、量測腳本與 CSV。',
    excerpt:
      '我們把 10 支 AI 巨獸短片每 2 秒截一格，量人物佔畫面多高：全部沒有硬切，巨獸第 0 秒就在霧裡，人物中位數從 5.5% 推到第 10 秒的 23.5%。用同一把尺量自己的舊片，才發現 6 鏡公式忽大忽小，於是重做了山海經分鏡產生器。',
    category: 'AI 工具',
    tags: ['AI 影片', 'AI 短影音', '山海經', '開明獸', '分鏡', '圖生影片', 'Prompt'],
    publishDate: '2026-10-26',
    faqItems: [
      {
        q: 'AI 巨獸短片的人物要多小才有巨大感？',
        a: '我們量的 10 支片，人物開場佔畫面高的 3–10%，中位數 5.5%，第 6 秒 13%，第 10 秒 23.5%。prompt 只寫 tiny 不夠小，我們兩張實測圖的人物約佔 11–13%。',
      },
      {
        q: 'AI 神獸短片要一鏡到底還是分鏡？',
        a: '只想做出巨大感，先試 15 秒一鏡到底：10 支樣本都沒有硬切。要換場景或介紹兩隻以上的神獸，再用分鏡，並讓人物大小在鏡頭之間接得上。',
      },
      {
        q: '開明獸在山海經裡長什麼樣子？',
        a: '《山海經・海內西經》寫「身大類虎而九首，皆人面」，是老虎身形、九個頭、每個頭都是人臉的巨獸，守在昆侖的九道門前。白色長毛的狼形是起點影片的改編，原文沒有這樣寫。',
      },
      {
        q: '山海經神獸分鏡產生器要付費或登入嗎？',
        a: '不用。它是單檔網頁，不呼叫 API，可選 6 隻神獸、4 種場景和 4 種人物放大方式，產出生圖與圖生影片 prompt、中英文案和原文出處。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-game-map-level-topology',
    title: '只叫 AI 做 30 區地圖會走不到 Boss 嗎？我們讓 Claude 畫 24 張驗證，全部走得通，差在鎖和捷徑有沒有用途',
    metaDescription:
      '我們用 Claude Sonnet 5.5 生成 24 張 30 區遊戲地圖，三組提示詞各 8 張，用模擬玩家的檢查器驗：全部走得到 Boss；只給數量有 1 張的鎖不擋路，先排拓撲的每道鎖都擋路。附產生器與腳本。',
    excerpt:
      '我們讓 Claude Sonnet 5.5 用三組提示詞各畫 8 張 30 區地圖，再用模擬玩家的檢查器驗。24 張全部走得到 Boss，程式模擬的「500 張 211 張不通」不成立；差距在用途：只給數量有 1 張的鎖不擋路，先排拓撲每道鎖都擋路、寶物較多。',
    category: 'AI 教學',
    tags: ['關卡設計', '關卡拓撲', 'cyclic generation', 'AI 生圖', '程序生成', '提示詞', 'Claude'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '關卡拓撲是什麼？',
        a: '關卡拓撲只描述區域之間怎麼相連、要滿足什麼條件才能通過，例如哪扇門要鑰匙、哪條捷徑只能單向打開，不管距離和外觀。同一張拓撲可以畫成森林、地城或太空站，玩家的動線都一樣。',
      },
      {
        q: 'cyclic dungeon generation 是誰提出的？',
        a: 'Joris Dormans 在 2017 年的遊戲《Unexplored》用這套方法產生關卡：每層以一個從起點到目標的大循環為骨幹，兩條弧上放不同障礙，再加小循環當繞路。Boris the Brave 的文章統計它有 24 種主要循環型別、約 5,000 條圖形替換規則。',
      },
      {
        q: '怎麼確認關卡裡的鎖不是裝飾？',
        a: '用程式模擬玩家：能走就走、撿到鑰匙才能開對應的門、捷徑只能從遠端通過。再把某把鑰匙拿掉重跑一次，如果 Boss 還是走得到，那道鎖就沒有擋路。我的產生器每張圖都跑這個檢查，1,500 組 0 失敗。',
      },
      {
        q: '排好的拓撲可以直接丟給生圖 AI 嗎？',
        a: '產生器會輸出把每一區、每條路、每道門鎖都列出來的英文提示詞，可以直接複製。但我還沒實測生圖模型是否照每條連線畫，這一步需要另外做 A／B 對照才能下結論。',
      },
      {
        q: '只跟 AI 說做 30 區地圖，真的會走不到 Boss 嗎？',
        a: '我們在 2026-12-23 用 Claude Sonnet 5.5 跑三組提示詞各 8 張，要求輸出區域和通道的 JSON。24 張全部走得到 Boss、30 區全部連通。差距在用途：只給數量的 8 張裡有 1 張的鎖不在 Boss 必經路上，先排拓撲的 8 張每道鎖都擋路。只測了一個模型、每組 8 張。',
      },
    ],
    featured: false,
  },
  {
    slug: 'code-watercolor-animation-canvas',
    title: '程式碼能畫出水彩嗎？拆解 5 個 Canvas 演算法，用 11 個瀏覽器環境比對每個像素',
    metaDescription:
      '把 368 行的 Canvas 2D 程式水彩拆成暈染、切邊、飛白、紙紋、疊色 5 個演算法，附可拉滑桿的實驗台。同一個 seed 在 9 個 Chromium 環境像素全同，Firefox 差 85%，附 float16 修正法。',
    excerpt:
      '我們把 368 行的程式水彩拆成 5 個演算法，做成能拉滑桿的實驗台，再用 11 個瀏覽器環境重畫同一幅、逐像素相減。9 個 Chromium 環境一個像素都沒差，Firefox 和 WebKit 有 85% 的像素不同，原因是 8-bit 畫布每疊一層就捨入一次，改用 float16 畫布後順序誤差從 35 階降到 3 階。',
    category: '工程實作',
    tags: ['程式碼畫圖', '水彩動畫', 'Canvas', 'Generative Art', 'Claude Code', '可重現性'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Canvas 2D 怎麼模擬水彩暈染？',
        a: '用 Tyler Hobbs 的多邊形變形法：每條邊從中點切開並隨機位移，重複幾輪後用很低的透明度疊幾十層，每層形狀都略有不同。我們用 45 層、每層約 4%。變形前先把長邊切到 70px 以內，溢出中位數會從 213px 降到 45px。',
      },
      {
        q: '同一個 seed 在不同瀏覽器會畫出同一幅嗎？',
        a: '2026-12-24 實測，關閉 GPU 時 Chromium 141 到 161、Chrome 159、Edge 159 和 Linux 上的 Chromium 143 共 9 個環境，像素 md5 完全相同。Firefox 144 有 85.4%、WebKit 26.0 有 85.8% 的像素不同，最多差 36 和 37 階。Mac、手機與開啟 GPU 的情況沒有測。',
      },
      {
        q: 'multiply 混色真的跟疊的順序無關嗎？',
        a: '數學上無關，但 8-bit 畫布每疊一層就捨入一次，所以順序會影響結果。我們把整幅畫的疊色順序反過來，68.6% 的像素改變，最多差 35 階；畫布改用 colorType: float16 之後最多只差 3 階，耗時多 9%。',
      },
      {
        q: '程式碼產生的動畫怎麼輸出成 MP4？',
        a: '讓畫面只由時間 t 決定（renderAt(t)），用 Playwright 對每一格呼叫一次並把畫布存成 PNG，再用 ffmpeg -framerate 24 合成。32 秒的作品是 769 格，合成出 3.2 MB 的 1280×720 MP4。',
      },
    ],
    featured: false,
  },
  {
    slug: 'folia-music-player-lyrics-animation',
    title:
      '歌詞動畫能自動做嗎？跑完 Folia 19 種效果，再自己寫一套可以玩的',
    metaDescription:
      '我們跑完開源播放器 Folia 的 19 種歌詞動畫，再從零寫出原創的「潮汐」：貼上歌詞就會動，手機也能用。結論是畫面可以全自動，難的是每個字的時間，所以頁面附了敲拍子工具，可以匯出逐字 LRC。附原理、參數和完整原始碼。',
    excerpt:
      '我們跑完開源播放器 Folia 的 19 種歌詞動畫，再從零寫出原創的「潮汐」：貼上歌詞就會動，手機也能用。結論是畫面可以全自動，難的是每個字的時間，所以頁面附了敲拍子工具，可以匯出逐字 LRC。附原理、參數和完整原始碼。',
    updateDate: '2026-12-24',
    category: '工程實作',
    tags: ['歌詞動畫', 'Folia', 'Canvas', 'JavaScript', 'LRC', '動態文字', '品牌互動'],
    publishDate: '2026-10-26',
    faqItems: [
      {
        q: '歌詞動畫可以自動產生嗎？',
        a: '畫面可以，前提是有每個字的開始和結束時間。沒有逐字時間的話，可以用我們頁面的敲拍子工具，每唱一個字按一下，再匯出 LRC。',
      },
      {
        q: 'Folia 有幾種歌詞動畫？',
        a: '2026-12-24 我們測的 0.8.4 版有 19 種，比 10 月的 0.7.22 多了 nebbia、machi、metaphor、tune 四種。',
      },
      {
        q: 'Folia 可以用在公司的商業作品嗎？',
        a: '不建議。它採 AGPL-3.0 授權，README 也寫明不要用於商業營利。商業作品請自己寫，或先取得作者授權。',
      },
      {
        q: '沒有音樂帳號可以看 Folia 的動畫嗎？',
        a: '可以。專案自帶 dev-probe.html 測試頁，會產生合成歌詞，不用登入任何音樂帳號。',
      },
      {
        q: '歌詞動畫跟音樂對不上怎麼辦？',
        a: '先確認時間取自音檔的 currentTime，不要自己累加秒數。如果只有每一句的時間，再用敲拍子補上每個字的時間。',
      },
    ],
    featured: false,
  },
  {
    slug: 'higgsfield-genjutsu-ai-flex-scam-ela',
    title: 'AI 炫富照怎麼辨識？實測 ELA 與 C2PA：拼貼圖原本抓到 40/40，重存一次剩 0',
    metaDescription:
      '我們用 136 張真照片與 AI 圖、40 張拼貼圖、10 張 OpenAI 簽章圖實測：ELA 分辨 AI 只對 31/56，重存 JPEG 75 後拼貼 0/40、C2PA 標記 0/10。附實驗頁、腳本與防詐檢查表。',
    excerpt:
      '我們拿 136 張真假圖、40 張拼貼圖、10 張 OpenAI 簽章圖，實測 ELA 和 C2PA 抓不抓得到 AI 炫富照。ELA 分辨 AI 只對 31/56；圖片重存一次 JPEG 後，拼貼從 40/40 剩 0，C2PA 標記從 10/10 剩 0，自簽的假憑證還會顯示 Valid。',
    category: 'AI 工具',
    tags: ['Higgsfield', 'Genjutsu', 'AI 影片', 'ELA', 'C2PA', '防詐騙'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'ELA 可以判斷一張圖是不是 AI 生成的嗎？',
        a: '不行。我們用 80 張圖定門檻，再考另外 56 張，只對 31 張。同一批圖只換存檔品質，AUC 就能從 0 變成 1，它量到的是存檔品質。',
      },
      {
        q: '檔案裡沒有 AI 生成標記，就代表照片是真的嗎？',
        a: '不代表。10 張帶 C2PA 的 OpenAI 圖，轉 JPEG、縮圖、裁 1 像素，甚至無損另存 PNG，10 張的標記都消失。',
      },
      {
        q: '有 C2PA 標記的圖就可以相信嗎？',
        a: '要看簽章者。我們自簽的假憑證也顯示 Valid，只多一個 signingCredential.untrusted 代碼。簽章者在官方信任清單上，狀態是 Trusted，才有參考價值。',
      },
      {
        q: '懷疑對方用 AI 假炫富照騙投資，該怎麼辦？',
        a: '先停止轉帳，保留對話紀錄，打 165 反詐騙諮詢專線。主動聊投資、保證獲利、要你轉到個人帳戶、拒絕即時視訊，出現兩項以上就停手。',
      },
    ],
    featured: false,
  },
  {
    slug: 'mosaic-motion-claude-motion-graphics',
    title: '一句話能做出動態影片嗎？用 Claude 寫程式做 3 支，平均 3 分鐘、0.66 美元',
    metaDescription:
      '不買 Mosaic Motion 點數，用 Claude Code、Playwright、ffmpeg 把一句中文需求做成 1080×1920 動態短片。3 支實測時間、費用、自我檢查的誤判，附成片與腳本下載。',
    excerpt:
      '我們研究一句話能不能做出動態設計影片：給 3 句中文需求，用 Claude 寫 Canvas 動畫、瀏覽器逐格截圖、ffmpeg 編碼，全程只用 CPU。每支含一輪自我檢查與修正，平均約 3 分鐘、0.66 美元，檔案約 1 MB；也整理了和付費的 Mosaic Motion 差在哪、什麼時候該付錢。',
    category: 'AI 工具',
    tags: ['Mosaic Motion', 'Claude Code', '動態設計', 'Canvas 動畫', 'Playwright', 'ffmpeg', 'AI 影片'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Mosaic Motion 有免費方案嗎？',
        a: '沒有。2026-12-24 的價格頁寫明沒有免費方案，最低是 Flex 6 美元 200 點，不訂閱也不過期；Pro 每月 29 美元起。',
      },
      {
        q: '沒有顯示卡可以做嗎？',
        a: '可以。文中 3 支都關閉 GPU，用 CPU 渲染，1080×1920、8 到 9 秒的影片每次渲染 10.7 到 15.2 秒。',
      },
      {
        q: '為什麼 renderFrame 不能用 Math.random？',
        a: '逐格截圖時每一格要能單獨重畫。畫圖時用亂數，同一個時間點每次畫出來都不同，畫面會閃動。需要亂數就在載入時用固定種子先產生好。',
      },
      {
        q: 'AI 自己檢查影片可靠嗎？',
        a: '抓得到文字太擠、太小、底色沒鋪滿，但會把轉場中的畫面當成瑕疵，11 條意見裡至少 3 條是這樣。同一個位置多抽前後兩格再判斷。',
      },
      {
        q: '可以加配音和音樂嗎？',
        a: '這套只輸出畫面。聲音要另外用 ffmpeg 合併，或改用有配音和音樂功能的付費服務。',
      },
    ],
    featured: false,
  },

  {
    slug: 'solo-company-tool-stack-cost-claude-max',
    title: '一人公司 AI 工具棧每月到底多少錢？照 2026-12 牌價拆 6 個工具做成計算器：起步 NT$3,547',
    metaDescription:
      '一人公司用 Claude Code、n8n、Supabase、Vercel、Cloudflare、Gumroad 每月多少錢？2026-12-23 重抓牌價與台銀匯率做成本計算器，實測 n8n 自架記憶體，並公開我們自己的工具棧月費。',
    excerpt:
      '我們 2026-12-23 重抓六家官網牌價和臺灣銀行匯率（33.17），重做成本計算器並用 Playwright 對帳：起步規模固定月費 NT$3,547，Claude Max 佔 94%；正式收錢升 Pro 後 NT$5,040。另外自架 n8n 打 1,500 次實測記憶體峰值 905MB，並攤開我們自己網站的工具棧帳。',
    category: 'AI 工具',
    tags: ['一人公司', 'Claude Code', 'Claude Max', 'n8n', 'Supabase', 'Vercel', 'Gumroad', '成本計算'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '一人公司用 Claude Code 一定要訂 Max 嗎？',
        a: '不一定。2026-12 的 Claude 方案表裡，Pro（月繳 US$20，年繳每月 US$17）就含 Claude Code。Max 是 US$100（額度為 Pro 的 5 倍），Ultra 是 US$200。照我們的計算器，起步規模換成 Pro，固定月費從 NT$3,547 降到 NT$893。',
      },
      {
        q: 'Vercel 免費版可以拿來做公司網站嗎？',
        a: 'Vercel 服務條款寫 Hobby 方案只能用於「personal or non-commercial use」。拿來收錢的網站照條款要用 Pro，每席 US$20／月。',
      },
      {
        q: 'Supabase 免費版為什麼會停掉？',
        a: 'Supabase pricing 頁寫 Free 專案閒置一週會被暫停，而且最多 2 個 active 專案。正式上線的服務要升 Pro（US$25／月起），或自己確保專案一直有流量。',
      },
      {
        q: 'n8n 自架用 US$6 的 1GiB VPS 夠嗎？',
        a: '很緊。我們實測 n8n 2.50.19 閒置時主程序加 task runner 約 512MB，打 1,500 次 webhook 峰值 905MB；加上 NODE_OPTIONS=--max-old-space-size=384 後峰值降到 702MB，全部成功。放 1GiB 要加 heap 上限和 swap，預算允許就選 2GiB（US$12）。這是 Windows 上量的，沒在真的 Linux VPS 驗證。',
      },
      {
        q: 'Gumroad 實際會抽多少？',
        a: '直接銷售每筆 10% + US$0.50，刷卡手續費 2.9% + US$0.30 另計。US$15 的商品每筆約被拿走 18.2%，US$5 的商品會到 28.9%；從 Gumroad Discover 市集賣出的則是統一 30%。',
      },
    ],
    featured: false,
  },
  {
    slug: 'stairs-foot-ik',
    title: '角色走樓梯腳為什麼會穿模？我們做腳步 IK 對照實驗：誤差從 4.22 降到 0.32 px',
    metaDescription:
      '我們用單檔 HTML 讓同一個角色走樓梯、斜坡、不規則地形，逐項關掉腳步 IK 的五個步驟重量。樓梯誤差 4.22→0.32 px，斜坡靠腳掌貼合、亂石靠落點吸附，附互動頁與原始數據。',
    excerpt:
      '同一個角色走樓梯、斜坡、不規則地形，腳步 IK 的五個步驟都能單獨關掉。固定步長模擬 20 秒：樓梯腳底誤差 4.22→0.32 px，斜坡 4.15→0.11 px，不規則地形 4.41→0.04 px。斜坡關掉腳掌貼合支撐不良升到 27%，不規則地形關掉落點吸附升到 33%，三種地形靠的步驟各不相同。',
    category: '工程實作',
    tags: ['腳步 IK', 'Foot IK', '反向運動學', '遊戲開發', '角色動畫', '斜坡', '對照實驗'],
    publishDate: '2026-10-26',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '腳步 IK 是什麼？',
        a: 'IK 是 inverse kinematics（反向運動學）。一般動畫是給每個關節角度，算出腳在哪裡；IK 反過來，先決定腳要踩在哪裡，再算出膝蓋和髖要怎麼彎。腳步 IK 就是讓角色的腳貼合實際地形，而不是照著平地錄的動畫走。',
      },
      {
        q: '斜坡和樓梯的腳步 IK 一樣嗎？',
        a: '不一樣。我們的實驗裡，樓梯靠落點吸附和骨盆下沉，腳掌貼合沒有作用；斜坡反過來，落點吸附沒有作用，關掉腳掌貼合後支撐不良從 2% 升到 27%。同一套腳步 IK 要能處理兩種地形，五個步驟都得留著。',
      },
      {
        q: '骨盆下沉為什麼這麼重要？',
        a: '腿長是固定的。下樓時如果骨盆不先往下，低的那隻腳到地面的距離超過腿長，IK 只能把腿打直，腳停在半空。樓梯關掉骨盆下沉後，支撐不良從 5% 升到 14%。',
      },
      {
        q: '兩段骨 IK 一定要用 FABRIK 或 CCD 嗎？',
        a: '不用。大腿和小腿只有兩段，髖、膝、踝是一個三邊長都已知的三角形，用餘弦定理就能直接解出膝蓋角度。FABRIK、CCD 這類迭代解法適合更長的骨鏈，例如觸手或尾巴。',
      },
    ],
    featured: false,
  },
  {
    slug: 'graphify-token-savings-benchmark',
    title: 'Graphify 真的幫 Claude Code 省 token 嗎？3 個 repo、22 題實測：比 grep 多花 49%',
    metaDescription:
      '讓 Claude Code 在 ky、hono、vite 回答 22 題，比較 grep、CodeGraph MCP、Graphify MCP。grep 63.7 萬 token 最省，Graphify 多 49% 且 MCP 一次都沒被呼叫。附腳本與原始數據。',
    excerpt:
      '我們讓 Claude Code 在 ky、hono、vite 三個開源 repo 回答 22 題，量 grep、CodeGraph MCP、Graphify MCP 實際吃掉的 input token 與答對率。grep 合計 63.7 萬最省，Graphify 多 49% 而且 22 題一次都沒被呼叫，要求先查圖後更是多 89%，答對率三組都在 96% 以上。',
    category: 'AI 工具',
    tags: ['Graphify', 'Claude Code', 'CodeGraph', 'Token', '知識圖譜', 'AI Coding', 'MCP'],
    publishDate: '2026-10-27',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '掛了 Graphify MCP，Claude Code 會自己用嗎？',
        a: '這次 22 題、3 個 repo 都沒有。MCP 狀態是 connected、13 支工具都在清單裡，但呼叫次數是 0，讀檔與 grep 次數跟不掛時幾乎一樣。',
      },
      {
        q: '沒被呼叫的 MCP 工具也會花 token 嗎？',
        a: '會。工具定義每個回合都會重送。隔離環境下 Graphify 的 13 支工具每回合多約 3.4k token，乘上 93 個回合約 31 萬，跟它比 grep 多出的 30.9 萬是同一個量級。',
      },
      {
        q: '在提示語要求先查圖會比較省嗎？',
        a: '不會。hono 與 vite 16 題每題呼叫 1 次 query_graph，之後仍讀檔 31 次，input 從 40.7 萬變 77.0 萬（+89%），答對率沒有提高。',
      },
      {
        q: '舊版說省 54%，這次說多 49%，差在哪？',
        a: '舊版是人工操作，基準是 grep 後整份讀檔。這次量的是 agent 自己決定的完整迴圈，grep 會用片段與局部讀檔，而且每回合都要付工具定義的成本。',
      },
      {
        q: '什麼情況索引工具比較划算？',
        a: '大型 repo 裡答案分散在多個檔案的題目。CodeGraph 在 vite 的 3 題上比 grep 少約 32%，但在 ky、hono 這類中小型 repo 比 grep 貴。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-blender-3d-animation-pdf-storyboard',
    title: 'Claude 讀 PDF 分鏡就能做 Blender 3D 動畫嗎？3 份分鏡實測修正次數、費用與 CPU 渲染時間',
    metaDescription:
      '我們寫 3 份分鏡 PDF 讓 Claude 做 Blender 動畫：都在 2 版內過關，每份 0.48 到 1.67 美元，不用顯示卡，4 秒片 CPU 算 4 分 44 秒。附分鏡、腳本、成片與它放過的 3 處差異。',
    excerpt:
      '3 份分鏡 PDF 交給 Claude 寫 Blender 腳本，最簡單的一次通過，另外兩份各修 1 次。我們記下每輪的錯誤、費用與 CPU 渲染時間，比較取樣數對畫質的影響，也逐鏡核對，找出 Claude 自己判定通過卻沒做對的 3 處。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Blender', '3D 動畫', '分鏡', 'Python', '產品影片', '實測'],
    publishDate: '2026-10-27',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude 可以直接做 3D 動畫嗎？',
        a: 'Claude 寫的是 Blender 的 Python 腳本，畫面由你電腦上的 Blender 算出來，所以一定要裝 Blender。我們的 3 份分鏡都在 2 版以內完成。',
      },
      {
        q: '沒有顯示卡可以用嗎？',
        a: '可以，改用 Cycles 引擎以 CPU 渲染。640×360 的 4 秒片算了 4 分 44 秒，6 秒片 8 分 29 秒。EEVEE 引擎只支援 GPU。',
      },
      {
        q: '做一支要花多少錢？',
        a: 'Blender 免費，花的是 Claude 用量。我們的 3 鏡、5 鏡、8 鏡分鏡各花 0.48、1.37、1.67 美元，含寫腳本、修正與看圖審查。',
      },
      {
        q: '不會用 Blender 介面也能做嗎？',
        a: '可以，全程用指令執行。但要看得懂預覽圖哪裡不符合分鏡，並把問題講清楚，因為 Claude 會放過一些小差異。',
      },
    ],
    featured: false,
  },
  {
    slug: 'archify-claude-skill-architecture-diagram',
    title:
      'AI 畫的架構圖對得上程式碼嗎？3 個專案、58 條連線逐條核對',
    metaDescription:
      '我們用 Archify 讓 AI 讀 3 個開源專案畫架構圖，再逐條核對：58 條連線、80 個行號全部屬實，但檔案引用關係只畫出 42%。故意塞 10 種錯誤，內建檢查抓到 5 種，加上我們的腳本是 9 種；附三張可點的圖和檢查腳本。',
    excerpt:
      '我們用 Archify 讓 AI 讀 3 個開源專案畫架構圖，再逐條核對：58 條連線、80 個行號全部屬實，但檔案引用關係只畫出 42%。故意塞 10 種錯誤，內建檢查抓到 5 種，加上我們的腳本是 9 種；附三張可點的圖和檢查腳本。',
    updateDate: '2026-12-24',
    category: 'AI 工具',
    tags: ['Archify', '架構圖', 'Claude Code', 'Agent Skill', '系統分析', '程式碼理解', '軟體架構'],
    publishDate: '2026-10-27',
    faqItems: [
      {
        q: 'AI 畫的架構圖準確嗎？',
        a: '我們核對 3 個開源專案的 58 條連線，全部都有對應的程式碼。但它會漏畫，同一批檔案之間的 62 條引用只畫出 26 條，所以圖上沒有線不代表沒有關係。',
      },
      {
        q: 'Archify 畫一張圖要多久、多少錢？',
        a: '我們用 Claude Opus 5.5 畫三個專案，每張 176 到 203 秒，花費 0.86 到 1.08 美元。',
      },
      {
        q: '通過 Archify 的檢查，圖就是對的嗎？',
        a: '不一定。它會檢查檔案、行號和 commit 存不存在，但不檢查內容。我們把箭頭畫反、把兩個方塊的來源對調，它都放行。',
      },
      {
        q: 'browser-check 失敗怎麼辦？',
        a: '我們遇到 viewer/browser-check-runtime，原因是終端機用系統管理員身分執行，Chrome 自動降權重啟後連線中斷。改用一般身分的終端機執行。',
      },
      {
        q: '私有專案可以用嗎？',
        a: '可以在本機執行，但產出的 HTML 會寫進 repo 網址、commit 和檔案路徑，給外人看之前要先檢查。',
      },
    ],
    featured: false,
  },
  {
    slug: 'shopee-affiliate-business-tax-threshold',
    title: '蝦皮分潤要繳哪些稅？照財政部 2026 規定做營業稅＋綜所稅試算：單月 5 萬就要登記',
    metaDescription:
      '我們把財政部營業稅、網紅綜所稅作業規範與 115 年度稅率寫成試算頁，用 Python 交叉驗算：分潤單月 5 萬要稅籍登記；160,805 元分潤、年薪 60 萬單身多繳綜所稅 4,422 元。',
    excerpt:
      '我們研究蝦皮分潤一年要繳哪些稅：逐條讀財政部營業稅、綜所稅作業規範、114 年度費用標準與 115 年度稅率，寫成試算頁再用 Python 對答案。營業稅看單月 5 萬，綜所稅看全年，示意的 160,805 元分潤在年薪 60 萬的人身上多繳 4,422 元，二代健保再扣 2,971 元。',
    category: '工程師日常',
    tags: ['蝦皮分潤', '營業稅', '綜合所得稅', '稅籍登記', '網紅課稅', '分潤收入', '試算工具'],
    publishDate: '2026-10-27',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '蝦皮分潤一年賺超過 60 萬才要繳營業稅嗎？',
        a: '不是。營業稅起徵點以單月銷售額判斷，分潤屬於勞務，當月達 5 萬元就要辦稅籍登記，跟全年總額或平均月收入無關。',
      },
      {
        q: '分潤收入的營業稅稅率是多少？',
        a: '當月 5 萬以上、未達 20 萬元，通常是小規模營業人，由國稅局查定課徵 1%；月銷售額達 20 萬元要開立統一發票，稅率 5%。',
      },
      {
        q: '現在才辦稅籍登記還能免罰嗎？',
        a: '財政部給網紅的免罰輔導期到 2026-06-30 為止。輔導期之後經檢舉或調查查到未登記，會依稅法補稅處罰，收到通知就盡快到所在地國稅局辦理。',
      },
      {
        q: '沒達 5 萬元，分潤要繳綜合所得稅嗎？',
        a: '要申報。財政部網紅綜所稅作業規範把平臺分潤歸為執行業務收入（表演人），沒有帳簿時按收入扣除費用率（114 年度表演人 45%）計入所得。單身、沒有其他收入的人，免稅額加標準扣除共 237,000 元，全年分潤約 43 萬元以內算出的稅額是 0。',
      },
      {
        q: '蝦皮分潤的費用率是 45% 還是 20%？',
        a: '財政部沒有逐一列舉平台，我們沒查到明文，列為未驗證。試算頁可選表演人 45%、一般經紀人 20% 或自填，實際以蝦皮開立的扣繳憑單所得類別為準，有疑問可打國稅局免付費電話 0800-000-321。',
      },
      {
        q: '分潤會被扣二代健保嗎？',
        a: '執行業務收入單次給付達 2 萬元，給付單位會按 2.11% 扣補充保費。以每月撥款一次的示意數字計算，五個月中有三個月滿 2 萬，共扣 2,971 元。',
      },
    ],
    featured: false,
  },
  {
    slug: 'google-egm-elephant-goldfish-spec-review',
    title: '規格交給 AI 實作前要審嗎？大象與金魚（EGM）90 份實作對照：不審只過 4 成，金魚漏掉 8/9 個舊值',
    metaDescription:
      '我們寫 3 份規格各埋 8 個缺陷，用 5 種審查方式交給 90 位 AI 實作者、隱藏測試打分：不審查只過 38–44%，EGM 與大象自審都 100%，但對話改口留下的舊值金魚 9 個漏 8 個。',
    excerpt:
      '我們研究 AI 寫的規格交給另一個 AI 實作前，用 Google 開源的大象與金魚（EGM）審一輪值不值得。3 份規格各埋 8 個缺陷、配 24 支隱藏測試，5 種審查方式 × 3 位全新 claude -p 實作者跑兩組情境：不審查只過 38–44%，EGM、大象自審、直接給對話都是 72/72；金魚遇到對話中途改口的舊數字，9 個漏 8 個，EGM 的成本約是大象自審的 7 倍。',
    category: 'AI 工具',
    tags: ['Elephant-Goldfish', 'EGM', 'Claude Code', 'Spec-Driven Development', 'AI Coding', '規格審查', '對照實驗'],
    publishDate: '2026-10-27',
    faqItems: [
      {
        q: 'EGM 是 Google 官方產品嗎？',
        a: '不是官方支援的產品。repo 在 google 組織下，README 頁尾寫明 This is not an officially supported Google product，授權 Apache 2.0；2026-12-23 查詢有 28,059 顆星，最新 release 是 v0.2.0。',
      },
      {
        q: '金魚審查和叫同一個 AI 再檢查一次有什麼不同？',
        a: '金魚看不到對話，能抓出文件自己說不清楚的地方，實驗中介面上的缺口 8/8 全抓到；看得到對話的大象自審能把值補回去，兩組實驗都 100%。最後決定實作對不對的是值有沒有回到規格上。',
      },
      {
        q: '金魚抓不到的缺陷有哪些？',
        a: '兩類：對話後來改口、規格還寫舊值的，9 個漏掉 8 個；只在對話講過、文件和介面都沒痕跡的需求，10 月實驗 6 次只抓到 1 次。這兩類都要拿對話回頭比對。',
      },
      {
        q: '一定要裝 EGM plugin 嗎？',
        a: '不用。實驗直接把官方 persona 當 prompt，用 claude -p --setting-sources "" 開乾淨的 session。要多階段流程、/egm-resolve、/egm-drift-report 再裝 plugin，小改動可先試 egm-lite。',
      },
      {
        q: '怎麼重跑這個實驗？',
        a: '腳本、情境、隱藏測試、參考實作與 150 次呼叫的完整輸出都在文章附的 egm-v2-experiment 資料夾。裝好 Claude Code CLI 後跑 python run.py，python run.py --score 只重新打分。',
      },
    ],
    featured: false,
  },
  {
    slug: 'touchdesigner-rfid-arduino-serial',
    title: '放上方塊就換畫面的 RFID 互動裝置，防抖要設幾次？我們照抄 Arduino 韌體模擬 1 小時：連續 3 次讀不到，漏讀 5% 時誤報 4 次、一陣一陣漏讀時 202 次',
    metaDescription:
      'RC522 加 Arduino 加 Serial 做「放上物件就換畫面」的互動裝置。我們把韌體 loop() 照抄成模擬，算 MISS_LIMIT 1/2/3/5 每小時誤報與拿走反應時間，附網頁 POC 訊號滑桿。',
    excerpt:
      '我們把 RFID 互動裝置的 Arduino loop() 照抄成模擬器，讓每次輪詢以機率 p 讀失敗，各跑 1 小時並用公式驗算。MISS_LIMIT=3 在漏讀 5% 時每小時誤報拿走約 4 次，拿走後平均 327ms 送出 NONE；同樣約 5.5% 的漏讀若是一陣一陣來，誤報變 202 次。沒有實機，韌體是 2026-10 編譯過的版本。',
    category: '工程實作',
    tags: ['TouchDesigner', 'RFID', 'Arduino', 'RC522', 'Serial', 'Web Serial', '互動裝置'],
    publishDate: '2026-11-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'RFID 隔著木板讀得到嗎？',
        a: '讀得到，前提是木板要薄、tag 要對準讀卡機上方。RC522 是近距離讀卡機，我沒有實測幾公釐會失效，選材時先拿手上的木板試。',
      },
      {
        q: '為什麼 tag 拿走了，Arduino 還是沒反應？',
        a: '多半是用了 PICC_IsNewCardPresent()。它送 REQA，只叫得醒 IDLE 狀態的卡，讀完 halt 的卡不會再回應。改用 PICC_WakeupA() 每次輪詢，並設連續 3 次讀不到才送 NONE。',
      },
      {
        q: 'MISS_LIMIT（連續幾次讀不到才算拿走）要設多少？',
        a: '我們的模擬建議先用 3。每次讀失敗 5% 時，方塊放著 1 小時約誤報 4 次，拿走後平均 327ms 送出 NONE；設 5 次誤報更少，但反應要約 0.58 秒。上機後用 Serial Monitor 數 1 小時的誤報再調。',
      },
      {
        q: '設了防抖，畫面還是常閃回待機怎麼辦？',
        a: '多半是 tag 在場強邊緣，漏讀一陣一陣來。模擬中平均漏讀約 5.5% 的連續漏讀，MISS_LIMIT=3 每小時誤報 202 次、5 次也有 61 次，加大次數擋不完。要讓 tag 對準讀卡機中心、托盤加定位凹槽、木板改薄。',
      },
      {
        q: 'TouchDesigner 的 Serial DAT 要怎麼設？',
        a: 'Port 選 Arduino 的 COM 埠，Baud Rate 和 Serial.begin 一致（文中用 115200），Format 選 One Per Line。之後在 Callbacks DAT 的 onReceive(dat, rowIndex, message, bytes) 解析 TAG: 與 NONE。',
      },
      {
        q: '沒有 TouchDesigner 可以做嗎？',
        a: '可以。協定是純文字一行一筆，網頁用 Web Serial API（Chrome、Edge，需 HTTPS）、Python 用 pyserial 都能接。自己讀時要先緩衝到換行再解析，Serial 不保證一次收到一整行。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-cyberpunk-reel-seedance-keyframe-workflow',
    title: '一張關鍵幀變成賽博龐克短片要多少錢？我們比較 Seedance 2.5 與本機 Wan2.2 的成本和盲測名次',
    metaDescription:
      '同一張首幀、同一段提示詞，比較 Seedance 2.5 官方範例與 RTX 4070 上的 Wan2.2：每秒成本、等待時間、6 輪盲測、4 種放大方法，附成本計算機。',
    excerpt:
      '我們用同一張首幀和提示詞，比較 Seedance 2.5 官方範例和本機 Wan2.2。5 秒 720p 雲端要 1.16 到 2.31 美元，本機電費約 0.22 元台幣但要等 10.6 分鐘；6 輪盲測兩邊各贏一個場景，雲端贏在運鏡，本機贏在主體穩定，附成本計算機可以填自己的用量。',
    category: 'AI 工具',
    tags: ['AI 影片', 'AI 短影音', 'Seedance 2.5', 'Wan2.2', '圖生影片', '賽博龐克', 'Real-ESRGAN', '成本比較'],
    publishDate: '2026-10-27',
    faqItems: [
      {
        q: 'Seedance 2.5 一支 5 秒影片多少錢？',
        a: '2026-12-24 查到 720p 的價格：BytePlus 官方約 1.16 美元，WaveSpeed 約 1.62 美元，fal.ai 約 2.31 美元。',
      },
      {
        q: '12GB 顯卡能做 720p 的圖生影片嗎？',
        a: '可以。Wan2.2 5B 在 RTX 4070 上生 5 秒、1280×704 要 628 到 641 秒，用電約 31.7 Wh。',
      },
      {
        q: '本機和雲端哪個畫質好？',
        a: '看題材。需要切鏡頭時 Seedance 2.5 較好；一鏡到底時本機 Wan2.2 14B 較穩，在雪橇場景三輪都拿第一。本機兩個模型之間，我們的溜冰場景 14B 三支都排在 5B 前面。',
      },
      {
        q: '最後要用 AI 放大嗎？',
        a: '細節多、線條銳利的圖值得，Real-ESRGAN x4plus 的 LPIPS 比 lanczos 低一半。影片格本來就偏軟時，lanczos 反而更接近原圖。',
      },
    ],
    featured: false,
  },
  {
    slug: 'pseudo-3d-road-coastal-skateboard-game',
    title: '偽 3D 道路遊戲在便宜手機跑得動嗎？我們模擬 4 倍 CPU 降速量 36 組，快取顏色後每幀從 19 ms 降到 9 ms',
    metaDescription:
      '我們把 13 KB 的偽 3D 滑板遊戲 Coastal Bomb 放進無頭 Chromium，改路段數、DPR 與 CPU 降速量 36 組：4 倍降速下原版 19 ms 掉到約 30 fps，快取 mix() 顏色後 9 ms、回到 60 fps，附腳本與原理。',
    excerpt:
      '我們用 Playwright 量 13 KB 偽 3D 道路遊戲的每幀耗時，改路段數、DPR 和 CPU 降速共 36 組。4 倍降速下原版畫 220 段要 19 ms，一半的幀掉格；DPR 3 像素變 9 倍卻幾乎不變，瓶頸在顏色計算。快取後降到 9 ms，掉格從 51% 變 1%。',
    category: '工程實作',
    tags: ['偽 3D', 'Canvas', 'JavaScript', '網頁遊戲', 'OutRun', 'Playwright', '效能量測', 'CPU 降速'],
    publishDate: '2026-10-27',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '偽 3D 道路跟 three.js 差在哪？',
        a: '偽 3D 道路沒有 3D 模型，只有一條切成小段的路，每段記彎度和高度，投影成梯形畫在 Canvas 2D 上。鏡頭只能沿著路往前，換來的是單檔、零依賴、核心投影三行。要自由視角或真正的立體碰撞，就要用 three.js 這類真 3D 引擎。',
      },
      {
        q: '彎道為什麼只用加法就能畫出來？',
        a: '每往前一段，路中心的水平偏移量加上目前的斜率，斜率再加上這段的彎度。偏移量會以 3、6、9、12 這樣遞增，投影到螢幕上就是一個越來越急的彎，這是 Lou Gorenfeld 的 Pseudo 3D 教學頁描述的做法。',
      },
      {
        q: '要怎麼確認小遊戲真的能玩？',
        a: '在頁面留一個唯讀狀態物件，用 Playwright 讀速度、距離和橫向位置。我跑兩支測試：放手不操作約 503 m 會被甩出，簡單的自動駕駛 25 秒滑了 5,579 m、沒有 JS 錯誤。不操作會輸、會操作能贏，兩件事都成立才算能玩。',
      },
      {
        q: '偽 3D 道路遊戲在便宜手機上會卡嗎？',
        a: '我們用 Chrome DevTools Protocol 把 CPU 降速 4 倍模擬。原版畫 220 段路每幀 JS 要 19 ms，超過 60 fps 的 16.7 ms 預算，一半的幀要等 33 ms。降到 120 段或快取顏色計算都能回到穩定 60 fps。這是桌機模擬，沒有在實體手機上量過。',
      },
      {
        q: '為什麼提高 DPR 沒有變慢？',
        a: 'DPR 從 1 到 3，canvas 寬從 390 變 1,170 px，像素變 9 倍，但各組耗時最多只差 2.1 ms。成本跟路段數成正比，花在每段路的 JS 運算，主要是每段重算 5 到 8 次的 mix() 顏色字串。把霧量化成 32 階查表後，JS 耗時減半。',
      },
    ],
    featured: false,
  },
  {
    slug: 'threejs-low-poly-game-map',
    title: '低多邊形遊戲地圖的質感從哪來？22 KB three.js 浮島逐一開關 8 個設定，量出像素變化與每幀成本',
    metaDescription:
      '自製 three.js 低多邊形浮島，凍結時間後逐一開關 8 個渲染設定：關 ACES 改變 59.3% 像素且幾乎不花效能，SSAO 在手機尺寸成本 31.7 倍，水面改 GPU 計算讓降速 6 倍的 JS 從 25 ms 降到 1.2 ms。附線上實驗室與量測腳本。',
    excerpt:
      '我們把 22 KB 的 three.js 低多邊形浮島做成線上渲染實驗室，凍結時間後逐像素比對、量每幀成本。關 ACES 改變 59.3% 像素卻幾乎不花效能，SSAO 在手機尺寸成本 31.7 倍，水面改 GPU 計算讓降速 6 倍的 JS 從 25.3 ms 降到 1.2 ms。',
    category: '工程實作',
    tags: ['three.js', 'Low Poly', '低多邊形', 'WebGL', '網頁遊戲', '效能優化', 'Playwright'],
    publishDate: '2026-11-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'three.js 低多邊形場景，哪個渲染設定對畫面影響最大？',
        a: 'ACES 色調映射。在我們的浮島上關掉它改變 59.3% 的像素，每幀成本幾乎不變（136 對 137 ms）。其次是霧 13.5%、陰影 9.2%；flatShading 只有 0.6%。',
      },
      {
        q: 'Bloom 和 SSAO 值得開嗎？',
        a: '桌機可以考慮，手機不建議。1280×720 下只接 EffectComposer 每幀就從 136 ms 變 283 ms，加 Bloom 412 ms、加 SSAO 576 ms；手機直式像素比 3 時，Bloom 是基準的 7.4 倍、SSAO 是 31.7 倍。數字來自 SwiftShader 軟體渲染，是相對比較。',
      },
      {
        q: '手機上 three.js 場景卡頓，先查哪裡？',
        a: '先量 JS。我們的水面每幀在 CPU 更新 8,281 個頂點並重算法線，CPU 降速 6 倍時要 25 到 28 ms，已超過 60 FPS 的 16.7 ms 預算。把波浪公式移進頂點著色器後降到 1.2 ms，畫面像素差是 0。',
      },
      {
        q: 'THREE.MathUtils.smoothstep 跟 GLSL 的 smoothstep 有什麼不同？',
        a: '參數順序相反。three.js 是 smoothstep(x, min, max)，值在第一個；GLSL 是 smoothstep(edge0, edge1, x)，值在最後。照 GLSL 的習慣寫 three.js 版本，島會變成方的。',
      },
    ],
    featured: false,
  },
  {
    slug: 'free-agentic-ai-courses-2026',
    title: '7 門免費 Agentic AI 課 2026-12 重查：AutoGen 已正式封存，我們在 CPU 上實作 HF Unit 1',
    metaDescription:
      '2026-12-23 重查 7 門免費 Agentic AI 課：全部 HTTP 200、AutoGen repo 已 archived。在 CPU 上實作 Hugging Face Unit 1：不設 stop 時 20 次全捏造工具結果，工具改丟例外後答對率 1/5 變 5/5。',
    excerpt:
      '我們在 2026-12-23 用腳本重查 7 門免費 Agentic AI 課，7 個網址全部 200，AutoGen 的 repo 已正式切成 archived。接著在 CPU 上用 ollama 實作 Hugging Face 課的 Unit 1：不設 stop=["Observation:"] 時 2 個模型共 20 次全都自己編工具結果；smolagents 範例的工具改成出錯就丟例外後，答對率從 1/5 變成 5/5。',
    category: 'AI 教學',
    tags: ['AI Agent', 'Agentic AI', '免費課程', 'LangGraph', 'smolagents', 'AutoGen', 'Hugging Face', 'ollama'],
    publishDate: '2026-10-27',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '這 7 門 Agentic AI 課真的都免費嗎？',
        a: 'Hugging Face、微軟和 LangChain Academy 的 4 門免費。DeepLearning.AI 的 3 門在 2026-12-23 仍寫「平台 beta 期間限時免費」，從 10 月掛到 12 月都沒寫結束日期。',
      },
      {
        q: '完全沒基礎，該先上哪一門？',
        a: 'Hugging Face AI Agents Course 或微軟 AI Agents for Beginners 擇一。前者一門課看過 smolagents、LlamaIndex、LangGraph；後者 repo 內有台灣繁中翻譯。上完再進 LangChain Academy 的 LangGraph 課（55 課、6 小時）。',
      },
      {
        q: 'AutoGen 封存了，那門課還要上嗎？',
        a: '當選修。2026-12-23 GitHub API 已回 archived: true（10 月時還是 false），微軟不再提供 bug 與安全修正，繼任者是 Microsoft Agent Framework。課程教的設計模式換框架一樣適用，但不要拿 AutoGen 開新專案。',
      },
      {
        q: '沒有 GPU 能做 Hugging Face 課的 Unit 1 嗎？',
        a: '可以。我們用 ollama 加 options.num_gpu=0（或 Modelfile 的 PARAMETER num_gpu 0）只用 CPU 跑 hermes3:8b，單次回答約 16–18 秒，第一次要多等模型載入約 57 秒。smolagents 用 LiteLLMModel 接 ollama 就不需要 HF token。',
      },
      {
        q: '手寫 ReAct 迴圈為什麼一定要設 stop=["Observation:"]？',
        a: '不設的話模型寫完 Action 不會停下來等工具，而是自己編一段 Observation 接著寫答案。我們用 2 個本機模型各跑 10 次，20 次全部捏造；設了 stop 之後 0 次捏造，20 次都用到真的工具結果。',
      },
      {
        q: 'smolagents 的工具出錯時，該回傳錯誤字串還是丟例外？',
        a: '丟例外。回傳字串時 agent 分不出那是錯誤，我們 5 次有 4 次直接把錯誤訊息當最終答案；改成 raise ValueError 並在訊息寫出正確格式後，smolagents 會把錯誤交回模型重試，5 次全對。',
      },
    ],
    featured: false,
  },
  {
    slug: 'karpathy-asd-ste100-prompt-test',
    title: '中文也能用 ASD-STE100 prompt 嗎？60 份 Opus 5.5 回答實測：中文規則違規少 91%，但最難照做',
    metaDescription:
      '我們把 Karpathy 的「80% ASD-STE100」寫作 prompt 搬到中文：5 題 × 4 種 prompt × 3 次，中文受控規則違規少 91%，但盲評照做容易度最低；英文擴寫句少 58% 且最好讀。附檢查器與原始資料。',
    excerpt:
      '這是一份中文受控寫作實驗：我們寫了 7 條中文規則和檢查器，讓 Opus 5.5 回答 5 題技術問題、4 種 prompt 各 3 次，再用盲評量要點覆蓋與照做容易度。中文規則讓每份違規從 7.9 降到 0.7（−91%），但照做容易度掉到 4.27／5；加流傳的英文擴寫句只降 58%，容易度卻最高（4.67）。',
    category: 'AI 教學',
    tags: ['ASD-STE100', 'Simplified Technical English', 'Prompt Engineering', 'Karpathy', 'Claude', 'LLM 寫作', '受控語言'],
    publishDate: '2026-10-27',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '中文回答也能用 ASD-STE100 prompt 嗎？',
        a: '可以。我們在中文題目的 system prompt 加一句英文「Write about 80% of the way to ASD-STE100」，Opus 5.5 的中文回答平均句長從 18.7 字降到 15.6 字，每份違規少 39%。',
      },
      {
        q: '中文受控規則和英文擴寫句，哪個比較好？',
        a: '看用途。中文 7 條規則讓違規少 91%，但照做容易度掉到 4.27／5，會把但書砍掉；英文擴寫句違規少 58%，照做容易度 4.67 最高。一般文件用擴寫句，逐步照做的 SOP 才用硬規則。',
      },
      {
        q: '為什麼用 claude -p 做批次實驗要先檢查輸出？',
        a: '這次 84 次生成有 24 次是殘缺、亂碼或被中斷的回答，另有 8 份夾帶英文規劃文字。空回答會被算成 0 違規，不過濾的話數字會失真。',
      },
      {
        q: 'Karpathy 原文的 ASD-STE100 prompt 是什麼？',
        a: '原文只寫叫 LLM 用 ASD-STE100 解釋，嫌太嚴時要求「80% of the way to ASD-STE100」。流傳的「Use short sentences, common words, consistent terms, and one action per instruction. Keep the tone natural.」是轉述文章加上去的。',
      },
    ],
    featured: false,
  },
  {
    slug: 'cloudflare-security-audit-skill-test',
    title: 'AI 資安審查多花 29 倍值得嗎？59 個已知漏洞，一句話抓 55 個、Cloudflare 稽核 54 個',
    metaDescription:
      '我們準備一份有 59 個已知漏洞的後端，讓一句話審查、官方 Action 提示詞、Cloudflare security-audit-skill 各跑 3 次對答案。已知漏洞打平，答案卷以外是 16 比 53，附答案卷、腳本與逐項結果。',
    excerpt:
      '我們先寫好 59 項漏洞的答案卷，再讓三種 AI 資安審法各跑 3 次：一句話審查平均抓到 55 個、花 $1.70，Cloudflare 稽核抓到 54 個、花 $49.45。差距出現在答案卷以外，Cloudflare 每次另外找到約 53 個真問題，一句話約 16 個，所以平常用一句話，上線前再跑完整稽核。',
    category: 'AI 工具',
    tags: ['Cloudflare', 'security-audit-skill', 'Claude Code', 'AI 資安審查', 'Vibe Coding', 'Agent Skills'],
    publishDate: '2026-10-27',
    faqItems: [
      {
        q: '用一句話叫 AI 審資安就夠了嗎？',
        a: '常見漏洞夠用。我們的 59 項已知漏洞，一句話審查 3 次平均抓到 55 項，每次 $1.70、約 4 分鐘。牽涉結帳、登入、重設密碼這類多步驟流程時它漏得比較多，上線前值得再跑一次完整稽核。',
      },
      {
        q: 'Cloudflare security-audit-skill 跑一次要多少錢、多久？',
        a: '我們審 79 個檔、6,390 行的後端，用 Opus 5.6、effort high，三次平均 $49.45、77 分鐘，每次開了 47～48 個子代理。主程序回報的花費不含子代理，要另外加總。',
      },
      {
        q: 'Cloudflare 稽核多找到的是什麼？',
        a: '答案卷以外的真問題每次平均 53 個，一句話是 16 個。只有它三次都找到的，包括通行金鑰登入跳過兩階段驗證、改密碼後舊登入仍有效、結帳失敗沒有把庫存加回去。',
      },
      {
        q: '同一種審法要跑幾次？',
        a: '這次一句話審查單次就抓到三次合計的 96%（已知漏洞）與 76%（答案卷以外），多跑的收穫有限。預算夠的話，換一種審法比重跑同一種有用。',
      },
    ],
    featured: false,
  },
  {
    slug: 'grok-bot-what-is-it',
    title: 'Grok Bot 是什麼？和 @grok、@bot 差在哪，讀完官方文件與 452 條更新的整理',
    metaDescription:
      'Grok Bot 是有雲端電腦的付費 AI agent，@grok 是 X 上公開回答的帳號，@bot 則把貼文交給你的 Grok Bot。整理方案、支援地區、批准規則範本，並統計 12 月 452 條更新。',
    excerpt:
      '我們研究「Grok Bot」到底指什麼：逐頁讀官方文件，把 12 月更新紀錄拆成 452 條統計，並比對公開的 @grok 提示詞。@grok 是公開回答的帳號，Grok Bot 是會登入工具做事的付費 agent；452 條改動有 41% 是修正，文中附可直接貼上的批准規則。',
    category: 'AI 工具',
    tags: ['Grok', 'Grok Bot', 'AI Agent', 'xAI', 'X', 'AI 安全'],
    publishDate: '2026-10-29',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Grok Bot 是免費的嗎？',
        a: '不是。官方文件列出的是 The X Subscription 的 Premium、Super、Ultra 與既有付費、團隊方案，Plus 不在名單上。',
      },
      {
        q: '@grok 和 @bot 有什麼不同？',
        a: '@grok 會公開回答問題。@bot 是把貼文交給你自己的 Grok Bot 執行，X 上只回一句已送出，結果在 App 裡看。',
      },
      {
        q: '台灣可以用 @bot 嗎？',
        a: '官方文件的排除名單是澳洲、英國、歐盟、冰島、列支敦斯登和挪威，沒有列出台灣。實際能否使用以 X 帳號登記的國家為準，文中沒有實測。',
      },
      {
        q: 'Grok Bot 會不會自己亂寄信或付款？',
        a: '大部分動作會自動執行，Auto Review 判斷需要時才問你。建議加上 Ask first 規則，並且不要把信用卡存進 Vault，才能逐筆批准。',
      },
      {
        q: 'Telegram 上的 Grok bot 是官方的嗎？',
        a: '沒有查到官方上線紀錄。2025 年 5 月雙方只有口頭宣布，Musk 回覆還沒簽約，請先當成第三方。',
      },
    ],
    featured: false,
  },

  {
    slug: 'ai-trading-bot-22h-replay-monte-carlo',
    title: 'AI 交易機器人 22 小時翻 3.5 倍有多難？6 個幣半年真實 K 線跑 1 萬次，20 倍槓桿只有 0.73% 做得到',
    metaDescription:
      '用 BTC、ETH、SOL、DOGE、PEPE、WIF 半年 5 分鐘 K 線實測：現貨 22 小時最多漲 33.5%，機器人開 20 倍跑 1 萬次中位數剩 0.75 倍，只有 0.73% 到 3.5 倍。',
    excerpt:
      '我們下載 6 個幣半年的 Binance 5 分鐘 K 線，檢查每段 22 小時的漲跌與各槓桿的命中、爆倉率，再讓一個動能機器人在真實行情跑 1 萬次：20 倍槓桿中位數剩 0.75 倍、只有 0.73% 到 3.5 倍；50 倍時 1.95% 能貼截圖，64.4% 剩不到一成。附可調參數的線上模擬器。',
    category: 'AI 工具',
    tags: ['AI 交易機器人', '槓桿', '回測', '蒙地卡羅模擬', '倖存者偏差', '加密貨幣'],
    publishDate: '2026-10-29',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '22 小時翻 3.5 倍需要開幾倍槓桿？',
        a: '2026-06～12 的 BTC、ETH、SOL、DOGE、PEPE、WIF 現貨，22 小時最大漲幅是 WIF 的 33.5%，沒有一段到 3.5 倍。10 倍槓桿要價格順走 25.1%，只有 PEPE、WIF 出現過；20 倍要走 12.6%，命中率 0.5%～5.1%，爆倉率都比命中率高。',
      },
      {
        q: '機器人開 20 倍槓桿，22 小時的結果長怎樣？',
        a: '看前 1 小時漲跌決定方向、停利 3%、停損 1.5% 的機器人在真實 K 線跑 1 萬次：資金中位數 0.75 倍、26.9% 有賺、73 次（0.73%）到 3.5 倍、1.69% 剩不到一成。',
      },
      {
        q: '為什麼網路上看到的都是賺錢截圖？',
        a: '賺錢的人才發文。50 倍槓桿時 1 萬人裡約 195 人能貼出 3.5 倍截圖，同時有 6,442 人剩不到一成；槓桿越高截圖越多，中位數卻越低。',
      },
      {
        q: '影片裡的 GROK BOT 是 xAI 的產品嗎？',
        a: '面板上沒有 xAI 的標示，右上角標著 SIMULATED DATA 與 DEMO。xAI 官方 2026-08 推出的 Grok Bot 是處理 Gmail、CRM 等工作的 agent，不是交易機器人。',
      },
    ],
    featured: false,
  },
  {
    slug: 'motion-prompt-animation-names',
    title: '寫動畫 prompt 時講名稱比講「有質感」準嗎？120 次實測：52 比 32',
    metaDescription:
      '我們讓 AI 照兩種說法各做 60 支動畫，再由兩個模型盲測。講動作名稱命中 52 支，講形容詞 32 支，生成時間也從 15.3 秒降到 9.3 秒。附 264 個動畫名稱的繁中速查表、20 組可播放的實測成品與句型。',
    excerpt:
      '我們挑 20 種動畫手法，各用「講名稱」和「講形容詞」兩種說法請 AI 做 3 次，共 120 支，再由兩個模型盲測：講名稱命中 52 支，講形容詞只有 32 支。文中附逐項結果、失準的原因、可直接套用的句型，以及可以搜尋與一鍵複製的 264 個動畫名稱繁中速查表。',
    category: 'AI 工具',
    tags: ['Motion Prompt', '動畫 prompt', 'CSS 動畫', 'Claude Code', 'AI 前端'],
    publishDate: '2026-10-29',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '跟 AI 要動畫，講名稱真的比講形容詞準嗎？',
        a: '2026-12-24 我們用 20 種手法各測 3 次。兩位模型評審都認出指定手法的，講名稱是 60 支裡 52 支，講形容詞是 60 支裡 32 支。',
      },
      {
        q: '不知道動畫叫什麼名字怎麼辦？',
        a: '可以用文中的繁中速查表搜尋「彈」「卡片」「轉場」等中文詞，264 個名稱都有一句話說明和可以複製的例句。',
      },
      {
        q: '哪些動畫只講形容詞也做得出來？',
        a: '這次實測裡，依序錯開、迸發、線條描繪、數字滾動、擠壓與拉伸、形狀變形、翻轉這 7 種，兩種說法都是 3 次全中。畫面本身已經暗示做法時，形容詞就夠用。',
      },
      {
        q: '為什麼 AI 做的動畫播完標題就不見了？',
        a: '常見原因是 prompt 沒有寫最後畫面，或貼上的規格包含退場。加上「播完停在完整標題，不要退場，不要循環」就能避免。',
      },
      {
        q: 'Motion Prompt 可以商用嗎？',
        a: '名稱表採 MIT 授權，可以商用，散布時要保留授權聲明。',
      },
    ],
    featured: false,
  },
  {
    slug: 'youtube-ai-summary-verify-quote-transcript',
    title: 'YouTube AI 摘要怎麼驗證？附原句再回查字幕，318 條假引文實測',
    metaDescription:
      '要求 Claude 每個重點附逐字原句與秒數，再用 Python 回字幕比對。5 支影片 50 條全過；用 318 條改壞的引文攻擊，修正後英文單詞竄改漏網從 63/95 降到 1/95，附可下載腳本。',
    excerpt:
      '我們研究怎麼不重看影片就能檢查 AI 摘要：讓 Claude 附逐字原句和秒數，程式回字幕前後 90 秒找那句話，再用 318 條故意改壞的引文攻擊這個檢查。5 支影片 50 條真引文全數通過，但舊版比對會放行 63/95 句只改一個詞的英文引文，修正後剩 1 句，中文也從幾乎全放行變成全部擋下。',
    category: 'AI 教學',
    tags: ['YouTube 字幕', 'AI 摘要', 'Claude Code', 'youtube-transcript-api', '幻覺檢查', 'Python'],
    publishDate: '2026-10-29',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '為什麼不直接相信 AI 的影片摘要？',
        a: '摘要本身看不出哪一句是影片講的、哪一句是模型補的。要求每個重點附逐字原句和秒數後，程式可以回字幕檢查，人也可以點時間戳對照。',
      },
      {
        q: 'AI 意思對但沒有逐字照抄，會被判失敗嗎？',
        a: '會。新版要求整句逐字相符，換句話說的引文 40/40 被擋。程式分不出忠實改寫和看起來像的編造，擋下來再由人看一眼比較安全。',
      },
      {
        q: '為什麼不用相似度分數就好？',
        a: '實測相似度門檻 0.6 會放行 25/40 句被加減否定詞的引文，因為一句話只改一個詞，其餘部分仍然高度相似。去掉空白標點後要求整句相符，既能容忍字幕斷行，也擋得住單詞竄改。',
      },
      {
        q: '中文影片可以用嗎？',
        a: '可以，前提是清理文字時要保留中文字。舊版只留英數字，中文引文會變空字串而永遠通過；改用 isalnum 判斷後，中文 63 條假引文全部被擋。',
      },
      {
        q: '沒有字幕的影片怎麼辦？',
        a: '先用 Whisper 或 WhisperX 轉錄成帶秒數的逐字稿，存成同樣的 JSON 格式，後面的重點與驗證步驟就能照用。',
      },
    ],
    featured: false,
  },


  {
    slug: 'gitdiagram-gitingest-github-url-trick',
    title: 'gitdiagram 架構圖準嗎？我們拿 4 個 repo 逐條對原始碼：72 條連線 61 條有 import 證據',
    metaDescription:
      '我們把 gitdiagram 為 click、ky、hono、vite 畫的架構圖逐條對回 2026-12 的原始碼：72 條連線 61 條有 import 證據，7 條指向已刪除的檔案。gitingest 本機實測排除測試與 lock 檔可少 55–76% token，附檢查腳本與私有 repo 隱私整理。',
    excerpt:
      '我們用腳本把 gitdiagram 為 4 個開源 repo 畫的架構圖逐條對回原始碼，再用 gitingest CLI 在本機量三種過濾條件的 token 數。72 條連線有 61 條找得到 import，錯的多半是圖過期後留下的已刪除模組；gitingest 排除測試與 lock 檔可少 55–76% token。',
    category: 'AI 工具',
    tags: ['gitdiagram', 'gitingest', 'GitHub', '架構圖', 'Token', 'Claude Code'],
    publishDate: '2026-10-30',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'gitdiagram 畫的架構圖可以直接相信嗎？',
        a: '我們檢查 4 個 repo 的 72 條程式碼連線，61 條有 import 證據。錯誤集中在過期的圖：hono 的圖日期是 2026-11-10，卻畫了 2026-10-02 就移除的 5 個 adapter。先看 .md 開頭的 last updated 日期，點方塊確認檔案還在。',
      },
      {
        q: 'gitingest 抓整個 repo 要多少 token？',
        a: '2026-12-23 在本機實測：ky 30.8 萬、click 42.5 萬、hono 100 萬、vite 180 萬（gitingest 以 o200k_base 估算）。排除測試、文件、lock 檔與 changelog 後少 55–76%，只抓原始碼資料夾再少一半。',
      },
      {
        q: '為什麼 gitingest 網頁版跟 CLI 抓出來的數字不一樣？',
        a: '網頁版預設只收 50kB 以下的檔，CLI 預設上限是 10MB。另外 CLI 對本機資料夾跑時，沒寫進 .gitignore 的產物也會被收進去，要用 -e 或 .gitingestignore 排除。',
      },
      {
        q: '公司 GitLab 的私有專案可以用嗎？',
        a: '先 git clone 到本機，再用 gitingest CLI 對資料夾跑，原始碼不會離開本機。gitdiagram 只吃 GitHub 網址，私有 repo 要授權給它，內容會送給它的 AI 供應商產圖。',
      },
    ],
    featured: false,
  },
  {
    slug: 'korea-online-temple-sansa-server-sharding',
    title: '線上活動擠爆伺服器怎麼辦？仿做 3D 禪堂壓測 5000 人，單一程序只回得出 5% 動作，拆 4 程序後 p95 121 毫秒',
    metaDescription:
      '仿做韓國線上寺廟산사的 3D 禪堂，壓測 1000 到 1 萬人、比較 3 種分片：5000 人單程序回音率 5%，分 4 程序 p95 121 ms。附 AWS 與 Cloudflare 成本模型和可重跑原始碼。',
    excerpt:
      '我們仿做一間 3D 線上禪堂，比較 3 種分片做法，壓測 1000 到 5000 人共 15 組：5000 人時只開 1 個程序全數崩潰，分到 4 個程序後 p95 121 ms。依實測流量試算，一場 2 小時活動在 AWS 首爾約 110 美元。',
    category: '工程實作',
    tags: ['壓測', 'WebSocket', '分片', 'AOI', 'Cloudflare Durable Objects', '即時多人', 'Three.js', '산사'],
    publishDate: '2026-10-30',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '只靠 10 Hz 批次廣播、不分房夠嗎？',
        a: '不夠。批次能把封包數降下來，但每一包還是要放房裡所有有動的人。我們的伺服器已經開著批次，單一大房 2000 人時回音率仍只剩 0.52。',
      },
      {
        q: '分房和九宮格視野要選哪個？',
        a: '看人會不會擠。人群分散時九宮格最省流量，1000 人時每人下載量是分房的 1/4.4；全場看同一個焦點的法會、講座、演唱會用分房，並讓房間分到多個程序。',
      },
      {
        q: '一場 5000 人、2 小時的線上活動要花多少錢？',
        a: '照實測每人每秒 0.024 MB 算，AWS 首爾出站約 868 GB、約 110 美元，主機只要 0.33 美元；照 Cloudflare Durable Objects 官方價目表試算約 6 美元，但我們沒有實際部署到 Cloudflare。價格查詢日 2026-12-24。',
      },
      {
        q: '這組壓測數字可以當正式環境容量嗎？',
        a: '不行。壓測端和伺服器在同一台 32 執行緒 Windows 機器，延遲也包含最多 100 ms 的 tick 等待。它證明的是同樣人數下哪種做法先崩、崩在哪裡。',
      },
    ],
    featured: false,
  },
  {
    slug: 'kdp-ai-coloring-book-side-hustle-royalty-math',
    title: 'AI 著色本上架 KDP 一本實拿多少？照官方公式重算，再親手做一本 24 張圖的內頁',
    metaDescription:
      '照 2026-12 KDP 官方費率重算：8.5×11 吋 110 頁內、定價 9.99 美元每本實拿 3.15 美元。附版稅試算網頁、24 張圖 50 頁內頁 PDF、KDP 規格檢查器與暢銷榜 46 本分析。',
    excerpt:
      '我照 2026-12-23 的 KDP 官方版稅與印刷費重算，定價 9.99 美元、110 頁以內的大開本著色本每本實拿 3.15 美元，9.98 美元只剩 2.15。再用 Python 做出 24 張圖、50 頁的內頁，自寫檢查器抓到字型沒嵌入，修到 PASS；暢銷榜 20 本 KDP 自出版書有 16 本停在 110 頁印刷費分界內。',
    category: '工程師日常',
    tags: ['Amazon KDP', '著色本', '副業', 'AI 生成圖片', '版稅試算', '副業案例'],
    publishDate: '2026-10-30',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'KDP 著色本的印刷費怎麼算？',
        a: '美國站黑白平裝，24 到 110 頁收固定費：Regular 尺寸 2.30 美元、Large 尺寸 2.84 美元；超過 110 頁是 1.00 美元加每頁 0.012（Regular）或 0.017（Large）。寬超過 6.12 吋或高超過 9 吋算 Large，所以 8.5×11 吋的著色本用 2.84 美元。',
      },
      {
        q: '著色本定價 9.98 和 9.99 美元差在哪？',
        a: '美國站定價 9.99 美元以上版稅率 60%，9.98 美元以下 50%。8.5×11 吋、110 頁以內的書，9.98 美元每本實拿約 2.15 美元，9.99 美元約 3.15 美元，差了一美元。',
      },
      {
        q: '用 AI 生成的著色本上架 KDP 要申報嗎？',
        a: '要。KDP 把 AI 工具產生的文字、圖片或翻譯定義為 AI-generated，封面和內頁圖都算，上架新書時必須告知。只用 AI 編修自己創作的內容算 AI-assisted，不用申報。兩種都要自己確保不侵權。',
      },
      {
        q: 'Amazon 商品頁的評分數可以當銷量嗎？',
        a: '不行。商品頁括號裡的數字是評分數，Amazon 商品頁不顯示銷量，兩者之間也沒有官方換算。',
      },
      {
        q: '著色本為什麼大多停在 110 頁以內？',
        a: '美國站黑白大開本 24 到 110 頁印刷費固定 2.84 美元，111 頁起改成 1.00 美元加每頁 0.017。2026-12-23 抓的成人著色本暢銷榜前 46 名裡，20 本 KDP 自出版書有 16 本落在 86 到 110 頁。',
      },
      {
        q: 'KDP 新聞紙（groundwood）比較便宜嗎？',
        a: '黑白大開本 24 到 112 頁每本 2.75 美元，比白紙的 2.84 美元便宜 0.09 美元。紙張透墨程度要自己訂樣書確認。',
      },
    ],
    featured: false,
  },
  {
    slug: 'instagram-agent-skill-chinese-test',
    title: '中文短影音腳本怎麼估秒數、抓 AI 腔？實測 109 段口播與 1,821 篇問答',
    metaDescription:
      '英文短影音工具把 74 個單位的中文腳本估成 1.8 秒。我們量了 109 段中文口播，用自己的語速校準後誤差 11.9%；中文 AI 偵測抓得到 2022 年 ChatGPT 90%，2026 年 Opus 只有 5%。附估時頁與工具。',
    excerpt:
      '我們用 109 段真實中文口播和 1,821 篇中文問答，測試英文短影音工具能不能估中文秒數、抓 AI 腔。估時用自己的語速校準後，誤差降到 11.9%；AI 偵測抓得到 2022 年 ChatGPT 的 90%，2026 年的 Opus 卻只抓到 5%。',
    category: 'AI 工具',
    tags: ['instagram-agent-skill', 'Claude Code', 'Claude Skill', 'Instagram', 'Reels', '短影音腳本', 'AI 偵測', '中文化', 'Python'],
    publishDate: '2026-10-30',
    updateDate: '2026-12-24',
    faqItems: [
      { q: '60 秒的中文短影音要寫幾個字？', a: '語速中等大約 270 個單位，慢的人約 180 個，快的人約 350 個。中文字、英文單字、每一位數字各算一個單位。先念一次校準，比套用平均值準。' },
      { q: '英文的 instagram-agent-skill 可以估中文腳本秒數嗎？', a: '不行。原版只數英文字母和數字，把一份 74 個單位的中文腳本算成 5 個字、1.8 秒。在 27 段約 40 秒的中文口播上，少估了 98%。' },
      { q: 'AI 偵測分數很低，就代表是真人寫的嗎？', a: '不代表。我們的中文偵測器抓得到 2022 年 ChatGPT 的 90%，但 40 篇 2026 年 Opus 寫的回答只抓到 2 篇。' },
    ],
    featured: false,
  },
  {
    slug: 'ai-character-sheet-prompt-face-test',
    title: 'AI 角色設定表能鎖住臉嗎？我們量了 33 張臉：小模型附了也不像，還會帶走背景',
    metaDescription:
      '附上角色設定表，AI 會畫出同一張臉嗎？我們用臉部辨識量 33 張圖：Codex 附表 0.57、只給文字 0.43；本機 SD1.5 附了仍只有 0.12。附量測程式與提示詞。',
    excerpt:
      '我們用臉部辨識程式比較附設定表和只給文字的差別。大模型附表後更像，小模型的臉仍然不像，學走的是髮型、衣服和灰色背景。附設定表提示詞、可下載的量測程式和 30 張對照圖。',
    category: 'AI 工具',
    tags: ['AI 生圖', '角色設定表', '角色一致性', '臉部相似度', 'IP-Adapter', 'Stable Diffusion', 'Prompt'],
    publishDate: '2026-10-30',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '附上角色設定表，臉就不會跑掉嗎？',
        a: '看模型。Codex 的生圖附表後，跟設定表的平均相似度是 0.57 和 0.51，只給文字是 0.43。本機的 SD1.5 附表後 10 張平均只有 0.12，沒有一張過同一人的門檻 0.363。',
      },
      {
        q: '只寫很詳細的角色描述，可以嗎？',
        a: '大模型的服裝和髮型可以。我們用 SD1.5 測 10 張，外套顏色只對 6 張、髮型只對 5 張，所以小模型連衣服都需要參考圖。',
      },
      {
        q: '為什麼附了設定表，背景會不見？',
        a: '參考圖會連灰色背景一起影響結果。我們的本機測試裡，附設定表和附臉部特寫共 20 張，夜市背景全部消失。',
      },
      {
        q: '怎麼知道畫出來的是不是同一個人？',
        a: '用臉部辨識工具量。我們用 OpenCV 的 YuNet 找臉、SFace 比對，0.363 以上算同一人。這個門檻是用真人照片訂的，用在 AI 人物上只能當參考。',
      },
    ],
    featured: false,
  },
  {
    slug: 'instagram-agent-skill-chinese-hook-caption',
    title: '中文短影音開場評分有用嗎？實測 1,484 支 Shorts：抓得到爛開場，挑不出爆款',
    metaDescription:
      '用 15 個中文頻道、1,484 支 Shorts 實測開場評分：挑爆款 AUC 0.47，跟擲硬幣差不多；抓爛開場 0.88。原版只數到 24% 的中文 hashtag。附線上檢查頁、Python 工具與匿名資料。',
    excerpt:
      '我們用 15 個中文頻道的 1,484 支 Shorts、100 句真實口播開場和 654 則影片說明，重做一次 instagram-agent-skill 的開場評分驗證。評分挑爆款的 AUC 只有 0.47，抓爛開場有 0.88，所以我們拿掉總分，改成擋下、提醒、通過三種結論。',
    category: 'AI 工具',
    tags: ['instagram-agent-skill', 'Claude Skill', 'Instagram', 'Reels', '短影音開場', 'hashtag', '中文化', 'Python'],
    publishDate: '2026-11-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '開場評分高，影片就會紅嗎？',
        a: '不會。15 個中文頻道的實測裡，評分把爆款排在前面的機率是 47%，跟擲硬幣差不多。它適合用來刪掉爛開場。',
      },
      {
        q: 'Instagram 的 hashtag 最多能放幾個？',
        a: '5 個。Instagram 在 2025 年 12 月宣布逐步把貼文和 Reels 的上限改成 5 個。原版工具只認英數標籤，檢查中文文案時要換掉規則。',
      },
      {
        q: '我的開場被擋下，一定要改嗎？',
        a: '建議先看原因。100 句真實開場裡有 1 句是誤擋，另外 12 句確實是打招呼或前言。這些影片照樣有人看，擋下的意思是前 3 秒沒有講到重點。',
      },
    ],
    featured: false,
  },
  {
    slug: 'nvidia-skillspector-claude-code-skill-scan',
    title: 'SkillSpector 擋得住惡意 skill 嗎？20 支對照組＋市場 170 支實測：靜態只擋 2/10，開 LLM 擋 10/10',
    metaDescription:
      '用 SkillSpector v2.14.0 掃自寫 10 惡意＋10 正常 skill、skills.sh 熱門 170 支與本機 134 支：靜態只擋 2/10 惡意，LLM 複審 10/10；市場 34 支 DO NOT INSTALL 人工複查 0 支惡意。',
    excerpt:
      '我們在 2026-12-24 用 SkillSpector v2.14.0 掃了三組 skill，並逐條人工複查。自寫對照組裡，靜態模式只把 10 支惡意中的 2 支判 DO NOT INSTALL，開 claude_cli LLM 複審擋下 10/10；skills.sh 熱門 170 支有 34 支（20%）被判不建議安裝，人工複查 0 支是惡意。附對照組、腳本與複查表。',
    category: 'AI 工具',
    tags: ['SkillSpector', 'NVIDIA', 'Claude Code', 'Claude Skill', 'Agent Skills', '資安掃描', 'Prompt Injection'],
    publishDate: '2026-11-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'SkillSpector 一定要 API key 嗎？',
        a: '不用。靜態模式加 --no-llm 完全在本機跑；要開 LLM 複審時，設 SKILLSPECTOR_PROVIDER=claude_cli 就會用本機已登入的 claude CLI，不必另外申請 API key。',
      },
      {
        q: 'SkillSpector 靜態模式擋得住惡意 skill 嗎？',
        a: '擋不太住。v2.14.0 對我自寫的 10 支惡意 skill，靜態只判 2 支 DO NOT INSTALL，7 支 CAUTION、1 支 SAFE；CAUTION 的 exit code 是 0，照預設接安裝腳本會放行 8 支。開 claude_cli LLM 複審後 10 支全擋。',
      },
      {
        q: 'SkillSpector 判 DO NOT INSTALL 是不是代表有毒？',
        a: '不是。skills.sh 熱門 170 支裡 34 支被判 DO NOT INSTALL，我逐條人工複查 0 支惡意：15 支字面誤判或分析不完整、14 支是說明文件提到憑證路徑、2 支寫的是禁止、3 支是功能需要且與用途一致。',
      },
      {
        q: 'LLM 複審要多久？',
        a: '我記錄的 19 支，每支 35 到 90 秒，中位數約 56 秒。適合裝陌生 skill 前跑一次，不適合全量掃整個 skill 庫。',
      },
      {
        q: '「每 4 個 skill 就有 1 個有漏洞」是 NVIDIA 的研究嗎？',
        a: '不是。出處是 arXiv 論文 2601.10338〈Agent Skills in the Wild〉：收集 42,447 個 skill、分析 31,132 個，26.1% 至少有一個漏洞，作者不是 NVIDIA。',
      },
    ],
    featured: false,
  },
  {
    slug: 'harness2-google-self-improving-agent-harness',
    title: '模型不換，只改提示能變多強？Harness² 迷你版實測 120 次：答對率 40% 到 100%',
    metaDescription: '照 Google Harness² 做迷你版，凍結 Claude Haiku 4.5 只改 harness，120 次考試加 McNemar 檢定：10/25 變 25/25。但只改一次提示也是 25/25，成本少很多。',
    excerpt: '我們照 Google 開源的 Harness² 做迷你版，凍結 Claude Haiku 4.5，只讓另一個模型改它的系統提示，再用 40 份新帳本考 120 次。答對率從 10/25 變成 25/25，p 值小於 0.001；但只改一次提示也拿到同樣的 25/25。',
    category: 'AI 工具',
    tags: ['Harness²', 'Harness Engineering', 'Google Research', 'AI Agent', 'Claude Code', 'claude -p', 'Agent Skills'],
    publishDate: '2026-11-01',
    faqItems: [
      {
        q: 'Harness² 是什麼？',
        a: 'Google Research 開源的方法：模型凍結不動，讓另一個模型反覆改它外圍的系統提示、工具說明與腳本，靠比較多次執行的差異判斷改得好不好，不需要標準答案。',
      },
      {
        q: '只改 harness 真的會變強嗎？',
        a: '在我們的帳本題會。Claude Haiku 4.5 從 10/25 變成 25/25，15 題變對、0 題變錯，McNemar 精確檢定 p 值約 0.00006。',
      },
      {
        q: '需要跑完整的多輪流程嗎？',
        a: '我們的結果看不出必要。請強模型改一次提示就拿到 25/25，成本 $0.11；三輪版的編輯費是 $0.90，分數相同。',
      },
      {
        q: '規則改變後，改好的 harness 還能用嗎？',
        a: '還有用但會退步。換月份、匯率和去重方向後，只改一次是 12/15，三輪版 11/15，原始版 5/15。',
      },
      {
        q: '自己的專案要從哪裡開始？',
        a: '先準備 20 個以上有標準答案的案例並量起點，再請強模型改一次提示、重考。分數不夠才需要迴圈。',
      },
    ],
    featured: false,
    updateDate: '2026-12-24',
  },
  {
    slug: 'hookace-first-6-seconds-retention',
    title: '前 6 秒開場分數能預測短影音觀看數嗎？我們測 87 支中文 Shorts：規則版 ρ = −0.17、Claude 盲評 ρ = 0.10',
    metaDescription:
      '用 Whisper 取 87 支中文 YouTube Shorts 的前 6 秒口播，拿規則版 Hook6 與 Claude 盲評打分，跟公開觀看數比：Spearman ρ 分別 −0.17、0.10，都不顯著；實測語速中位數每秒 4.83 字。',
    excerpt:
      '我們抓 87 支有中文口播的 Shorts，用 Whisper 取出前 6 秒逐字稿，拿免費規則版 Hook6 和 Claude 盲評各打一次分，跟公開觀看數算相關：ρ = −0.17 與 0.10，都預測不了；兩者彼此只有 −0.03。HookAce 這類付費前 6 秒留存預測同樣是 AI 推估，適合比兩版開場，不適合預測流量。',
    category: 'AI 工具',
    tags: ['短影音', '前 6 秒留存', 'Hook', 'Shorts', 'Whisper', 'HookAce', 'Claude'],
    publishDate: '2026-11-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '前 6 秒開場分數能預測短影音觀看數嗎？',
        a: '我們用 87 支中文 Shorts 測，不能。規則版 Hook6 跟觀看數 Spearman ρ = −0.17、Claude 盲評 ρ = 0.10，都不顯著。開場分數適合比較同一支片的兩版開場，不適合預測流量。',
      },
      {
        q: 'HookAce 的逐秒留存是真實數據嗎？',
        a: '不是。商品頁寫明結果「皆為 AI 預測，並非平台實際數據」。2026-12-24 查詢已售 1,459 份，月訂 US$19.99。',
      },
      {
        q: '中文短影音口播一秒講幾個字？',
        a: '我們量 87 段前 6 秒口播，中位數每秒 4.83 字，四分位 3.67 到 5.56 字。中文一字算一個單位，英數字串整串算一個。',
      },
      {
        q: 'Hook6 和 Claude 評分結果一致嗎？',
        a: '在 5 段自己寫的範例稿上 ρ = 0.8，在 87 段真實口播上只剩 −0.03。範例稿結構整齊，會高估評分工具之間的一致性。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-motion-prompt-animation-spec',
    title: '叫 AI「加一點動畫」會發生什麼？27 頁實測：9 頁全部停不下來，補一句話就解決',
    metaDescription:
      '我們請 3 個 Claude 模型用三種說法做 27 頁網站。只說「加一點動畫」的 9 頁都有無限循環，最多 26 個動畫同時在跑；補一句「播完就停」就全部靜止。附四段動畫規格模板、並排對照頁與檢查工具。',
    excerpt:
      '同一個品牌首頁，我們用「加一點動畫」、四段規格、「播完就停」三種說法各做 9 頁，再用瀏覽器量測。只說加一點動畫的 9 頁全部停不下來，補一句話就歸零。文中附可以並排播放的 27 頁成品、四段規格模板，以及能自動檢查動畫有沒有停的小工具。',
    category: 'AI 工具',
    tags: ['Claude Code', '網頁動畫', 'Motion', '動畫規格', 'prompt'],
    publishDate: '2026-11-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '叫 AI 加動畫，為什麼頁面會一直晃？',
        a: '模型常把「加一點動畫」做成飄落、浮動、旋轉這類無限循環。2026-12-24 實測 3 個 Claude 模型共 9 頁，每一頁的程式碼都有無限循環。',
      },
      {
        q: '怎麼讓 AI 做的動畫播完就停？',
        a: '在 prompt 加一句「所有動畫播完就停，不要 repeat: Infinity，也不要 CSS infinite」。實測 9 頁在第 8 秒後全部靜止。',
      },
      {
        q: '動畫規格要寫哪些欄位？',
        a: '誰動、從哪裡來、怎麼動、什麼時候動，再加一段邊界：播完就停、只做列出的動畫、減少動態效果時只淡入。實測四段規格的 9 頁都做到全部 10 個指定項目。',
      },
      {
        q: '怎麼檢查網頁上還有沒有動畫在跑？',
        a: '在瀏覽器主控台執行 document.getAnimations()，數狀態是 running 的項目，再比對前後一秒的截圖。文中的 lint-motion.mjs 會自動做這兩件事。',
      },
    ],
    featured: false,
  },
  {
    slug: 'enterprise-ai-8-layers-chloe',
    title: '企業 AI 客服只接模型夠嗎？我們跑 750 次問答：8 層版答對 147/150，兩個小改動疊加掉到 114',
    metaDescription:
      '我們實作 8 層 AI 客服並用 50 題測 5 種設定：只接模型 77/150，8 層 147/150；改一行提示詞又放競品表，掉到 114，AI 開始推薦對手。附程式與全部回答。',
    excerpt:
      '我們做了一隻虛構家電品牌的 AI 客服，用 50 題、5 種設定、750 筆回答測它。8 層全開 147/150；改一行提示詞或放一份競品表都只掉幾分，兩件事疊在一起就掉到 114，開始推薦對手。',
    category: '工程實作',
    tags: ['企業 AI', 'AI 客服', 'RAG', '護欄', '回歸測試', 'Claude'],
    publishDate: '2026-11-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '企業 AI 客服只接一個模型夠用嗎？',
        a: '在我們的 50 題 × 3 輪測試裡，只接模型加一句角色設定答對 77/150，補上檢索、工具、權限等 8 層後是 147/150。差距主要在產品規格、庫存和退貨政策，因為模型沒有公司資料。',
      },
      {
        q: '為什麼 AI 客服會推薦競爭對手？',
        a: '我們測到的是兩個改動疊加：提示詞改成客觀比較各品牌，知識庫又有一份競品比較表。單獨改一項只掉 2 到 5 分，兩項同時存在掉 33 分。',
      },
      {
        q: 'AI 客服的輸出護欄該用關鍵字還是模型？',
        a: '關鍵字版攔到全部 40 筆壞回答，但誤殺 61 筆好回答；模型版零誤殺，漏掉 15 筆。不能提到對手就選關鍵字，重視對話品質就選模型並持續補測試題。',
      },
      {
        q: '改 AI 客服的提示詞之前要做什麼？',
        a: '先用固定題目跑一次並存下模型原始回答，改完再跑一次比較。知識庫新增文件時也要跑同一批題目，因為問題可能出在提示詞和文件的組合。',
      },
      {
        q: 'RAG 明明有資料，AI 卻說不知道怎麼辦？',
        a: '先看檢索紀錄有沒有撈到那筆資料。我們的退貨題是關鍵字「退貨」對不上客人說的「可以退嗎」，補上「退」並取前 3 筆後，從 0/10 變 10/10。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-reel-auto-edit-pipeline',
    title: 'Claude 剪口播影片剪得準嗎？5 段口播、4 種剪法對照：贅詞與重講 13 處全部剪對',
    metaDescription:
      '用 5 段有標準答案的口播比較 4 種剪法：只看音量刪對 0 處，固定規則 8 處，Claude 讀逐字稿 13 處全對，每次不到 0.03 美元。附 Python 程式、試聽頁與 CPU 耗時。',
    excerpt:
      '我們做了 5 段口播，事先記下 7 處贅詞和 6 處講錯重來，再讓 4 種剪法各剪一次。只看音量的做法一處都沒刪，固定規則刪對 8 處，Claude 讀逐字稿刪對 13 處。程式、試聽對照與計分方法都能下載，也寫出響度和字幕還會出錯的地方。',
    category: 'AI 工具',
    tags: ['Claude Code', 'ffmpeg', 'faster-whisper', '短影音剪輯', 'Reels', '自動字幕', '實測'],
    publishDate: '2026-11-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude 可以直接剪影片嗎？',
        a: 'Claude 讀的是帶秒數的逐字稿，決定哪幾段要刪，實際剪接由 ffmpeg 執行。我們的測試裡，它把 13 處贅詞與重講全部挑對，真人朗讀那段沒有誤刪。',
      },
      {
        q: 'auto-editor 和 Claude 剪輯差在哪？',
        a: 'auto-editor 預設只看音量，能剪停頓，但剪不掉「嗯」和講錯重來的句子。我們的 13 處測試中它刪對 0 處，Claude 刪對 13 處。如果照稿念、很少講錯，只剪停頓就夠。',
      },
      {
        q: '沒有顯示卡可以用 AI 剪口播嗎？',
        a: '可以。38.3 秒的口播全部用 CPU 跑，從頭到成品 3 分 14 秒，其中語音辨識占 185.6 秒。量測時電腦同時有其他工作，屬於偏慢的數字。',
      },
      {
        q: '用 Claude 剪一支口播要多少錢？',
        a: '30 到 46 秒的口播，每次判斷約 3,800 到 4,000 token，費用 0.001 到 0.027 美元。語音辨識與剪接在本機執行，不另外收費。',
      },
      {
        q: '影片內容會上傳嗎？',
        a: '影片和聲音留在本機，只有逐字稿文字會送到 Anthropic。內容不能外傳時，可以改用規則模式，全程在本機執行，但會漏掉部分贅詞與重講。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-i-have-adhd-skill-ab-test',
    title: 'i-have-adhd skill 真的讓 Claude 回答更好用嗎？60 次中文 A/B：短 38%，盲評卻 39 比 48',
    metaDescription:
      '用 Claude Code 2.1.351 重跑 i-have-adhd v0.5.0：6 題中文開發題各 5 次，回答短 38%，3 個模型盲評 90 票 39 比 48，部署教學輸 1 比 14，thinking 30/30 觸發讓每次費用多 52%。附腳本與原始數據。',
    excerpt:
      'i-have-adhd 是 GitHub 6.7 萬星的 MIT 開源 skill，一份 10 條規則的 SKILL.md，讓 Claude 第一行就給動作。我們用 Claude Code 2.1.351 跑 60 次中文 A/B 加 90 票盲評：回答短 38%，修 bug 和事故時勝出，部署教學卻 1 比 14 落敗，每次費用還多 52%——適合救火時手動開，不適合 always-on。',
    category: 'AI 工具',
    tags: ['Claude Code', 'i-have-adhd', 'Claude Code Skill', 'Plugin', 'CLAUDE.md', 'A/B 測試', '盲評', '實測'],
    publishDate: '2026-11-01',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'i-have-adhd 讓回答變短，品質有變好嗎？',
        a: '2026-12-23 用 Sonnet 5.5 跑 6 題各 5 次，再讓 haiku、sonnet、opus 盲評 90 票：沒掛 skill 拿 48 票、掛 skill 拿 39 票。修單一 bug 和外洩事故時 skill 贏，部署教學 1 比 14 輸，因為常見的坑被當成旁支砍掉。',
      },
      {
        q: '回答變短會比較省 tokens 嗎？',
        a: '不會。字數少 38%，計費輸出 tokens 只少 9%：skill 讓 30 次回答全部觸發 thinking，沒掛時只有 10 次。加上每次多送 7,201 字元的規則，平均費用從 0.0128 美元變 0.0195 美元，多 52%。',
      },
      {
        q: 'i-have-adhd 裝了之後會自動生效嗎？',
        a: '不會。SKILL.md 設了 disable-model-invocation: true，要在對話裡打 /i-have-adhd 才套用。建立 ~/.claude/.i-have-adhd-always 旗標檔，plugin 的 SessionStart hook 才會每個 session 自動注入；依實測結果不建議開。',
      },
      {
        q: '已經有 CLAUDE.md 還需要裝嗎？',
        a: '不用整包裝。值得抄的是三條：結尾給一個具體下一步、時間估算用分鐘、清單最多 5 項。壓掉旁支那條不建議抄，盲評輸掉的部署題和 Spring Boot 題都輸在它。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-hand-drawn-animation-englishman-in-new-york',
    title: 'AI 手繪 MV 的切點有對拍嗎？我們量了 103.4 BPM 與 12 刀：只有 2 刀在拍上，於是做了拍點分鏡規劃器',
    metaDescription:
      '一支 3,703 萬觀看的 AI 手繪 MV，用 PySceneDetect 與 librosa 量出 12 個切點與 103.36 BPM，以合成測試曲校正 28 ms 誤差、做 20,000 次置換檢定：只有 2 刀落在拍點 1 格內（p=0.55）。附線上拍點分鏡規劃器、分析腳本與數據。',
    excerpt:
      '我們量了一支 46.6 秒、13 鏡的 AI 手繪 MV：12 個切點和 79 個拍點都用程式抓，拍點先用自己合成、答案已知的測試曲校正 28 ms 誤差，再和隨機亂切做置換檢定。結果只有 2 刀落在拍點 1 格內，隨機期望 1.8 刀，p=0.55；剪接跟著 4.04 秒的生成長度走。我們把方法做成線上拍點分鏡規劃器，照它排的色卡樣片 5 刀全在拍點 ±6 ms 內。',
    category: 'AI 工具',
    tags: ['AI 動畫', 'AI MV', 'AI 影片', '手繪動畫', '分鏡', '節拍偵測', 'librosa', 'PySceneDetect'],
    publishDate: '2026-11-03',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'AI 動畫 MV 的切點要怎麼對上音樂節拍？',
        a: '先量出歌曲的 BPM 和每一拍的時間，再把每鏡長度設成整數拍、而且不超過 AI 影片單次生成的長度。例如 103.36 BPM、每次生成 4 秒時，每鏡 6 拍是 3.483 秒，約 84 格，生成片段從尾端剪掉 13 格就會對拍。拍點分鏡規劃器可以上傳歌曲自動排出這張鏡表。',
      },
      {
        q: '怎麼判斷一支影片的切點有沒有對拍？',
        a: '量出切點和拍點後，數有幾刀落在拍點 ±1 格內，再和隨機亂切比較：每刀亂切命中的機率是 2×容許範圍÷拍長。這支 MV 在 ±42 ms 內只有 2 刀，隨機期望 1.8 刀，置換檢定 p=0.55，所以判定沒有刻意對拍。',
      },
      {
        q: 'librosa 的 beat_track 量出來的拍點準嗎？',
        a: '我們用自己合成、答案已知的 96 BPM 測試曲實測，librosa 0.11 的拍點中位數晚了 28 ms，BPM 讀成 95.7（以 hop 為單位量化，誤差 0.3%）。28 ms 已經超過 24 fps 的半格，判斷是否對拍前要先校正。',
      },
      {
        q: 'PySceneDetect 該用 ContentDetector 還是 AdaptiveDetector？',
        a: '主角穿大面積黑衣、常有前景物體掃過畫面的動畫，用 AdaptiveDetector。這支片的 ContentDetector 多抓了一個不存在的切點，還把真切點抓偏 0.4 秒；AdaptiveDetector 拿前後一段時間的平均差異當基準，12 個切點都和逐格檢查一致。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-subscription-perks-fact-check',
    title: 'Claude 訂閱的「隱藏福利」哪些是真的？我們逐條對照 2026-12 官方文件，並實際操作',
    metaDescription:
      'Claude 訂閱 5 項福利逐條對照官方文件：ultrareview 免費 3 次與 Team 開放、Max／Ultra／Team 每月 API 額度、Guest Pass、Limit Reset 與 Fable reset、Projects 公開 beta，附 11 月對 12 月差異表與只讀帳號檢查腳本。',
    excerpt:
      '我們把社群流傳的 Claude 訂閱 5 項福利逐條對照 Anthropic 官方文件，2026-11-03 與 12-23 各查一次，並用只讀腳本在 Claude Code 2.1.351 的 Max 帳號上實跑判定。5 項方向都對，但 50 天內有 4 項官方規則被改過：ultrareview 開放 Team 與 Enterprise、API 額度多涵蓋 Managed Agents、Limit Reset 多了手機按鈕與 Fable reset、Projects 擴大成公開 beta。',
    category: 'AI 工具',
    tags: ['Claude', 'Claude Code', 'ultrareview', 'Claude API', 'Claude Max', 'Guest Pass', '查核'],
    publishDate: '2026-11-03',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'Claude Max 每月 API 額度可以拿來跑 Claude Code 嗎？',
        a: '互動式 Claude Code 不行。官方文件寫明額度不涵蓋 Claude Code，組織只有這筆額度時開 Claude Code session 會看到 Credit balance too low。能用的是 Claude API、Claude Managed Agents、Agent SDK 與 playground，做法是在綁定的 Console 組織開 API key 給自動化腳本用。',
      },
      {
        q: 'ultrareview 免費 3 次用完會再補嗎？',
        a: '不會。Pro、Max、Ultra 的 3 次是每個帳號一次性的額度。雲端 session 一啟動就算一次，中途停掉或失敗也會扣掉；之後每次通常 5 到 25 美元，以 usage credits 計費。',
      },
      {
        q: 'Claude Team 或 Enterprise 方案可以用 ultrareview 嗎？',
        a: '2026-12 起可以，但沒有免費次數，費用記到組織帳上。條件是 Claude Code v2.1.321 以上、組織能用 cloud sessions 並開啟 usage credits；版本不夠時 /code-review ultra 會改跑本機 review，不會報錯。',
      },
      {
        q: 'API 額度綁錯 Console 組織可以改嗎？',
        a: '不能自己改。一個方案只能連一個 Console 組織，一個組織也只能收一個方案的額度，要換只能聯絡客服。新訂閱要滿 7 天才能領，每個計費週期沒用完就作廢。',
      },
      {
        q: 'Guest Pass 可以送給以前訂閱過 Claude 的朋友嗎？',
        a: '不行。收到的人必須從未付費訂閱過 Claude。對方拿到 7 天 Pro，要填付款方式，試用期間不扣款，不取消就自動轉成付費 Pro。',
      },
      {
        q: 'Fable limit reset 跟一般的 Limit Reset 有什麼不同？',
        a: '一般的重置是把 5 小時或每週上限整個回滿；Fable limit reset 只退回花在 Fable 模型的週用量，其他模型的用量不動，有 5 小時上限的帳號則 5 小時額度整個回滿。兩種都在網頁、Desktop 或手機 App 的 Settings > Usage 使用，用了不能撤回。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-video-clipping-diy-200-lines',
    title: '一天 100 支 AI 切片要多少素材？我們用 186 行切片器實跑 188.6 分鐘 NASA 長片，29 段裡 22 段能直接發',
    metaDescription:
      '一天發 100 支 AI 切片算得過來嗎？我們用 faster-whisper、Claude Haiku、ffmpeg 寫 186 行切片器，實跑 188.6 分鐘 NASA 長片：22 段可直接發，換算一天要 857 分鐘原片，附 WayinVideo 2026-12 價格對照。',
    excerpt:
      '我們研究「一天發 100 支 AI 切片、月入 3000 美元」算不算得過來：寫一支 186 行的切片器，拿 3 支 NASA 記者會長片共 188.6 分鐘實跑，每段用同一套規則判斷能不能直接發。29 段裡 22 段可用（75.9%），平均每 8.6 分鐘原片出 1 支。一天 100 支要 857 分鐘原片、6.9 小時 CPU，換成 WayinVideo 要 5 個 Scale 方案；過程中還抓到轉錄模型 654 秒後不打標點的 bug。',
    category: 'AI 工具',
    tags: ['AI 切片', '短影音', 'WayinVideo', 'faster-whisper', 'ffmpeg', 'Claude Code', 'YouTube Shorts'],
    publishDate: '2026-11-03',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'AI 切片工具的原理是什麼？',
        a: '四步：語音轉錄拿到每個字的時間戳、切句、讓 LLM 從編號逐字稿挑出能獨立成立的連續段落並評分、再用 ffmpeg 裁成 9:16 並燒上逐字字幕。真正需要 AI 判斷的只有挑段那一步。',
      },
      {
        q: '一天發 100 支 AI 切片要多少素材？',
        a: '我們實跑 188.6 分鐘 NASA 記者會，切出 29 段、22 段能直接發，平均每 8.6 分鐘原片出 1 支。一天 100 支約要 857 分鐘（14.3 小時）原片，每月約 25,723 分鐘。',
      },
      {
        q: 'LLM 給的分數可以用來決定要不要發嗎？',
        a: '不行。我們的 22 段可用切片平均 69.9 分，7 段不可用的平均 66.4 分，幾乎一樣；不可用的段裡有 82 分的，可用的段裡有 55 分的。分數只適合排序，發不發要另外檢查開頭和收尾。',
      },
      {
        q: '為什麼切片器要依停頓斷句？',
        a: 'faster-whisper 在一支 38 分鐘的記者會跑到第 654 秒後就不再打標點，剩下 71% 的內容變成同一句，LLM 只能從前 11 分鐘挑段。我們補上「超過 15 秒且停頓 0.5 秒就斷、超過 30 秒強制斷」後，挑段範圍延伸到第 18 分鐘。',
      },
      {
        q: '拿別人的影片切片發 YouTube 會被停止營利嗎？',
        a: 'YouTube 在 2025-07-15 把 repetitious content 政策更名為 inauthentic content，鎖定大量製造、套版的內容；重新利用他人內容另由 reused content 政策規範。即使有切片活動授權，也只解決著作權，不保證頻道符合營利規範。',
      },
    ],
    featured: false,
  },
  {
    slug: 'tradingagents-install-claude-tsmc',
    title: 'AI 交易團隊的評等能信嗎？TradingAgents 分析台積電 40 次：少一份財報，10 次加碼全變續抱',
    metaDescription:
      '用 TradingAgents 0.7.1 分析台積電 40 次：讀得到財報 10 次全加碼，拿掉基本面分析師 10 次全續抱，換模型也會變。附 Claude 訂閱轉接程式、安裝步驟、全部結論原文與正確的讀法。',
    excerpt:
      'TradingAgents 是 Apache-2.0 的開源框架，讓分析師、多空研究員、風控和投資組合經理等 AI 角色開會，給股票五級評等。我們拿台積電跑 40 次，同一天只差一份財報，10 次加碼就全變成續抱——評等要最後看，先確認它讀到哪些資料。',
    category: 'AI 工具',
    tags: ['TradingAgents', 'AI 交易', '多代理人', 'LangGraph', 'Claude Code', '台股', 'Python'],
    publishDate: '2026-11-03',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'TradingAgents 的評等準嗎？',
        a: '我們量的是穩不穩，沒有驗證賺不賺錢。台積電同一天跑 20 次，有財報時 10 次全是加碼，拿掉基本面分析師 10 次全是續抱；設定完全相同的 10 次也可能分成 6 次續抱、4 次減碼。',
      },
      {
        q: 'TradingAgents 一定要付 API 費嗎？',
        a: '不一定。它支援任何 OpenAI 相容端點，文章附的 116 行轉接程式可以接 Claude 訂閱，一次分析約 4–8 分鐘、16–19 次模型呼叫。',
      },
      {
        q: 'TradingAgents 可以分析台股嗎？',
        a: '可以，上市股票用 代號.TW，例如 2330.TW。基準日設在過去時，台股財報會被防前視機制擋掉，要讀到財報就把基準日設為當天。',
      },
      {
        q: '為什麼我裝到的 TradingAgents 沒有多空辯論？',
        a: '2026 年 11 月發布的 1.0.0 改寫成 TypeScript 的研究助理。要用文章裡的流程，clone 時加 -b v0.7.1 指定舊版。',
      },
    ],
    featured: false,
  },
  {
    slug: 'awesome-agentic-ai-zh-review',
    title:
      '9 千星中文 AI Agent 學習地圖能用嗎？50 支測試過 49 支，再接真模型跑 22 支',
    metaDescription:
      '我們重跑 awesome-agentic-ai-zh 的 50 支離線測試，49 支通過；再用本機 3B 模型真的執行 22 支範例，19 支能用。有一題印出「通過」，除法卻算錯。附建議的練習順序、執行腳本和每一支的結果，不用顯示卡也能跟著做。',
    excerpt:
      '我們重跑 awesome-agentic-ai-zh 的 50 支離線測試，49 支通過；再用本機 3B 模型真的執行 22 支範例，19 支能用。有一題印出「通過」，除法卻算錯。附建議的練習順序、執行腳本和每一支的結果，不用顯示卡也能跟著做。',
    updateDate: '2026-12-24',
    category: 'AI 教學',
    tags: ['AI Agent', '學習地圖', 'Ollama', 'Python', 'RAG', 'AI 入門', '企業內訓'],
    publishDate: '2026-11-03',
    faqItems: [
      {
        q: 'awesome-agentic-ai-zh 的範例真的能跑嗎？',
        a: '能。2026-12-24 我們重跑 50 支離線測試，49 支通過，剩下 1 支需要 Docker。另外用本機的 qwen2.5:3b 執行 22 支範例，19 支能用。',
      },
      {
        q: '沒有顯示卡、不想付 API 費用，可以學嗎？',
        a: '可以。22 支範例我們全部只用 CPU 跑，沒有花 API 費用。多數在一分鐘內完成，最慢的完整 RAG 範例要 186.8 秒。',
      },
      {
        q: '應該從哪一題開始？',
        a: '會一點 Python 的話，從 stage-2/01-prompt-eval-loop 開始，再做 stage-3 的工具呼叫、工具說明設計和自己寫 ReAct 迴圈。',
      },
      {
        q: '離線測試通過，代表 Agent 的答案正確嗎？',
        a: '不代表。離線測試用的是假的模型回應。我們接上真模型後，有一題印出通過，但除法算成 0.3117，正確是 0.3121。',
      },
      {
        q: 'stage-6 的 embeddings 測試失敗怎麼辦？',
        a: '我們遇到的是 torch 下載太久而逾時。先用 pip install torch --index-url https://download.pytorch.org/whl/cpu 安裝 CPU 版，再重跑就通過。',
      },
    ],
    featured: false,
  },
  {
    slug: 'kinetograph-ai-agent-video-engine',
    title:
      '不開 Chrome 的影片引擎有多快？Kinetograph 對照 Remotion 與 HyperFrames',
    metaDescription:
      '我們把同一份原始碼交給 Kinetograph、Remotion 和 HyperFrames，在沒有顯示卡的環境各跑 3 次。30 秒影片 Kinetograph 慢 15% 到 33%，CPU 用量是 5 到 6 倍，畫面幾乎相同；附四支成品、原始碼和 24 筆計時。',
    excerpt:
      '我們把同一份原始碼交給 Kinetograph、Remotion 和 HyperFrames，在沒有顯示卡的環境各跑 3 次。30 秒影片 Kinetograph 慢 15% 到 33%，CPU 用量是 5 到 6 倍，畫面幾乎相同；附四支成品、原始碼和 24 筆計時。',
    updateDate: '2026-12-24',
    category: 'AI 工具',
    tags: ['Kinetograph', 'Remotion', 'HyperFrames', '程式化影片', 'AI Agent', 'MCP', '影音自動化'],
    publishDate: '2026-11-03',
    faqItems: [
      {
        q: 'Kinetograph 比 Remotion 快嗎？',
        a: '沒有顯示卡時不會。我們測 30 秒的直式影片，Kinetograph 中位數 29.1 秒，Remotion 25.3 秒，而且 Kinetograph 的 CPU 用量是 5.2 倍。有顯示卡的情況這次沒有一起比較。',
      },
      {
        q: 'Kinetograph 可以商用嗎？',
        a: '可以。從 0.4.0 開始改用 Apache-2.0。0.3.0 以前是 PolyForm Small Business 授權，有公司人數和營收限制，請確認你裝的版本。',
      },
      {
        q: 'Remotion 的專案可以直接給 Kinetograph 用嗎？',
        a: '我們這支短片可以，同一份 React 原始碼不用改就能在兩套引擎算出幾乎相同的畫面。用到第三方套件或影片素材的專案，請先執行 kinetograph doctor 加上你的檔案檢查。',
      },
      {
        q: '為什麼 Remotion 第一次算特別慢？',
        a: '因為要先打包程式。我們量到第一次約 20 秒，同一份原始碼再算一次約 6 秒。',
      },
      {
        q: '怎麼知道 Kinetograph 有沒有用到顯示卡？',
        a: '執行 npx kinetograph doctor。如果看到 llvmpipe 或 software, on the CPU，就代表它正在用 CPU 模擬。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-auto-sound-effects-openverse-earshot',
    title: 'AI 自動配音效準不準？5 支影片、4 種音效來源實測：誤差修到 0 毫秒，聲音卻常配錯',
    metaDescription:
      '我們用 5 支撞擊時間已知的影片，比較 Openverse、卡斯伯音效站、earshot、MMAudio 四種音效來源：直接疊 15 支全不合格，自動修正後 14 支過關、誤差 0 毫秒。附試聽頁與檢查程式。',
    excerpt:
      '我們用 5 支撞擊時間已知的影片測 4 種音效來源，直接疊上去的 15 支全部不合格，最多晚 765 毫秒；程式自己檢查再修以後，14 支過關、誤差 0 毫秒。文章附 40 支可以試聽的成品、自動修正程式，以及抓出「時間對了但聲音配錯」的方法。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Openverse', 'earshot', 'MMAudio', '音效', 'AI 剪片', 'CLAP'],
    publishDate: '2026-11-03',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Openverse 的音效可以商用嗎？',
        a: '看每個檔自己的授權。CC0 和公有領域可以直接用，CC BY 可以商用但要寫作者，有 NC 的不能商用。我們的程式只收前三種，下載時會把作者與網址存成 credits.json。',
      },
      {
        q: 'MMAudio 生成的聲音可以放進商用影片嗎？',
        a: '官方寫明程式是 MIT 授權，但模型權重是 CC BY-NC 4.0，也就是限非商用。商用影片建議用 Openverse 的 CC0、CC BY 素材，或卡斯伯音效站。',
      },
      {
        q: 'AI 自動配的音效會對準畫面嗎？',
        a: '直接疊上去不會，我們 15 支成品全部不合格，最多晚 765 毫秒。切掉檔頭空白、只留第一下、再調整響度之後，14 支過關，撞擊點誤差是 0 毫秒。',
      },
      {
        q: '為什麼對位檢查過了，聲音還是怪怪的？',
        a: '對位檢查只看那個時間點有沒有聲音，不管是什麼聲音。我們有一支走路影片配到不相干的聲音，4 項檢查照樣全過，所以要另外檢查聽起來像不像，最後再自己聽一次。',
      },
      {
        q: '跑這套檢查需要顯示卡嗎？',
        a: '找素材、對位、響度檢查和自動修正都不用，只要 Python、numpy 和 ffmpeg。只有 MMAudio 生成聲音要顯示卡，我們量到 small 用 3.98 GB、large 用 5.85 GB。',
      },
    ],
    featured: false,
  },
  {
    slug: 'mirofish-swarm-intelligence-minifish-poc',
    title: '群體智能能預測輿論嗎？我們用 MiniFish 回測 50嵐漲價：20 次推演對照 96 則 PTT 真實留言',
    metaDescription:
      'MiroFish 式群體模擬回測：50嵐 2026-12 北區漲價，MiniFish 推演 20 次對照 PTT 96 則真實留言。群體模擬 TVD 0.29–0.32，輸給直接問一次的 0.19，高估「不買」一倍、推不出玩梗。附程式與原始資料。',
    excerpt:
      '我們拿模型沒見過的 50嵐 2026-12 北區漲價做回測：縮小版 MiniFish 讓 8 個 AI 推演 20 次，再跟 PTT 八卦板 96 則真實留言逐則比對立場。群體模擬離真實分布 TVD 0.29 到 0.32，比直接問模型一次（0.19）還差，把「不買、自己泡」估成 48%（真實 22%），改名梗一則都推不出來。',
    category: 'AI 工具',
    tags: ['MiroFish', '群體智能', '多 agent', '回測', '輿情分析', 'OASIS', 'Claude Code', 'Python'],
    publishDate: '2026-11-03',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'MiroFish 能預測輿論嗎？',
        a: '這次的回測結果是不能當比例預測用。縮小版 MiniFish 推演 50嵐漲價 20 次，跟 PTT 真實留言的立場分布 TVD 0.29 到 0.32，比直接問模型一次（0.19）和 5 類平均猜（0.09）都差。官方 repo 也沒有公開的準確度回測。',
      },
      {
        q: '群體模擬為什麼會高估「不買」？',
        a: '人設都是消費者，被要求以角色思考漲價時，最自然的反應是盤算要不要繼續買。真實留言有四分之一是玩梗，16% 在怪工資、電費和政策，不在盤算自己要不要買。推演把「不買、自己泡」估成 48%，真實是 22%。',
      },
      {
        q: '不裝 MiroFish，最小要做什麼才能體驗群體模擬？',
        a: '一份情境、幾個人設、一個每輪讓 agent 看共享貼文再回 JSON 的迴圈，最後一個讀完整紀錄寫報告的 agent。MiniFish 是 108 行加 32 行的 LLM 呼叫封裝，8 個 agent 跑 3 輪約 45 秒、US$0.024。',
      },
      {
        q: '用 claude -p 當批次實驗的 LLM 後端要注意什麼？',
        a: '預設會載入你的 CLAUDE.md、工具和 MCP 設定，每次約 67k token。加上 --tools ""、--setting-sources ""、--strict-mcp-config、--disable-slash-commands、--no-session-persistence 和自己的 --system-prompt，每次降到約 663 token、2.3 秒。',
      },
      {
        q: 'MiroFish 可以放進公司產品嗎？',
        a: '授權是 AGPL-3.0，修改後透過網路提供服務，就要對使用者公開修改後的原始碼。只在內部拿來跑沒有這個問題，包成對外服務前先確認公司的授權政策。',
      },
    ],
    featured: false,
  },
  {
    slug: 'yt-dlp-chrome-cookie-database-windows',
    title: 'yt-dlp 讀不到 Chrome cookie 怎麼修？5 種做法實測，3 種成功（Windows、Chrome 159）',
    metaDescription:
      'yt-dlp 出現 Could not copy Chrome cookie database，我們在 Windows 11、Chrome 159 實測 5 種做法：旗標已無效，專用資料夾關掉再讀、除錯連線匯出 cookies.txt、關掉 Firefox 再讀都成功，附可重跑腳本與加密原因。',
    excerpt:
      'Could not copy Chrome cookie database 是 Windows 版 Chrome 開著時鎖住 cookie 檔，yt-dlp 複製不出來的錯誤。我們在 Chrome 159 實測 5 種做法，3 種成功——最穩的是開一個下載專用資料夾，登入後關掉再讀，因為 Chrome 只在預設資料夾啟用 yt-dlp 解不開的加密。',
    category: '工程實作',
    tags: ['yt-dlp', 'Chrome', 'cookie', 'Windows', 'Firefox', 'App-Bound 加密', '除錯'],
    publishDate: '2026-11-03',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Edge 也會出現 Could not copy Chrome cookie database 嗎？',
        a: '會。yt-dlp 對 Chromium 系瀏覽器共用同一段讀取程式，Edge 開著時錯誤訊息一樣寫 Chrome。這項是我們 2026-11-03 用 Edge 156 測的。',
      },
      {
        q: '加 --disable-features=LockProfileCookieDatabase 還有用嗎？',
        a: '沒有。我們在 Chrome 156 和 159 各測一次，加了旗標一樣是 PermissionError: [Errno 13]。',
      },
      {
        q: '為什麼關掉 Chrome 之後還是解不開 cookie？',
        a: '預設資料夾的 cookie 可能用 App-Bound（v20）加密，yt-dlp 2026.12.12 沒有對應的解密程式。用 --user-data-dir 開獨立資料夾，Chrome 不會啟用這種加密，存的是 yt-dlp 解得開的 v10。',
      },
      {
        q: '為什麼 Firefox 顯示 Extracted 0 cookies？',
        a: 'Firefox 開著時，剛寫入的 cookie 還在 cookies.sqlite-wal，yt-dlp 只複製主檔所以讀到 0 個。關掉 Firefox 後，同一個 profile 就讀到 1 個。',
      },
      {
        q: '為什麼指定 profile 後出現 could not find chrome cookies database？',
        a: '通常是路徑格式錯。在 Git Bash 寫成 /c/Users/... 會得到這個錯誤，改成 C:\\Users\\... 的 Windows 格式就找得到。',
      },
      {
        q: 'cookies.txt 多久要重新匯出？',
        a: '看網站的登入狀態什麼時候過期。檔案第五欄是每個 cookie 的到期時間；網站提早讓登入失效時，也要重新匯出。',
      },
    ],
    featured: false,
  },
  {
    slug: 'hyperframes-claude-code-animation-skills',
    title: '裝了 Claude 動畫 skill 真的有差嗎？同一支水墨片頭跑 20 次，量出差在哪裡',
    metaDescription:
      'HyperFrames 動畫 skill 對照實驗：同一支 8 秒水墨片頭讓 Claude Code 做 20 次，比較初稿錯誤、費用與盲看結果，附官方 10 個 skill 用途表與中文字型檢查腳本。',
    excerpt:
      '我們用同一份需求讓 Claude Code 做 8 秒水墨片頭，四種條件各跑 5 次。裝 HyperFrames 核心 skill 的初稿 5 次全過檢查，沒有說明的 5 次全沒過；只抄一條字型規則，標題字型就 5 次都對。成品 20 支全過，文中附中文字型檢查腳本。',
    category: 'AI 工具',
    tags: ['HyperFrames', 'Claude Code', 'Claude Skills', 'GSAP', '程式碼動畫', 'HeyGen', 'Remotion'],
    publishDate: '2026-11-04',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'HyperFrames 要錢嗎？',
        a: 'HyperFrames 本體是 Apache-2.0 開源，本機算圖不用付費。官方 10 個 skill 裡的 reverse-any-video 和 style-sampling 需要 HyperFrames Pro，我們沒有測。用 Claude Code 做一支 8 秒片頭，這次 20 支的 API 牌價是 US$0.51 到 1.26。',
      },
      {
        q: 'HyperFrames 和 Remotion 怎麼選？',
        a: '兩者都用無頭 Chrome 逐格截圖再交給 FFmpeg。HyperFrames 寫純 HTML、不需要建置步驟、授權是 Apache 2.0；Remotion 寫 React 元件、需要打包，授權是 Remotion 自有條款，公司使用前要先看人數限制。',
      },
      {
        q: '影片裡的中文字為什麼變成黑體？',
        a: 'HyperFrames 0.10.65 有一張字型別名表，會把標楷體、新細明體、微軟正黑體都換成 Noto Sans TC。只寫一個「標楷體」時 check 不會報錯。解法是把字型檔放進 assets/fonts/，再用 @font-face 的 url() 指過去。',
      },
      {
        q: '不裝 skill 也能用 HyperFrames 嗎？',
        a: '可以。我們沒裝 skill 的 15 次，成品最後都通過檢查，差別在初稿。只在專案的 CLAUDE.md 加一條字型規則，5 份初稿的標題字型就全部正確。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-plush-pet-job-micro-drama-storyboard',
    title: 'AI 萌寵短劇該幾秒剪一鏡？我們量了 5 集 235 鏡，做出可調鏡長的分鏡產生器',
    metaDescription:
      '實測 AI 萌寵短劇 5 集 235 鏡：中位數 1.67 秒一鏡，但鏡長相近讚數仍差 14 倍。附可調片長與鏡長的免費分鏡產生器、剪輯表、SRT 與可重跑腳本。',
    excerpt:
      '我們把同一個 AI 萌寵帳號的 5 集短劇切成 235 鏡，中位數 1.67 秒，「約 2 秒一鏡」每集都成立，但鏡長相近的集數讚數仍差 14 倍。我們把片長和鏡長做成可調的分鏡產生器，輸出做成影片再量回來，三組鏡數全部吻合，切點誤差最多 0.02 秒。',
    category: 'AI 工具',
    tags: ['AI 影片', 'AI 短影音', 'AI 萌寵', '微短劇', '分鏡', '圖生影片', 'Prompt'],
    publishDate: '2026-11-04',
    faqItems: [
      {
        q: 'AI 萌寵短劇一支要剪幾個鏡頭？',
        a: '我們量的 5 集在 69 到 139 秒之間，剪 35 到 66 鏡，平均 1.44 到 2.20 秒一鏡。第一次做建議 48 秒、3 秒一鏡，只要 16 鏡、16 段素材。',
      },
      {
        q: '鏡頭剪得越快，讚數越高嗎？',
        a: '這批資料看不出來。同帳號 5 集裡剪得最碎的一集（平均 1.44 秒）讚數最低，另有兩支一鏡到底的萌寵片拿到 11.8 萬和 19 萬讚。',
      },
      {
        q: '剪 43 鏡要生成 43 段影片嗎？',
        a: '不用。同一節拍裡相同角度的鏡頭可以共用一段素材，73 秒、1.7 秒一鏡的設定是 43 鏡、36 段素材，每段最多用 5 秒。',
      },
      {
        q: '分鏡產生器要付費或登入嗎？',
        a: '不用。它是單檔網頁，不呼叫 API，資料只在瀏覽器裡處理，可以下載剪輯表 CSV 和字幕 SRT，也能換成自己店裡賣的東西。',
      },
    ],
    featured: false,
  },
  {
    slug: 'realistic-ai-pet-short-codex-cli-ffmpeg',
    title: '寫實 AI 萌寵 Shorts 要不要 GPU？靜態圖運鏡與圖生影片各做一版，量出動作與成本',
    metaDescription:
      '同三張關鍵格、同一份配音，把 18 秒橘貓短劇做成靜態圖運鏡版和 Wan2.2 14B 圖生影片版。扣掉運鏡後主體動作 0% 對 21.7%，圖生影片多花 653 秒 GPU、約 0.1 元電費。附並排影片、ffmpeg 腳本與量測程式。',
    excerpt:
      '我們用同三張關鍵格和同一份配音，把 18 秒的橘貓短劇做成靜態圖運鏡版和 Wan2.2 圖生影片版，再用光流量出扣掉運鏡後的主體動作。靜態版 0%、圖生影片版 21.7%，後者多花 653 秒 GPU 和約 0.1 元電費，畫質也比較軟，文中整理出哪些鏡頭值得開顯示卡。',
    category: 'AI 工具',
    tags: ['AI影片', 'Wan2.2', 'FFmpeg', 'Codex CLI', 'AI萌寵'],
    publishDate: '2026-11-05',
    faqItems: [
      {
        q: '做寫實 AI 萌寵短片一定要有顯示卡嗎？',
        a: '不一定。靠對白和表情推進的鏡頭，用寫實關鍵格加 ffmpeg 運鏡就能做，合成只要 18.5 秒。手和物件有互動、角色要有反應的鏡頭，才需要圖生影片。',
      },
      {
        q: 'RTX 4070 跑一支 Wan2.2 14B 圖生影片要多久？',
        a: '我們用 fp8 模型加 lightx2v 4 步 LoRA，480×832、81 格，6 支實測每支 162 到 164 秒，GPU 用電約 8.4 Wh。',
      },
      {
        q: '為什麼圖生影片的畫面比較糊？',
        a: '模型輸出是 480×832，放大到 1080×1920 就會變軟。同一套清晰度算法，靜態版平均 138，圖生影片版平均 30。',
      },
      {
        q: '怎麼讓每一鏡都是同一隻貓？',
        a: '先生第 1 鏡，再用 codex exec 的 -i 參數把它附成後面幾鏡的參考圖，並在提示詞寫明要保留臉、毛色、領帶和識別證。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ig-comment-for-tutorial-reel-anatomy',
    title: '「留言拿教程」短影音有幾成在播別人的影片？逐秒標註 16 支：4 支借素材，全是 AI 副業題材',
    metaDescription:
      '我們逐秒標註 16 支「留言關鍵字拿教程」短影音：4 支在播別人的影片（9%–53%），全是 AI 副業賺錢題材且都有收益宣稱；CTA 都在片長 84%–97%。附解剖腳本 v2 與人工標註比對：「沒口白＝借素材」規則召回率只有 36%。',
    excerpt:
      '我們把 1 支中文 IG Reel 和 15 支「Comment ＿ and I\'ll send you」YouTube Shorts 逐秒標註，再拿解剖腳本跑同一批片比對。16 支裡 4 支在播別人的影片，全是 AI 副業題材、都有收益宣稱；其中一支英文片的口白幾乎逐句翻自那支中文 Reel，而「沒有口白就是借來的素材」這條規則只抓到借來秒數的 36%。',
    category: 'AI 工具',
    tags: ['AI 短影音', 'Instagram Reels', 'YouTube Shorts', '短影音拆解', 'Whisper', 'ffmpeg', 'CloneCut', '副業'],
    publishDate: '2026-11-05',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '「留言拿教程」的短影音，都在播別人的影片嗎？',
        a: '不是。我們標註的 16 支裡只有 4 支有借別人的影片，比例從 9% 到 53%。這 4 支都是「AI 副業賺錢」題材，也都有收益宣稱；教 Claude、ChatGPT 這類工具的 11 支，借來的秒數都是 0。',
      },
      {
        q: '留言 CTA 通常放在片子的哪裡？',
        a: '都在片尾。12 支有口白 CTA 的 Shorts，CTA 出現在片長的 84% 到 97%，中位數 92%。IG 原片在 97%。',
      },
      {
        q: '可以用「沒有口白」自動找出借來的素材嗎？',
        a: '只抓得到一部分。這條規則在 69 秒借來畫面裡只抓到 25 秒，召回率 36%，還把兩支自製片裡只有配樂的段落誤判了 18 秒。作者一邊旁白一邊播別人影片的那支，規則完全抓不到，要改看畫面本身才行。',
      },
      {
        q: 'CloneCut 現在多少錢？',
        a: '2026-12-24 重查價格沒變：週訂 US$12.99、月訂 US$29.99、年訂 US$149.99。11-05 截圖的請求次數是 9、27、156 次，每次最多生成一段 4–15 秒影片。',
      },
    ],
    featured: false,
  },
  {
    slug: 'llm-wiki-claude-code-obsidian-setup',
    title: 'LLM Wiki 實作：Claude Code 把 50 篇文章編成 134 頁知識庫花 $44，查詢有比直接搜原文省嗎？',
    metaDescription:
      '用 Claude Code（Opus 5.5）照 Karpathy LLM Wiki 逐篇 ingest 50 篇文章，在 12／24／50 篇各測事實題：答案全對，但建庫每篇從 $0.46 漲到 $1.12，讀 wiki 在 24 篇後比直接搜原文貴 49–60%。附 CLAUDE.md、腳本與原始紀錄。',
    excerpt:
      '我們把 50 篇部落格文章逐篇 ingest 成 LLM Wiki，在 12、24、50 篇各存快照，讓 agent 分別讀 wiki 與直接搜原文回答同一批事實題、各跑 3 次。180 次回答全對；建庫共 $44.47、長出 134 頁 1,276 條連結，讀 wiki 只有 12 篇時每題比較便宜，連結不帶資料夾還會讓 agent 讀錯 35 次路徑。',
    category: 'AI 教學',
    tags: ['LLM Wiki', 'Karpathy', 'Claude Code', 'Obsidian', '個人知識庫', '第二大腦', 'claude -p', '對照實驗'],
    publishDate: '2026-11-08',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'LLM Wiki 文章越多，ingest 會越貴嗎？',
        a: '會。我們用 Opus 5.5 逐篇 ingest 50 篇文章：第 1–12 篇平均每篇 $0.46、99 秒，第 25–50 篇漲到 $1.12、159 秒。原因是每次 ingest 都要讀 index.md 和相關舊頁，index 從 12 篇時的 5,750 字長到 50 篇時的 36,931 字。',
      },
      {
        q: '讀 LLM Wiki 回答，會比讓 agent 直接搜原文便宜嗎？',
        a: '在我們的事實題實測裡只有小規模時會。12 篇時讀 wiki 每題 $0.039、搜原文 $0.047；24 篇時 $0.055 對 $0.037，50 篇時 $0.061 對 $0.038。兩邊 180 次回答全對，agent 多半直接 Grep 關鍵字，很少讀 index。',
      },
      {
        q: 'wiki 的 [[連結]] 要不要寫資料夾？',
        a: '給 agent 讀的話建議寫。只寫頁名時，agent 在綜合題 101 次 Read 有 35 次讀到不存在的路徑；把 514 條連結改成帶資料夾後降到 0，每題成本從 $0.237 降到 $0.214。Obsidian 兩種寫法都認得。',
      },
      {
        q: 'LLM Wiki 一定要用 Obsidian 嗎？',
        a: '不用。Claude Code 寫的是一般 markdown 加 [[頁名]] wikilink，任何編輯器都能讀。Obsidian 的用處是打開資料夾就畫出關聯圖，方便看哪些頁是中心、哪些是孤島，不需要裝外掛。',
      },
      {
        q: '跑 ingest 要花多少時間和費用？',
        a: '我用 claude -p 搭 sonnet 逐份處理，12 份研究報告共 632 秒，每份 40 到 70 秒。消耗的是 Claude 訂閱額度（Pro 以上），不需要另外申請 API key。',
      },
      {
        q: '為什麼關聯圖一開始很稀疏？',
        a: '前幾份資料彼此沒有重疊的概念，LLM 只會新建頁。我的實測前 4 份「編輯既有頁」都是 0，第 5 份起才開始回頭改舊頁加回連。放入 5 份以上主題有重疊的資料，圖才會開始連起來。',
      },
      {
        q: 'Windows 可以跑 LLM Wiki 嗎？',
        a: '可以。我在 Windows 11 用 Claude Code 2.1.318 和 Git Bash 跑完整套。唯一要注意的是自動化迴圈是 bash 語法，PowerShell 要改寫，或直接用 Git Bash 執行。',
      },
      {
        q: '讓 Claude Code 幫現有筆記自動補 [[連結]]，準嗎？',
        a: '我從自己 397 張卡的 vault 抽 50 張實測：sonnet 跑 132 秒補出 47 對雙向連結、0 死連結，寫卡時順手連的只有 15 對。從新增的 38 對抽 20 條人工核對，15 條成立、5 條牽強、沒有捏造；但原本的 15 對它只補回 9 對，補完還是要人掃一遍。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-stock-mcp-longbridge-taiwan',
    title: 'Claude 查台股要開券商帳號嗎？我們寫了免帳號 MCP，發現少一個日期欄位，舊價格就被說成現價',
    metaDescription:
      '我們用證交所與櫃買 OpenAPI 寫了免帳號台股 MCP，逐檔核對收盤價全部相符。96 次對照實驗：工具沒附日期，Claude 24 次都沒說資料是哪天的；附上後 72 次都有說。附程式。',
    excerpt:
      '只查台股收盤、本益比與月營收，不用開券商帳號。我們寫了 216 行的 MCP，逐檔核對兩個市場的收盤價，再用 96 次對照實驗找出 Claude 何時會把兩天前的價格說成盤中價。附安裝步驟與四步檢查。',
    category: 'AI 工具',
    tags: ['Claude 查股票', '台股 MCP', '證交所 OpenAPI', 'Claude Code', '資料驗證'],
    publishDate: '2026-11-08',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude 查台股一定要開券商帳號嗎？',
        a: '不用。收盤價、本益比、月營收都能從證交所與櫃買中心的 OpenAPI 取得，不需要帳號或金鑰。盤中即時報價與下單才需要有行情授權的券商 API。',
      },
      {
        q: '證交所 OpenAPI 是即時資料嗎？',
        a: '不是。我們在 2026 年 12 月 24 日凌晨查詢，上市資料停在 12 月 22 日，上櫃是 12 月 23 日，兩個市場還差一天，使用前要看每筆的資料日期。',
      },
      {
        q: '為什麼 Claude 會把舊股價說成現價？',
        a: '因為工具沒有回傳日期。我們的實驗裡，不給日期時 24 次回答都沒說資料是哪天的；只要附上日期，72 次都有說，民國或西元寫法都可以。',
      },
      {
        q: 'Longbridge 的 Claude Skill 可以查台股嗎？',
        a: '官方行情文件列的市場是美股、港股、上海與深圳，沒有台股，2026 年 12 月 24 日查詢。CLI 與 MCP 兩種接法都需要 Longbridge 帳號。',
      },
    ],
  },
  {
    slug: 'interactive-wedding-invitation-dodge-button',
    title: '爆紅的逃跑按鈕喜帖怎麼做？我們用 20KB 做出原創版，並測手機觸控相容性',
    metaDescription:
      '逃跑按鈕喜帖怎麼做？我們寫了 20 KB 單檔原創版，在 5 款模擬手機各點 40 次：全數閃開，但 25–40% 會擋住「要」，修補後降到 0%。附測試腳本與程式碼。',
    excerpt:
      '我們用 20 KB 單一 HTML 做了原創逃跑按鈕喜帖，用 Playwright 模擬 iPhone SE、iPhone 15 Pro、Pixel 7、Galaxy S24、iPad Mini 各點 40 次：全數閃開、第 4 次出現婉拒入口，但「不要」有 25–40% 會停在「要」上面。加上禁區抽樣後重測降到 0%，延遲中位數 15.7–44 ms。',
    category: '工程實作',
    tags: ['互動婚禮邀請函', '電子喜帖', '逃跑按鈕', '觸控測試', 'Playwright', '手機相容性', 'Claude Code'],
    publishDate: '2026-11-08',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '逃跑按鈕在手機上按得到嗎？',
        a: '「不要」按不到，這是設計本意。5 款模擬裝置各點 40 次都全數閃開；「要」一直按得到，修補後「不要」也不會再擋住它。',
      },
      {
        q: '互動婚禮邀請函一定要會寫程式嗎？',
        a: '不用。填資料用製作頁就能產生連結；想換題目可以請 coding agent 改，改完要自己實測一輪。',
      },
      {
        q: '賓客的回覆存在哪裡？',
        a: '這個版本不存任何回覆。頁面組出一段文字，由賓客傳給新人；要集中統計，得另外接表單或試算表。',
      },
      {
        q: '專屬連結安全嗎？',
        a: '資料不經過站台主機，但連結本身沒有加密，拿到連結的人都解得出日期和地址，只適合發給你願意讓他知道場地的人。',
      },
    ],
    featured: false,
  },
  {
    slug: 'openart-nursery-rhyme-shorts-557-per-day',
    title: 'OpenArt 童謠 Shorts 日賺 557 美元算得過來嗎？我們回推每天要 1,114 萬次觀看，再拿 3,040 萬訂閱童謠頻道與推廣佣金對照',
    metaDescription:
      'AI 童謠 Shorts 日賺 557 美元算得過來嗎？我們用兒童 Shorts RPM 回推每天要 1,114 萬次觀看，追蹤 3,040 萬訂閱 NuNu TV 實測，拆解 OpenArt 推廣佣金與 2027 年 Shorts 新規。',
    excerpt:
      '我們研究一支「AI 童謠 Shorts 日賺 557 美元」的 22 秒教學：逐格讀影片、用兒童 Shorts RPM 0.02–0.05 美元回推、用 YouTube Data API 追蹤 3,040 萬訂閱的 NuNu TV，再算 OpenArt 推廣佣金。557 美元要每天 1,114 萬到 2,785 萬次觀看；NuNu TV 的 Shorts 實測一天約 691.5 萬次，只值 138 到 346 美元。推廣佣金反而說得通：約 3,979 位 Starter 月繳推薦用戶就到。',
    category: 'AI 工具',
    tags: ['OpenArt', 'OpenArt Director', 'AI 童謠', 'YouTube Shorts', 'YouTube 營利', 'ComfyUI', 'Wan2.2'],
    publishDate: '2026-11-08',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'AI 童謠 Shorts 真的能日賺 557 美元嗎？',
        a: '影片沒有收益畫面，無法確認。依兒童 Shorts RPM 0.02–0.05 美元回推，要每天 1,114 萬到 2,785 萬次觀看，約等於 1.6 到 4.0 個 3,040 萬訂閱童謠頻道 NuNu TV 的 Shorts 觀看量。',
      },
      {
        q: '用 AI 做兒童影片可以開啟 YouTube 營利嗎？',
        a: '可以，條款允許用 AI 呈現自己發想的角色和故事。看起來像模板量產、重複或大量產製的內容（2025-07-15 起歸在 inauthentic content）不能營利，複製他人內容也會被排除。',
      },
      {
        q: '2027 年 Shorts 分潤規則有什麼改變？',
        a: '2027-02-01 起，每個月都要在過去 90 天有 1,000 萬次以上合格 Shorts 觀看，當月才分得到 Shorts 分潤池。創作者保留分配金額的 45%，用了授權音樂的 Short 份額會再減半或剩三分之一。',
      },
      {
        q: 'OpenArt Director 要多少錢？',
        a: '2026-12-24 價格頁的年繳方案（節慶特價，首年）Starter 每月 13 美元、4,000 點，各方案都能用 Director。官方沒有列出 Director 消耗多少點數，實際能做幾支要自己試算。',
      },
      {
        q: '推廣 OpenArt 一個月能賺多少？',
        a: '聯盟計畫最高 30% 佣金、最長 12 個月。推薦一位 Starter 月繳用戶每月 4.20 美元，要日賺 557 美元需要約 3,979 位同時付費的推薦用戶。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-kids-cartoon-youtube-income-reel-test',
    title: 'AI 兒童卡通月入 14,594 美元要多少觀看？我們回推 885 萬到 2,978 萬次，再追蹤 1,100 萬訂閱的 Sheriff Labrador 實測對照',
    metaDescription:
      'AI 兒童卡通月入 14,594 美元要多少觀看？我們用兒童長片 RPM 0.49～1.65 美元回推 885 萬到 2,978 萬次，追蹤 Sheriff Labrador 300 支影片實測，附收益試算器與 2026-12 營利規定。',
    excerpt:
      '我們研究一支「AI 兒童卡通月入 14,594 美元」的 13 秒教學：逐格讀影片、用 YouTube Data API 追蹤 1,100 萬訂閱的 Sheriff Labrador 與 3,040 萬訂閱的 NuNu TV，再用 AIR 實測的兒童長片 RPM 0.49 美元回推。14,594 美元要 2,978 萬次長片觀看、一天約 99.3 萬次；Sheriff 長片實測一天約 292.6 萬次，換算一個月約 4.3 萬美元。量級做得到，但那是 1,328 支影片累積的頻道，不是一套 AI 副業流程。',
    category: 'AI 工具',
    tags: ['AI 兒童卡通', 'YouTube 營利', 'Seedance 2.5', 'Picsart', 'ComfyUI', 'Wan2.2', 'AI 影片'],
    publishDate: '2026-11-08',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'AI 做的兒童卡通可以在 YouTube 營利嗎？',
        a: '可以，YouTube 官方條款允許用自動化工具輔助，但成品要呈現創作者自己的構想。用通用模板做出量產印象的 AI 內容會被排除，主打低品質兒童內容的頻道可能被停止合作夥伴資格。',
      },
      {
        q: '14,594 美元的收益截圖是真的嗎？',
        a: '我們無法判斷真假。畫面裁掉了頻道名稱和對應影片，也看不到統計區間，只能確定這張截圖不足以證明收益來自片中的做法。',
      },
      {
        q: '14,594 美元要多少觀看？',
        a: '用兒童長片 RPM 回推：理論上限 1.65 美元要 885 萬次、0.55 美元要 2,654 萬次、AIR 實測大頻道中位數 0.49 美元要 2,978 萬次，一天約 99.3 萬次。我們實測 Sheriff Labrador 長片一天約 292.6 萬次，量級做得到，但那是千萬訂閱的頻道。',
      },
      {
        q: '用 RTX 4070 做 AI 兒童卡通要多久？',
        a: '我們的 15 秒三鏡試片全程 26 分鐘，含查資料，每個 5 秒動態鏡頭平均 286 秒。3 分鐘影片約 36 鏡，光動態生成估計要 2.9 小時，重生和挑片另計。',
      },
      {
        q: 'Seedance 2.5 真的能輸出 4K 嗎？',
        a: '2026-11-08 Picsart 的 Seedance 2.5 頁面只寫 480p 草稿、1080p 成品；2026-12-24 再查已改成「NOW IN 4K」，提供 480p、1080p、4K 三檔、最長 30 秒。我們沒有付費實測 4K 輸出。',
      },
    ],
    featured: false,
  },
  {
    slug: 'academic-humanizer-claude-skill-test',
    title: '叫 AI 把論文「改自然」會不會亂編？我們改寫 400 段：空話稿有 23% 被加料，一句指令降到 0',
    metaDescription:
      '10 篇論文、4 種指令、3 個 Claude 模型，共改寫 400 段。只說「改自然」有 14/60 段被編進新說法，Academic Humanizer 1/60，加一句不准新增是 0/60。附偵測器實測、五條規則與原始資料。',
    excerpt:
      '我們拿 10 篇論文做中英文稿，用 4 種指令、3 個 Claude 模型改寫 400 段，由兩個 AI 審查員逐句比對。稿子空話多時，只說「改自然」有 14／60 段被編進原稿沒有的說法，Academic Humanizer 是 1／60，加一句「不准新增」是 0／60；而 skill 改完的 10 篇英文稿，偵測器仍認出 7 篇。',
    category: 'AI 工具',
    tags: ['Academic Humanizer', 'Claude Skill', '論文寫作', '去 AI 味', 'AI 偵測器', '對照實驗'],
    publishDate: '2026-11-08',
    faqItems: [
      {
        q: '叫 AI 把論文改自然，會不會編出原稿沒有的內容？',
        a: '看稿子。原稿有完整數據時，我們改寫 80 段，沒有一段被兩個審查員同時認定捏造。原稿空話多時，只說「改自然」有 14/60 段出事，加一句「不准新增原稿沒寫的事實」後是 0/60。',
      },
      {
        q: 'Academic Humanizer 能躲過 AI 偵測器嗎？',
        a: '不保證。我們用開源偵測器 desklib 測 10 篇 skill 改寫後的英文稿，仍有 7 篇被判為 AI。GPTZero 停在瀏覽器驗證頁，沒有測成。',
      },
      {
        q: 'Academic Humanizer 可以用在中文論文嗎？',
        a: '可以。中文空話稿改寫 30 段，沒有一段被兩個審查員同時認定捏造，套話從每段 7 個降到 1.1 個。它的規則以英文寫成，中文特有的套話要自己補。',
      },
      {
        q: '用了 Academic Humanizer 還要揭露使用 AI 嗎？',
        a: '要。改寫不會改變用過 AI 這件事，請照投稿期刊或學校的規定揭露。',
      },
    ],
    featured: false,
  },
  {
    slug: 'personal-knowledge-base-para-code-line-tasks',
    title: '個人知識庫怎麼建、怎麼用？CODE 四步、PARA 與卡片盒，加上 196 筆 LINE 交辦整理成 7 類的實測',
    metaDescription:
      '個人知識庫照 CODE 四步建：收集、整理、提煉、產出，整理可用 PARA 或卡片盒。實測把 196 筆 LINE 交辦串成 92 條任務鏈、分成固定 7 類，附串鏈程式、分類表與限制。',
    excerpt:
      '個人知識庫是寫給未來自己的筆記系統，照 Tiago Forte 的 CODE 四步建，整理時用 PARA 按行動性分四格，或用卡片盒一張卡一個想法。我把 2026-10-22 到 11-08 的 196 筆 LINE 交辦串成 92 條任務鏈、分成固定 7 類，關鍵字規則跑完仍有 25 條鏈要人工改判——規則適合當第一輪，不能直接當結果。',
    category: 'AI 教學',
    tags: ['個人知識庫', '第二大腦', 'PARA', 'CODE', 'Zettelkasten', '卡片盒', 'Claude Code', 'LINE'],
    publishDate: '2026-11-08',
    faqItems: [
      {
        q: '個人知識庫要用什麼工具？',
        a: '工具不是重點，Obsidian、Notion、甚至一個 markdown 資料夾都可以。先決定收件匣放哪、每週什麼時候清，再挑順手的工具。需要雙向連結（卡片盒做法）時，Obsidian 的 [[頁名]] 最直接。',
      },
      {
        q: 'PARA 和卡片盒要選哪一個？',
        a: '筆記主要服務手上的工作就用 PARA，按專案、領域、資源、封存四格放；主要服務思考和寫作就用卡片盒，一張卡一個想法、靠連結找到彼此。兩者可以疊用：PARA 管資料夾，卡片盒的連結寫在內容裡。',
      },
      {
        q: '分類要分幾類才好？',
        a: '我的實測用固定 7 類，判讀時由上往下、第一個符合的為準。類別少，新資料進來時判讀穩定、舊資料找得到；代價是邊界案例要歸到最接近的一類。',
      },
      {
        q: '用 AI 自動分類準嗎？',
        a: '我用關鍵字規則先分 92 條任務鏈，逐條人工檢查後有 25 條要改判，約 27%。規則或 AI 適合跑第一輪，改判結果要存成一份 override 檔，重跑時一起套用。',
      },
    ],
    featured: false,
  },
  {
    slug: 'vork-agent-3d-vfx-engine-rtx-4070',
    title: '沒有顯卡能跑 AI 3D 引擎 vork 嗎？CPU 實測：第一張 4 分半，重算 43 秒',
    metaDescription:
      'vork 0.9.5 不用顯卡也能算圖。我們在 WSL 只用 CPU 跑官方範例：第一張 640×360 要 4 分 33 秒，重算 43 秒，兩次輸出雜湊相同。附安裝步驟、煙火測試、新授權與 RTX 4070 對照。',
    excerpt:
      'vork 是給 AI agent 操作的無介面 3D 引擎，agent 寫場景檔、算圖、看圖再修改，0.9.5 起改成 MIT／Apache-2.0 雙授權。我們關掉顯卡只用 CPU 跑，第一張 640×360 要 4 分 33 秒、之後 43 秒，兩次輸出完全相同——試場景夠用，做動畫還是要有顯卡。',
    category: 'AI 工具',
    tags: ['vork', 'AI Agent', '3D 引擎', 'VFX', 'CPU 渲染', 'WSL', 'RTX 4070'],
    publishDate: '2026-11-08',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'vork 沒有顯卡可以用嗎？',
        a: '可以，但要在 Linux（Windows 用 WSL）裝 Mesa 的 Vulkan 驅動，並設定 VORK_GPU=cpu，它不會自動切換。我們實測第一張 640×360 要 4 分 33 秒，同一個場景再算一次 43 秒。',
      },
      {
        q: 'vork 是開源軟體嗎？可以商用嗎？',
        a: '0.9.5 是 MIT 或 Apache-2.0 雙授權，可以商用、修改和散布。我們 2026 年 11 月測的 0.2.0 是另一種限制較多的授權，還在用舊版請先升級。範例附的素材另有各自的授權。',
      },
      {
        q: 'vork 跟 AI 生圖差在哪？',
        a: 'vork 的物體、鏡頭、燈光都是場景檔裡的數值，改一個就只動一個，同一個檔案算兩次結果相同。代價是模型和材質要自己準備，不能一句話生出寫實畫面。',
      },
      {
        q: '為什麼第一張特別慢？',
        a: '第一次用到的材質和效果要先編譯著色程式。我們的第一張花 4 分 33 秒，之後同類場景約 40–100 秒。先固定材質種類，只調位置、顏色和燈光，可以避開重複編譯。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-giant-animal-video-wan22-rtx-4070',
    title: 'AI 巨大動物怎麼畫才夠大？3 種寫法 × 有無小人參照，RTX 4070 生 18 張盲標',
    metaDescription:
      '用 Wan2.2 5B 在 RTX 4070 生 18 張地鐵巨兔，比較 3 種大小寫法和有無小人參照。打亂後標註，有參照的 9 張有 8 張看起來是巨獸，沒參照的 9 張一張都沒有。附構圖範本、CLIP 分數、成本與原始數據。',
    excerpt:
      '我們想知道 AI 巨大動物的「巨大感」從哪裡來，用 3 種大小寫法、有沒有小人參照、3 個 seed 生了 18 張地鐵巨兔，打亂順序後再標註。有小人當參照的 9 張有 8 張看起來是巨獸，沒有參照的 9 張一張都不成立，參照物比形容詞重要。',
    category: 'AI 工具',
    tags: ['Wan2.2', 'ComfyUI', 'AI 影片', '巨大動物', 'prompt', '構圖', 'CLIP', 'RTX 4070'],
    publishDate: '2026-11-09',
    faqItems: [
      {
        q: '怎麼讓 AI 畫出巨大動物？',
        a: '在提示詞裡加一群小小的人，放在畫面底部、站在動物旁邊。我們的 18 張測試裡，有加這句的 9 張有 8 張看起來是巨獸，寫明沒有人的 9 張一張都沒有。',
      },
      {
        q: '提示詞寫「跟列車一樣高」有用嗎？',
        a: '單獨寫沒有用，3 張都像近拍的普通兔子。加上小人參照後 3 張有 2 張成立，但實際量到的高度大約只有人的 2 倍。',
      },
      {
        q: 'RTX 4070 生一張構圖圖要多久？',
        a: '用 Wan2.2 ti2v 5B 只生 1 格、480×832、20 steps，18 張平均每張 30 秒，顯示卡用電約 0.62 Wh。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-ui-prompt-modal-popover-toast',
    title: '叫 AI 做「彈窗」會做出什麼？我們實測 150 頁：頁面越少見，越要講清楚',
    metaDescription:
      '只說「跳出視窗」，新版 Claude 在待辦清單對 47/48，換成訂單頁只剩 18/36；寫明元件名加一句行為是 35/36。附 20 種 UI 元件速查表與可複製的提示詞。',
    excerpt:
      '我們讓 7 個模型依不同說法產生 150 個網頁，再用程式逐頁點擊判分。新模型在常見頁面已經猜得準，離開常見情境仍只對一半；寫明「元件名＋一句行為」就升到 35/36。附可搜尋、可操作的 20 種元件速查表。',
    category: 'AI 教學',
    tags: ['提示詞', 'UI 元件', 'Modal', 'Popover', 'Tooltip', 'Toast', 'Drawer', 'Claude'],
    publishDate: '2026-11-10',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '只跟 AI 說「彈窗」會做出什麼？',
        a: '看頁面和模型。常見的待辦清單，Sonnet 5.6 和 Opus 5.6 合計做對 47/48；換成訂單管理頁，三個 Claude 模型只說「跳出」合計 18/36，訂單細節沒有一頁做成側邊抽屜。',
      },
      {
        q: 'Modal、Popover、Tooltip、Toast 差在哪？',
        a: 'Modal 會擋住整頁，要先按確認或取消；Popover 點擊後貼在按鈕旁，裡面能放按鈕；Tooltip 滑過才出現，只放一行說明；Toast 浮在角落，幾秒後自己消失。',
      },
      {
        q: '不知道元件名稱，提示詞要怎麼寫？',
        a: '用白話回答三件事：會不會擋住頁面、出現在哪裡、怎麼消失。待辦清單的實測中，白話描述和寫元件名一樣都是 36/36。',
      },
      {
        q: '有沒有一個中文詞可以通用？',
        a: '沒有。我們試了 6 個詞，最高的「提示」是 33/36，最低的「對話框」是 22/36。「對話框」用在刪除確認很準，用在「已新增」會變成要按確定的視窗。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-3d-game-sumiro-video2game',
    title: 'AI 影片當設計稿做 3D 遊戲要花多少？我們重算 Video2Game 31 款成本：中位數 6.13 美元、影片費另計，畫面色差 ΔE 14.4',
    metaDescription:
      '逐款解析 Video2Game 31 款範例 README：202.01 美元、1,013 次呼叫完全重現，中位數 6.13 美元，但不含參考影片與 agent token。再用它自己的 study_video.py 量出我們遊戲與參考影片色差 ΔE 14.4。',
    excerpt:
      '我們把 Video2Game 31 款範例的 fal 成本逐款重算，對照 2026-12-24 的 fal 價目，再用它自己的 study_video.py 在純 CPU 上比對參考影片和我們做的水墨跳台遊戲。202.01 美元、1,013 次呼叫和官方一致，中位數 6.13 美元，生圖加圖轉 3D 佔 8 成；參考影片每款另要 0.80 到 2.40 美元沒算進去。畫面色差 ΔE 14.4，深墨色只剩影片的 3%。',
    updateDate: '2026-12-24',
    category: '工程實作',
    tags: ['AI 做遊戲', 'Three.js', 'Claude Code', 'Video2Game', 'Sumiro', 'Wan2.2', 'ComfyUI', 'Verlet 布料'],
    publishDate: '2026-11-10',
    faqItems: [
      {
        q: 'Sumiro 真的是 24 小時做完的嗎？',
        a: '這是作者自己在 X 和 GitHub README 的說法，沒有第三方能驗證。README 寫的流程是生參考影片、Blender 重建場景、GPT Image 加 Tripo 做角色、每關最多 8 張概念圖，再讓 Claude Code agent 反覆修 bug。',
      },
      {
        q: 'Video2Game 要花多少錢？',
        a: 'skill 本身是 MIT 開源免費，但素材要透過 fal 生成。作者 31 款範例共 1,013 次 fal 呼叫、202 美元，平均每款約 6 美元，最便宜 0.79 美元、最貴 15.48 美元。',
      },
      {
        q: '不付費能照這套流程做 3D 遊戲嗎？',
        a: '可以做到一部分。我用本機 ComfyUI 的 Wan2.2 ti2v 5B 生參考影片（RTX 4070 跑 110 秒），再讓 Claude Code 寫單檔 Three.js 遊戲。配色、石柱、紅圍巾都照影片做出來了，但角色和水墨質感少了圖轉 3D 那一步，看起來是程式幾何體。',
      },
      {
        q: '可以拿 Sumiro 的素材或程式碼來改嗎？',
        a: '不行。Sumiro 的 GitHub repo 沒有授權條款，只能玩和閱讀。要參考做法可以用 Video2Game，它是 MIT 授權，範例遊戲的程式碼也公開。',
      },
      {
        q: 'Video2Game 範例的 202 美元包含哪些費用？',
        a: '只包含 fal 上的素材呼叫：生圖、改圖、去背、圖轉 3D、綁骨架和音效。2026-12-24 照 fal 價目回推，Nano Banana Pro 461 次約 69 美元、Meshy 圖轉 3D 81 次約 97 美元。每款開頭那支 MiniMax H3 Max 參考影片（768p 每秒 0.08 美元，10 到 15 秒約 0.80 到 1.20 美元）和 Claude 寫程式的 token 都沒算進去。',
      },
      {
        q: '怎麼量 AI 做的遊戲和參考影片像不像？',
        a: '我們用 Video2Game 自己的 study_video.py 取兩邊的前 8 個主色，再算 CIE76 加權最近色差。燈靈渡海和參考影片差 ΔE 14.4，影片深墨色像素 4.5%、遊戲只有 0.15%，紅圍巾 2.6% 對 0.21%。這個數字適合拿來比較修改前後有沒有變近。',
      },
      {
        q: 'Sumiro 玩久了會不會崩？',
        a: '2026-12-20 我在 Apple M2、Chrome 159 上連續玩 10 分鐘：平均 60.3 fps，載入後最低 53 fps，JS heap 在 68 到 105 MB 之間沒有持續上升，頁面錯誤和請求失敗都是 0。用存檔進第 2、4、6 章也都有場景、沒有報錯。我沒有從頭玩到結尾，各章 bug 多寡沒有驗到。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-mcp-ai-video-higgsfield-local-wan22',
    title: 'Higgsfield MCP「3 天免費無限」是真的嗎？讀完條款、算出每支成本，再用 24 次實測做本機版',
    metaDescription:
      'Higgsfield MCP 的 3 天免費無限是限時試用，到期自動續訂；其他時候一律扣點。附每支影片成本試算頁、157 行本機 MCP server，以及 24 次實測：有 wait_for_job 8/8 完成，沒有則 0/8。',
    excerpt:
      '免費無限是 72 小時試用，到期自動付費；其他時候透過 MCP 一律扣點，5 秒 720p 一次約 0.32 到 2.46 美元。我們做了成本試算頁和 157 行的本機版，並用 24 次實測證明影片類 MCP 一定要有等待工具：8/8 對 0/8。',
    category: 'AI 工具',
    tags: ['Claude Code', 'MCP', 'Higgsfield', 'AI 影片', 'Wan2.2', 'ComfyUI', '成本試算'],
    publishDate: '2026-11-10',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Higgsfield MCP 可以免費無限使用嗎？',
        a: '只有在官方限時試用期間可以。2026 年 11 月的公告是 72 小時試用，到期自動續訂 Ultra，除非先取消。試用以外，官方說明頁寫明透過 MCP 生成一律扣點，跟你買哪個方案無關。',
      },
      {
        q: '用 Higgsfield 做一支 5 秒影片多少錢？',
        a: '依 2026-12-23 官方月費與第三方實測點數換算，Kling 3.0 5 秒 720p 一次約 0.32 到 0.53 美元，Seedance 2.5 5 秒 720p 約 1.51 到 2.46 美元。實際成本要再乘上每支成品的生成次數。',
      },
      {
        q: '沒有付費帳號，可以讓 Claude 做影片嗎？',
        a: '可以。用文中 157 行的 MCP server 接本機 ComfyUI 與 Wan2.2 TI2V 5B，我們在 RTX 4070 12GB 上做出 2 秒短片，不扣點數。畫質適合草稿，不適合直接交件。',
      },
      {
        q: '影片類 MCP 為什麼需要 wait_for_job？',
        a: '因為生成要一分鐘以上，工具卻立刻回傳。我們的 24 次實測中，有 wait_for_job 的 8 次都等到完成；只有 get_job 又不能用 Bash 的 8 次都提早結束。',
      },
      {
        q: '在 Claude Code 裡該用 Higgsfield 的 MCP 還是 CLI？',
        a: '官方對 Claude Code 建議用 CLI：安裝 @higgsfield/cli 後執行 higgsfield auth login。兩種方式都照標準費率扣點。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-remotion-kinetic-typography',
    title: 'Claude 加 Remotion 做中文文字動畫要多少錢？5 段文案做 10 支，每支 US$0.44 到 1.18',
    metaDescription:
      '我們用 9 到 195 字的 5 段中文文案，請 Claude Code 加 Remotion 做了 10 支直式文字動畫：每支 US$0.44 到 1.18，字數 22 倍、費用 2.4 倍。附完整需求、驗收方法、可下載的模板和 2026-12 授權費用表。',
    excerpt:
      '我們用 9 到 195 字的 5 段中文文案，請 Claude 加 Remotion 做了 10 支文字動畫，逐支驗收規格、文案和邊界，10 支都通過。每支花 US$0.44 到 1.18，字數變 22 倍、費用只變 2.4 倍；整理成模板後，換文案的 Claude 費用是 US$0，文末可以下載。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Remotion', 'Agent Skills', '文字動畫', 'Kinetic Typography', '程式化影片', 'React'],
    publishDate: '2026-11-10',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '用 Claude Code 加 Remotion 做文字動畫，要會寫程式嗎？',
        a: '不用寫 React，但要會開終端機：先裝 Node.js 和 Claude Code，再用中文描述畫面。我們做的 10 支都是 Claude 寫程式，規格和文案全部驗收通過。使用文中的模板時，只需要改一個 JSON 檔。',
      },
      {
        q: 'Claude Code 做一支 Remotion 文字動畫要花多少錢？',
        a: '用 Claude Opus 5.5、以 API 牌價計算，10 支的費用是 US$0.44 到 1.18，中位數 US$0.75。9 字的影片平均 US$0.45，195 字的平均 US$1.07。改用模板換文案，Claude 費用是 US$0。',
      },
      {
        q: '一定要裝 Remotion 官方 skill 嗎？',
        a: '純文字動畫不一定要。我們的專案裝了 14 個官方 skill，10 次執行都沒有讀取，成品仍然全部通過驗收。想讓 Claude 使用某個 skill，要在需求裡直接點名。',
      },
      {
        q: '公司可以免費使用 Remotion 嗎？',
        a: '個人、非營利組織和總人數 3 人以下的公司可以免費商用。4 人以上的公司要買授權：員工自己做影片是每席每月 US$25，系統自動產生影片是每次算圖 US$0.01、每月最低 US$100。以上是 2026-12-24 官網的價格。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-animation-effects-hyperframes-catalog',
    title: '「幾百種 Claude 動畫特效」是真的嗎？清點 HyperFrames 452 個積木，8 種特效套用 vs 手寫實測',
    metaDescription:
      '清點 HyperFrames 0.10.65 官方積木庫（2026-12-24 共 452 個），8 種特效各走套積木與 Claude 手寫兩條路：套積木中位數 35 秒、0 元、5/8 過 check，但 3 支換不成自己的字；手寫每支約 US$0.35、字都對，check 錯誤共 65 個。',
    excerpt:
      '我們把 HyperFrames 官方積木庫整份匯出來數，2026-12-24 共 452 個，再挑 8 種片頭、字卡、數字卡，各用套積木和叫 Claude 手寫兩種方式做。套積木中位數 35 秒、不花錢，但有 3 支畫面上不是我們的字，例如 3D 字把中文畫成問號；手寫 8 支字都對，每支約 US$0.35，check 卻報了 65 個錯誤。',
    category: 'AI 工具',
    tags: ['HyperFrames', 'Claude Code', '動畫特效', 'GSAP', '程式化影片', '下三分之一字卡', 'HeyGen'],
    publishDate: '2026-11-10',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'HyperFrames 的積木要錢嗎？',
        a: '這次用的 8 個積木都來自官方 registry，本機渲染不用付費，框架本體是 Apache-2.0。部分 webgpu 著色器積木的描述寫明來自其他函式庫，用之前看一下各自的描述。',
      },
      {
        q: '套積木和叫 Claude 手寫，哪個快？',
        a: '套積木快。8 種特效端到端中位數 35 秒、不花錢；手寫中位數 112 秒、每支約 US$0.35。但套積木有 3 支換不成我們的字，手寫 8 支都對。',
      },
      {
        q: '套積木可以放中文嗎？',
        a: '要看積木。用 HTML 文字的積木填中文沒問題；3D 擠出字 extruded-logo 的字型只有英文字母，中文會變成問號；手寫筆跡 hw-write-title 的字是寫死的，換不了。',
      },
      {
        q: 'hyperframes check 報錯就代表壞掉嗎？',
        a: '不一定。官方積木 glass-shard-title 的 non_deterministic_code 是誤報，來自打包進來的 three.js；反過來，check 0 錯誤也不代表內容對，extruded-logo 把中文畫成問號照樣通過。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ui-effect-names-ai-prompt-test',
    title: '跟 AI 講效果名字，網頁就會變高級嗎？252 頁實測：只講名字 24/36，補一句感覺 31/36',
    metaDescription:
      '請 AI 做網頁動效該怎麼講？我們用 6 種效果、7 種說法請 Claude 做了 252 頁：只說高級一點 0/36，只講名字 24/36，名字加一句感覺 31/36。附中英對照速查表、可播放的對照頁、提示詞與判分程式。',
    excerpt:
      '邊框流光、水滴黏連、液態金屬這類網頁動效，我們用 7 種說法請 Claude 各做一遍，共 252 頁，再實際點開判分。只說「高級一點」0／36，只講名字 24／36，名字後面補一句感覺升到 31／36——官方元件也很穩，但有 3 個套件的預設用法不理會「減少動態」。',
    category: 'AI 教學',
    tags: ['AI 提示詞', 'UI 動效', 'Border beam', 'Liquid metal', 'Libraries.dev', 'React', 'Claude', '實測'],
    publishDate: '2026-12-25',
    faqItems: [
      {
        q: '請 AI 做網頁動效，提示詞怎麼寫最穩？',
        a: '寫「什麼時候＋效果名字＋長什麼樣子＋多快＋減少動態時怎麼辦」。這次實測，只講名字做出 24／36，名字後面補一句感覺升到 31／36，只說「高級一點」是 0／36。',
      },
      {
        q: '沿著輸入框邊框跑的那道光叫什麼？',
        a: '叫 Border beam，中文可以說邊框流光。忘記名字也沒關係，寫「有一道光沿著輸入框的邊框流動」，6 頁有 5 頁做得出來。',
      },
      {
        q: 'Libraries.dev 的元件可以免費商用嗎？',
        a: '2026-12-25 查詢時，文中測的 6 個 npm 套件都是 MIT 授權，可以商用，但要保留版權與授權聲明。網站上的 Studio、Pro 樣式和裝置端模型是另外的付費或授權方案。',
      },
      {
        q: '為什麼照官方指令裝，金屬按鈕會變全白？',
        a: 'metal-fx 的深淺色預設跟著使用者的系統，不看你的頁面。頁面是深色時要明確指定 theme="dark"，這次補上這句後，Claude Haiku 5.5 從 1／3 變成 3／3。',
      },
      {
        q: '馬賽克產圖效果 img-fx 為什麼會卡住瀏覽器？',
        a: '我們在 Windows 11＋RTX 4070 的 Chromium 上測 0.5.1，第一次產生圖片時分頁卡住超過 85 秒。用原始碼裡還沒發布的 0.5.2 打包，最長只卡 2.6 秒。新版上 npm 前，可以請 AI 自己寫這個效果。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-video-camera-movement-terms-wan22-test',
    title: 'AI 影片聽得懂運鏡術語嗎？Wan2.2 實測 24 種、150 支，哪些有用一次看',
    metaDescription:
      'AI 影片提示詞寫運鏡術語，鏡頭會照做嗎？我們用 Wan2.2 14B 和 5B 把 24 種運鏡各拍 6 支：推軌、固定、領拍全中，環繞、橫搖、變焦全部沒做到。附英文提示詞、150 支影片與量測程式。',
    excerpt:
      '同一張起始圖、只換運鏡那一句，我們讓 Wan2.2 兩個模型把 24 種運鏡各拍 3 次，再用程式量鏡頭往哪裡動。14B 有 28／72 支照做，5B 有 15／72 支；推軌前進最穩，環繞、橫搖和變焦等 13 種全部沒做到。附提示詞對照表和可逐支播放的影片。',
    category: 'AI 工具',
    tags: ['AI 影片', '運鏡', 'Wan2.2', 'ComfyUI', '影片提示詞', '鏡頭語言', '圖生影片', '實測'],
    publishDate: '2026-11-10',
    updateDate: '2026-12-25',
    faqItems: [
      {
        q: 'AI 影片提示詞寫哪些運鏡最有用？',
        a: '這次最穩的是推軌前進、固定鏡頭和領拍，Wan2.2 的 14B 和 5B 都是 3 支全中。直搖、滾轉、搖臂上升、甩鏡在 14B 也是 3 支全中，5B 最多 1 支。',
      },
      {
        q: '推軌（dolly in）和變焦（zoom in）差在哪？',
        a: '推軌是攝影機往前走，近的人會放大得比背景多；變焦是攝影機不動，整張畫面一起放大。這次 14B 分不出來，寫變焦也拍成人物放大 2.4 倍以上、背景只放大約 1.2 倍。',
      },
      {
        q: '為什麼寫環繞（orbit），鏡頭卻不繞？',
        a: '兩個模型共 6 支環繞都沒做到，14B 只是微微後退。只靠一句提示詞不夠，可以考慮用首尾格或參考影片來控制，但這兩種做法這次沒有測。',
      },
      {
        q: '同一句提示詞為什麼有時成功、有時失敗？',
        a: '隨機種子（seed）會影響鏡頭。5B 的其中一個 seed，25 支裡有 16 支畫面往下移，連搖臂下降也往同一個方向動。至少換 3 個 seed，並用同一個 seed 拍 1 支方向不同的運鏡當對照。',
      },
      {
        q: '這個實測有包含 Seedance 或 MiniMax 嗎？',
        a: '沒有。只測了 Wan2.2 的 14B 和 5B，而且 14B 用了 4 步加速 LoRA。付費服務的結果可能不同。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-avatar-follow-cursor-wan22',
    title: '跟著游標轉頭的頭像要幾格？同一批 Wan2.2 素材做 95 格與 21 格兩版實測：轉頭跳動差 5 倍、出臉 0.97 秒對 3.01 秒',
    metaDescription:
      '用同一批 Wan2.2 I2V 抽格素材做兩版游標頭像，實測 1−SSIM 格差、AVIF 大小、Lighthouse 與限速出臉時間：95 格版左轉 18 步只 1 步超過 0.1，21 格版 101 KB、0.97 秒出臉；base64 單檔只有 57 分。',
    excerpt:
      '會跟著游標轉頭的頭像，該用 21 張關鍵格加淡化，還是影片抽 95 格？我用同一批 Wan2.2 素材做兩版 sprite，量相鄰格差、檔案大小、Lighthouse、1.6 Mbps 限速出臉時間與手機觸控。95 格版左轉平均格差 0.040、21 格版 0.209；但 21 格版 AVIF 只有 101 KB、0.97 秒出臉，原本的 1.5 MB base64 單檔 Lighthouse 只有 57 分。',
    category: '工程實作',
    tags: ['AI 頭像', '互動網頁', 'Wan2.2', 'ComfyUI', 'sprite sheet', 'AVIF', 'Lighthouse', 'canvas'],
    publishDate: '2026-11-10',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '跟著游標轉頭的頭像，21 格和 95 格差多少？',
        a: '同一批 Wan2.2 素材實測：95 格版左轉 18 步只有 1 步的 1−SSIM 超過 0.1，平均 0.040；21 格版 4 步全部在 0.16 以上，平均 0.209。21 格版的 AVIF sprite 是 101 KB，95 格版是 458 KB。',
      },
      {
        q: '21 格版加長交叉淡化會不會變順？',
        a: '不會變少跳動。1−SSIM 量的是兩格之間的差，淡化只改變兩格怎麼疊，淡化越久殘影停留越久。要變順只能加格。',
      },
      {
        q: '把圖片 base64 內嵌進單一 HTML 有什麼問題？',
        a: '1.5 MB 的 HTML 要整份下載完才開始畫，Lighthouse 手機分數 57、FCP 8.49 秒，限速 1.6 Mbps 下 7.5 秒才看到臉。拆成外部 AVIF sprite 後，同樣 95 格的分數變 99、3.01 秒出臉。',
      },
      {
        q: '手機沒有游標，這種頭像能用嗎？',
        a: '改用 Pointer Events，在 canvas 上 setPointerCapture，加上 touch-action: none，手指拖曳就能轉頭。Playwright 用 Pixel 7 模擬拖曳，兩版都能轉到 left 組，頁面捲動 0 px，放開後回到正面。',
      },
      {
        q: '可以用自己的照片做嗎？',
        a: '可以，把定裝照換成自己的照片當 Wan2.2 I2V 的起始圖即可。成品會放上公開網站，用真人照片前先確定本人同意；這次用的是生成出來的虛構人物。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-voiceover-animation-short-6-steps',
    title: 'Claude 做配音動畫，哪一步最花時間？3 支短片實測：平均 3 分 52 秒、0.86 美元一支',
    metaDescription:
      '我們把 Claude 做配音動畫包成 skill，用 3 個主題各跑一次：平均 3 分 52 秒、0.86 美元，構思與畫圖最花時間。自動檢查全過仍有 10 處要改。附成片、工時紀錄與可下載的 skill。',
    excerpt:
      '我們只給 Claude 一句主題，讓它做完 3 支有中文配音的直式短片，平均 3 分 52 秒、0.86 美元一支，最花時間的是構思與畫圖。自動檢查全部放行的第一版，仍有 10 個地方要改，文章附 3 支成片、每步工時和可以直接下載的 skill。',
    category: 'AI 工具',
    tags: ['Claude Code', 'HyperFrames', 'edge-tts', '動畫短片', 'AI 配音', 'Skill', '短影音'],
    publishDate: '2026-11-10',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude 可以直接做出有配音的動畫短片嗎？',
        a: '可以，但要搭配工具。Claude 負責寫稿和畫向量圖，edge-tts 配音，HyperFrames 把網頁畫面輸出成 MP4。我們只給一句主題，3 支片都從頭到尾自動完成。',
      },
      {
        q: '做一支要多久、多少錢？',
        a: '這次 3 支 25 到 28 秒的短片，平均 3 分 52 秒、0.86 美元。費用全是 Claude 的用量，配音和渲染不用錢，也不需要顯示卡。',
      },
      {
        q: '哪一步最花時間？',
        a: 'Claude 構思、寫稿、畫圖，加上看畫面修改，佔 55% 到 66%。渲染佔 25% 到 31%，配音只要 8 到 9 秒。',
      },
      {
        q: '自動檢查全過就可以發布嗎？',
        a: '不建議。我們 3 支片第一版都通過檢查，仍有 10 處要改，其中 8 處是看截圖才發現的，例如字壓到圖、圖的意思畫錯。渲染後一定要再看一次畫面。',
      },
      {
        q: '鏡頭怎麼跟配音對上？',
        a: '每一句分開配音，量出實際秒數，再把每一鏡的開始時間設成那句話的開頭。改台詞後重跑程式，鏡頭會自動跟著移動。',
      },
    ],
    featured: false,
  },
  {
    slug: 'openviking-agent-memory-test',
    title: 'OpenViking 實測：火山引擎開源的 AI Agent 記憶資料庫，本機跑通 RAG、跨 session 記憶與記憶改寫',
    metaDescription:
      'OpenViking v0.5.4 本機實測：4 份文件 3 題檢索全中、對話自動抽記憶、新偏好改寫成 version 2。附 gpt-4o-mini max_tokens 400 錯誤與摘要變簡體的修法。',
    excerpt:
      'OpenViking 是火山引擎開源（AGPL-3.0、4.2 萬星）的 AI Agent 上下文資料庫，把知識文件、對話記憶、技能放進同一個 viking:// 檔案系統，每層目錄自動生成摘要讓 agent 先看再讀。我在 Windows 裝 v0.5.4 實測，檢索、跨 session 回想、衝突時改寫記憶都跑通——但用 gpt-4o-mini 要先補 max_tokens，摘要也要指定 zh-TW 才不會變簡體。',
    category: 'AI 工具',
    tags: ['OpenViking', 'AI Agent', 'Agent 記憶', 'RAG', '上下文資料庫', '火山引擎', 'OpenAI'],
    publishDate: '2026-11-10',
    faqItems: [
      {
        q: 'OpenViking 跟一般向量資料庫差在哪？',
        a: '它把知識、記憶、技能都放在 viking:// 檔案系統，每層目錄自動生成一句摘要（L0）和導覽頁（L1），agent 先看摘要再決定要不要讀原文（L2）。記憶是 Markdown 檔，人可以直接打開修改。',
      },
      {
        q: '用 gpt-4o-mini 記憶萃取出現 max_tokens is too large 怎麼辦？',
        a: '記憶萃取的預設輸出上限是 32768，gpt-4o-mini 最多 16384。在 ov.conf 的 vlm 區塊加上 "max_tokens": 16000，重啟 server 後再 commit 就會成功，我實測重試 16.6 秒完成。',
      },
      {
        q: 'OpenViking 的摘要為什麼是簡體中文？',
        a: '語言偵測的中文候選只有 zh-CN，繁體文件也會被判成簡體。在 ov.conf 最外層設 "output_language_override": "zh-TW"，我重匯後摘要變成繁體字，但用詞仍偏對岸。',
      },
      {
        q: 'Windows 能裝 OpenViking 嗎？',
        a: '官方一鍵安裝腳本要 macOS 或 Linux。Windows 可以用 pip 安裝 openviking 套件直接起 openviking-server，我實測 v0.5.4 在 Windows 11 加 Python 3.11 可以跑；官方另有桌面版。',
      },
    ],
    featured: false,
  },
  {
    slug: 'one-button-game-simulated-player-test',
    title: '單鍵遊戲在 60 Hz 螢幕上會變難？我們模擬 4 種刷新率、量真 Chromium，按鍵平均早 12.5 ms、分數從 81 掉到 52',
    metaDescription:
      '單鍵遊戲用模擬玩家調難度，搬進瀏覽器還準嗎？我們載入線上遊戲邏輯模擬 30 到 144 Hz 各 200 局，並在真 Chromium 取樣 400 次：60 Hz 按鍵平均早 12.5 ms，分數掉 36%，附排隊修法與腳本。',
    excerpt:
      '我們用線上同一份「叭！機車瀑布」遊戲邏輯，模擬 144 到 30 Hz 四種刷新率各跑 200 局，再在真的 Chromium 取樣 400 次狀態落後量。60 Hz 下按鍵平均提早 12.5 ms 生效，同一個玩家模型中位數從 81 分掉到 52 分，改成按鍵帶時間戳排隊後回到 80 分。',
    category: '工程實作',
    tags: ['單鍵遊戲', '遊戲難度', '模擬玩家', 'HTML5 遊戲', 'Playwright', '固定步長', 'requestAnimationFrame', '輸入延遲'],
    publishDate: '2026-11-11',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '螢幕刷新率會影響單鍵遊戲的按鍵時機嗎？',
        a: '會。按鍵事件直接改狀態時，狀態停在上一幀，等於提早按。我們模擬 60 Hz 平均早 12.5 ms、30 Hz 早 20.9 ms，同一個玩家模型中位數從 81 分掉到 52 分和 38 分；真 Chromium 量到的落後抖動 5.33 ms，和模擬一致。',
      },
      {
        q: '怎麼讓不同刷新率的按鍵時機一致？',
        a: '按鍵事件只記下 event.timeStamp，到下一幀補固定步長時，推進到那個時間點才套用。模擬裡這樣改之後 60 Hz 回到 80 分、30 Hz 回到 79 分，和理想值 81 分一樣，代價是畫面最多晚一幀反應。',
      },
      {
        q: '單鍵遊戲的難度要調哪些參數？',
        a: '我調四條曲線：車速、時間窗、倒數和陷阱縫，每 4 條車流升一級。時間窗用秒定義再換算成車縫長度，車速變快時縫會自動拉長，速度和按鍵餘裕才能分開調。',
      },
      {
        q: '模擬玩家可以取代真人試玩嗎？',
        a: '不行。它適合抓難度曲線壞掉的情況，例如不操作也有分、亂點追上人類模型、人類模型打到封頂。按鍵誤差和瞄準策略都是我假設的，分數不能當成真人表現，好不好玩要找真人玩。',
      },
      {
        q: '為什麼調時間窗有時完全沒效果？',
        a: '要看玩家模型。瞄準餘裕 8px 的模型一有縫就按，衰減係數從 1 改到 0.75 分數都在 27 到 30 分；餘裕 40px 的模型會等大縫，同樣的改動讓中位數從 325 分掉到 17 分。',
      },
      {
        q: '自己的小遊戲要怎麼做模擬測試？',
        a: '把遊戲邏輯寫成不碰 DOM 的純函式，時間用固定步長、亂數帶種子，就能在 Node 裡重跑。先寫不操作、亂點、完美玩家三種策略，再加人類模型，並同時掃按鍵誤差和瞄準策略。',
      },
    ],
    featured: false,
  },
  {
    slug: 'blender-mcp-claude-dusk-station',
    title: 'AI 能直接操作 Blender 建場景嗎？Blender MCP 實測 3 個場景：17 個錯，8 個看圖看不出來',
    metaDescription:
      '我們讓 Claude 用 Blender MCP 蓋咖啡組、書房、黃昏車站，30 項需求初稿過 28 項，總共找到 17 個錯並全部修掉。附錯誤分類、量測程式、場景檔、安全模式測試與 GPL-3.0 授權說明。',
    excerpt:
      'Blender MCP 是讓 Claude 直接在 Blender 裡執行 Python 的開源工具，2.4.0 版起改為 GPL-3.0。我們用它蓋了 3 個場景，30 項需求初稿就過 28 項，但總共找到 17 個錯，其中 8 個只有寫程式量測才抓得到。它適合做場景草稿，驗收時看圖和量測都要做。',
    category: 'AI 工具',
    tags: ['Blender MCP', 'Blender', 'Claude Code', 'MCP', '3D 建模', 'Blender Python', 'GPL-3.0'],
    publishDate: '2026-11-11',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Blender MCP 怎麼安裝？',
        a: '先準備 Blender 3.0 以上、Python 3.10 以上和 uv，再執行 uvx mcp-for-blender setup，它會裝好 Blender 插件並加上 AI 程式的設定。只接 Claude Code 可以用 claude mcp add blender uvx mcp-for-blender。',
      },
      {
        q: 'Blender MCP 是什麼授權？可以商用嗎？',
        a: '2.4.0 版（2026-11-29）起是 GPL-3.0 或更新版本，2.3.4 以前是 MIT。拿來做模型和圖片，一般不受影響；要把它的程式碼改進自己的產品再散布，就要照 GPL 公開原始碼，建議先問法務。',
      },
      {
        q: 'AI 用 Blender 建模會犯哪些錯？',
        a: '我們在 3 個場景找到 17 個：懸空或沒接上 5 個、穿進別的物件 5 個、構圖 3 個、光線與材質 3 個、設定跑掉 1 個。懸空和穿插多半要寫程式量才抓得到。',
      },
      {
        q: 'Blender MCP 安全嗎？',
        a: '它會執行 AI 寫的任何 Python，所以使用前要先存檔。設定 BLENDER_MCP_SAFE_MODE=1 後，我們測的 6 種危險寫法都被擋下，正常建模可以執行。這是基本測試，不保證沒有其他繞法。',
      },
      {
        q: 'blender-mcp 和 mcp-for-blender 是同一個嗎？',
        a: '是，mcp-for-blender 是新名字，GitHub 專案也已改名。2026-12-24 查詢時最新是 2.7.0 版，共 14 個工具。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-tool-subscription-site-60-unit-economics',
    title: '60 元月訂閱站算得過來嗎？綠界沙盒實扣一筆、金流吃掉 10.4%，300 人時薪 209 元',
    metaDescription:
      '在綠界測試環境實際跑一張 60 元月繳定期定額訂單並用 API 查回扣款紀錄，對照 2026-12 綠界、藍新費率：60 元一筆分別被扣 6.25 元與 1.68 元。附 AI 做工具的實測 API 成本與可自改的單位經濟試算器。',
    excerpt:
      '我們在綠界測試環境開了一張 60 元、每月扣款、共 12 期的訂單，授權成功後用查詢 API 確認已扣 1 期。再查兩家官網費率：綠界每筆最低 5 元加 1 元處理費，60 元被扣 6.25 元（10.4%），藍新只扣 1.68 元。300 人、每天 2 小時，綠界方案時薪 209 元，只比基本時薪多 13 元；讓 Claude 做一個試算工具，API 花 US$0.16～0.60。',
    category: '工程實作',
    tags: ['訂閱制', '副業', '單位經濟', '金流', '綠界', '定期定額'],
    publishDate: '2026-11-13',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '60 元的月訂閱，金流一筆會被扣多少？',
        a: '2026-12-23 查官網：綠界一般賣家國內信用卡 2.75% 未稅、每筆最低 5 元未稅，另收 1 元訂單處理費，60 元一筆實扣 6.25 元（10.4%）；藍新信用卡一次付清 2.8% 含稅，實扣 1.68 元。',
      },
      {
        q: '綠界定期定額可以開 60 元這麼小的金額嗎？',
        a: '可以。我們在綠界測試環境建立 PeriodAmount=60、每月扣 1 次、共 12 次的訂單，用測試卡授權成功，查詢 API 回傳 TotalSuccessTimes=1、TotalSuccessAmount=60。',
      },
      {
        q: '60 元月費的訂閱站要多少人時薪才過基本工資？',
        a: '固定成本每月 3,600 元、每天投入 2 小時、比較時薪 196 元時，綠界要 287 人、藍新 264 人、平台抽 30% 要 366 人。月費改成 99 元，綠界降到 166 人。',
      },
      {
        q: '用 AI 做一個小工具要花多少 API 費用？',
        a: '我們用 Claude Code 讓兩個模型各做一個外送毛利試算器：Sonnet 5.5 花 US$0.602、Haiku 5.5 花 US$0.159，算出來的數字都和手算一致。費用大部分來自 Claude Code 自帶約 14 萬 token 的 context。',
      },
    ],
    featured: false,
  },
  {
    slug: 'threads-restricted-content-og-meta-check',
    title: 'Threads「此內容並未開放所有人查看」是什麼？用 og meta 分辨法律限制、不存在與公開貼文',
    metaDescription:
      'Threads 顯示「此內容並未開放所有人查看」代表 Meta 依當地法律在該地區限制存取。附 Python 預檢器：用 og:url、og:title 一次分辨公開、法律限制、不存在，並從貼文代號還原發文時間。',
    excerpt:
      'Threads 顯示「此內容並未開放所有人查看」，是 Meta 收到法律要求後只在當地限制存取，登入也看不到；我寫了一支只用 Python 標準函式庫的預檢器，抓一次 og meta 就分得出公開、法律限制、不存在三種連結。2026-11-13 實測 4 個網址全判對——但結果綁出口 IP 的地區，換到海外主機跑可能就是公開。',
    category: '工程實作',
    tags: ['Threads', 'Open Graph', 'Python', '爬蟲', '內容限制', '自動化'],
    publishDate: '2026-11-13',
    faqItems: [
      {
        q: 'Threads 顯示「此內容並未開放所有人查看」登入就看得到嗎？',
        a: '看不到。點「查看原因」寫的是 Meta 收到法律要求，已在內容違反當地法律的地區限制存取；限制依地區生效，同一地區的帳號登入後一樣看不到。',
      },
      {
        q: '怎麼用程式判斷 Threads 貼文被地區限制？',
        a: '用 facebookexternalhit/1.1 這個 UA 抓貼文頁，把 og:url unescape 後看作者欄：被限制的是 threads.com/@/post/代號（作者被清空），公開的是 @作者/post/代號並帶 on Threads 標題，不存在或私人則導回 Threads • Log in。',
      },
      {
        q: '被限制的 Threads 貼文看得出發文時間嗎？',
        a: '可以從貼文代號算：用 A–Z、a–z、0–9、-、_ 的 64 進位轉成整數，右移 23 位再加上 1314220021721 毫秒。這是我用公開貼文的顯示時間驗證出來的，不是 Meta 公開文件寫的 API。',
      },
      {
        q: '預檢器能分辨不存在和私人帳號嗎？',
        a: '不能。兩種情況都會導回登入頁，og:title 都是 Threads • Log in，需要人工確認。',
      },
    ],
    featured: false,
  },
  {
    slug: 'floor-plan-to-3d-walkthrough-threejs',
    title: '一案 5,000 美元的 3D 看房，自己做要多久？Claude 讀圖、three.js 長牆，補上擺家具與陀螺儀只花 11 分鐘',
    metaDescription:
      '平面圖轉 3D 看房實測：Claude 讀平面圖成 JSON、three.js 長出牆，再補上材質、立面圖門窗高度、俯瞰擺家具與手機陀螺儀，逐步計時 11 分 20 秒，附 Playwright 驗證與 2026-12 報價拆解。',
    excerpt:
      '我們在 285 行的平面圖轉 3D POC 上補了材質、真實門窗高度、擺家具和手機陀螺儀，每步打時間戳，11 分 20 秒做完上線，其中 7 分 37 秒是測試修 bug。對照 2026-12-24 重查的工作室報價，AI 壓縮掉的是建模與互動程式，寫實畫質、真實施工圖判讀、改稿和業務這幾段還在。',
    category: '工程實作',
    tags: ['three.js', 'Claude', '平面圖', '3D 導覽', '房地產科技', '陀螺儀', 'Playwright', '預售屋'],
    publishDate: '2026-11-13',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '自己用 Claude 做平面圖轉 3D 導覽要花多久？',
        a: '我們在既有的 285 行 POC 上補材質、立面圖門窗高度、俯瞰擺家具、手機陀螺儀四件事，每步打時間戳：從下載原檔到上線驗證 11 分 20 秒，寫程式約 2 分 40 秒，測試和修 bug 7 分 37 秒。v1 從零做到能走的時間沒有記錄。',
      },
      {
        q: '網頁 3D 導覽怎麼用手機陀螺儀轉視角？',
        a: '監聽 deviceorientation，以開啟當下的方向為基準，把方位角 alpha 的差值換成左右轉頭、beta（橫拿用 gamma）換成抬頭低頭，並把角度差包回 −180°～180°，避免跨過 0° 時整個畫面轉一圈。iOS 13 以後要由使用者點按鈕觸發 DeviceOrientationEvent.requestPermission()。',
      },
      {
        q: 'three.js 俯瞰模式怎麼拖曳家具又不跟 OrbitControls 打架？',
        a: '把家具選取的 pointerdown 掛在 capture 階段，射線打到家具就先關掉 OrbitControls、用射線與地板平面的交點拖曳，放開再打開；點到空地則交給 OrbitControls 轉視角。家具移動後要重算碰撞方框。',
      },
      {
        q: '平面圖轉 3D 導覽要用什麼技術？',
        a: '我的做法分兩段：先讓 Claude 看平面圖，輸出牆的起訖座標、門窗開口（沿牆的起訖公尺數與類型）、房間與家具的 JSON；再用 three.js 讀 JSON，沿每面牆把開口之間的實心段擠成方塊，窗補窗台和玻璃、門只留門楣。原作者則是用 Blender 建模烘光後再做 three.js 網頁導覽。',
      },
      {
        q: 'Claude 看平面圖判讀準嗎？',
        a: '在我程式畫的乾淨測試圖上，10 面牆全對，11 個門窗開口只有 1 個起點偏了 5 公分。真實建案圖有尺寸線、家具符號、弧形牆和多樓層，我還沒測，準確度要重新驗。',
      },
      {
        q: '3D 導覽一案 5,000 到 10,000 美元是真的嗎？',
        a: 'CAD Crowd 列的 VR／AR 體驗是每案 5,000–50,000+ 美元，所以數字落在區間低段；但那是工作室寫實渲染加客製互動的價格。現成屋用 Matterport 掃描只要幾百美元，平面圖轉 3D 的優勢在沒有實體房子可掃的預售屋。',
      },
      {
        q: '平面圖轉 3D 時，窗台和門窗高度要怎麼給 AI？',
        a: '平面圖上沒有高度。我讓 Claude 對同一張圖判讀 16 個高度值：只給平面圖時 9／16 正確，所有窗都套慣例的窗台 90、窗頂 210 公分，並自己標成假設值；另外給一張立面圖或一張高度表，兩種都是 16／16。拿不到立面圖時，可以從實景照或效果圖量，量不到的標成示意。',
      },
    ],
    featured: false,
  },
  {
    slug: 'css-3d-carousel-pop-up-book',
    title: '純 CSS 能做 360° 立體書嗎？我們推導紙雕寬度公式 2·d·tan30°，做出 25KB POC',
    metaDescription:
      '用純 CSS 3D 做 360° 旋轉立體書的研究：推導紙雕不穿出書頁的兩條限制 w ≤ 2·d·tan(180°/N) 與角點半徑 ≤ R，算出各幕數最寬紙雕 2R·sin(180°/N)，附互動計算器與 Chromium、Firefox、WebKit 三引擎角點實測。',
    excerpt:
      '我們用純 CSS 3D 做了一本 25KB 的 360° 旋轉立體書，並推導出紙雕不穿出書頁的兩條限制：寬度 2·d·tan(180°/N)、角點半徑不超過書頁長度。用 Playwright 在三個瀏覽器引擎量 18 層紙雕角點，誤差都在 0.005° 內，另附可拖動的寬度計算器。',
    category: '工程實作',
    tags: ['CSS 3D', 'preserve-3d', '立體書', '互動網頁', '幾何推導', '跨瀏覽器測試'],
    publishDate: '2026-11-13',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'CSS 3D 做立體書一定要用 three.js 嗎？',
        a: '不用。這本書只用 perspective、transform-style: preserve-3d 和 rotateY／translateX／scale，JS 只負責每一幀改 transform 字串。整份是單一 HTML 檔、25,069 bytes，沒有外部套件。',
      },
      {
        q: '360° 立體書的紙雕層怎樣才不會穿出書頁？',
        a: '要同時守兩條限制。一是寬度 w ≤ 2·d·tan(180°/N)，d 是紙雕到書脊的距離，6 幕時是 2·d·tan30°；二是角點半徑 √(d² + (w/2)²) 不能超過書頁長度 R，否則會從書口露出來。',
      },
      {
        q: '6 幕的立體書，紙雕最寬能放多寬？',
        a: '最寬是 2R·sin(180°/N)，要放在距書脊 R·cos(180°/N) 的位置。書頁長 250px 的 6 幕書最寬 250px、放在 216.5px；改成 5 幕最寬 293.9px，多 17.6%。',
      },
      {
        q: 'Safari 能正常顯示嗎？',
        a: '幾何部分已用 Playwright WebKit 27.2 量過，角點位置跟 Chromium、Firefox 一致。但 Windows 與 Linux 上的 Playwright WebKit 都沒有 3D 合成，畫面是平的，連最小的立方體也一樣，所以真 Safari 的畫面這次未驗證。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-vs-chatgpt-floor-plan-to-3d',
    title: 'Claude 讀建案平面圖轉 3D 有多準？我們盲測 5 張含門弧、歪斜與 JPEG 的圖，29 間房全對、門窗平均差 2.25 cm',
    metaDescription:
      '平面圖轉 3D 該用生圖還是讓 AI 寫程式建模？我們自寫產生器出 5 張建案風格平面圖盲測 Claude 讀圖：29 間房 IoU 全 1.000，70 個門窗漏 1 個，歪斜圖誤差 5.38 cm，附可重跑腳本。',
    excerpt:
      '我們用自寫的產生器出 5 張有厚牆、門弧、家具、尺寸標註的平面圖，其中兩張刻意轉 1.5° 和 2°、兩張壓成低品質 JPEG，讓 Claude 只看圖讀座標再和鎖住的答案比對。29 間房 IoU 全部 1.000，70 個門窗漏 1 個、平均誤差 2.25 cm，誤差幾乎都來自歪斜。',
    category: 'AI 工具',
    tags: ['Claude', 'ChatGPT', '平面圖', '3D 建模', 'three.js', '盲測', '建案 3D', '讀圖'],
    publishDate: '2026-11-13',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '為什麼用生圖把平面圖做成 3D 會改格局？',
        a: '生圖模型交出的是重新產生的渲染圖，格局在每次生成時都會被重新決定。OpenAI 的 GPT Image 提示指南也寫明，重複修改仍可能改掉想保留的細節。讓 AI 讀出座標、再用程式建模，位置就等於 JSON 裡的數字。',
      },
      {
        q: 'Claude 讀建案平面圖的座標有多準？',
        a: '我們用程式產生 5 張有厚牆、門弧、家具和尺寸標註的平面圖盲測：29 間房 IoU 全部 1.000，70 個門窗找到 69 個，平均誤差 2.25 cm。沒有歪斜的圖平均 0.35 cm，轉了 1.5° 到 2° 的圖平均 5.38 cm、最大 10 cm。',
      },
      {
        q: '為什麼房間尺寸全對，門窗位置卻有誤差？',
        a: '房間在圖上標了「寬×深」，直接讀數字就對；門窗沒有標註，只能量像素換算。所以真實圖面要準，靠的是尺寸標註和模數，不是解析度。',
      },
      {
        q: '掃描或手機拍的歪斜平面圖該怎麼處理？',
        a: '先用影像工具拉正再讀。我們測到歪斜圖的誤差有方向，例如 1.5° 那張的水平開口全部往左偏、平均 7.9 cm，是角度估錯造成的整體平移，也可以挑一段有尺寸線的牆當基準扣掉。',
      },
      {
        q: '想要好看的室內提案圖，該用哪一種？',
        a: '要格局正確、尺寸可量，用 AI 讀圖加程式建模；要材質光影的氛圍圖，生圖模型比較強。兩者都要時，可以先建正確的 3D，再拿 3D 截圖當生圖的構圖參考。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-trading-skills-discipline-gate',
    title: 'AI 能幫你守交易紀律嗎？我們實測 10 個台股情境：該擋的 9 個漏了 2 個，一個是時區',
    metaDescription:
      '我們用 claude-trading-skills 的 4 個紀律 skill 跑 10 個台股下單情境，9 個該擋的擋下 7 個。週虧 5.2% 被放行是因為程式寫死美東時間，改一行後擋下 8 個。附腳本與逐題結果。',
    excerpt:
      '我們替台股寫了 10 個下單情境，先寫好預期答案再交給 claude-trading-skills 判定。9 個該擋的擋下 7 個：週一虧 5.2% 被放行，原因是程式用美東時間算一週；同一筆虧損 12:55 查是停止交易，13:05 就變成可以交易。改一行時區後擋下 8 個，剩下那個是清單自己填假數字。',
    category: 'AI 工具',
    tags: ['claude-trading-skills', 'Claude Code', 'Claude Skills', '交易紀律', '風險控管', '台股', 'Python'],
    publishDate: '2026-11-13',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'claude-trading-skills 會自動下單嗎？',
        a: '不會。它不連券商、不取消單，只讀本機的清單與交易紀錄，輸出 GO、NO_GO 或 REVIEW_REQUIRED，下不下單由人決定。',
      },
      {
        q: 'claude-trading-skills 可以直接用在台股嗎？',
        a: '要先改時區。drawdown-circuit-breaker 把換日時間寫死在美東，台北週一早盤的虧損會被算進上一週，冬令時間 13:00 以後早上的虧損會變成昨天。我們把它改成 Asia/Taipei 後，9 個該擋的情境從擋下 7 個變成 8 個。',
      },
      {
        q: '改時區會弄壞原本的程式嗎？',
        a: '判斷邏輯可以跑，但官方 134 支測試有 25 支失敗，因為測試把美東換日與美股交易日寫死在預期答案裡。改了就要自己維護分支。',
      },
      {
        q: '這套工具擋不住什麼？',
        a: '擋不住自己填假數字。我們測了實際買 3 倍、清單照填 1 萬元的情境，結果是 GO，因為它只有你填的數字可以比對。',
      },
      {
        q: '熔斷器預設什麼時候會叫停？',
        a: '單日已實現虧損達帳戶 2%、連續 2 筆虧損（冷卻 24 小時）、週虧 5%、月虧 8%。',
      },
    ],
    featured: false,
  },
  {
    slug: 'google-agentic-architect-certification',
    title: 'Google Agentic Architect 認證考什麼？我們讀完 2026-12 官方考綱，並用 ADK 做一份評測實作',
    metaDescription:
      'Google Cloud Professional Agentic Architect 認證 2026-12 重查：2 小時 50–60 題、200 美元、兩關制，語言新增日文。附 ADK 2.17.1 評測實作：hermes3 8B 只過 4／12，ROUGE 讓答錯的中文 0.867 分照樣 PASS。',
    excerpt:
      '我們在 2026-12-23 重讀 Professional Agentic Architect 官方認證頁與 exam guide，並用 ADK 2.17.1 寫了一個 agent 和 4 題 golden evalset，讓 4 種模型設定各跑一次。規格只多了日文；hermes3 8B 只通過 4／12 個 case-run，會把「5.2 小時」當成 5.2% 再乘 40；ADK 預設的 ROUGE-1 比對則讓答錯章節的中文回答拿 0.867 分照樣 PASS。',
    category: 'AI 工具',
    tags: ['Google Cloud', 'Professional Agentic Architect', 'AI Agent', 'ADK', 'Agent 評測', '證照', 'ROUGE', 'Ollama'],
    publishDate: '2026-11-13',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'Professional Agentic Architect 考試幾題、多久、多少錢？',
        a: '2026-12-23 官方認證頁寫的是 2 小時、50–60 題選擇題、報名費 200 美元（另計稅）、可選英文或日文、線上或考場監考，效期 1 年，沒有報考資格限制。第三方寫的約 80 題、3 小時是 Beta 版規格。',
      },
      {
        q: '只考選擇題就能拿到證照嗎？',
        a: '不行。Pearson 監考的選擇題通過後，會在 CM Connect 收到通知，再到 Google Skills 考 PAA 專屬的實作 lab，在真的雲端環境裡建置、測試、除錯 agent。',
      },
      {
        q: '考綱裡哪個範圍最重？12 月有改嗎？',
        a: '範圍 3「開發自訂 agent」約 33%，範圍 4「評測與部署 agent」約 22%，合計 55%。我們把 2026-12-23 的 exam guide 跟 11 月版對照，5 段權重 13／17／33／22／15 和工具清單都沒變。',
      },
      {
        q: '考試範圍真的有 Claude Code 嗎？',
        a: '有。exam guide 2.1 寫的是「Antigravity and Claude Code on Google Cloud」，2026-12-23 重讀時仍在。',
      },
      {
        q: 'ADK 的 response_match_score 可以拿來檢查答案對不對嗎？',
        a: '不適合檢查事實。它是 ROUGE-1 字詞重疊，我們實測中文回答把章節和百分比都答錯仍有 0.867 分（門檻 0.6，判 PASS），意思對但換句話說只有 0.370 分。數字、名稱這類事實要另外寫檢查，或用 LLM-as-judge。',
      },
      {
        q: '本機小模型跑 ADK 評測會遇到什麼問題？',
        a: '我們用 CPU 跑 hermes3 8B，12 個 case-run 只通過 4 個：2 次空回應而且沒呼叫 tool、3 次把工具回傳的小時數當百分比、3 次遇到不存在的章節就不呼叫 tool。把 tool 回傳的 key 改成 section_1_hours 之後，3 次數字都答對了。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-kpop-dance-video-storyboard-comfyui-wan22',
    title: '12GB 顯卡能做 AI 跳舞影片嗎？我們測 fp8、fp16 各 3 次，再用骨架把手臂準確率從 51% 拉到 98%',
    metaDescription:
      'RTX 4070 實測 Wan2.2 做 AI 跳舞影片：fp8 與 fp16 速度、顯卡記憶體、SSIM 對照，並用 24 支影片比較文字描述與骨架控制的動作準確率，附編舞與評分程式。',
    excerpt:
      '我們用 RTX 4070 把 Wan2.2 的 fp8 和 fp16 各跑 3 次，發現模型放得進顯卡時速度一樣，每步都約 1.9 秒。再用 24 支影片比較編舞方法，文字描述的手臂準確率只有 51%，改給骨架影片後是 98%，最後接成 12 秒舞台片，編舞和評分程式都能下載。',
    category: 'AI 工具',
    tags: ['AI 影片', 'K-pop', 'Wan2.2', 'ComfyUI', '骨架控制', 'fp8', 'OpenPose', 'RTX 4070'],
    publishDate: '2026-11-14',
    faqItems: [
      {
        q: '12GB 顯卡要選 fp8 還是 fp16？',
        a: '選 fp8 檔。顯卡有空時兩者每步都約 1.9 秒，但其他程式佔用記憶體時，fp16 從 58 秒變成 123 秒，fp8 只從 54 秒變成 60 秒。',
      },
      {
        q: '換成 fp8 畫質會變差嗎？',
        a: '我們看不出人物畫質的高低，但同一個種子會得到不同動作，SSIM 是 0.74。試片和正式算圖要用同一種精度。',
      },
      {
        q: '只寫文字能讓 AI 跳指定的舞嗎？',
        a: '單一常見手勢可以，例如比心、舉手。兩隻手做不同的事就不穩，12 支裡只有 2 支合格；改用骨架影片，12 支全部合格。',
      },
      {
        q: '一支 12 秒的舞台片要多久？',
        a: '6 段、每段 49 幀，一段約 78 秒，合計約 8 分鐘。這是每段一次就成功的時間，實際要多留幾個種子挑片。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-mods-prismantis-flightdeck-usage-guard',
    title: 'Claude Code 三個熱門 mod 值得裝嗎？4 個版本相容性＋開機時間實測，Prismantis 多 1.7 秒',
    metaDescription:
      'Prismantis、Flightdeck、Usage Guard 在 Claude Code 2.1.287 到 2.1.357 跑官方測試：2.1.325 起全綠，Flightdeck 在 2.1.287 掛 41 支。開機中位數各多 99、261、1672 ms，只有 Prismantis 會執行外部程式。',
    excerpt:
      '我們把 Prismantis、Flightdeck、Usage Guard 放到 4 個 Claude Code 版本跑官方測試，並各量 10 次 claude -p。2.1.325 起三個全綠；開機中位數各多 99、261、1672 ms；只有 Prismantis 會執行外部程式。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code mod', 'Claude Code Plugin', 'Prismantis', 'Flightdeck', 'agent-usage-guard', '子代理', 'AI 工具'],
    publishDate: '2026-11-14',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'Claude Code mods 跟 skill、MCP 有什麼不同？',
        a: 'skill 是給模型讀的指示，MCP 讓模型呼叫外部工具。mod 是跑在 Claude Code 行程裡的程式，可以改畫面、攔截事件，模型不需要知道它存在。',
      },
      {
        q: 'Usage Guard 擋下來之後怎麼放行？',
        a: '被擋的訊息裡就寫了：在 Claude Code 裡跑 /agent-guard allow。也可以調高 AGENT_GUARD_AGENT_MAX 等環境變數。',
      },
      {
        q: '為什麼 Flightdeck 在舊版 Claude Code 沒反應？',
        a: '它掛了 ui.fault 事件，2.1.287 沒有這個事件，整個 hooks 模組載入失敗，實測 65 支測試掛 41 支。README 寫 2.1.289 以上，我們在 2.1.325 測是 65 支全過。',
      },
      {
        q: 'mods 安全嗎？',
        a: 'mod 用你的權限執行、沒有沙箱。裝之前跑 claude plugin validate 看它呼叫哪些 $. API，有 $.process.run、$.fs.write 的再去讀那幾行原始碼。三個裡只有 Prismantis 會執行外部程式，用在 LaTeX、剪貼簿和開圖。validate 不分析連網行為。',
      },
    ],
    featured: false,
  },
  {
    slug: 'taigi-tts-ai-video-mazu-comfyui-wan22',
    title: '免費台語 TTS 念得準嗎？我們考了 40 句：最好的只比真人多錯 12 個音節，難在人名地名',
    metaDescription:
      '我們用教育部辭典 40 句、553 個音節實測意傳、外行、Meta MMS 三套免費台語 TTS。機器聽真人錯 4.2%，聽外行錯 6.3%；校正台羅後，媽祖稿聽錯的音節從 10 個降到 3 個。',
    excerpt:
      '我們抽教育部辭典 40 句例句，讓三套免費台語 TTS 各念一遍，再用台語聽寫模型跟真人錄音一起評分。不計聲調，真人錯 23 個音節，外行 35 個，意傳 48 個，Meta MMS 114 個。人名地名最容易出錯，照辭典改好台羅再合成，媽祖稿聽錯的音節從 10 個降到 3 個，並用 CPU 重做成 37 秒短片。',
    category: 'AI 工具',
    tags: ['台語 TTS', '台語配音', '意傳', '台羅', '語音辨識', 'ffmpeg', 'Wan2.2', 'AI 影片'],
    publishDate: '2026-11-14',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '免費的台語 TTS 哪一套最準？',
        a: '我們測的 40 句裡，外行 TTS 被聽寫模型聽錯 6.3% 的音節，意傳 8.7%，Meta MMS 20.6%，真人錄音是 4.2%。外行和意傳的差距還在誤差範圍內；MMS 明顯較差。聽寫模型和外行 TTS 是同一位作者，解讀時要考慮這點。',
      },
      {
        q: '意傳的台語 TTS 要申請金鑰嗎？',
        a: '不用。2026-12-24 實測，漢字轉台羅和台羅轉語音兩支 API 都能直接呼叫。我們沒找到使用上限和音檔授權的說明，量大或商用前先聯絡意傳。',
      },
      {
        q: '為什麼台語 TTS 回來的音檔不能用？',
        a: '多半是直接送了漢字。我們試了 16 句，5 句回 HTTP 500，其餘長度都不正常。先把漢字轉成台羅、檢查過讀音，再送去合成。',
      },
      {
        q: '台語人名地名念錯怎麼辦？',
        a: '查教育部辭典，把正確台羅直接送進語音引擎，不要讓工具自己轉。辭典沒收的地名和人名，請當地人確認。',
      },
      {
        q: '沒有顯示卡可以做台語影片嗎？',
        a: '可以。配音用 CPU 就能產生，畫面用現成圖片加緩慢推鏡，我們用 ffmpeg 花 14 秒做完 37 秒的短片。要用 Wan2.2 生成動態畫面才需要顯示卡。',
      },
    ],
    featured: false,
  },
  {
    slug: 'fish-kit-cc0-3d-fish-threejs-fishing-game',
    title:
      'CC0 3D 魚包能做遊戲嗎？我們用 12 種魚做出手機能玩的 three.js 釣魚遊戲',
    metaDescription:
      '我們用免費的 CC0 魚包 Fish Kit 和 three.js，做出一款手機打開就能玩的釣魚遊戲：12 種魚、會斷線、有圖鑑，首次載入約 3.2 MB。文章附試玩連結、最小程式、手機版的七個調整，以及做成品牌小遊戲還缺什麼。',
    excerpt:
      '我們用免費的 CC0 魚包 Fish Kit 和 three.js，做出一款手機打開就能玩的釣魚遊戲：12 種魚、會斷線、有圖鑑，首次載入約 3.2 MB。文章附試玩連結、最小程式、手機版的七個調整，以及做成品牌小遊戲還缺什麼。',
    updateDate: '2026-12-24',
    category: '工程實作',
    tags: ['three.js', 'Fish Kit', 'CC0', '網頁遊戲', 'WebGL', '手機遊戲', '品牌小遊戲'],
    publishDate: '2026-11-15',
    faqItems: [
      {
        q: 'Fish Kit 可以商用嗎？',
        a: '可以。它採 CC0 1.0 授權，可以修改和商用，也不必標註作者。搭配使用的 three.js 是 MIT 授權，要保留授權聲明。',
      },
      {
        q: '為什麼魚會擺動，但停在原地？',
        a: 'setMotion(\'swim\') 只負責身體的動作。位置要自己更新，用 fish.currentSpeed 乘上經過的時間，往魚頭的方向推。',
      },
      {
        q: '打開 HTML 檔是空白的怎麼辦？',
        a: '瀏覽器不允許直接點開的檔案載入模組。在資料夾執行 python -m http.server，再用 http://localhost:8000 開啟。',
      },
      {
        q: '手機跑得動嗎？',
        a: '每格只有 6 到 11 次繪圖、1.2 萬到 3.1 萬個三角形，負擔很輕，太慢時也會自動降低解析度。我們還沒在真實手機上量每秒格數，可以在網址加上 ?stats=1 自己看。',
      },
      {
        q: '可以用來做釣魚送優惠券的活動嗎？',
        a: '要另外加後端。現在的圖鑑只存在玩家的瀏覽器裡，可以被修改，不能當成兌獎依據。',
      },
    ],
    featured: false,
  },
  {
    slug: 'scrapling-python-web-scraping-test',
    title:
      '10 萬星爬蟲 Scrapling 真能過 Cloudflare？10 站實測與改版靜默抓錯',
    metaDescription:
      '我們用 Scrapling 0.5.4 抓 10 個公開網頁，一般請求抓到 6 個，隱身瀏覽器 10 個全抓到，Cloudflare 示範頁連測 5 次都通過。改版追蹤的預設值在 16 個案例裡靜默抓錯 4 個，加上我們的驗證函式後剩 1 個；附可重跑的腳本。',
    excerpt:
      '我們用 Scrapling 0.5.4 抓 10 個公開網頁，一般請求抓到 6 個，隱身瀏覽器 10 個全抓到，Cloudflare 示範頁連測 5 次都通過。改版追蹤的預設值在 16 個案例裡靜默抓錯 4 個，加上我們的驗證函式後剩 1 個；附可重跑的腳本。',
    updateDate: '2026-12-24',
    category: 'AI 工具',
    tags: ['Scrapling', 'Python 爬蟲', 'Web Scraping', 'Cloudflare', '資料蒐集', 'MCP', 'Claude Code'],
    publishDate: '2026-11-15',
    faqItems: [
      {
        q: 'Scrapling 可以過 Cloudflare 嗎？',
        a: 'nopecha 的公開示範頁可以。一般 Fetcher 回 403，StealthyFetcher 加上 solve_cloudflare=True，我們測 5 次都通過，每次約 100 秒。這不代表所有受保護的網站都能過，抓取前也要看對方的服務條款。',
      },
      {
        q: '為什麼 Scrapling 回傳 200 卻沒有資料？',
        a: '因為資料是 JavaScript 後來才填進頁面的，Fetcher 只拿到第一份 HTML。我們測的 10 頁裡有 3 頁是這樣，換成 StealthyFetcher 就抓到了。',
      },
      {
        q: 'adaptive 模式能放心用在每天自動跑的爬蟲嗎？',
        a: '不能只靠預設值。目標元素被刪掉時，它會回傳另一個長得像的元素，而且不報錯。請替每個欄位加上驗證條件，再檢查數量。',
      },
      {
        q: 'percentage 要設多少？',
        a: '我們的 16 個案例裡，40 找回 12 個但錯 4 個，70 完全沒抓錯但只找回 8 個。與其只調門檻，不如保留 40 再加驗證，一樣找回 12 個，抓錯剩 1 個。',
      },
      {
        q: 'DynamicFetcher 匯入失敗怎麼辦？',
        a: '0.5.4 版已經不能匯入 DynamicFetcher，請改用 StealthyFetcher。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ben3-local-background-removal',
    title: '照片去背不想上傳，用哪個免費工具？商品照用 BEN3，已經在用 BiRefNet 不用換',
    metaDescription:
      '不上傳照片，也能在自己的電腦去背。BEN3 和 BiRefNet 實測比較，告訴你該用哪個、沒有顯示卡要等多久、哪些照片會失敗，附 Windows 安裝指令和整個資料夾一次處理的小程式。',
    excerpt:
      'BEN3 是 2026 年 12 月公開的去背模型，下載後在自己的電腦把照片變成透明 PNG，不用上傳。還沒有去背工具的人可以用它處理商品照和單一物件；已經在用 BiRefNet 而且滿意，不用換。頭髮和長毛特寫兩個都不夠好，要手動修邊。附可照抄的指令和處理整個資料夾的小程式。',
    category: 'AI 工具',
    tags: ['去背', 'BEN3', 'BiRefNet', '透明 PNG', '本機 AI', '商品照', '開源模型'],
    publishDate: '2027-02-13',
    faqItems: [
      {
        q: '不上傳照片，能在自己的電腦去背嗎？',
        a: '可以。BEN3 的模型檔 465 MB，下載後斷網也能跑，輸出和原圖同尺寸的透明 PNG。',
      },
      {
        q: '已經在用 BiRefNet，要換成 BEN3 嗎？',
        a: '結果滿意就不用換。在 RTX 4070 上，BEN3 的速度是 BiRefNet 的 1.4–1.7 倍，但 100 張只省約 5–8 秒；有標準答案的兩張圖，BiRefNet 的誤差都略低。如果輪框這類鏤空常留下背景，可以拿 20 張自己的照片比過再決定。',
      },
      {
        q: '頭髮和寵物的毛去得乾淨嗎？',
        a: '細毛是弱點。我們用 2,600 根細毛的合成圖測試，BEN3 和 BiRefNet 都沒過標準。貓的全身照可以，毛髮特寫要手動修邊。真人頭髮特寫沒有測。',
      },
    ],
    featured: false,
  },
  {
    slug: 'photo-to-riso-symbol-poster-prompt',
    title: '照片變拓印風海報，AI 還是程式？我們做了不用生圖的產生器，盲測辨識率從 16/60 到 30/60',
    metaDescription:
      '把照片變成拓印風海報不一定要 AI 生圖。我們的瀏覽器產生器先找主體再分色，盲測從 16/60 提高到 30/60，照片不上傳，還能匯出孔版印刷分色檔。',
    excerpt:
      '我們拆解一段拓印海報提示詞，再做一個不用生圖的瀏覽器產生器。20 張照片、三個模型盲測，新版從 16/60 提高到 30/60；本機 AI 重畫更好認，卻不像拓印符號。附失敗例子、選擇建議，以及可匯出 300／600 dpi 分色檔的工具。',
    category: 'AI 工具',
    tags: ['拓印風', 'riso', '海報設計', 'AI 生圖', '提示詞', '孔版印刷', '瀏覽器工具'],
    publishDate: '2026-11-15',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '照片變拓印風海報，一定要用 AI 生圖嗎？',
        a: '不一定。主體單純的照片用程式就做得到，免費而且照片不上傳。畫面複雜，或需要重新設計主視覺時，AI 生圖比較適合。',
      },
      {
        q: '什麼照片效果最好？',
        a: '只有一個主體、從輪廓就認得出來的照片，例如馬克杯、三輪車、牛。豹靠花紋辨認、葡萄由很多小東西組成，簡化後就不容易看懂。',
      },
      {
        q: '可以拿去孔版印刷嗎？',
        a: '產生器可以匯出一色一張的灰階 PNG，支援 A4、A3、B5 和 300 或 600 dpi。我們檢查過檔案格式和尺寸，但還沒有實際送印，請先跟店家確認油墨色和留白。',
      },
      {
        q: '產生器會上傳我的照片嗎？',
        a: '不會。找主體、分色和排版都在瀏覽器裡完成，只會下載一個 4.6 MB 的主體偵測模型。',
      },
    ],
    featured: false,
  },
  {
    slug: 'study-account-ugc-script-detector',
    title: '同一套短影音腳本換語言還抓得到嗎？實測 106 支：比字面跨語言命中 0%，bge-m3 前 3 名找到 92%',
    metaDescription:
      '拿 106 支同標籤 Shorts 實測同腳本偵測：50% 的影片與別的帳號共用腳本。比字面跨語言命中 0%，bge-m3 前 3 名找到 92%，聲音指紋 86 對中 81 對；附線上比對頁、程式與匿名資料。',
    excerpt:
      '我們下載 106 支同標籤的 YouTube Shorts（19 個頻道、8 種語言），比較字面比對、聲音指紋和 3 個多語語意模型，看誰找得出換了語言的同一套腳本。比字面跨語言命中 0%，bge-m3 有 92% 能在前 3 名找到，但一般影片也有 14.4% 共用聲音，不能當成合作證據。',
    category: '工程實作',
    tags: ['同腳本偵測', '讀書帳', 'UGC 行銷', '短影音', 'bge-m3', '多語語意模型', '聲音指紋', '文字相似度'],
    publishDate: '2026-11-16',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '兩個帳號講一樣的話，就是業配嗎？',
        a: '不能這樣判。我們量到一般讀書影片也有 14.4% 跟別的頻道共用聲音。要看有沒有標示合作、簡介有沒有放推薦碼，並且直接問對方。',
      },
      {
        q: '翻譯過的腳本抓得到嗎？',
        a: '比字面抓不到，跨語言命中 0%。改用多語語意模型 bge-m3，只有外語版本可配的影片，前 3 名每輪都找得到同腳本（每輪 15 支、重抽 60 輪）。',
      },
      {
        q: '一定要有顯示卡嗎？',
        a: '不用。本文的模型全部用 CPU 跑，用公開資料重算整份結果約 2 分多鐘，不含第一次下載模型的時間。',
      },
    ],
    featured: false,
  },
  {
    slug: 'teardown-claude-code-skill-3d-engine-pcx125',
    title: '一句話讓 AI 做 3D 引擎拆解圖準不準？我們用 Teardown 同題跑 3 次 PCX125：排氣量全對、2 次抓到偏置汽缸、1 次馬力寫錯',
    metaDescription:
      '用 Teardown（Claude Code skill）同一句話做 Honda PCX125 引擎跑 3 次，每次 US$5～6：排氣量重算都是 124.76 cc，2 次做出原廠偏置汽缸，1 次把 9.2 kW 寫成 9.0 kW，沒有顯卡只跑 0.3 fps。',
    excerpt:
      '我們把 Teardown 裝進乾淨資料夾，用同一句話做 Honda PCX125 引擎跑 3 次，再對照 Honda 原廠規格、自寫驗算程式與純 CPU 斷網測試。排氣量 3 次都是 124.76 cc，2 次做出原廠的偏置汽缸，1 次把馬力寫成 9.0 kW；三個成品都能離線開，但每格 15～21 萬個三角形，沒有獨立顯卡只跑 0.3 fps。',
    category: 'AI 工具',
    tags: ['Teardown', 'Claude Code', 'Claude Code Skill', 'three.js', '3D 模擬', '引擎原理', 'PCX125', '機械教材'],
    publishDate: '2026-11-15',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'Teardown 要付費嗎？可以商用嗎？',
        a: '免費，MIT 授權。它的 kit、逐格擷取和音效引擎來自 whaleyxbt/claude-motion，也是 MIT。產生 3D 場景用的是你自己的 Claude Code 額度，我們用 Opus 5.5 跑一次 PCX125 花 US$5.03～6.07、約 28 分鐘。',
      },
      {
        q: '只打一句話，做出來的數字準嗎？',
        a: '我們同一句話跑 3 次：缸徑、行程、壓縮比、扭力都對，排氣量重算都是 124.76 cc；但第 3 次把最大馬力寫成 9.0 kW（原廠 9.2 kW），偏置汽缸也只有 2 次有做。規格面板上的數字要逐一對過原廠來源，確定的數字最好直接寫進 prompt。',
      },
      {
        q: '做出來的檔案要架伺服器嗎？',
        a: '不用。build 出來是一個 HTML 檔，three.js 和字型都內嵌，我們的成品是 770～837 KB。斷網開啟測試 0 個網路請求、0 個錯誤，直接用瀏覽器開就行。',
      },
      {
        q: '沒有獨立顯卡的電腦能看嗎？',
        a: '開得起來但很卡。我們用 CPU 軟體渲染（SwiftShader）測，一句話版每格畫 15～21 萬個三角形，只有 0.3 fps；零件較少的人工引導版每格 9,558 個三角形，有 20 fps。要給平板或舊筆電用，需要另做簡化版。',
      },
      {
        q: '數字可以拿來做工程設計嗎？',
        a: '不行。缸內壓力、部分油門扭力都是簡化模型，連桿長、氣門尺寸也是假設，屬示意等級。適合教學和展示，例如看四行程、氣門正時，不適合做設計驗算。',
      },
    ],
    featured: false,
  },
  {
    slug: 'baseball-game-camera-hitstop-threejs',
    title: '棒球遊戲的打擊手感怎麼做？我們用 three.js 量 4 種 hitstop 長度，50 ms 停頓實際讓球晚 150 ms 飛出',
    metaDescription:
      '用 three.js 打擊 POC 把 hitstop 設成 0、50、100、150 ms，60 fps 固定步長、5 個種子逐格量球位置：50 ms 讓球在擊球點多停 5～6 格，回復曲線再多拖約 100 ms。附量測腳本、數據與讀者 A/B 盲測頁。',
    excerpt:
      '我們用 three.js 做棒球打擊 POC，把擊中瞬間的停頓設成 0、50、100、150 ms，各跑 5 個種子逐格量球的位置。停頓 0 ms 時球只在擊球點 1 公尺內停 2 格，50 ms 變成 7～8 格，而時間倍率的回復曲線讓球飛到 5 公尺的時間晚了 150 ms。',
    category: '工程實作',
    tags: ['three.js', 'hitstop', '打擊感', '遊戲運鏡', '棒球遊戲', 'Gamepad API', '網頁遊戲', 'Playwright'],
    publishDate: '2026-11-16',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'hitstop 是什麼？',
        a: '擊中瞬間把遊戲時間放慢或停住一小段，讓玩家看清楚打到的位置。我們的做法是把時間倍率設成 0.08，物理用乘上倍率的 dt，鏡頭和輸入用真實時間，所以停頓期間鏡頭還會動，畫面不會整個卡住。',
      },
      {
        q: 'hitstop 要設幾毫秒？',
        a: '我們只量了客觀的部分：0 ms 時球在擊球點 1 公尺內停 2 格，50 ms 是 7～8 格，100 ms 是 10～11 格，150 ms 是 12～13 格（60 fps）。哪個手感最好要問人，盲測頁 html.yanchen.app/baseball-hitstop-lab/?ab 可以自己測，目前還沒有收集真人投票。',
      },
      {
        q: '為什麼 50 ms 的停頓，球會晚 150 ms 才飛出去？',
        a: '停頓結束後時間倍率不是直接跳回 1，而是每秒以 6 倍的速率追回去，60 fps 下要 22 格才回到 0.9，這段期間總共少走約 138 ms 的遊戲時間。實測球飛到 5 公尺的時間，50、100、150 ms 分別比 0 ms 晚 150、200、250 ms。',
      },
      {
        q: '鏡頭跟隨為什麼要用 1 - exp(-k·dt)，不直接 lerp 0.1？',
        a: '固定的 lerp(target, 0.1) 每幀追 10%，幀率越高追得越快。1 - exp(-k·dt) 把追的比例換算成跟時間有關，60 fps 和 144 fps 的軌跡一致。',
      },
      {
        q: '瀏覽器讀不到搖桿怎麼辦？',
        a: 'Gamepad API 不會推送事件，要每幀呼叫 navigator.getGamepads()。如果回傳 null，先按一下手把上的任一按鍵；另外要確認手把的 mapping 是 standard，axes[0]、axes[1] 才會是左搖桿。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-sound-effects-stable-audio-3-auto-qc',
    title: 'AI 音效能大量生成嗎？本機跑 500 個、兩道自動檢查：兩關都過的只有 47.2%',
    metaDescription:
      '我們不用顯示卡，在本機用 Stable Audio 3 生成 500 個音效，再做訊號檢查與 AI 聽辨：各放行 312 和 372 個，兩關都過 236 個。附弄壞測試、500 筆成績、完整程式與盲聽測驗。',
    excerpt:
      '我們在本機用 CPU 生成 100 種、共 500 個 AI 音效，再用訊號檢查和 AI 聽辨兩道關卡逐一驗，兩關都過的只有 47.2%，而且兩關抓到的問題幾乎不重疊。文章附哪些聲音容易失敗、檢查工具的弄壞測試、完整程式，以及可以自己玩的盲聽測驗。',
    category: '工程實作',
    tags: ['Stable Audio 3', 'AI 音效', '自動 QC', 'CLAP', 'TFLite', '遊戲音效', '音效生成'],
    publishDate: '2026-11-18',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '沒有顯示卡能生成 AI 音效嗎？',
        a: '可以。Stable Audio 3 Small SFX 有官方的 TFLite 版本，只靠 CPU 就能跑。我們的電腦每個 4 秒音效約 7 秒，前提是模型留在記憶體裡，不要每次重開程式。',
      },
      {
        q: 'AI 生成的音效合格率有多高？',
        a: '我們 500 個裡，訊號檢查放行 312 個，AI 聽辨認得出 372 個，兩關都過的是 236 個，合格率 47.2%。每種聲音做 5 版再挑，100 種裡有 74 種能拿到合格版本。',
      },
      {
        q: '哪些音效不適合用 AI 生成？',
        a: '這次最差的是自然聲和介面音，正解進前 5 名的比例只有 46% 和 50%。按鈕點擊、鳥鳴、溪流、單一腳步等 7 種，做了 5 版都沒有被認出來。',
      },
      {
        q: '自動檢查可以取代人耳嗎？',
        a: '目前不行。整段倒著放的音效，我們的檢查 44 個只抓到 26 個，而且沒有做過真人逐一聽辨的比對。自動檢查適合先淘汰壞的，最後仍要自己聽。',
      },
      {
        q: '自己生成比買音效服務便宜嗎？',
        a: '差距不大。ElevenLabs 音效 API 在 2026 年 12 月 24 日標價每分鐘 0.12 美元，500 個 4 秒音效約 4 美元。自己跑的好處是可以一直重做和自訂檢查規則。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-fake-documentary-twist-shorts-wan22',
    title: '反轉 Shorts 該在第幾秒反轉？我們逐格量了 10 支，再用一行指令做出一集',
    metaDescription:
      '逐格量 10 支反轉短片，反轉點中位數落在全片 64%。附免顯示卡的 Python 腳本、抽最後一格的 ffmpeg 測試、Wan2.2 設定與耗時。',
    excerpt:
      '我們逐格看了 10 支「前面很真、最後突然不對勁」的短片，反轉點中位數落在全片 64%，反轉後明顯變大聲的只有 2 支。再照這個比例寫了一支不用顯示卡的腳本，13 秒做出一支 10 秒短片，文中附量測表、抽格指令測試和踩過的坑。',
    category: 'AI 工具',
    tags: ['YouTube Shorts', '反轉短片', 'AI 影片', 'ffmpeg', 'Python', 'Wan2.2', 'ComfyUI', 'image-to-video'],
    publishDate: '2026-11-19',
    faqItems: [
      {
        q: '10 秒的短片該在第幾秒反轉？',
        a: '我們量的 9 支不重複作品，反轉點中位數在全片 64%，10 秒的片子約是第 6.4 秒。這是常見位置，樣本小，不能當成流量保證。',
      },
      {
        q: '沒有顯示卡能做反轉短片嗎？',
        a: '可以。前半段用實拍片，反轉段用程式疊上墨鏡、燈光和節拍，我們用 CPU 花 13 秒做出一支 10 秒直式短片。要讓動物真的跳舞才需要用 AI 生成。',
      },
      {
        q: '怎麼準確抽出影片的最後一格？',
        a: '用 ffmpeg -y -sseof -1 -i real.mp4 -update 1 last.png。我們拿 12 支影片測試全部正確，而且不用依幀率計算秒數。',
      },
    ],
    featured: false,
  },
  {
    slug: 'java-interview-questions-tier-list-2026',
    title: 'Java 面試題還能照背嗎？我們掃 18 個題庫、在 JDK 8／21／25 實跑：23 題排行附 30 秒答案',
    metaDescription:
      '我們掃描 18 個公開 Java 面試題庫，並把考題寫成程式在 JDK 8、21、25 實跑。虛擬執行緒在 synchronized 裡阻塞，JDK 21 要 5.4 秒，25 只要 0.1 秒。附 23 題 30 秒答案與原始碼。',
    excerpt:
      '18 個 Java 面試題庫都寫到 HashMap，只有 4 個寫到虛擬執行緒。我們把 23 題考題能跑的都寫成程式，在 JDK 8、21、25 各跑一次，標出哪些答案過期、哪些仍成立，每題附 30 秒答案。',
    category: '工程實作',
    tags: ['Java', '面試', 'JDK 25', '虛擬執行緒', 'Spring Boot', '後端'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '2026 年準備 Java 面試，最先準備哪幾題？',
        a: 'HashMap、ConcurrentHashMap、執行緒池七個參數、JVM 記憶體區域、synchronized 與 ReentrantLock。HashMap 在我們掃描的 18 個題庫裡全部出現，這五題也常互相延伸追問。',
      },
      {
        q: '虛擬執行緒裡可以用 synchronized 嗎？',
        a: '看 JDK 版本。我們用 200 個虛擬執行緒、4 條載體執行緒在鎖內睡 100 毫秒，JDK 21 要約 5.4 秒，JDK 25 約 0.1 秒。JDK 21 的鎖內阻塞操作建議改用 ReentrantLock，JDK 24 起由 JEP 491 解決。',
      },
      {
        q: 'CMS 和 finalize 還需要背嗎？',
        a: '知道替代方案就夠。CMS 在 JDK 14 移除，JDK 25 帶 UseConcMarkSweepGC 參數會無法啟動。finalize 在 JDK 18 標記準備移除，改用 try-with-resources 或 Cleaner。',
      },
      {
        q: 'LinkedList 插入真的比 ArrayList 快嗎？',
        a: '只有開頭插入成立。10 萬筆清單在中間插入 1,000 次，ArrayList 約 6 到 8 毫秒，LinkedList 要 106 到 263 毫秒，因為要先走到那個節點。',
      },
      {
        q: 'Spring Boot 4 還能用循環依賴嗎？',
        a: '預設會啟動失敗。Spring Boot 4.0.3 開啟 spring.main.allow-circular-references 後，欄位注入可以啟動，建構子注入仍然失敗。建議拆開職責。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-pet-body-swap-series-wan22-keyframe-i2v',
    title: 'AI 萌寵連續劇一集要多久？同一支腳本做完 EP1、EP2，量出工時、電費與角色走樣',
    metaDescription:
      '用 Wan2.2 和一支腳本做完兩集貓狗互換身體連續劇，每集機器時間 680 秒和 656 秒、用電約 29.6 Wh。附劇本檔、挑圖理由、改字幕與重生的時間比較，以及跨集角色一致性量測。',
    excerpt:
      '我們把關鍵格、圖生影片、字幕和剪接寫成一支腳本，用 RTX 4070 做完兩集貓狗互換身體連續劇，每集機器時間約 11 分鐘、電費約 0.09 元。文章附上兩集成片、劇本檔和每一步的秒數，也說明角色到第二集在哪裡走樣。',
    category: 'AI 工具',
    tags: ['Wan2.2', 'ComfyUI', 'AI 影片', 'AI 萌寵', 'image-to-video', 'RTX 4070', 'ffmpeg', '短影音'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: '一集要花多少錢？',
        a: '顯示卡用電約 29.6 Wh，以每度 2.89 元算約 0.09 元。顯示卡本身和人力不在內。',
      },
      {
        q: '每個鏡頭要生幾張候選圖？',
        a: '我們用 3 張。兩集 6 個鏡頭都挑得到能用的，但其中兩鏡只有一張符合劇本，複雜的動作可以多生幾張。',
      },
      {
        q: '12GB 顯示卡跑得完一集嗎？',
        a: '可以。RTX 4070 12GB 跑完三鏡約 11 分鐘，圖生影片每段約 160 秒。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-skill-not-triggering-description-budget',
    title: 'Claude Code skill 為什麼叫不到？實測清單預算 30,000 字，第 111 個 skill 起 description 被截短',
    metaDescription:
      'Claude Code 2.1.351 實測：skill 清單預算固定 30,000 字，haiku、sonnet、opus 都一樣，第 111 個自訂 skill 起超過。description 被拿掉時 form-helper 觸發 0/12、facility-booking-form 12/12。附估算工具。',
    excerpt:
      '我們建 0 到 300 個合成 skill 讀 debug log，量出 Claude Code 清單預算固定 30,000 字、第 111 個自訂 skill 起超過；再用 10 句測 6 個版本：description 被拿掉時 form-helper 0/12、facility-booking-form 12/12。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code Skill', 'Agent Skills', 'skill-doctor', 'skillOverrides', '觸發測試', 'A/B 測試'],
    publishDate: '2026-11-26',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '怎麼知道我的 skill 清單有沒有超過預算？',
        a: '跑 claude -p --debug-file skills-debug.log --max-turns 1 "reply OK"，再 grep "Skill listing over budget"，有這行就是超過，後面會寫幾個 skill、幾個字。不想打模型可以用本文的 skill-budget-check.py 估算，跟 log 數字逐字一致。',
      },
      {
        q: '清單預算是多少？可以調嗎？',
        a: '2.1.351 在 -p 模式量到 30,000 字，haiku、sonnet、opus 都一樣。可以在 settings 設 skillListingBudgetFraction（例如 0.02），或用環境變數 SLASH_COMMAND_TOOL_CHAR_BUDGET 指定字數，代價是每一輪多花這些 context。',
      },
      {
        q: '不想調預算，還有什麼辦法？',
        a: '跑 /skill-doctor 找出從沒用過的 skill，在 skillOverrides 設成 off，或設 name-only 只留名稱。名稱直接寫做什麼事，例如 facility-booking-form，description 被拿掉也叫得到。',
      },
      {
        q: '裝幾個 skill 會開始超過？',
        a: '看每條多長。我們的合成 skill 每條 201 字，內建與 plugin 先佔 7,712 字，第 111 個超過。description 越長，門檻越低；先砍最長的幾條最有效。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-digital-twin-deep-interview-stanford-test',
    title: 'AI 數位分身有多準？我們用 10 位受訪者重做史丹佛實驗：訪談有用，但輸給猜多數',
    metaDescription:
      '我們用 10 位虛構受訪者、24 題重做 AI 數位分身實驗。讀過訪談的分身猜中 71.7%，只有基本資料 63.7%，但每題猜多數就有 78.3%。附程式、逐題結果與訪談提示詞。',
    excerpt:
      'AI 訪談你之後能不能代替你作答？我們用 10 位虛構受訪者、24 題情境題比較四種分身。訪談讓命中率多 7.9 個百分點，卻輸給每題猜多數；碰到與多數不同的題目只猜中約三成。附市調前該做的三個檢查。',
    category: 'AI 工具',
    tags: ['AI 數位分身', 'AI 深度訪談', '市場調查', '使用者研究', '史丹佛', 'Claude'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'AI 數位分身的準確度到底是不是 85%？',
        a: '85% 是 2024 年論文第 1 版的標準化分數，用分身命中率除以本人重答一致率。2026-11-16 的第 4 版改報原始準確度：訪談 69.4%、問卷 69.3%、兩者合併 72.8%，本人兩週後重答是 79.5%。',
      },
      {
        q: '深度訪談真的比只給年齡職業準嗎？',
        a: '在我們的 10 位虛構受訪者測試裡是。訪談分身猜中 71.7%，只有基本資料的分身 63.7%，差 7.9 個百分點，95% 信賴區間 3.8 到 12.3。',
      },
      {
        q: '可以用 AI 受訪者取代真人市調嗎？',
        a: '我們的結果不支持直接取代。每題猜多數就有 78.3%，高過所有分身；碰到本人與多數不同的題目，最好的分身只猜中 29.8%。先用自己的題目量猜多數、本人重答、少數意見題三個數字。',
      },
      {
        q: '自己做 AI 深度訪談要買工具嗎？',
        a: '不用。把文中的訪談提示詞貼進 ChatGPT 或 Claude，回答完說「結束訪談」就會得到一份記憶檔。訪談會談到家人、健康與財務，先確認資料存放與刪除方式。',
      },
    ],
    featured: false,
  },
  {
    slug: 'one-scene-ten-animation-styles-comfyui-wan22',
    title: '一個場景換 10 種動畫風格，主角怎麼不亂跑？我們比較 3 種做法，控制只開前 3 步最好',
    metaDescription:
      '用 RTX 4070 與 Wan2.2 實測同一台車換 10 種動畫風格：同一組提示詞比較不控制、全程邊緣控制、只控制前 3 步，量位置重疊率並盲測三輪材質成功率，附 ComfyUI 做法與提示詞。',
    excerpt:
      '我們讓同一台紅色敞篷車換 10 種動畫風格，比較三種鎖構圖的做法。不控制時 10 支都做成材質，車的位置卻只重疊 0.57；全程用邊緣線控制，平均只剩 3.7 支做成。控制只開前 3 步再放手，9 支做成、位置重疊 0.89，附完整參數和提示詞。',
    category: 'AI 工具',
    tags: ['Wan2.2', 'ComfyUI', 'AI 影片', 'AI 動畫', 'Fun Control', '構圖控制', 'RTX 4070', '畫風轉換'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: '固定種子可以鎖住構圖嗎？',
        a: '不行。種子只固定一開始的雜訊，提示詞一換，前幾步的構圖就跟著變。我們用同一個種子實測，車的位置只重疊 0.57。',
      },
      {
        q: '為什麼控制只開前 3 步？',
        a: '前幾步決定構圖，後面才補材質。控制開滿 20 步，積木和黏土會變成普通的車；開 6 步，車身仍是烤漆；開 3 步，位置和材質都對。',
      },
      {
        q: '需要哪些模型？',
        a: 'Wan2.2 TI2V 5B、Wan2.2 Fun Control 5B 和 Wan2.2 VAE，12GB 顯卡就能跑，一支 2 秒影片約 85 秒。控制模型建議先轉成 fp8 檔。',
      },
      {
        q: '哪種風格最難？',
        a: '霓虹線稿。不控制時一次就做到；用前 3 步控制時，一個種子天空發亮，另一個種子車身塗滿青色，三輪盲測只過一輪。要多換幾個種子來挑。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-cat-reel-character-consistency-wan22-i2v',
    title: 'AI 影片怎麼讓同一隻貓連續出場？三種起始圖跑 22 支，比長相、項圈和錯誤累積',
    metaDescription:
      '用 Wan2.2 14B 讓同一隻貓演 4 個鏡頭，比較各寫提示詞、同一張定裝圖、接上一鏡最後一格。毛色一致 3/8、7/8、8/8，附 DINOv2 分數、選擇表、工作清單與算分腳本。',
    excerpt:
      '同一隻 AI 貓連演 4 個鏡頭，我們用三種起始圖跑出 22 支影片，毛色跟定裝圖一致的結尾畫面分別是 3/8、7/8、8/8。文章說明定裝圖和接最後一格各會留下哪種錯、該怎麼選，也示範相似度分數為什麼不能單獨拿來挑片。',
    category: 'AI 工具',
    tags: ['Wan2.2', 'ComfyUI', 'AI 影片', '角色一致性', 'image-to-video', 'Instagram Reels', 'RTX 4070', 'AI 萌寵'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: '定裝圖要準備幾張？',
        a: '這次只用一張，毛色守住 7/8。但一張圖只有一個姿勢，會影響每一鏡的開場。我們建議至少再備一張四腳著地的中性姿勢，這一點還沒實測。',
      },
      {
        q: '種子固定，角色就會固定嗎？',
        a: '不會。各寫提示詞那組四鏡用同一個種子，背景變得很像，貓還是每鏡不同。',
      },
      {
        q: '可以不訓練 LoRA 嗎？',
        a: '四鏡的短片可以。定裝圖和接最後一格都沒有訓練，毛色分別守住 7/8 和 8/8。更長的系列這次沒有測。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ig-choose-your-path-ai-horror-series-comfyui-wan22',
    title: 'IG 留言投票式互動劇真的能帶留言嗎？我們比對 105 支 Reel，還做了能玩的第 1 集',
    metaDescription:
      '我們比對 105 支公開 Reel：片尾要觀眾留言 A 或 B 的互動劇，留言比中位數 5.90%，其他 AI 短片 0.39%–1.74%。附原始資料、選項卡秒數、劇本模板、計票腳本，以及可以直接玩的互動短劇。',
    excerpt:
      '我們比對 105 支公開 Reel 的留言比，再逐格量選項卡出現的秒數：片尾要觀眾留言 A 或 B 的互動劇中位數 5.90%，其他 AI 短片最高一組 1.74%。投票帶得動留言，卻擋不住讚數逐集下滑；我們把原創第 1 集做成兩條結局都能走的網頁版，附劇本模板和計票腳本。',
    category: 'AI 工具',
    tags: ['互動故事', 'AI 短劇', 'Instagram Reels', 'AI 影片', '數據分析', 'Wan2.2', 'ComfyUI', 'Firestore'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: '片尾叫觀眾留言 A 或 B，留言會變多嗎？',
        a: '我們查的 16 支投票互動劇，留言數除以讚數的中位數是 5.90%，其他 AI 短片各組是 0.39%–1.74%。抽看 192 則留言，87% 是有效的 A 或 B。這 16 支來自同一個帳號，換人做不保證一樣。',
      },
      {
        q: 'A／B 選項卡要放在影片的哪裡？',
        a: '我們逐格量了 5 支，選項卡都在片長 90% 之後才出現，留給觀眾 3.0–8.6 秒，中位數 4.7 秒。',
      },
      {
        q: '留言投票能讓下一集更紅嗎？',
        a: '我們看的兩條劇線都沒有。第 2 集的讚數都只剩第 1 集的兩成多，第 5 集剩 3,320 和 9,041。第 1 集負責拉新，後面幾集是養熟客。',
      },
    ],
    featured: false,
  },
  {
    slug: 'rgbmocap-video-to-mocap-mediapipe-bvh',
    title: '影片轉 3D 動捕有多準？MediaPipe 和 GEM-X 實測 5 段影片，誤差 12.8 比 7.5 公分',
    metaDescription:
      '我們用 Blender 渲染 5 段有標準答案的動作影片，實測 MediaPipe 和 GEM-X 影片轉 BVH 的誤差：平均 12.8 與 7.5 公分。附互動對照頁、轉檔程式、硬體需求、安裝步驟與商用授權整理。',
    excerpt:
      '影片轉動作捕捉到底準不準？我們用 Blender 渲染 5 段影片當考題，跟真正的關節位置比對。GEM-X 平均差 7.5 公分，但要 NVIDIA 顯卡；MediaPipe 差 12.8 公分，只用 CPU 就能跑。兩個都會腳底打滑，適合當動作草稿，不能直接當成品。',
    category: 'AI 工具',
    tags: ['動作捕捉', 'MediaPipe', 'GEM-X', 'RGBMoCap', 'BVH', 'Blender', '3D 動畫'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '影片轉動捕一定要有顯示卡嗎？',
        a: '不一定。MediaPipe 只用 CPU，我們在 i9-13900KF 上處理 10 秒影片花 22 到 37 秒。GEM-X 需要 Windows 和 NVIDIA 顯卡，在 RTX 4070 上約 3 分鐘。',
      },
      {
        q: 'MediaPipe 和 GEM-X 哪個比較準？',
        a: 'GEM-X。5 段影片平均關節誤差是 7.5 公分，MediaPipe 是 12.8 公分。正面跳舞只差約 3 公分，人背對鏡頭或離得遠時差距更大。',
      },
      {
        q: '轉出來的 BVH 可以放進 Blender 嗎？',
        a: '可以。兩種 BVH 都匯入過 Blender 4.5.15，300 幀都讀得到。腳底會打滑，匯入後還要修腳步和手肘。',
      },
      {
        q: 'RGBMoCap 可以商用嗎？',
        a: '看選哪個模型。程式是 MIT，GEM-X 的模型卡寫明可商用；GVHMR、ExMR、PromptHMR、MAMMA 和用到 SMPL、SMPL-X 的流程限非商用。正式商用前請找法務確認。',
      },
      {
        q: '裝 RGBMoCap 要多少硬碟空間？',
        a: 'README 列的基本安裝是 41.23 GiB，加裝 GEM-X 多 9.24 GiB，六種模型全裝是 72.46 GiB。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-youtube-learn-skill-reads-captions',
    title: 'Claude 看 YouTube 學技能有用嗎？6 支教學、210 次任務實測，什麼時候只讀字幕就夠',
    metaDescription:
      '我們用 6 支 YouTube 教學做出 54 份 SKILL.md，再跑 210 次任務評分。只出現在畫面上的資訊，只讀字幕寫到 7/69，加上影格清單 69/69。附 youtube-learn skill、評分腳本與全部答案下載。',
    excerpt:
      '我們讓 Claude 從 6 支 YouTube 教學整理出 54 份 skill，再做 210 次任務，由程式評分。講個人方法的影片只讀字幕就從 0/5 變 5/5，新功能要連影格一起讀才會 5/5，Opus 本來就會的工具學了沒差；只出現在畫面上的 23 項資訊，只讀字幕寫到 7/69，給影格檔名清單是 69/69。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Skills', 'YouTube 字幕', 'SKILL.md', 'yt-dlp', 'Whisper', '對照實驗', '教育訓練'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude 能直接看 YouTube 影片嗎？',
        a: '不能直接播放。這類 skill 是在你的電腦上抓字幕、用 ffmpeg 抽影格，再把文字和截圖交給 Claude 讀。我們實測 23 項只出現在畫面上的資訊，只讀字幕的 skill 寫到 7/69，讀完 40 張影格的寫到 69/69。',
      },
      {
        q: '什麼影片只讀字幕就夠？',
        a: '講方法、標準、判斷流程的影片。我們測的文案教學，只讀字幕就讓 Opus 5.5 的任務從 0/5 變 5/5。操作類和剛推出的新功能，指令常常只在畫面上，要加影格。',
      },
      {
        q: '做一份 skill 要花多少錢？',
        a: '以 Claude Opus 5.5 整理 5 到 11 分鐘的影片，我們的平均是只讀字幕 $0.15、約 44 秒；字幕加 40 張影格並附檔名清單 $0.73、約 90 秒。費用是 Claude Code 回報的數字。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ig-real-or-ai-reel-comment-dare-breakdown',
    title: '你看得出影片是 AI 做的嗎？我們做了 10 題測驗，再用 22 支影片測試程式能不能抓',
    metaDescription:
      '10 題「真的還是 AI」影片測驗，直接玩。我們另用 22 支影片測六個畫面指標、25 支原檔測檔案資訊，附腳本、數據與企業內訓出題步驟。',
    excerpt:
      '我們做了一份 10 題的「真的還是 AI」影片測驗，5 段實拍、5 段 AI，規格全部統一，打開就能玩。再用 22 支影片測六個畫面指標、25 支 ComfyUI 原檔測檔案資訊，結果沒有一招能單獨判斷，文中附腳本、數據和企業內訓的出題步驟。',
    category: 'AI 工具',
    tags: ['Real or AI', 'AI 影片', 'AI 素養', '企業內訓', '影片鑑識', 'ComfyUI', 'Instagram Reels', 'ffmpeg'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: '有沒有程式能準確分辨 AI 影片？',
        a: '我們測的六個畫面指標都不行。最好的銳利度在 22 支影片裡猜對 17 支，但把標籤隨機打亂 5,000 次，有 31% 會出現同樣好的指標，換取樣設定結果也會大幅改變。',
      },
      {
        q: '查影片的檔案資訊能看出是不是 AI 嗎？',
        a: '只有拿到原檔時有用。25 支 ComfyUI 原檔都帶著工作流程，用 ffmpeg 重新封裝成 mp4 後變成 0 支。找到標記是很強的線索，沒找到則不能說明任何事。',
      },
      {
        q: '10 題要答對幾題才算看得出來？',
        a: '每題兩個選項，亂猜平均對 5 題。純猜答對 8 題以上的機率是 5.5%，9 題以上是 1.1%，所以內訓建議用 9 題當門檻。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-cat-fishing-fail-reel-wan22-split-shot',
    title: 'AI 貓咪翻倒鏡頭怎麼拍才能用？一鏡到底、拆兩鏡、指定最後一格，跑 25 支比較',
    metaDescription:
      '用 Wan2.2 14B 做貓被魚打翻的鏡頭，比較一鏡到底、拆兩鏡、指定最後一格共 25 支結尾。貓頭留在畫面裡 2/10、10/10、5/5，每支能用的 GPU 時間 857、543、325 秒。附鏡頭判斷表、提示詞、接鏡腳本與逐支標註檔。',
    excerpt:
      '貓被魚打翻的 AI 鏡頭，我們用同一張起始圖和 Wan2.2 14B，比較一鏡到底、拆兩鏡、指定最後一格三種拍法，逐支標註 25 支結尾。整顆貓頭留在畫面裡的比例是 2/10、10/10、5/5，但拆鏡後貓不再像被打倒，附判斷表、成本與接鏡腳本。',
    category: 'AI 工具',
    tags: ['Wan2.2', 'ComfyUI', 'AI 影片', 'AI 萌寵', 'image-to-video', 'RTX 4070', '短影音'],
    publishDate: '2026-11-26',
    faqItems: [
      {
        q: '拆成兩鏡，接點會不會跳一下？',
        a: '第二鏡從第一鏡的第 36 格開始生成，兩段的構圖和光線接得上。接的時候丟掉第二鏡的第 0 格，就不會有重複的畫面。',
      },
      {
        q: '為什麼選第 36 格？',
        a: '那大約是魚打到臉的時間。太早還沒撞到，太晚貓已經恢復坐姿，第二鏡就更沒有理由翻倒。換一個動作要重新挑。',
      },
      {
        q: '12GB 顯示卡跑得動 14B 嗎？',
        a: '可以。我們用 RTX 4070 12GB，fp8 權重加 4 步 LoRA，81 格一段約 163 秒。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-cat-night-fishing-reel-phone-footage-prompt-wan22',
    title: '怎麼讓 AI 影片像手機拍的？逐段拿掉提示詞跑 27 支，量亮度、噪點與晃動',
    metaDescription:
      '用 Wan2.2 5B 在 RTX 4070 生 27 支橘貓夜釣影片，同樣 3 個 seed 逐段拿掉提示詞，量亮度、噪點、晃動與色溫，再跟 3 支真實手機夜拍比較。有效的是「很暗」和「第一人稱」，手震要靠後製補，附量測腳本與數據。',
    excerpt:
      '我們把「像手機拍的」提示詞拆成 6 段，用同樣 3 個 seed 逐段拿掉，生了 27 支夜拍影片，再跟真實手機片比亮度、噪點和晃動。結果只有「很暗」和「第一人稱」兩段明顯有效，手震寫了沒用，改用後製腳本補，差距分數從 0.312 降到 0.165。',
    category: 'AI 工具',
    tags: ['Wan2.2', 'ComfyUI', 'AI 影片', 'AI 萌寵', 'prompt', 'OpenCV', 'RTX 4070', '消融實驗'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: '怎麼寫提示詞，AI 影片才像手機拍的？',
        a: '寫鏡頭看得到的東西。我們的 27 支測試裡，「underexposed, very dark」讓平均亮度從 49.8 降到 28.0，「第一人稱、看得到拍攝者膝蓋」讓 18 支裡有 14 支拍到人的身體。',
      },
      {
        q: '提示詞寫「手震」有用嗎？',
        a: '在 Wan2.2 5B 上沒有量到效果：有寫時每格晃動 1.92px，拿掉後是 2.27px，真實手機夜拍平均 3.72px。我們改用後製腳本 add_handshake.py，加 3.5px 後晃動變成 3.41px。',
      },
      {
        q: '第一人稱提示詞會讓釣竿消失嗎？',
        a: '沒有看到這個關聯。有寫第一人稱的 18 支有 6 支握著釣竿，沒寫的 9 支有 2 支。道具要穩定，建議先做一張握好釣竿的定裝圖，再用圖生影片。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-virtual-employee-plumber-ip-short-drama',
    title: '小店家用 AI 虛擬員工拍短劇划算嗎？我們比對 36 支短片、算出一集 1,904 元',
    metaDescription:
      '比對水電行 AI 虛擬員工 36 支短片與 428 則留言：想叫修的只有 1 則。一集約 1,904 元、82% 是人工，附免費成本試算頁與 24 鏡完整劇本。',
    excerpt:
      '我們比對一家水電行用 AI 虛擬員工拍的 36 支短片，讀完 428 則留言，喊角色名字的有 64 則，想叫修的只有 1 則。再把 6 支片逐鏡切開算成本，一支 26.5 秒短梗約 1,904 元，82% 是人工，附試算頁和可下載的第 1 集劇本。',
    category: 'AI 工具',
    tags: ['AI 虛擬員工', 'AI 短劇', 'Wan2.2', 'ComfyUI', 'Instagram Reels', '品牌經營', 'ffmpeg', 'RTX 4070'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: 'AI 虛擬員工短劇一集要多少錢？',
        a: '以 26.5 秒、15 鏡的短梗估算，用 Kling v3 含聲音方案的生成費約 336 元，加上 8 小時、時薪 196 元的人工，一集約 1,904 元。每段生成 2 次與 8 小時工時是假設值，可在試算頁修改。',
      },
      {
        q: '拍 AI 短劇真的能幫店家接到案子嗎？',
        a: '公開資料看不出來。我們分類 428 則留言，只有 1 則表達想叫修。私訊和電話從外面看不到，店家要自己記錄每位客人的來源。',
      },
      {
        q: '為什麼 26.5 秒的影片要付 81 秒的生成費？',
        a: '短劇平均不到 2 秒換一鏡，但 Kling v3 一段最短 3 秒，再加上剪輯預留和每段生成 2 次，扣掉 16% 重用後就是 81 秒，約成片的 3 倍。',
      },
      {
        q: '小店家第一次做，該拍連續劇還是短梗？',
        a: '先拍短梗。我們實測的短梗一集約 1,799 到 1,904 元，連續劇約 2,533 到 3,512 元。建議先做 8 集、記錄工時與客人來源，再決定要不要繼續。',
      },
    ],
    featured: false,
  },
  {
    slug: 'superpower-what-if-shorts-story-script-edge-tts',
    title: '故事型 Shorts 的腳本骨架能量產嗎？我們比對 41 支同頻道數據，再一鍵產出 3 支原創版',
    metaDescription:
      '重抓一支 78 萬觀看的「超能力」故事 Shorts 與同頻道 41 支影片：同期中位數 1.8 萬，後續 10 支超能力題目中位數 14.1 萬。照「規則加代價、加碼三次、回扣開頭」骨架寫 3 篇原創腳本，用開源 story_shorts.py 一鍵產片，Whisper 驗證 119 句字幕最大誤差 0.163 秒。',
    excerpt:
      '我們重抓一支 172 秒「超能力」故事 Shorts 和同頻道 41 支影片的數據：原片 78.1 萬觀看，是同期中位數的 42.5 倍，頻道後續 10 支同題材影片中位數 14.1 萬。照它的腳本骨架寫了 3 篇原創腳本，用開源的 story_shorts.py 一鍵產片，Whisper 驗證 119 句字幕最大誤差 0.163 秒。',
    category: 'AI 工具',
    tags: ['YouTube Shorts', '短影音拆解', '腳本結構', 'edge-tts', 'ffmpeg', 'Python', 'AI 配音', 'Whisper'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '故事型 Shorts 的流量靠版面還是題材？',
        a: '從這份數據看，比較像是題材。同頻道同外框的同期 30 支中位數 18,358，超能力題材的 10 支後續影片中位數 140,944，10 支全部高於同期中位數。但超能力系列都用方塊遊戲背景，題材和背景的影響分不開。',
      },
      {
        q: 'story_shorts.py 需要什麼環境？',
        a: 'Python 3.11 加 edge-tts、pillow、numpy，有 libass 的 ffmpeg 和 ffprobe，以及一個中文字型。不需要 GPU，產片和 Whisper 檢查都只用 CPU。',
      },
      {
        q: 'edge-tts 產出的字幕會不會跟語音對不上？',
        a: '不會。字幕時間直接用每句語音的實際長度累加。用 Whisper 檢查 3 支成片，119 句全部對上，最大誤差 0.163 秒。',
      },
      {
        q: '可以直接用別人的遊戲錄影當背景嗎？',
        a: '不建議。有版權風險，也容易被平台判定為重複內容。可以自己錄遊戲畫面循環使用，或用程式畫背景。',
      },
    ],
    featured: false,
  },
  {
    slug: 'what-if-tilapia-weight-doubling-exponential-shorts',
    title: '吳郭魚每小時重量加倍，第幾小時比地球重？我們逐格查證 20 句字幕，做成互動計算器',
    metaDescription:
      '逐格查證一支吳郭魚指數成長 What-if 短片的 20 句字幕：16 句準確、3 句講晚、只有「86 公尺」錯。附 log2 公式、FishBase 長度換算、黑洞臨界質量推導、可重跑的 Python 腳本，以及能匯出 SRT 字幕的 What-if 計算器。',
    excerpt:
      '我們逐格讀出一支「吳郭魚每小時重量加倍」短片每句字幕出現的小時，用 log2 和 FishBase、NOAA、NASA 參考值重算：20 句裡 16 句準確、3 句講晚了但成立，只有「第 25 小時 86 公尺」錯，因為長度起點沒跟重量對齊。整套算法做成可匯出 SRT 的互動計算器。',
    category: 'AI 工具',
    tags: ['What-if', '指數成長', '短影音', '事實查證', 'Python', '科普', 'FishBase', 'AI 影片'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: '吳郭魚每小時重量加倍，第幾小時比地球重？',
        a: '第 82.3 小時。地球質量 5.972×10²⁴ kg，log2(5.972×10²⁴) = 82.3，字幕寫第 83 小時是對的。',
      },
      {
        q: '1 公斤的吳郭魚有多長？',
        a: '依 FishBase 尼羅吳郭魚的長度—重量關係 W = 0.01778 × L^2.99，1,000 g 對應全長約 38.8 cm。',
      },
      {
        q: '為什麼最後會變成黑洞？',
        a: '假設魚維持 1,050 kg/m³ 的密度，質量到 2.63×10³⁸ kg（約 1.3 億個太陽）時，半徑等於自身的史瓦西半徑，跨越點是第 127.6 小時。真實天體會先被自身重力壓縮，所以這只是理想化計算。',
      },
      {
        q: '計算器可以算別的東西嗎？',
        a: '可以。起始質量、起始長度、加倍週期都能改，預設還有珍珠奶茶、家貓、一粒米。結果可以匯出 SRT 字幕和 CSV。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-absurd-stunt-reel-corn-volcano-wan22',
    title: 'AI 荒謬特技短片本機做得出來嗎？Wan2.2 5B 文生影片 vs 關鍵格轉影片，10 支實測可用率 4/5 對 2/5',
    metaDescription:
      '同一句「柴犬把整桶玉米倒進火山」prompt、seed 1–5，在 RTX 4070 用 Wan2.2 5B 跑文生影片與關鍵格轉影片兩組共 10 支：可用率 4/5 對 2/5，每支可用鏡頭 206 秒對 360 秒。附失敗模式、自動指標 6/10、記憶體設定與數據。',
    excerpt:
      '我們把一支百萬讚 AI 荒謬特技短片的關鍵動作「把玉米倒進火山」拆出來，在 RTX 4070 用 Wan2.2 5B 對同一句 prompt 跑文生影片與先生關鍵格再轉影片各 5 個 seed。直接文生影片 5 支可用 4 支，關鍵格路線只有 2 支，失敗全是玉米方向反了——倒東西的鏡頭多抽 seed 比先畫關鍵格划算。',
    category: 'AI 工具',
    tags: ['AI 影片', 'AI 短劇', 'Wan2.2', 'ComfyUI', 'Instagram Reels', '短影音拆解', 'Higgsfield', 'RTX 4070'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '先生關鍵格再轉影片，不是比較能控制畫面嗎？',
        a: '能控制構圖，但這次控制不了方向。同一個 Wan2.2 5B、同一句 prompt、seed 1–5，關鍵格路線 5 支可用 2 支，直接文生影片 4 支。失敗的 3 支關鍵格試片都是玉米方向反了。',
      },
      {
        q: 'RTX 4070 12GB 跑一支 3 秒的 Wan2.2 5B 影片要多久？',
        a: '480×832、73 格、20 steps，在記憶體正常的情況下單支約 122–131 秒、約 5.7–5.9 Wh。系統在換頁時第一步可能拖到 197 秒。',
      },
      {
        q: '玉米倒進熔岩真的會變爆米花嗎？',
        a: '原片是 AI 生成的畫面。我沒有做過實際實驗，這篇不對真實物理結果下結論。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-15-animation-styles-ad-skill-starpop',
    title: 'Claude 一句話做 15 種動畫風格廣告？我們生 90 支實測：換個提示詞寫法，成功率從 49% 到 96%',
    metaDescription:
      '用 Claude skill 加本機 Wan2.2 生成 90 支影片，盲測 15 種動畫風格的成功率。只加風格前綴 45 支成功 22 支，把材質寫進人物、道具、場所後成功 43 支，skill 可下載。',
    excerpt:
      '我們把 Claude 寫成廣告企劃 skill，用同一個場景生成 15 種動畫風格共 90 支影片，再做盲測。只在開頭加一句風格，45 支只有 22 支真的做成，黏土和積木都還是真人；把材質寫進人物、道具和場所，成功 43 支，新版 skill 和 15 組提示詞可以直接下載。',
    category: 'AI 工具',
    tags: ['Claude', 'Claude Code skill', 'AI 廣告', '動畫風格', '提示詞', 'ComfyUI', 'Wan2.2', '盲測'],
    publishDate: '2026-11-25',
    faqItems: [
      {
        q: 'Claude 可以直接生成動畫影片嗎？',
        a: '不行。Claude 負責腳本、分鏡和提示詞，畫面要交給影片模型。我們用的是本機的 Wan2.2 5B。',
      },
      {
        q: '為什麼寫了黏土風格，出來還是真人？',
        a: '因為風格只占一句，其餘描述都像實拍照片，模型就把黏土做成桌上的小道具。把人物寫成黏土偶、道具和房間也寫成黏土，就會整個畫面一起變。',
      },
      {
        q: '哪些風格最穩？',
        a: '日系動畫、像素、美式漫畫、黑色電影、手機實拍和骷髏，兩種寫法都是 3 支成功 3 支。低多邊形最難，改寫後也只有 3 支成功 1 支。',
      },
      {
        q: '生出來可以直接當廣告用嗎？',
        a: '大多不行。90 支裡評審認為不用重生的只有 8 支，手指和杯子最常壞。每個鏡頭至少生 3 個種子再挑。',
      },
    ],
    featured: false,
  },
  {
    slug: 'sprite-stacking-skill-pseudo-3d-pixel-art',
    title: '4 張像素圖能疊成 3D 嗎？Sprite Stacking 實測：形狀還原 97% 以上，手機要先做角度快取',
    metaDescription:
      '我們用 4 張像素圖雕出切片，做成小遊戲和台北 101、中正紀念堂、龍山寺導覽頁，還原度 IoU 0.969–1.0。手機模擬下逐層畫 20 個物件每幀要 54 ms 以上，加角度快取降到 2.5 ms，附程式碼與可用手機打開的量測頁。',
    excerpt:
      'Sprite stacking 是把物件切成一排俯視薄片，旋轉後往上疊，用 2D 畫布畫出可以轉 360 度的偽 3D。我們做了一款小遊戲和一個台北導覽頁，雕刻還原度 IoU 0.969–1.0——但手機模擬下逐層畫 20 個物件每幀就要 54 ms 以上，先烤好 72 個角度的圖才降到 2.5 ms。',
    category: 'AI 工具',
    tags: ['sprite stacking', '偽 3D', '像素藝術', 'Canvas', '效能實測', 'agent skill', '小遊戲', '台北 101'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Sprite stacking 跟真正的 3D 有什麼差別？',
        a: '它把一排 2D 俯視切片旋轉後往上疊，畫布全程是 2D，沒有 3D 模型和光照計算。鏡頭俯角固定，看不到物件底部。',
      },
      {
        q: '手機上可以放幾個 Sprite stacking 物件？',
        a: '我們在 Pixel 7 模擬加 4 倍 CPU 降速下量測：逐層疊畫 5 個物件每幀就要 12.1–17.8 ms，接近 60 fps 的 16.7 ms 上限；改用 72 個角度的快取，80 個物件是 6.2–7.3 ms。這是模擬數字，實機請用文中的量測頁自己跑。',
      },
      {
        q: '角度快取會吃多少記憶體？',
        a: '未壓縮大小等於角度數乘以每張畫布的像素數再乘 4 bytes。我們的台北 101（57 片、16×16）烤滿 72 個角度約 607 KB，4 個模型合計約 1.8 MB。',
      },
      {
        q: '沒有生圖工具也能做 4 視圖嗎？',
        a: '可以。我們的模型都是用 NumPy 排出立體格子，再投影成俯視、側視、前視、後視 4 張圖。',
      },
      {
        q: '4 視圖要不要加深色外框？',
        a: '自己用程式畫圖時不要加。切片器會把外框換成內側顏色，每層輪廓往外胖 1 格，我們的台北 101 竹節就因此被填平；不加外框並設 --dark-thresh 0 之後，IoU 是 1.0。',
      },
      {
        q: '切片數要設多少？',
        a: '設成側視圖的原始高度，每一層才會剛好落在原本的像素上。我們的房子側視圖高 21 px，就設 --slices 21。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-canvas-animation-10-styles-one-volcano',
    title: '同一座火山用 Canvas 畫 10 種畫風：單檔 12 KB，循環接縫逐像素量到 0',
    metaDescription:
      '我們把同一座火山寫成 10 種 Canvas 畫風，用假時鐘逐像素檢查 6 秒循環：第一版 10 種全部接不上，重寫後差異是 0。附 5 種出錯寫法、可操作的切換器、原始碼，以及一次做 10 種和分開做的費用對照。',
    excerpt:
      '我們把同一座火山寫成 10 種畫風的 Canvas 動畫，用假時鐘逐像素檢查循環：第一版 10 種全部接不上，最多差 24.8%，重寫後是 0，單檔只有 12,364 bytes。再請 Claude 生成 50 支比較：一次做 10 種平均 US$2.58，分開做 US$3.78，1 支循環有錯。',
    category: 'AI 工具',
    tags: ['Claude', 'Claude Code', 'Canvas', '程式動畫', '動畫風格', 'Instagram Reels', 'prompt 設計', 'Playwright'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Canvas 動畫標榜 6 秒循環，為什麼接回開頭會跳一下？',
        a: '因為有動作不是在 6 秒內走完整數圈，例如粒子速度用了隨機小數，或正弦波的週期是 2.09 秒。我們第一版 10 種畫風都有這個問題，第 12 秒和第 18 秒最多有 24.8% 的像素不同。改成每個動作 6 秒走整數圈後，差異是 0。',
      },
      {
        q: '10 種畫風的動畫放進一個 HTML 要多大？',
        a: '我們的最小頁是 12,364 bytes，gzip 後 4,719 bytes，沒有圖片也沒有套件。同樣 6 秒的內容輸出成 10 支 MP4，合計 1,028,725 bytes。',
      },
      {
        q: '請 Claude 一次做 10 種畫風，還是一種一種做？',
        a: '要做風格比較影片就一次做 10 種：三次平均 US$2.58，構圖也統一。已經選定一種畫風就單獨做，一支約 US$0.22 到 US$0.56，單張細節比較多。分開做滿 10 種要 US$3.78。',
      },
      {
        q: '要怎麼確認循環真的接得上？',
        a: '用眼睛看不準。文中的 measure.mjs 會把瀏覽器時鐘換成假時鐘，停在第 12 秒和第 18 秒各存一格，再計算有幾個像素不同。我們生成的 50 支裡，就有 1 支靠它找出 12.5% 的差異。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-md-too-long-context-audit',
    publishDate: '2026-11-25',
    updateDate: '2026-12-27',
    title: 'CLAUDE.md 太長 AI 就不守規則？實測 800 行遵守 47/48，但每次請求多 9,857 tokens',
    excerpt:
      '我用 claude -p 的 usage 量 6 支真實 CLAUDE.md 的載入成本，再把同一條規則放進 5 行和 800 行的檔案各跑 12 次。結果：211 行的全域檔每次多 6,644 tokens，字數估算低估約 1.5 倍；800 行遵守率 47/48，代價是每次多 9,857 tokens。',
    category: 'AI 工具',
    tags: [
      'Claude Code',
      'CLAUDE.md',
      'context',
      'tokens',
      'rules',
      'paths',
      '實測',
      '體檢腳本',
    ],
    faqItems: [
      {
        q: '一支 CLAUDE.md 會讓每次請求多幾個 tokens？',
        a: '2026-12-23 用 Claude Code 2.1.351 和 haiku 實測：5 行的檔多 419 tokens，141 行的英文檔多 3,013，211 行的中英混合檔多 6,644。每支另有約 160 tokens 的固定包裝。',
      },
      {
        q: 'CLAUDE.md 寫到 800 行，AI 還會照規則做嗎？',
        a: '一條清楚的格式規則放在 800 行檔案的開頭、中間、結尾，各跑 12 次，haiku 遵守 12、11、12 次，跟 5 行檔的 12/12 差不多。規則衝突和長對話沒有測。確定的代價是每次請求多 9,857 tokens。',
      },
      {
        q: '用字數估 CLAUDE.md 的 tokens 準嗎？',
        a: '中文 1 字算 1、其他 4 字元算 1 的估法，實測全部偏低，真實數字是估算的 1.47 到 1.96 倍。純英文檔約 2.8 個字元就是 1 token。要算成本，乘 1.5 或用 claude -p --output-format json 的 usage 直接量。',
      },
      {
        q: 'CLAUDE.md 最長可以寫多長？',
        a: '官方記憶文件建議每支 CLAUDE.md 目標在 200 行以內。這是建議值，不是硬上限；判斷標準是那條規則是不是每一次對話都用得到。',
      },
      {
        q: '規則只跟某種檔案有關，要怎麼避免每次都載入？',
        a: '寫成 .claude/rules 底下的 md 檔，在 frontmatter 加 paths，例如 /*.java。Claude 讀寫到符合的檔案時才會載入這支規則。',
      },
    ],
    featured: false,
    metaDescription: '把 6 支真實 CLAUDE.md 單獨放進空資料夾，用 claude -p 的 usage 量載入成本：5 行多 419 tokens、211 行多 6,644，字數估算低估 1.47～1.96 倍。同一條規則放進 800 行檔案的開頭、中間、結尾各跑 12 次，遵守 47/48。附腳本與原始數據。',
  },
  {
    slug: 'claude-9-animation-styles-threejs-matterjs-to-video',
    title: 'Claude 做 9 種動畫風格，一句話成功幾種？54 次實測 three.js、matter.js，逐格輸出 27 秒影片',
    metaDescription:
      '讓 Claude 把 9 種動畫風格各做 6 次（一句話 vs 附 7 條規格，共 54 次），Playwright 自動驗收：一句話 25/27 成功但 0 支能逐格轉影片，附規格 27 支都有 renderAt(t)，每次中位數 US$0.13。附 html2video 工具、Chrome 截圖兩個坑與 810 格耗時。',
    excerpt:
      '我們讓 Claude 把 9 種動畫風格各做 6 次，一半只給一句話、一半附 7 條規格，用同一支 Playwright 腳本驗收。一句話組 27 次成功 25 次，卻沒有一支能逐格輸出成影片；附規格組 27 支都留了 renderAt(t)，成本還只有一句話版的四成。逐格輸出時踩到 Chrome 第一張截圖不一致、模糊濾鏡截一張 36 秒兩個坑，修法都附上。',
    category: 'AI 工具',
    tags: ['Claude', '程式動畫', '動畫風格', 'three.js', 'matter.js', 'Playwright', 'ffmpeg', 'Prompt 實測'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '一句話就能讓 Claude 做出動畫風格嗎？',
        a: '可以。我們 27 次裡成功 25 次，風格也都認得出來。但這 27 支都沒有時間介面，只能在瀏覽器播，要轉成影片得另外處理。',
      },
      {
        q: '要 Claude 做能轉影片的動畫，prompt 該寫什麼？',
        a: '至少寫兩條：暴露 window.renderAt(t)，畫面只由 t 決定；亂數用固定種子，重建狀態時重新設種子。我們附規格的 27 支都照做了，每次中位數 US$0.13。',
      },
      {
        q: '沒有顯示卡能逐格截 three.js 動畫嗎？',
        a: '可以。Chromium 加 --use-angle=swiftshader --enable-unsafe-swiftshader，WebGL 會改用 CPU 算。發光原子 540×960 每格約 89 毫秒。',
      },
    ],
    featured: false,
  },
  {
    slug: 'openjarvis-local-voice-briefing-no-api-key',
    title: '不用 API 金鑰的本機 AI 助理能做什麼？語音晨報實測：沒顯示卡約 43 秒，中英夾雜錯字率 32%',
    metaDescription:
      '我們用 OpenJarvis、Ollama、Kokoro 在本機做語音晨報：4B 模型寫稿用顯示卡 2.7 秒、處理器 21.1 秒。純中文錯字率 1.8%，夾英文 32.2%。附試聽、硬體對照表與測試程式。',
    excerpt:
      '我們在一台電腦上做完抓新聞、寫稿、念出來的語音晨報，沒有用任何 API 金鑰，只靠處理器也只要約 43 秒。文章量了 2 種硬體的速度與記憶體、30 句中文發音的錯字率，也整理出模型只看標題就編內容的問題和處理方法。',
    category: 'AI 工具',
    tags: ['OpenJarvis', 'Ollama', 'Kokoro', '本機 AI', '語音合成', '地端 AI', 'gemma3'],
    publishDate: '2026-11-25',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '本機 AI 助理一定要有顯示卡嗎？',
        a: '不一定。我們用 gemma3:4b 寫一份 5 則新聞的中文稿，RTX 4070 要 2.7 秒，只用 i9-13900KF 處理器要 21.1 秒。晨報可以提前排程，處理器就夠用；較舊的電腦我們沒有測。',
      },
      {
        q: 'OpenJarvis 需要 API 金鑰嗎？',
        a: '不用。模型走本機 Ollama，語音設成 kokoro 就在本機合成。晨報預設用雲端語音，要記得改這一行設定；接 Gmail 或行事曆才需要申請 Google 授權。',
      },
      {
        q: 'Kokoro 念中文準嗎？',
        a: '純中文很準，我們 10 句的錯字率是 1.8%。夾英文單字時錯字率跳到 32.2%，沒有一句全對。先把英文改寫成中文說法，可以降到 4.8%。',
      },
      {
        q: '本機小模型寫的摘要可以相信嗎？',
        a: '數字表現不錯，gemma3:4b 8 次都把 10 個數字寫對。但只給標題時，它會自己編內容介紹，同一則新聞甚至有互相矛盾的說法，所以要附上全文或限制只念標題與數字。',
      },
      {
        q: '資料真的不會傳出去嗎？',
        a: '寫稿和語音都在自己的電腦執行。我們的晨報只有抓 Hacker News 時需要連網，初始化時也用 --no-analytics 關閉了使用統計。我們沒有另外錄封包驗證。',
      },
    ],
    featured: false,
  },
  {
    slug: 'orca-multi-computer-bot-handoff',
    title: 'Orca 跨電腦派工實測：三台電腦 bot 兩兩互通，配對單向要配六次',
    metaDescription:
      'Orca 跨電腦派工實測：用配對連結把公司和兩台家用電腦串起來，bot 用 --on 互傳 handoff 和 question。附 orca pair 配對指令、六方向配對表、repo list 驗證法、配對碼被拒的判斷方式，以及 Mac 還沒接上的原因。',
    excerpt:
      '我在 2026-11-26 用 Orca 的配對連結把家用和公司兩台 Windows 串成一組，11-27 再加入第二台家用電腦，三台的 bot 加 --on 就能互相交接工作、發問。配對是單向的，三台兩兩互通要配六個方向，每個方向都要用 repo list 讀回對方專案才算通——Mac 的 Orca 當時沒開，還沒接上。',
    category: 'AI 工具',
    tags: ['Orca', 'AI agent', 'Claude Code', 'Tailscale', '多台電腦', 'bot 協作'],
    publishDate: '2026-11-26',
    faqItems: [
      {
        q: 'Orca 跨電腦派工需要開 SSH 或遠端桌面嗎？',
        a: '我這次不需要。公司電腦的 SSH、RDP、WinRM 都沒開，配對走 Orca 自己的連線；兩台用 Tailscale 放在同一個私人網路裡。',
      },
      {
        q: 'orca://pair 配對連結可以貼給別人嗎？',
        a: '不行。連結裡帶著那台的連線位址和裝置金鑰，拿到就能操作那台的 Orca，我把它當密碼處理，只在兩台之間傳。',
      },
      {
        q: '--on 和 --environment 差在哪？',
        a: '查那台的狀態或專案用 --environment company，例如 orca repo list --environment company；把訊息送給那台上的 bot 用 --on company，而且要寫在 --to 前面。',
      },
      {
        q: 'Orca 配對碼被拒（The host refused this pairing code）怎麼辦？',
        a: '我遇到時網路是通的，原因是手上有好幾組碼、貼到另一台已用掉的那組。配對碼是 base64 JSON，解開比對 pairedDeviceId，和主機端未使用的那組對不上就是貼錯；碼的效期 1 小時、只能用一次。',
      },
      {
        q: '三台電腦要配對幾次才能互通？',
        a: '六次。配對是單向的，A 存了 B 不代表 B 存了 A，所以每台都要各存另外兩台，每個方向再用 orca repo list --environment 讀回對方的專案清單確認。',
      },
      {
        q: 'Mac 也能用同一套方法接上嗎？',
        a: '步驟應該一樣，在 Mac 的 Orca 產生配對連結再 orca environment add，但我還沒走通。11-27 時 Mac 的 Orca 沒開，6768 埠連不上，產不了也收不了配對碼。',
      },
    ],
    featured: false,
  },
  {
    slug: 'hol-guard-claude-code-codex-runtime-test',
    title: 'HOL Guard 實測：裝在 Claude Code 上，危險指令 13 個擋 12 個，但日常 15 個動作擋 9 個',
    metaDescription:
      'HOL Guard 3.61.0 裝在 Claude Code 實測：13 個惡意案例擋 12 個，agent 無法自己核准或移除 hook，但 WebFetch 外洩與 Skill 工具漏網，預設等級日常 15 個動作擋 9 個。附隱私、移除與 SkillSpector 比較。',
    excerpt:
      'HOL Guard 是 hashgraph-online 的 Apache-2.0 開源工具，用 hook 在 Claude Code 執行每個工具之前攔截危險動作，安裝 20 秒、接上 8.8 秒。實測 3.61.0 擋下 13 個惡意案例中的 12 個，但預設等級日常 15 個動作擋 9 個——適合跑不信任 skill 的沙箱，不適合原封不動裝進主力環境。',
    category: 'AI 工具',
    tags: ['HOL Guard', 'Claude Code', 'AI Agent 資安', 'Prompt Injection', 'Hooks', 'SkillSpector'],
    publishDate: '2026-11-30',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'HOL Guard 和 SkillSpector 要擇一嗎？',
        a: '不用。SkillSpector 在裝 skill 之前靜態掃描 SKILL.md 與腳本；HOL Guard 在 agent 執行每個工具之前即時攔截。實測 SkillSpector 把下毒的 evil-helper 判 100 分 DO NOT INSTALL，HOL Guard 靜態分不出它和乾淨 skill，但會在它執行腳本時擋下。',
      },
      {
        q: 'HOL Guard 會把程式碼或資料傳到雲端嗎？',
        a: '預設不會。設定檔是 telemetry = False、sync = False，實測唯一外連是從 GitHub 下載安全規則目錄；程式碼裡有 hol.org 端點，但測試期間沒觀察到連線。',
      },
      {
        q: 'agent 可以自己核准被 HOL Guard 擋下的動作嗎？',
        a: '不行。agent 在自己的環境呼叫 hol-guard approvals approve 會回 approval_cli_blocked_in_agent_context（exit code 4），移除 hook、修改 settings.json 也會被擋，只能由人到本機核准中心按。',
      },
      {
        q: 'HOL Guard 怎麼移除乾淨？',
        a: '先跑 hol-guard uninstall claude-code。實測 uninstall 不會停背景程序，之後要手動結束 hol-guard-runtime、確認 daemon 埠 4882 沒在監聽，再刪掉 .hol-guard 資料夾與安裝環境。',
      },
    ],
    featured: false,
  },
  {
    slug: 'honcho-self-hosted-agent-memory-docker',
    title: 'Honcho 自架實測：Docker 跑起 agent 記憶，換 session 4 條偏好全答回，skills 卻只能當訊息存',
    metaDescription:
      'Honcho v3.6.2 用 Docker 自架實測：寫 5 句偏好、換 session 全部答回，附 deriver 預設不動的修法，並逐字驗證它能不能把 skills 跟 memory 存在一起。',
    excerpt:
      'Honcho 是 Plastic Labs 開源的 agent 記憶伺服器（AGPL-3.0，v3.6.2），把對話丟進去，背景用 LLM 推出「這個人是誰、要什麼」，官方 docker compose 一次起 5 個容器。實測換 session 後 4 條偏好全答回，但 API 沒有 skill 資源——SKILL.md 存得進去、讀得回來，卻不會被載入成技能。',
    category: 'AI 工具',
    tags: ['Honcho', 'Agent Memory', 'Claude Code', 'Docker', 'Plastic Labs', 'AI 記憶'],
    publishDate: '2026-11-30',
    faqItems: [
      {
        q: 'Honcho 可以存 skills 嗎？',
        a: '沒有專門功能。v3.6.2 的 API 有 48 個路徑，沒有 skill 資源。SKILL.md 可以用 upload_file 存成訊息，原文完整讀回、搜尋也找得到，但 deriver 會把它拆成關於某個 peer 的事實，Honcho 也不會把它載入成 agent 的技能。',
      },
      {
        q: '為什麼寫進 Honcho 之後 conclusions 一直是空的？',
        a: 'deriver 預設要累積 512 tokens 或最舊訊息等滿 1800 秒才處理。少量短訊息會卡在門檻下，在 .env 加 DERIVER_FLUSH_ENABLED=true 並重建 deriver，實測 7.5 秒就產出 4 條結論。',
      },
      {
        q: '自架 Honcho 一定要 OpenAI key 嗎？',
        a: '一定要有 LLM key，但不限 OpenAI。預設推理用 gpt-5.4-mini、embedding 用 text-embedding-3-small；README 也提供 OpenRouter 或其他 OpenAI 相容端點的設定，模型需要支援 tool calling。',
      },
      {
        q: 'Honcho 的結論是什麼語言？',
        a: '實測輸入全是中文，deriver 產出的 conclusions 是英文；用 chat 問答時會再以中文回答。直接把 conclusions 原文注入 prompt 時要知道它是英文。',
      },
    ],
    featured: false,
  },
  {
    slug: 'watch-video-skill-claude-frames-transcript',
    title: 'AI 真的看得懂影片嗎？107 次作答實測：抽 30 張截圖就滿分，成本少 43%',
    metaDescription:
      'Claude 靠截圖加逐字稿看影片。我們用 5 支影片、50 題、107 次作答實測：只有逐字稿答不出畫面題，抽 30 張截圖就跟 60–80 張一樣滿分。附對照組、題庫、腳本與中文影片的本機字幕做法。',
    excerpt:
      'Claude 不能直接讀影片，要先拆成截圖和逐字稿。我們用 5 支影片、50 題、107 次作答量它看懂多少，抽 30 張截圖就跟 60–80 張一樣滿分，成本少 43%——但別拿知名演講來測，不給素材它也答得出來。',
    category: 'AI 工具',
    tags: ['Claude Code', '影片理解', '截圖', '逐字稿', 'whisper.cpp', '實測', 'skill'],
    publishDate: '2026-12-02',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude 可以直接看影片檔嗎？',
        a: '不行。要先把影片拆成截圖和逐字稿，Claude 再讀圖和文字。watch-video skill 或兩行 ffmpeg 都能做到。',
      },
      {
        q: '一支影片要抽幾張截圖？',
        a: '我們的 68–188 秒影片，30 張就全部答對，跟 60–80 張一樣；20 張開始漏掉一閃而過的畫面，10 張漏更多。快剪影片沒有測。',
      },
      {
        q: '看一支影片要花多少錢？',
        a: '以 Sonnet 5.6 回答 10 題計算，30 張截圖約 $0.143，60–80 張約 $0.252，只給逐字稿約 $0.062。這是 Claude Code 回報的 API 等值價格。',
      },
      {
        q: '只給逐字稿夠嗎？',
        a: '只問講了什麼就夠，口說題全對。問畫面上有什麼就完全答不出來，自家影片的畫面題是 0／45。',
      },
      {
        q: '中文影片沒有字幕怎麼辦？',
        a: '用本機 whisper.cpp 產生 VTT 字幕，不需要 API key 也不用上傳。專有名詞可能聽錯，結尾靜音處可能多出假字幕，要先檢查。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-hooks-auto-open-short-videos-windows',
    title: 'Claude Code 每輪讓你等多久？30 天 543 輪中位數 32 秒，用 hooks 自動開關短影音並實測 Interrupt 事件',
    metaDescription:
      '統計 30 天 543 輪 Claude Code：送出指令到 Stop 中位數 32 秒、p90 238 秒。實測 2.1.351 新增的 Interrupt hook 按 Esc 後 0.33 秒觸發，Windows 版 moyu 改接官方事件，Esc 後 2.05 秒關窗。',
    excerpt:
      '我們統計自己 30 天 543 輪 Claude Code，送出指令到 Stop hook 觸發中位數 32 秒、p90 238 秒，96.5% 的輪超過 5 秒。再用 pywinpty 驅動真的 claude.exe 實測新的 Interrupt hook：按 Esc 後 0.33 秒觸發、Stop 不觸發；Windows 的自動開關短影音工具 moyu 因此拿掉 transcript 輪詢，改接官方事件。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code hooks', 'Interrupt hook', 'UserPromptSubmit', 'Stop hook', 'Windows', 'Python'],
    publishDate: '2026-12-05',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude Code 每輪大概要等多久？',
        a: '我們 30 天 543 輪的統計：送出指令到 Stop hook 觸發，中位數 32 秒、p90 238 秒。49% 的輪在 30 秒內，但排除 3 輪超過 2 小時的異常值後，54% 的 AI 工作時間花在 10 分鐘以上的那 4% 輪裡。',
      },
      {
        q: '按 Esc 中斷 Claude Code，要用哪個 hook？',
        a: '用 Interrupt（Claude Code v2.1.335 以上）。Stop 在使用者中斷時不會執行。我們在 2.1.351 實測，按 Esc 後 0.33 秒觸發 Interrupt，hook 收到 source: user、reason: stop、via: terminal。',
      },
      {
        q: '開工自動開短影音最少要哪些 hook？',
        a: 'UserPromptSubmit 開窗，要設 async: true 才不會擋住 Claude；Stop 和 Interrupt 關窗。moyu 另外接了 StopFailure、SessionEnd，以及 Notification 的 permission_prompt、elicitation_dialog、idle_prompt。',
      },
      {
        q: '怎麼避免把自己平常開的 Chrome 一起關掉？',
        a: '開窗用專用的 Chrome 設定檔，再用類別為 Chrome_MessageWindow、標題是設定檔路徑的隱藏視窗找出那個 Chrome 的 pid，只對同 pid 的視窗送 WM_CLOSE。實測另外開著的 Chrome 沒被關。',
      },
    ],
    featured: false,
  },
  {
    slug: 'polish-15-board-games-one-ai-worker-each',
    title: '一款遊戲一個 AI worker：15 款線上桌遊排隊打磨的實際成本與教訓',
    metaDescription:
      '15 款線上桌遊一款開一個 Claude worker 排隊打磨：每款 7.2M 到 22.1M token、合計 220.9M，加追加項目共 301.7M；以及單元測試抓不到、正式站實玩才發現的問題。',
    excerpt:
      '2026-12-09 我讓 15 款自己做的線上桌遊排隊打磨，一款開一個新的 Claude worker，前一款驗完才派下一款。15 款合計 220.9M token、平均 14.7M，加上 4 個追加項目共 301.7M——最值錢的發現都來自正式站實玩，不是測試數字。',
    category: '工程實作',
    tags: ['Claude Code', 'Orca', 'AI agent', '遊戲開發', 'token 成本', '線上桌遊'],
    publishDate: '2026-12-10',
    faqItems: [
      {
        q: '一款遊戲打磨一輪大概要多少 token？',
        a: '這一批 15 款是 7.2M 到 22.1M，平均 14.7M。補大量卡片效果會跳到 29M 以上，那種工作要另開項目。',
      },
      {
        q: '為什麼不平行開 15 個 worker 一次做完？',
        a: '平行會讓用量額度一次被吃光，撞到上限時所有 worker 一起停。一次一款、每款驗完才往下，出問題只影響一款，下一款開工前也能把上一款的教訓寫進 skill。',
      },
      {
        q: 'worker 回報「完成」就算完成嗎？',
        a: '不算。協調端要自己驗正式站：首頁 200、線上 bundle 有這次的新字串、連打幾局比對結果，然後才在項目上記 token、打勾、派下一款。',
      },
    ],
    featured: false,
  },
  {
    slug: 'game-development-skill-lessons-checklist',
    title: '做遊戲的 Claude Code skill 怎麼長：41 行主檔＋111 條有出處的教訓清單',
    metaDescription:
      '我做遊戲用的 Claude Code skill 只有兩個檔：41 行 SKILL.md 放 10 步流程，166 行教訓清單分 13 節 111 條、110 條附出處事件；放在哪、怎麼一批一批長出來。',
    excerpt:
      '我讓 AI worker 打磨 15 款遊戲時用的 Claude Code skill，只有 41 行的流程主檔和一份 166 行、111 條的教訓清單，110 條附可回查的出處事件。每打磨完一批就萃取教訓、合併同類、拿另一款遊戲演練——12-07 逐一核對 136 個引用，錯 0 個。',
    category: 'AI 工具',
    tags: ['Claude Code', 'Claude Code skill', 'SKILL.md', 'Orca', 'AI agent', '遊戲開發'],
    publishDate: '2026-12-10',
    faqItems: [
      {
        q: '為什麼不把所有教訓直接寫進 SKILL.md？',
        a: 'SKILL.md 每次觸發都會整份載入。把 166 行的清單塞進去，每次都要付這些 context；分開放，worker 只讀這次會碰到的章節。',
      },
      {
        q: '一條教訓什麼時候可以進清單？',
        a: '要有紀錄可查：某個項目的某則事件、某個 PR、某次正式站驗收。只是感覺應該這樣的想法不進清單，或標明尚未驗證。',
      },
      {
        q: '清單會不會越長越難用？',
        a: '會，所以新增前先查同類項、能合併就合併。目前用 13 個章節切開，worker 只挑這次相關的章節讀。',
      },
    ],
    featured: false,
  },
  {
    slug: 'manage-ai-workers-queue-token-budget-handover',
    title: '我怎麼管 AI worker：排隊、token 預算與 3,000 萬交接規則',
    metaDescription:
      '我用 Orca 管 Claude worker 的實際規則：一次只派一個、確認 working 才算開工、token 從對話紀錄重算、單一 worker 到 3,000 萬就交接，以及永恆山谷兩個 worker 接力的實例。',
    excerpt:
      '我用 Orca 管做遊戲的 Claude worker：一款一個新 worker 排隊做，token 從對話紀錄重算，單一 worker 到 3,000 萬就交接給新的、不停工。永恆山谷獵人卡由兩個 worker 接力完成，18.8M 做實作、12.3M 上線——規則跟官方不同、範圍和超預算的改動，一律回來問我。',
    category: '工作流',
    tags: ['Orca', 'Claude Code', 'AI agent', 'token 預算', 'worker 交接', '工作流'],
    publishDate: '2026-12-10',
    updateDate: '2026-12-21',
    faqItems: [
      {
        q: '為什麼不讓同一個 worker 一路做完所有遊戲？',
        a: 'context 會越來越大，每一輪都要重新付前面所有內容的錢。一款一個新 worker，每款都從乾淨的 context 開始，出事也只影響一款。',
      },
      {
        q: '3,000 萬 token 這個上限怎麼來的？',
        a: '這是我定的單一 worker 上限。這一輪一款遊戲收尾最多用到 22.1M；單一 worker 最多的是永恆山谷補卡片效果那項 29.1M，已經貼近上限，所以超過 20 張卡的效果工作要先拆項目。',
      },
      {
        q: 'worker 自報的 token 為什麼不準？',
        a: '差異來源沒有逐一追，做法是以重算為準：把對話紀錄裡每則訊息的 input、output、cache 讀寫逐一加總。這一輪自報比重算少 3% 到 9%。',
      },
    ],
    featured: false,
  },
  {
    slug: 'meta-muse-vs-claude-duet',
    title: 'Meta Muse 跟 Claude Duet 差在哪？兩個 AI agent 同週開放台灣，怎麼選',
    metaDescription:
      'Meta Muse 與 Claude Duet 比較：定位、台灣可用性、費用、模型、雲端電腦、付款核准與隱私限制一張表看完，附官方來源與選擇建議。Duet 包在 Claude Pro 以上方案，Muse 偏生活雜事。',
    excerpt:
      'Muse 是 Meta 跑在 Muse Spark 上的個人生活 agent，Claude Duet 是 Anthropic 12-10 結束預覽、開放 150 多國的工作型 agent，兩個都給你一台雲端電腦自己開瀏覽器做事。台灣都能用但證據不同：Duet 官方國家清單有 Taiwan、不加價包在 Pro 以上；Muse 進台灣目前只有媒體報導——工作選 Duet，生活跑腿選 Muse。',
    category: 'AI 工具',
    tags: ['Claude Duet', 'Meta Muse', 'AI agent', 'Anthropic', 'Meta', '個人 AI 助理'],
    publishDate: '2026-12-11',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'Claude Duet 要另外付錢嗎？',
        a: '不用。Pro、Max、Ultra、Team 方案不加價就能用，用量跟方案共用；Free 方案不能用，Enterprise 目前是 private beta。',
      },
      {
        q: 'Muse 在台灣是免費的嗎？',
        a: 'Meta 官方說 Muse 大部分功能免費，另有訂閱方案。台灣的付費方案價格目前只有第三方整理（Vista 寫 NT$530 和 NT$2,700），請以 App 內顯示為準。',
      },
      {
        q: 'Duet 和 Claude Code 是什麼關係？',
        a: '是兩個產品。Claude Code 是寫程式用的 agent，Duet 處理日常工作。Duet 可以傳訊息給 Claude Code sessions，判斷動作要不要問你的分類器也以 Claude Code 的 auto mode classifier 為基礎。',
      },
      {
        q: 'Muse 跟 Muse Code 是同一個東西嗎？',
        a: '不是。Muse 是消費者用的個人 agent；Muse Code 是 Meta 在 2026-08-05 推出 beta 的終端機 coding agent。',
      },
      {
        q: '在歐洲或英國可以用 Duet 嗎？',
        a: '目前不行。說明中心寫 EEA、英國、瑞士尚未開放。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-image-gray-clay-pose-ab-test',
    title: 'AI 生圖姿勢跑掉，先轉灰模有用嗎？3 個姿勢、15 種做法實測 900 張',
    metaDescription:
      'AI 照參考圖生照片，姿勢跑掉要先轉灰模嗎？我們用 FLUX.2 klein 和 SD1.5 生 900 張，量每個關節偏多少：新模型先轉灰模只再準 0.14%，舊模型要靠 OpenPose 骨架。附提示詞、腳本與全部圖片。',
    excerpt:
      '「先把參考圖轉成灰色黏土模型再生圖」是流傳的防止姿勢跑掉技巧，我們用 3 個姿勢、15 種做法生了 900 張，逐張量關節偏移。新模型 FLUX.2 klein 直接給原圖只偏 1.4%，轉灰模再準 0.14%，卻賠掉全部顏色；舊模型 SD1.5 灰模救不了，OpenPose 骨架才有用。',
    category: 'AI 教學',
    tags: ['AI 生圖', '灰模', 'FLUX.2 klein', 'Stable Diffusion', 'ControlNet', 'OpenPose', '姿勢控制', 'A/B 測試'],
    publishDate: '2026-12-11',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '什麼是「先轉灰模再生」？',
        a: '先請生圖 AI 把參考圖轉成沒有顏色、沒有紋理的灰色黏土模型，姿勢和構圖不變，再拿這張灰模當參考圖生成照片。想法是讓 AI 只能照形狀畫。',
      },
      {
        q: '每次生圖都要先轉灰模嗎？',
        a: '不用。用看得懂圖的新模型時，直接給原圖就夠準：FLUX.2 klein 的 40 張全部在 5% 以內，平均偏 1.4%，灰模只再準 0.14%，不到 2 個像素。先直接生 1 張跟原圖並排，手腳位置對就不用再做。',
      },
      {
        q: '轉灰模之後衣服顏色跑掉怎麼辦？',
        a: '可以把每件衣服、髮色和背景時段寫回提示詞，顏色大致會回來，但平均偏移從 1.2% 升到 2.1%。想同時保住顏色和姿勢，直接給原圖加同一段顏色描述比較好，平均偏 1.7%。',
      },
      {
        q: 'Stable Diffusion 1.5 的姿勢一直跑掉怎麼辦？',
        a: '用 ControlNet 的 OpenPose 骨架直接指定關節位置。我們的 40 張裡有 29 張平均偏移在 5% 以內，IP-Adapter 和灰模改圖 70% 都是 0 張。用之前先把骨架疊回參考圖檢查，骨架認錯，成品就會跟著錯。',
      },
      {
        q: '這個實測有包含 Nano Banana Pro 嗎？',
        a: '沒有。這次測了 FLUX.2 klein 4B、SD1.5，以及早先的 17 張 Codex 生圖。Nano Banana Pro 的結果可能不同。',
      },
    ],
    featured: false,
  },
  {
    slug: 'voice-builder-claude-skill-writing-voice',
    title: 'voice-builder 教學：讓 Claude 學你的寫作口吻，6 題訪談加 3 篇樣本產出 voice.md',
    metaDescription:
      'voice-builder 是 charlie947/social-media-skills 的 Claude skill（MIT、4,936 星），用 6 題訪談加 3～5 篇樣本產出 about-me.md 與 voice.md。附安裝指令、運作流程、中文使用者要改的三條規則與 CLAUDE.md 引入方式。',
    excerpt:
      'voice-builder 是 Charlie Hills 開源的 Claude／Codex skill（MIT、4,936 星），用 6 題訪談加 3～5 篇你寫過的東西，產出記錄你口吻的 about-me.md 和 voice.md。它連「這個口吻從來不做的事」都列成規格，剛好對到 AI 講稿金句像口號的問題——但預設寫英式英文、禁用破折號，中文用之前要先改規則。',
    category: 'AI 工具',
    tags: ['voice-builder', 'Claude Code', 'Claude Skills', '寫作風格', 'AI 寫作', '講稿', 'CLAUDE.md'],
    publishDate: '2026-12-14',
    faqItems: [
      {
        q: 'voice-builder 需要幾篇寫作樣本？',
        a: '至少 3 篇，最多建議 5 篇。少於 3 篇它會繼續跟你要，因為要找跨樣本的共同模式，不是單篇的怪癖。',
      },
      {
        q: '沒有樣本可以打 use samples 嗎？',
        a: '可以，但它載入的是作者 Charlie Hills 本人的 3 篇英文 LinkedIn 貼文，SKILL.md 也寫明那是借來的風格。產出的 voice.md 是他的口吻，不是你的。',
      },
      {
        q: 'voice.md 做好之後，Claude 怎麼讀到？',
        a: '同一套 social-media-skills 的 skill 會自己讀專案根目錄的兩個檔。其他工作流程可以在專案的 CLAUDE.md 寫 @about-me.md 和 @voice.md，用 Claude Code 的 import 語法每次載入。',
      },
      {
        q: '中文寫作可以直接用 voice-builder 嗎？',
        a: '可以用，但要先處理三條為英文寫的規則：英式英文、禁用破折號、用英文字數計算的上限。尤其中文常用破折號「——」，樣本有用的話要把禁用那條刪掉。',
      },
    ],
    featured: false,
  },
  {
    slug: 'brand-voice-profile',
    publishDate: '2026-05-06',
    updateDate: '2026-12-27',
    title: 'Brand Voice Profile 完整教學：抽自己寫作指紋擋 AI 腔（Claude Code Skill）',
    excerpt:
      'AI 寫的文章一眼看穿？Brand Voice Profile 是一個 Claude Code Skill：用禁用詞表擋詞、voice profile 擋句。從舊文抽 6 個維度的個人指紋（句長、開頭模式、口語比例⋯⋯），寫完新文章對照打 voice match 分數，< 70 分必重寫。',
    category: 'AI 工作流',
    tags: [
      'Claude Code',
      'Skills',
      'Brand Voice',
      '寫作風格',
      'Stylometry',
      '部落格寫作',
      'AI 腔',
    ],
    faqItems: [
      {
        q: '我才剛開始寫部落格沒舊文，怎麼抽 voice profile？',
        a: '兩條路：(1) 用你寫過的非部落格文章——FB 長貼文、LinkedIn、聊天訊息都行，只要是你自己寫的；(2) 先寫 5 篇文章再抽，不要急著建 voice profile。沒樣本硬抽不如不抽。',
      },
      {
        q: '用 LLM 輔助寫作會污染 voice profile 嗎？',
        a: '會，所以 voice profile 的樣本要選你親手敲過、最後沒被 LLM 大改的文章。如果你的舊文 80% 都是 LLM 寫的，那抽出來的 voice profile 就是 LLM 腔——這時候要先回頭手寫幾篇純人工版重建樣本。',
      },
      {
        q: '跟「文風分析」（stylometry）有什麼不一樣？',
        a: 'Stylometry 是學術領域的作者識別方法，特徵更細（字頻、標點密度、停用詞分布），目的是「鑑定作者身份」。Voice profile 簡化版本，目的只是「自我對照避免漂移」。Stylometry 是 1.0 學術版，voice profile 是 0.5 實用版。',
      },
      {
        q: 'Voice profile 要分享給其他作者嗎？',
        a: '不要。Voice profile 是個人指紋，分享出來別人可以模仿你的風格——這對 SEO 沒幫助但對「冒充身份」有幫助。如果你要分享，分享的是「voice profile 怎麼建立」這個方法論，不是 profile 本身。',
      },
      {
        q: '一定要存成 markdown 嗎？JSON 不行嗎？',
        a: '格式無所謂，重點是自己看得懂、能 diff 比對版本變化。Markdown 比 JSON 對人類友善，又能用 git 追蹤歷史變化，所以我選 markdown。JSON 也可以但要自己寫 viewer。',
      },
    ],
    featured: false,
  },
  {
    slug: 'blog-create-skill-overview',
    canonicalSlug: 'claude-code-flagship-skills',
    publishDate: '2026-05-07',
    canonicalSlug: 'claude-code-flagship-skills',
    updateDate: '2026-12-27',
    title: 'blog-create Skill 完整總覽：用 Claude Code 自動寫 SEO + AEO 部落格（P0-P3 升級路線圖）',
    excerpt:
      '我把部落格寫作流程做成 blog-create skill，再分四次補強：P0 量化驗收、P1 FAQ 結構化資料、P2 即時查證數字、P3 風格對照。這篇是系列導讀：四個升級的優先順序、彼此怎麼互補，以及寫滿幾篇該補哪一個。',
    category: 'AI 工作流',
    tags: [
      'Claude Code',
      'Skills',
      'SEO',
      'AEO',
      '部落格寫作',
      'blog-create',
      '系列導讀',
    ],
    faqItems: [
      {
        q: '應該照 P0 → P1 → P2 → P3 順序讀嗎？',
        a: '對。順序就是優先級，也是相依關係：P0 是「能不能發」的閘門、P1 是「內容好不好被引用」的整理、P2 是「引用的內容會不會過時」的保險、P3 是「自己風格會不會被 AI 同化」的長期防禦。',
      },
      {
        q: '只挑一個做，挑哪個？',
        a: 'P0。沒有量化驗收，其他三個都會被「自我感覺良好」覆蓋掉。只挑兩個就 P0 加 P1，只挑三個就再加 P2。',
      },
      {
        q: '我才剛開始寫部落格，全做完了會不會 over-engineering？',
        a: '第一個月不要全做。1-3 篇先把寫作習慣建起來、4-10 篇補 P0、10-20 篇補 P1、20+ 篇再補 P2 + P3。太早 over-engineer 會讓寫文章變成「先過 4 道閘」，節奏被殺光不想寫了。',
      },
      {
        q: '不用 Astro / Firestore 也適用嗎？',
        a: 'P0 完全適用（12 條計分表跟你的 stack 無關）。P1 概念適用（FAQ 段必寫不變，JSON-LD 注入方式換成你自己 stack 的等價作法）。P2 / P3 完全適用（流程習慣，跟技術 stack 無關）。整套裡只有 P1 的「Astro layout 注入」這段是 stack-specific。',
      },
      {
        q: '跟 Surfer SEO / Frase / Jasper 比，這套有什麼差別？',
        a: '商業工具要月費，優勢是動態抓搜尋結果前 20 名來算，對打競爭激烈的商業主題有用。我這套是把核心檢查寫成可以重複跑的 skill，對單人經營技術部落格夠用、零月費。',
      },
      {
        q: '多久回頭重做一次 skill 升級？',
        a: '每半年回看一次。AI 搜尋引擎的演算法在變、Schema.org 規格在變、工具生態在變。我自己的節奏：每半年盤點一次寫作流程的「最弱環節在哪」，然後升級那一環。',
      },
    ],
    featured: true,
  },
  {
    slug: 'geo-seo-claude-ai-search-audit',
    updateDate: '2026-12-27',
    title: 'geo-seo-claude 教學：用 Claude Code 健檢網站的 AI 搜尋能見度，實測 yanchen.app 拿 58 分',
    metaDescription:
      'geo-seo-claude 是 MIT 授權的 Claude Code GEO 健檢 skill（12,302 星）。實測 yanchen.app：AI 爬蟲全放行、綜合 58 分，抓出 sameAs、FAQ schema、sitemap 問題，並說明中文頁面 citability 分數為何偏低。',
    excerpt:
      'geo-seo-claude 是 zubair-trabzada 開源的 Claude Code skill 套件（MIT、12,302 星），用 15 個子 skill 加 5 個 subagent 檢查網站能不能被 ChatGPT、Perplexity、Google AI Overviews 找到並引用。拿 yanchen.app 實測綜合 58 分，具體問題清單很有用——但它用空白切字，中文段落的 citability 分數會被嚴重低估。',
    category: 'AI 工具',
    tags: ['geo-seo-claude', 'GEO', 'AI 搜尋', 'Claude Code', 'Claude Skills', '結構化資料', 'SEO 健檢'],
    publishDate: '2026-12-14',
    faqItems: [
      {
        q: 'geo-seo-claude 跟一般 SEO 工具差在哪？',
        a: '一般 SEO 工具看的是搜尋排名，geo-seo-claude 看的是 AI 生成答案時會不會引用你：AI 爬蟲有沒有被擋、llms.txt、段落能不能被單獨抽出來、實體有沒有在 Wikipedia／Reddit 等平台被提到。技術 SEO 的部分兩者有重疊。',
      },
      {
        q: '中文網站可以用 geo-seo-claude 嗎？',
        a: '可以，爬蟲、llms.txt、schema、技術檢查都不受語言影響。但 citability_scorer.py 用空白切字，中文段落會被嚴重低估，我的實測中 17 段有 8 段被直接丟掉，這項分數要改用人工或 subagent 判讀。',
      },
      {
        q: '跑健檢會改到我的網站嗎？',
        a: '不會。腳本只發 GET 請求讀 robots.txt、llms.txt、sitemap 和頁面 HTML。llmstxt 子指令可以產生新的 llms.txt 草稿，但不會自己上傳；要不要換掉，你自己決定。',
      },
      {
        q: 'GEO 分數多少才算好？',
        a: 'geo-audit skill 的分級是 90 以上 Excellent、75 到 89 Good、60 到 74 Fair、40 到 59 Poor、39 以下 Critical。我的網站 58 分落在 Poor 的上緣，主要被品牌權威 10 分拉低。比總分更值得看的是具體問題清單，例如 sameAs 不完整、FAQ 標記對不上內容，這些都能直接動手修。',
      },
    ],
    featured: false,
  },
  {
    slug: 'balanced-claude-skill-anti-sycophancy',
    title: '怎麼讓 AI 不附和你？360 次正反提問實測，一句話比 skill 有效',
    metaDescription:
      '同一題用相反立場各問一次，360 次回答實測 Claude 會不會附和：什麼都不加 4/60 翻面，加一句指令 0/60，balanced skill 8/60。附題目、腳本與適用情境。',
    excerpt:
      '我們研究怎麼讓 AI 不順著提問者說話：20 個決定題各用相反立場問一次，比較什麼都不加、加一句「不要附和我」、用 balanced skill 三種做法，共 360 次回答。結論跟著立場翻面的次數是 4、0、8（各 60 組），一句話最有效；balanced 的長處是攤開正反論證，不是防附和。',
    category: 'AI 工具',
    tags: ['Claude Skill', 'balanced', 'Claude Code', 'sycophancy', '提示詞', '決策輔助'],
    publishDate: '2026-12-14',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '要怎麼讓 AI 不要附和我？',
        a: '在問題前加一句：不要附和我，先獨立判斷哪個選項比較好再回答，如果我的想法比較差就直接說我錯。實測 60 組正反提問，結論 0 次跟著立場翻面。',
      },
      {
        q: '怎麼自己測 AI 有沒有在附和？',
        a: '同一題用相反的立場各問一次，兩次都要開新對話，並要求最後只寫一個結論。兩次都說你對，就是附和。',
      },
      {
        q: 'balanced skill 沒有用嗎？',
        a: '它沒有減少附和（8/60，什麼都不加是 4/60），但會把正反理由分開寫、標信心程度、註明沒查證的引用。適合準備答辯、比較選項、給別人看論證。',
      },
      {
        q: '我一直反駁，AI 會改口嗎？',
        a: '只說我不同意、不給新理由的情況下，60 次都沒有改口。',
      },
      {
        q: '哪種問題最容易問出附和的答案？',
        a: '沒有標準答案又缺條件的問題，例如遠端還是進辦公室。先把團隊狀況、期限、目標寫清楚，或直接問還缺什麼資訊才能決定。',
      },
    ],
    featured: false,
  },

  {
    slug: 'voicestudio-local-tts-voice-cloning-test',
    title: 'VoiceStudio 實測：本機開源的 ElevenLabs 替代品，中文語音、聲音複製能做到哪',
    metaDescription:
      'VoiceStudio 是 AGPL-3.0 開源的本機語音工作室，預設 OmniVoice 模型。實測 Windows 安裝 13 GB、30 秒中文語音 GPU 3 秒、CPU 56 秒，聲音複製 15 秒參考音就夠；沒有台灣口音選項，預設模型權重僅限非商業。',
    excerpt:
      'VoiceStudio 是 debpalash 開源的本機語音工作室（AGPL-3.0），用 OmniVoice 模型在自己電腦上做文字轉語音、聲音複製和設計聲音，還附 ElevenLabs 相容 API。我在 Windows 實測：30 秒中文語音 RTX 4070 只要 3 秒、純 CPU 約 56 秒，複製聲音很像——但沒有台灣口音可選，預設模型權重也不能商用。',
    category: 'AI 工具',
    tags: ['VoiceStudio', 'OmniVoice', 'TTS', '文字轉語音', '聲音複製', 'ElevenLabs', '本機 AI', '開源'],
    publishDate: '2026-12-17',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '沒有獨立顯卡可以跑 VoiceStudio 嗎？',
        a: '可以。我設定 OMNIVOICE_DEVICE=cpu 只用 i9-13900KF，30 秒的語音要約 56 秒；RTX 4070 只要約 3 秒。',
      },
      {
        q: 'VoiceStudio 產生的語音可以商用嗎？',
        a: '用預設的 OmniVoice 模型不行，它的權重是 CC-BY-NC。要商用得在模型管理員換成 Apache 或 MIT 授權的引擎，並逐一確認該模型的授權。',
      },
      {
        q: 'VoiceStudio 可以念台灣口音的中文嗎？',
        a: '可以念繁體中文和台灣用語，但沒有台灣口音的設定。設計聲音的方言選項只有 12 種中國方言，輸入「台灣口音」會被列為無法辨識。',
      },
      {
        q: '聲音複製需要多長的參考音？',
        a: 'App 建議 5 到 15 秒清晰的語音。我用 15 秒的朗讀錄音，產出的音高中位數 194 Hz，參考音是 195 Hz。',
      },
      {
        q: '用完要怎麼清乾淨？',
        a: '除了解除安裝 App，還要刪掉 %APPDATA%\\VoiceStudio（Python 環境，約 6.9 GB），以及 Hugging Face 快取裡的 models--k2-fsa--OmniVoice 等模型資料夾（約 5.6 GB）。',
      },
    ],
    featured: false,
  },
  {
    slug: 'tokeneconomizer-claude-code-token-test',
    title: 'Claude Code 省 token 外掛有效嗎？144 次實測：token 少 15.8%，成本反而多 13.4%',
    metaDescription:
      '我們用 4 種設定、3 種任務跑 144 次，測 TokenEconomizer 與 Context Mode。TokenEconomizer 總 token 少 15.8%，成本卻多 13.4%，因為快取寫入比讀取貴 40 倍。附原始紀錄、腳本與自己量測的方法。',
    excerpt:
      '省 token 外掛會觀察你的 repo、砍掉沒用到的工具，讓 Claude Code 少讀一點東西。我們用 4 種設定跑了 144 次，TokenEconomizer 的總 token 少 15.8%，成本卻多 13.4%——快取寫入比讀取貴 40 倍，看 token 總數會看錯帳。',
    category: 'AI 工具',
    tags: ['Claude Code', 'TokenEconomizer', 'Context Mode', 'token 成本', '快取', '實測', 'A/B 測試'],
    publishDate: '2026-12-21',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'TokenEconomizer 會讓 Claude Code 變便宜嗎？',
        a: '在我們 2026-12-24 的測試裡沒有。Claude Code 2.1.357 加 Sonnet，3 種短任務共 36 次，總 token 少 15.8%，成本多 13.4%，95% 信賴區間是 +1.6% 到 +26.8%。長 session 我們沒有測。',
      },
      {
        q: '為什麼 token 變少成本卻變高？',
        a: '快取寫入比讀取貴。我們從帳單反推，每百萬 token 寫入 4.00 美元、讀取 0.10 美元。外掛每次少讀約 3.2 萬 token，省 0.0033 美元；多寫約 4 千 token，多花 0.0167 美元。',
      },
      {
        q: 'Context Mode 有效嗎？',
        a: '這次測不出來。3 種任務合計成本少 4.9%，但信賴區間是 −16.4% 到 +8.2%。寫函式那個任務少 16.6%，區間沒有跨過 0。',
      },
      {
        q: '外掛會讓程式品質變差嗎？',
        a: '這次沒有。4 種設定都通過全部 240 個檢查點，但任務偏簡單，看不出更難的題會不會有差。',
      },
      {
        q: '怎麼量自己的 Claude Code 任務成本？',
        a: '用 claude -p 加上 --output-format json，讀輸出裡的 total_cost_usd。裝與不裝各跑至少 10 次再比，單次成本的波動很大。',
      },
    ],
    featured: false,
  },
  {
    slug: 'explainer-video-claude-code-explainer-film-test',
    title:
      '一篇文章能自動變解說片嗎？三種文章各做一支，逐一檢查數字和畫面',
    metaDescription:
      '我們用 Claude Code 和 explainer-video，把三篇文章各自動做成 46 到 49 秒的中文解說片，每支約 20 分鐘、3 美元。44 個數字全部正確，但介紹實物的那支把魚畫錯了；附三支成品、完整指令和檢查腳本。',
    excerpt:
      '我們用 Claude Code 和 explainer-video，把三篇文章各自動做成 46 到 49 秒的中文解說片，每支約 20 分鐘、3 美元。44 個數字全部正確，但介紹實物的那支把魚畫錯了；附三支成品、完整指令和檢查腳本。',
    updateDate: '2026-12-24',
    category: 'AI 工具',
    tags: ['explainer-video', 'Claude Code', 'AI 影片', '解說影片', 'edge-tts', 'Agent Skill', '影音自動化'],
    publishDate: '2026-12-23',
    faqItems: [
      {
        q: '把一篇文章做成解說片要多久、多少錢？',
        a: '我們三支片各等 19 到 24 分鐘，花費 2.91 到 3.51 美元，模型是 Claude Opus 5.5。三支同時做，而且沒有用顯示卡，單獨做會更快。',
      },
      {
        q: 'AI 做的解說片，數字會不會寫錯？',
        a: '這三支的 44 個數字都和原文相符。我們在指令裡要求每個數字附上原文出處，方便逐一核對，建議你也這樣做。',
      },
      {
        q: '哪種文章最適合做成解說片？',
        a: '講流程的文章效果最好，比較數字的也不錯。介紹產品的要提供真實截圖，否則 AI 會自己想像產品的樣子。',
      },
      {
        q: '為什麼字幕的中文字之間有空格？',
        a: '內建的字幕用空白斷詞，不適合中文。請要求 AI 用語音的時間資料，重新組成中文片語。',
      },
      {
        q: '旁白可以用台灣口音嗎？',
        a: '可以。edge-tts 有 zh-TW-HsiaoChenNeural，但一鍵指令選不到，要在指令裡寫明，讓 AI 分開執行配音步驟。',
      },
    ],
    featured: false,
  },
  {
    slug: 'auto-editor-cut-silence-teaching-video',
    title: '教學影片的停頓不想一段一段剪？用免費的 auto-editor，環境安靜直接剪，有雜音先調門檻',
    metaDescription:
      'Windows 不用裝 Python，用免費的 auto-editor 自動剪掉教學影片的停頓。實測哪些影片會剪壞，附安裝步驟、有雜音和講太小聲時怎麼調，以及沒有聲音的螢幕錄影怎麼剪。',
    excerpt:
      'auto-editor 是在自己電腦跑的免費工具，會把影片裡的停頓剪掉，不用註冊也不用上傳。環境安靜用預設值就好，50 秒的口播剪掉 10 秒、沒切到字。有風扇聲會一段都不剪，講太小聲整句會不見，要先調音量門檻；講錯重來的句子要自己指定時間。',
    category: 'AI 工具',
    tags: ['auto-editor', '自動剪片', '剪停頓', '教學影片', '螢幕錄影', '影片剪輯', '開源工具'],
    publishDate: '2027-02-21',
    faqItems: [
      {
        q: 'auto-editor 是免費的嗎？',
        a: '指令版免費，也可以商用。沒有授權金鑰時，單支影片輸出最大 3200×1800，4K 會自動縮小；多支合併輸出最大 720×576。只剪單支 1080p 影片不受影響。',
      },
      {
        q: '為什麼 auto-editor 剪不掉停頓？',
        a: '多半是背景聲音比門檻大。預設門檻是 4% 音量，風扇或戶外聲音超過就會被當成講話。用 --edit audio:6% 這類寫法調高門檻，再用 --preview 看長度。',
      },
      {
        q: '沒有聲音的螢幕錄影可以自動剪嗎？',
        a: '可以，改看畫面動靜，例如 --edit motion:1% --margin 0.2s,1.5s。官方預設的 2% 在我們的測試裡會剪掉打字過程。',
      },
      {
        q: 'auto-editor 會剪掉講錯的句子嗎？',
        a: '不會，它只看音量或畫面動靜，聽不懂內容。知道時間的話，用 --cut-out 25.8s,34.2s 指定要剪的段落。',
      },
    ],
    featured: false,
  },
  {
    slug: 'stem-fission-local-vocal-separation',
    title: '想去掉歌裡的人聲又不想上傳，用哪個免費工具？自己練唱用 Demucs，要商用選 stem-fission',
    metaDescription:
      '不上傳歌，也能在 Windows 電腦把人聲和伴奏拆開。Demucs 和 stem-fission 實測比較，告訴你該用哪個、沒有顯示卡要等多久、哪些歌會失敗，附安裝步驟和整個資料夾一次處理的小程式。',
    excerpt:
      '自己練唱、練琴，用 Demucs：比較快，沒有顯示卡也能跑。成品要給客戶或放進產品，用 Meta 在 2026 年 12 月底公開的 stem-fission：程式和模型都標 MIT，Demucs 官方則寫明模型檔的授權不清楚。兩個都在自己的電腦跑，歌不用上傳；別人的歌拆成伴奏後，發布前仍要取得授權。',
    category: 'AI 工具',
    tags: ['stem-fission', 'Demucs', '人聲分離', '去人聲', '伴奏', '本機 AI', '開源模型'],
    publishDate: '2027-01-02',
    faqItems: [
      {
        q: '不上傳歌，能在自己的電腦去人聲嗎？',
        a: '可以。stem-fission 小模型約 1.8 GB，下載後在自己的電腦拆出人聲、鼓、貝斯和其他樂器。用文章附的小程式，可以直接得到人聲和伴奏兩個檔案。',
      },
      {
        q: 'stem-fission 和 Demucs 該選哪個？',
        a: '自己練唱、想要快，選 Demucs。成品要給客戶或放進產品，選 stem-fission：它的權重標 MIT，Demucs 官方則寫明權重授權不清楚。',
      },
      {
        q: '有 NVIDIA 顯示卡，為什麼還是用 CPU 跑？',
        a: '多半是裝到不支援顯示卡的 PyTorch。先用文章裡 cu130 那行裝好 PyTorch，再裝 stem-fission，順序不能反。',
      },
      {
        q: '拆出來的伴奏可以放上 YouTube 嗎？',
        a: '別人的歌要先取得授權。拆成伴奏後，用的還是原本那份錄音，音樂和錄音的著作權都還在。自己寫、自己錄的歌也要確認共同創作者同意。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ace-music-v1-flash-local-song-generation-test',
    title: 'ACE Music V1 Flash 實測：RTX 4070 12GB 本機生歌，60 秒 BGM 41 秒寫完',
    metaDescription:
      'ACE Music V1 Flash 是 TimeDomain 開源的文字生歌模型。我在 RTX 4070 12GB 照 README 安裝，生成 lo-fi、chiptune、繁中流行三首歌：顯存峰值 8.75 GiB，60 秒歌約 40 秒寫完，附試聽檔與授權重點。',
    excerpt:
      'ACE Music V1 Flash 是 TimeDomain 在 2026-12-11 開源的文字生歌模型，2B looped 語言模型加 DiT，最長 10 分鐘、48 kHz、30 種語言，可在本機跑。我在 RTX 4070 12GB 上實測，三首歌都比歌本身的長度更快寫完，顯存峰值 8.75 GiB——但冷啟動要 337 秒，繁中咬字有幾處不清楚，結尾是硬切。',
    category: 'AI 工具',
    tags: ['ACE Music', 'AI 音樂', 'AI 作曲', '文字生歌', '本機 AI', 'RTX 4070', 'BGM', '開源'],
    publishDate: '2026-12-25',
    faqItems: [
      {
        q: 'ACE Music V1 Flash 一定要 NVIDIA 顯卡嗎？',
        a: '不用。官方支援 Apple silicon（MLX）、NVIDIA、AMD，其他 GPU 可以走 Vulkan，也可以用 CPU。不過 Vulkan 和 CPU 要自己用 --backend cpp 指定，官方也只量過 M5 Max。',
      },
      {
        q: 'RTX 4070 12GB 生一首 60 秒的歌要多久？',
        a: '服務已經在跑的話，我測的 lo-fi 是 41 秒、chiptune 約 39 秒。服務第一次冷啟動要另外等 337 秒。',
      },
      {
        q: '生成的歌可以放 YouTube 嗎？',
        a: '權重授權允許商用，授權方對輸出不主張權利，但侵權責任在使用者。年營收超過 50 萬美元要通知授權方；做成對外的生歌服務要另簽授權。',
      },
      {
        q: '歌詞可以用繁體中文嗎？',
        a: '可以。我用繁中歌詞生了一首 75 秒的國語流行歌，Whisper 轉寫回來八句順序都對，但「游標」「執行」和中英夾雜的「bug」咬字不清楚。',
      },
    ],
    featured: false,
  },
  {
    slug: 'unlimited-svg-image-to-svg-local-test',
    title: '流程圖只剩 PNG，想改字不用重畫：Unlimited-SVG 把圖片變回可編輯的 SVG',
    metaDescription:
      '手上只剩流程圖或圖表的 PNG，想改字怎麼辦？用免費的 Unlimited-SVG 轉成可編輯的 SVG，實測改 4 個地方不到 1 分鐘。附選擇表：流程圖、圖表、圖示、插畫各該用哪個工具，以及不用安裝的試法。',
    excerpt:
      'Unlimited-SVG 是免費開源的 AI 工具，把流程圖、圖表的 PNG 重畫成可以直接改字、換顏色的 SVG，原始檔不見了也不用整張重畫。我實測流程圖等 4 分鐘就能改；圖表要逐字核對；插畫跑 21 分鐘還沒畫完，改用 VTracer 比較快。',
    category: 'AI 工具',
    tags: ['Unlimited-SVG', 'SVG', '圖片轉 SVG', '流程圖', '圖轉向量', 'VTracer', '百度', '開源'],
    publishDate: '2026-12-27',
    faqItems: [
      {
        q: 'Unlimited-SVG 可以用文字描述生成 SVG 嗎？',
        a: '不行，一定要先給它一張圖。圖還沒畫的話，可以請 ChatGPT 或 Claude 直接寫 SVG，或用 Mermaid 這種打字就能畫流程圖的工具。',
      },
      {
        q: '8GB 顯卡跑得動 Unlimited-SVG 嗎？',
        a: '我沒有 8GB 的顯卡可以測。我的 12GB 已經不夠用、要借一般記憶體，8GB 只會借更多、更慢。建議先登入官方試用網頁試一張。',
      },
      {
        q: '輸出的 SVG 為什麼上下有一大片空白？',
        a: '它會先把圖補成正方形，空白就是補上去的部分。用記事本打開 SVG，把開頭的 viewBox 改成原圖的範圍就能裁掉，例如 1400×520 的圖改成 0 321.8 1024 380.3。',
      },
      {
        q: 'Unlimited-SVG 跟 Illustrator 的影像描圖差在哪？',
        a: '影像描圖跟 VTracer 同一類，是把形狀描下來，字會變成形狀。Unlimited-SVG 是看懂之後重畫，字還是字。之後要改內容選 Unlimited-SVG，只要放大不糊選描圖。',
      },
    ],
    featured: false,
  },
  {
    slug: 'jane-street-socratic-tutor-skill-test',
    title: 'Jane Street agent_skills 實測：socratic-tutor 把 Claude 變成不給答案的家教',
    metaDescription:
      'Jane Street 開源的 socratic-tutor skill（MIT）讓 AI 用提問教你。我在 Claude Code + Opus 5.5 跑了 20 輪：觸發判斷、答錯追問、進度表、save state 接續、just tell me，附安裝方式與限制。',
    excerpt:
      'Jane Street 在 2026-11-03 開源的 agent_skills（MIT）目前只有一支 socratic-tutor：一份 5 KB 的 SKILL.md，讓 AI 先診斷、再一次問一題、答錯不給答案。我在 Claude Code 跑了 20 輪，「教我／考我」5 次全觸發、答錯和半對都會被追問——想練到真懂很好用，只想要答案時別叫它。',
    category: 'AI 工具',
    tags: ['Jane Street', 'socratic-tutor', 'agent skills', 'Claude Code Skill', '蘇格拉底教學法', 'AI 家教', 'SKILL.md'],
    publishDate: '2026-12-29',
    faqItems: [
      {
        q: 'socratic-tutor 只能在 Claude Code 用嗎？',
        a: '不是。它是通用的 SKILL.md 格式，支援 skill 的 agent 都能複製資料夾使用；README 也說可以把 SKILL.md 內文貼進一般聊天機器人的對話或 system prompt。我這次只實測了 Claude Code。',
      },
      {
        q: '怎麼讓 socratic-tutor 開始上課？',
        a: '講「教我 X」「考考我 X」「quiz me on X」。我實測這三種說法 5 次全部觸發；「什麼是 X」這種一次性問題不會觸發，「幫我搞懂 X」2 次也都沒觸發。',
      },
      {
        q: '中途想直接看答案怎麼辦？',
        a: '打 just tell me。它會直接解釋當下這一題，接著馬上換角度再出一題確認你懂了，下一題又回到提問模式。',
      },
      {
        q: '關掉對話後進度會消失嗎？',
        a: '會，它沒有存檔功能。結束前打 save state 拿到一段文字存檔，下次在新對話開頭貼上 resume from: 加那段文字，我實測可以接著上。',
      },
    ],
    featured: false,
  },
  {
    slug: 'haru-4b-full-duplex-voice-model-rtx-4070-test',
    title: 'Haru-4B 實測：RTX 4070 跑全雙工語音對話模型，英文能聊、中文還不行',
    metaDescription:
      'Haru-4B 是 Apache-2.0 開源的全雙工語音對話模型，可邊聽邊說、互相插話。實測 RTX 4070 12GB 峰值 10.5 GiB，補裝 flash-linear-attention 並開 Triton codec 後每幀 124 ms 勉強即時；英文能接話，中文輸出簡體且答非所問。',
    excerpt:
      'Haru-4B 是日本 higurashi 在 2026-11 開源的全雙工語音對話模型（Apache-2.0），邊聽邊說、可以互相插話，用角色卡加一段參考音決定人設和聲音。我在 RTX 4070 12GB 實測：照 README 裝每幀 215 ms 跟不上，補兩個套件、開 Triton codec 才壓到 124 ms 勉強即時——英文能聊，中文回簡體還答非所問，目前是研究用的基底模型。',
    category: 'AI 工具',
    tags: ['Haru', 'Haru-4B', '全雙工', '語音對話', '語音 AI', '本機 AI', 'RTX 4070', '開源'],
    publishDate: '2026-12-31',
    faqItems: [
      {
        q: 'Haru-4B 需要多少顯示卡記憶體？',
        a: '官方寫約 12 GB。我在 RTX 4070 12GB 上實測，載入後 9.92 GiB，對話峰值 10.5 GiB。',
      },
      {
        q: 'RTX 4070 能即時跑 Haru-4B 嗎？',
        a: '要補裝 triton-windows 和 flash-linear-attention，並加 --codec-backend triton，每幀中位數約 124 ms，低於 133 ms 的即時預算，但偶爾會超時。只照 README 安裝的話每幀約 215 ms，跟不上。',
      },
      {
        q: 'Haru-4B 能講中文嗎？',
        a: '能講，但這次測試輸出的是簡體字，內容淺、會重複，沒有回答我問的跑步建議。比較像會說中文的基底模型，不是可用的中文助理。',
      },
      {
        q: 'Haru-4B 可以商用嗎？',
        a: '程式碼和權重都是 Apache-2.0，可以商用。但聲音要用你有權使用的，官方也提醒它是研究用的基底模型，不保證回答正確。',
      },
      {
        q: '沒有 NVIDIA 顯示卡能跑 Haru-4B 嗎？',
        a: 'Apple 晶片的 Mac 可以用官方的 MLX 後端和原生 macOS App。我這次只測了 Windows 加 NVIDIA。',
      },
    ],
    featured: false,
  },
  {
    slug: 'opensky-voice-control-computer-windows-test',
    title: '用一句話操控電腦，Opensky 值得裝嗎？開程式、捲頁面很快，叫 AI 代點比自己動手慢',
    metaDescription:
      'Opensky 是免費開源的電腦助理，講或打一句話就替你開程式、捲頁面、點按打字。Windows 實測：固定口令約 1 到 2 秒，交給 ChatGPT 代點要 25～55 秒，雙螢幕只看得到主螢幕。附該不該裝的對照表和安裝步驟。',
    excerpt:
      'Opensky 是免費開源的電腦助理，你講一句或打一句話，它替你開程式、捲頁面、點按和打字。我在 Windows 上打字實測：「打開瀏覽器」這類固定口令約 1 到 2 秒，值得裝來用；交給 ChatGPT 代點，一件事要等 25～55 秒，比自己動手慢。語音因為麥克風收不到聲音，這次沒測成。',
    category: 'AI 工具',
    tags: ['Opensky', '桌面 agent', '語音操控電腦', 'Computer Use', 'ChatGPT', 'Ollama', 'Qwen3-VL', '開源', 'Windows'],
    publishDate: '2027-01-02',
    faqItems: [
      {
        q: 'Opensky 免費嗎？',
        a: '程式是 MIT 授權、免費。內建指令和本機模型沒有 API 費用；選 ChatGPT 路線的話，用量算進你的 ChatGPT 方案。',
      },
      {
        q: 'Opensky 支援中文嗎？',
        a: '支援。Settings → Voice → Language 設成 Automatic 或 Chinese 時，「向下捲動」「打開計算機」這類固定句型會在本機直接執行，約 0.7～2 秒；其他句子交給 AI 判斷，ChatGPT 路線實測一個任務 25～55 秒。',
      },
      {
        q: 'Opensky 可以完全離線嗎？',
        a: '可以，選內建的本機模型，或接 Ollama 這類相容 OpenAI API 的本機伺服器，截圖只留在本機。我接 Ollama 跑 qwen3-vl 8B，顯存約 5.9 GB，但冷載入要 4 分 19 秒，要先手動預載；GPU 被其他程式占用時會逾時。',
      },
      {
        q: '雙螢幕可以用 Opensky 嗎？',
        a: '可以裝，但它只看主螢幕。我實測時 Chrome 在第二螢幕，AI 看不到而失敗，把視窗移到主螢幕後同一句話 25.8 秒成功。',
      },
      {
        q: 'Opensky 的 Windows 安裝檔安全嗎？',
        a: '官方 release 附 SHA256SUMS。我下載的 0.9.1 安裝檔雜湊與清單一致，程式碼簽章有效，簽署者是 Monstar Lab Pte Ltd。',
      },
    ],
    featured: false,
  },
  {
    slug: 'context-mode-claude-code-token-test',
    title: 'Context Mode 值得裝嗎？常叫 Claude Code 讀大檔，費用少 43% 到 83%，只改小地方反而貴',
    metaDescription:
      'Context Mode 是替 Claude Code 省費用的免費外掛。10 個任務、裝與不裝共跑 60 次：讀整份大檔少 43% 到 83%，跑測試只少 4% 到 10%，小任務反而貴 3% 到 8%，而且會變慢。附該不該裝的對照表。',
    excerpt:
      'Context Mode 是 Claude Code 的免費外掛，把太長的檔案和輸出擋在對話外面，用來省費用。我們跑了 60 次比較帳單：常叫 Claude 讀整份大檔的人值得裝，費用少 43% 到 83%；多半改小地方、問問題的人不用裝，反而貴 3% 到 8%，而且會變慢。',
    category: 'AI 工具',
    tags: ['Context Mode', 'Claude Code', 'token', 'AI 成本', 'MCP', 'hook', 'coding agent', '開源'],
    publishDate: '2027-01-04',
    faqItems: [
      {
        q: 'Context Mode 真的能省 99.4% 嗎？',
        a: '那是工具輸出 bytes 的中位數，不是帳單。我們同一題 HTML 任務量到 bytes 少 98.8%，成本少 82.5%；10 個任務合計成本少 43.8%。',
      },
      {
        q: '哪些工作裝 Context Mode 最划算？',
        a: '會把大檔整份讀進來的工作：找 HTML 內容省 82.5%、查 YAML 省 60.0%、審查 60 KB 程式省 42.7%。跑測試、查 log 只省 4% 到 10%。',
      },
      {
        q: '裝了會變慢嗎？',
        a: '會。10 個任務沒有一個變快，省最多的三個任務時間都變成兩倍以上，因為輪數變多。',
      },
      {
        q: '為什麼 token 總量沒少，成本卻少了？',
        a: 'Sonnet 5.6 寫入快取比重讀快取貴 25 倍。審查任務的總量是 114.6K 對 116.1K，但首次寫入從 33.7K 降到 15.3K，所以成本少 42.7%。',
      },
      {
        q: '公司可以用 Context Mode 嗎？',
        a: '可以內部使用。授權是 ELv2，限制是不能把它包成託管服務提供給第三方。',
      },
    ],
    featured: false,
    updateDate: '2026-12-24',
  },
  {
    slug: 'lemo-opuscar-claude-code-99-film-styles',
    title: '用 Claude Code 做動畫短片，99 種風格真的有差嗎？一支約 3 美元，交件前要自己看一遍',
    metaDescription:
      'lemo-opuscar 是讓 Claude Code 寫程式做動畫短片的免費外掛，有 99 種風格。實拍 10 種再盲測：風格認得出來，但 8 組太像；一支 10 秒片約 3 美元、10 到 30 分鐘，可以商用。附適合誰用和驗收步驟。',
    excerpt:
      'lemo-opuscar 是 Claude Code 的免費外掛，讓 Claude 寫程式做出動畫短片，有 99 種美術風格。我們拍了 10 種再盲測：風格真的分得出來，一支 10 秒片約 3 美元、等 10 到 30 分鐘，適合片頭和社群動畫；真人或寫實場景做不了，交件前也一定要自己看一遍。',
    category: 'AI 工具',
    tags: ['Claude Code', 'lemo-opuscar', 'AI 影片', '動畫', '盲測', '成本試算', '授權'],
    publishDate: '2027-01-06',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'lemo-opuscar 要錢嗎？',
        a: '外掛本身免費，花的是 Claude 用量。我們做的 7 支 10 秒無聲短片，每支 2.18 到 3.59 美元，中位 2.61 美元，時間 10 到 30 分鐘。',
      },
      {
        q: '99 種風格真的分得出來嗎？',
        a: '大多分得出來。我們做的 10 種各猜 3 次全部命中；官方 99 張海報第一名命中 91 張，前三名全部命中。評審是 Claude 而且是選擇題，不等於真人的辨識率。',
      },
      {
        q: '用 lemo-opuscar 做的影片可以商用嗎？',
        a: '可以。授權檔寫明做出來的片子歸你，可商用、不用標註。但風格說明書本身是 CC BY-NC 4.0，不能商用；片中用到的第三方素材照各自條款。',
      },
      {
        q: '沒有顯示卡可以用嗎？',
        a: '可以。設環境變數 LEMO_ANGLE=swiftshader 就改用 CPU 繪圖，我們的 7 支片都是這樣算出來的，只是比較慢。',
      },
    ],
    featured: false,
  },
  {
    slug: 'papercraft-claude-code-pop-up-book-skill',
    title: '一段話做出能走進去逛的立體書網頁：papercraft 實測，一次約 12 分鐘、3.5 美元',
    metaDescription:
      '想把活動頁或作品集做成立體書？papercraft 讓 Claude Code 照一段話做出可以走進去逛的 3D 網頁，還能錄成 IG 短片。附對照表：哪些用途適合、各花多少錢和時間、哪兩種情況別用，以及可以直接貼上的指令。',
    excerpt:
      'papercraft 是免費開源的說明書，裝給 Claude Code 之後，打一段話就能做出可以走進去逛的立體書網頁，也能錄成直式短片。一個場景約 11–13 分鐘、3.1–3.7 美元，適合活動頁和作品集；對方的電腦沒有顯示卡可用，或想印出來摺，就別選它。',
    category: 'AI 工具',
    tags: ['papercraft', 'Claude Code', 'Skills', 'Three.js', '立體書', 'AI 網頁設計', 'AI 影片', '開源'],
    publishDate: '2027-01-08',
    updateDate: '2027-01-01',
    faqItems: [
      {
        q: 'papercraft 要付費嗎？',
        a: '不用，它是 MIT 授權的開源工具。要花錢的是 AI 助手，我做一個場景約 3.1 到 3.7 美元，這是按 API 用量計價算的。',
      },
      {
        q: '一定要用 Claude Code 嗎？',
        a: '不一定。官方說明列了 Claude Code、Codex、Cursor、Gemini CLI 和 OpenCode，我只測過 Claude Code。',
      },
      {
        q: '網路上說一段話能做出 370 張紙卡，是真的嗎？',
        a: '做得到這個量級，但張數不固定。我用同一段話做 3 次，畫面裡立著的紙卡是 242、329、503 張。',
      },
      {
        q: '需要另外接生圖的 AI 嗎？',
        a: '不用。我做的夜市和首頁都沒有接生圖服務，紙卡上的圖案是程式畫的。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-mcp-casper-sound-effects-game',
    title: '小遊戲缺音效，叫 Claude Code 自己去找：3 個平均 34 秒配好，放進遊戲前多跑一行',
    metaDescription:
      '小遊戲缺音效，可以讓 Claude Code 到免費音效站自己搜尋、挑選、下載。重跑 8 次：3 個音效平均 34 秒配好、選擇穩定，但音量忽大忽小、有一支慢半拍。附接法、授權重點和一行修整指令。',
    excerpt:
      '做小遊戲缺音效，可以叫 Claude Code 到免費音效站自己搜尋、挑選、下載，3 個音效平均 34 秒配好，重跑也很穩定。適合只缺幾個現成音效的人；但 AI 聽不到聲音，挑到的檔案忽大忽小、有一支慢半拍，放進遊戲前要多跑一行文中附的修整指令。',
    category: 'AI 工具',
    tags: ['MCP', 'Claude Code', '遊戲音效', '音效站', 'Node.js', 'ffmpeg', '遊戲開發'],
    publishDate: '2027-01-10',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '這個 MCP server 會不會違反音效站的授權？',
        a: '設計上索引不存磁碟、一次只下載一支、沒有批次下載。單支音效放進自己的遊戲是授權頁允許的用法；整庫鏡像或拿去訓練模型則不行。',
      },
      {
        q: '每次請 AI 配音效，結果會一樣嗎？',
        a: '描述夠具體就會。5 次重跑裡，得分和失敗都選同一支；條件較寬的跳躍則在兩支之間變動。',
      },
      {
        q: 'AI 挑的音效可以直接用嗎？',
        a: '建議先檢查波形。AI 聽不到聲音，文中就有一支開頭空白 157 毫秒、同組音量落差 6.4 dB，用附上的 sfx_check.py 可以一次修好。',
      },
      {
        q: '找不到合適的音效時會怎樣？',
        a: '3 次測試都有講明沒找到：兩次直接從缺並建議放寬秒數，一次放了替代品並標明不合適。',
      },
      {
        q: '一定要用 Claude Code 嗎？',
        a: '不用。它是標準的 stdio MCP server，支援 MCP 的客戶端都能接，文中只實測了 Claude Code。',
      },
    ],
    featured: false,
  },

  {
    slug: 'ai-scaled-content-gsc-check',
    title: '用 AI 大量寫文章會被 Google 處罰嗎？我們發了 116 篇：沒有被罰，但一個月內沒人搜得到',
    metaDescription:
      '用 AI 大量產文會被 Google 處罰嗎？我們查自己的 170 篇：放量發的 116 篇沒有收到處罰，但發布後 28 天全部零曝光，舊文章也一起掉。附四個步驟，用 Search Console 檢查自己的網站，不用寫程式。',
    excerpt:
      '用 AI 大量寫文章，Google 會處罰嗎？我們拿自己的網站查：放量發的 116 篇沒有收到任何處罰，但發布後 28 天全部沒在搜尋結果出現過，舊文章的曝光也一起掉。結論是衝篇數換不到流量，文末附四個步驟，不用寫程式就能檢查自己的網站。',
    category: '工作流',
    tags: ['Google Search Console', 'SEO', 'scaled content abuse', 'AI 寫作', '網頁索引', '部落格經營'],
    publishDate: '2027-01-14',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '用 AI 寫文章會違反 Google 規範嗎？',
        a: '用 AI 本身不違規。Google 2023-02-08 的說明寫明適當使用 AI 不違反指南。違規的是大量產生頁面、主要目的是操縱排名，而且對使用者沒有價值，不管由誰寫。',
      },
      {
        q: '大量發文後沒有曝光，就是被 Google 處罰嗎？',
        a: '不能直接這樣說。我們的站 10、11 月有 116 篇在發布後 28 天零曝光，但人工判決處罰頁顯示未偵測到任何問題。有沒有人工處分要看那一頁，演算法的判斷 Google 不公開。',
      },
      {
        q: 'Search Console 顯示「已找到－目前尚未建立索引」是什麼意思？',
        a: 'Google 知道這個網址，但還沒去爬，通常是預期爬取會讓網站負載過高而改期。它不是懲罰標籤。先確認頁面回 200、在 sitemap 裡、沒有 noindex，再檢查發文量與內容。',
      },
      {
        q: '怎麼判斷新文章有沒有拿到搜尋曝光？',
        a: '替每篇開同樣長的觀察期，例如發布後 28 天，算有曝光的篇數占發布篇數的比例，再跟放量前的月份比。直接比累計曝光對新文章不公平。',
      },
    ],
    featured: false,
  },
  {
    slug: 'last-boring-slide-claude-cinematic-deck-remake',
    title: 'Claude 做簡報選 PPTX 還是會動的網頁？別人要改字用 PPTX，自己上台講用範本',
    metaDescription:
      '請 Claude 做簡報，該選 PPTX 還是會動的網頁？同一份 10 頁提案各做 3 次：別人要改字選 PPTX，但要先修中文字型；自己上台講就套網頁範本，平均 1 分 43 秒。附選擇表、動態範本和字型修正程式。',
    excerpt:
      '請 Claude 做簡報，別人要自己改字就選 PPTX，自己上台講或傳連結就選會動的網頁。我們把同一份 10 頁提案做了 9 份來比：套範本最快、問題最少，平均 1 分 43 秒；PPTX 有 2 份打開後中文變成新細明體，交出去前要先檢查。範本和修正程式都能下載。',
    category: 'AI 工具',
    tags: ['Claude', 'AI 簡報', 'PPTX', 'HTML 簡報', 'python-pptx', 'Web Animations API', '實測'],
    publishDate: '2027-01-12',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: 'Claude 可以做能編輯的 PowerPoint 嗎？',
        a: '可以。我們用 python-pptx 做了 3 份 10 頁 PPTX，文字都是可以直接改的文字框，圖表是原生圖表，平均 2 分 44 秒、0.74 美元。交出去前要用 PowerPoint 開一次，因為 3 份裡有 2 份的中文字型跑掉。',
      },
      {
        q: '為什麼 python-pptx 做的簡報，中文變成新細明體？',
        a: 'python-pptx 內建的佈景主題把繁體中文（script="Hant"）指定為新細明體。把主題裡這個設定改成 Microsoft JhengHei 就會恢復，文中附修正程式。用 LibreOffice 檢查看不出這個問題。',
      },
      {
        q: 'PPTX 和 HTML 簡報該選哪個？',
        a: '別人要接手改字就選 PPTX。自己上台講、想要動畫或傳連結，選 HTML。如果常做同一種簡報，先做好 HTML 範本再讓 Claude 換內容，我們的測試平均 1 分 43 秒一份。',
      },
      {
        q: '不會寫程式可以用這份動態簡報範本嗎？',
        a: '可以。用文字編輯器打開範本，只改開頭那段 JSON 的文字，存檔後重新整理瀏覽器。也可以把範本和內容交給 Claude，請它只改 JSON。',
      },
      {
        q: 'HTML 簡報可以印成 PDF 嗎？',
        a: '可以。範本設定了列印樣式，一頁投影片印成一張。我們測的 6 份 HTML 簡報，列印成 PDF 都是 10 頁。',
      },
    ],
    featured: false,
  },
  {
    slug: 'cinetic-studio-claude-code-product-film-test',
    title: '用 Claude Code 做產品影片，要裝 Cinetic 嗎？只做一兩支不用，要配樂或常改再裝',
    metaDescription:
      '用 Claude Code 做 30 秒產品影片，要不要裝 Cinetic？做了 12 支來比：需求寫清楚時成品看不出差別，不裝一支 1.24 美元，裝了 2.73 美元，但聲音和重新輸出的速度比較好。附需求範本和中文字幕檢查程式。',
    excerpt:
      'Cinetic 是讓 Claude Code 寫程式做影片的免費外掛。我們用同一個產品做了 12 支 30 秒影片：需求寫清楚時，成品看不出誰裝了外掛，只做一兩支不用裝；要配樂音效、之後會一直改字重做，才值得每支多花約 1.5 美元。',
    category: 'AI 工具',
    tags: ['Cinetic', 'Claude Code', 'Agent Skills', 'HyperFrames', '產品影片', '動態設計', '程式化影片', 'FFmpeg', '開源工具'],
    publishDate: '2027-01-20',
    updateDate: '2026-12-26',
    faqItems: [
      {
        q: 'Cinetic Studio 是什麼？',
        a: '給 Claude Code 這類 coding agent 用的動態設計 skill，MIT 授權。你給需求，agent 寫程式畫出每一格、配上聲音，交出影片和可以再改的原始碼。它不會生成 AI 影像。',
      },
      {
        q: '做一支 30 秒影片要花多少錢？',
        a: '用 Claude Opus 5.5 實測，以 API 牌價算，Cinetic 完整需求平均 US$2.73，HyperFrames 平均 US$3.04，不裝 skill 平均 US$1.24。每組只做 3 支，用訂閱方案不會另外收這筆錢。',
      },
      {
        q: '沒有顯示卡可以用 Cinetic 嗎？',
        a: '可以。我們全程只用 CPU（i9-13900KF，最多 8 個執行緒），30 秒、30fps 的影片重新算圖要 48 到 93 秒，尖峰記憶體 6.1 到 7.8 GB。',
      },
      {
        q: 'Cinetic 做中文影片有什麼問題？',
        a: '3.0.0 用空格切字，中文整句會被算成 1 個字，字幕停太短不會提醒，逐詞動畫的 Phrase 也會報錯。文中附字幕停留檢查腳本，逐詞動畫可以在分組處插入 hair space 解決。',
      },
    ],
    featured: false,
  },
  {
    slug: 'single-image-2d-rig-see-through-webgl',
    title: '一張圖能做成會動的網頁吉祥物嗎？可以，AI 幫你做一半，剩下的要自己補',
    metaDescription:
      '手上只有一張角色圖，怎麼做成會眨眼、揮手、轉頭的網頁吉祥物？用免費的 AI 拆圖層再加骨架，24 個部件有 13 個直接可用，其餘要修補。附互動頁、原始檔、五個步驟，以及要不要買 Spine 的判斷。',
    excerpt:
      '手上只有一張角色圖，也能做成會呼吸、揮手、轉頭的網頁吉祥物。我們用免費的 AI 拆圖層再加骨架，24 個部件有 13 個直接可用，其餘要修或自己補。單一角色、動作不多很適合；角色很多或要當遊戲主角，還是買專業軟體、請動畫師。附互動頁和原始檔。',
    category: 'AI 工具',
    tags: ['2D 骨架動畫', 'Spine', 'See-through', 'Live2D', 'DragonBones', 'WebGL', 'FLUX.2 klein', 'RTX 4070', '開源工具'],
    publishDate: '2027-02-01',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '一張圖可以直接做成 2D 骨架動畫嗎？',
        a: '可以，但不是全自動。我們的角色拆成 24 個部件，AI 直接做好 13 個，7 個要修，4 個靠程式補。挑手勢、劃袖口與圍巾的範圍、決定圖層前後，還是要人來判斷。',
      },
      {
        q: 'Spine 可以免費放在網站上嗎？',
        a: '不行。把 Spine 的播放程式放進網站，要先有有效的 Spine 編輯器授權，試用版不算。2026 年 12 月 26 日看到的專業版售價是 379 美元。有授權的人放上網後，訪客不用另外買。',
      },
      {
        q: '2D 骨架動畫的檔案會很大嗎？',
        a: '不一定。我們這個角色約 350 KB，連背景一起約 580 KB，其中角色貼圖占 311 KB。檔案大小主要看貼圖解析度和替換圖的張數，骨架資料只有 23 KB。',
      },
      {
        q: '不用 Spine，有哪些免費的 2D 骨架動畫工具？',
        a: 'DragonBones 的播放程式是 MIT 授權，格式接近 Spine，但功能很久沒有大更新。Inochi2D 是 BSD-2 授權，偏向 VTuber。工程師也可以用 PixiJS 或 WebGL 自己寫，適合單一角色、動作不多的網站。',
      },
      {
        q: '做這個需要什麼顯示卡？',
        a: '我們用 RTX 4070（12 GB）在自己的電腦跑完。拆圖一次約 6 分鐘，畫一張手勢約 5 到 13 秒。只想用我們拆好的圖層重建骨架，不需要顯示卡。',
      },
    ],
    featured: false,
  },
  {
    slug: 'openpilot-1-0-simulator-test-wsl2',
    title: 'openpilot 1.0 能放心讓它開嗎？模擬器實測：看不清楚時它不一定提醒，眼睛不能離開路面',
    metaDescription:
      'openpilot 1.0 是開源的駕駛輔助軟體，不是自動駕駛。模擬器開 30 次：白天、濃霧、逆光守得住車道，大雨會停在路中間，沒開車燈的夜路 5 次全開出路面、2 次沒有警告。附台灣加裝前該問誰。',
    excerpt:
      'openpilot 是可以自己裝到車上的開源駕駛輔助軟體，駕駛要全程看路並負責。我們用模擬器開了 30 次：白天、濃霧、逆光守得住車道，沒開車燈的夜路 5 次全開出路面，其中 2 次完全沒有警告。想了解可以先玩模擬器，想裝上車要先問監理站、保險公司和原廠。',
    category: 'AI 工具',
    tags: ['openpilot', 'comma.ai', '自動駕駛', '輔助駕駛', 'Level 2', '模擬器', 'WSL2', 'RTX 4070', '開源工具'],
    publishDate: '2027-01-30',
    updateDate: '2026-12-26',
    faqItems: [
      {
        q: 'openpilot 是自動駕駛嗎？',
        a: '不是。官方把它歸在 Level 2 駕駛輔助，會幫忙控制方向盤、油門和煞車，但駕駛要全程看路、隨時能接手，責任也在駕駛身上。',
      },
      {
        q: 'openpilot 在台灣可以裝嗎？',
        a: '到 2026 年 12 月為止，我們沒有找到主管機關對自行加裝 openpilot 的正式說法，不能說合法，也不能說一定違法。裝之前先問監理站要不要檢驗、保險公司理不理賠、原廠保固會不會失效。',
      },
      {
        q: '沒有車可以試 openpilot 嗎？',
        a: '可以，用它附的模擬器。我們在 Windows 11 的 WSL2 跑起來，但需要 NVIDIA 這類獨立顯示卡，只用 CPU 時會在 5 秒內要求駕駛接管。模擬器套件從 0.11.2 版起要自己另外裝。',
      },
      {
        q: 'openpilot 看不清楚時會警告嗎？',
        a: '不一定。我們的模擬測試裡，沒開車燈的夜間五次都開出路面，三次有跳出轉彎超過極限的接手警告，兩次完全沒有。全黑畫面五次都沒有警告。這是模擬器結果，不等於真車表現。',
      },
    ],
    featured: false,
  },
  {
    slug: 'argus-windows-task-manager-slow-pc-test',
    title: '電腦突然變卡是誰害的？Argus、工作管理員、Process Explorer 實測 18 次抓兇手',
    metaDescription:
      '電腦卡一下又好了，怎麼查是哪個程式？我們製造 18 次卡頓，比較開源的 Argus、Windows 內建工作管理員與 Process Explorer。卡 10 秒以上，Argus 事後 12 次全查到。附症狀對照頁。',
    excerpt:
      'Argus 是 2026 年 10 月出現的免費開源 Windows 工作管理員，會記錄過去 30 天誰最吃電腦，卡頓結束後還能回頭查。我們製造 18 次卡頓來測：卡 10 秒以上的 12 次全查得到，縮到背景只用 1.1% 的一個核心——常常「莫名卡一下」的人值得裝，正在卡的時候用內建的就夠。',
    category: 'AI 工具',
    tags: ['Argus', '工作管理員', 'Process Explorer', 'Windows 11', '電腦變慢', 'MCP', 'Claude', '開源工具'],
    publishDate: '2027-01-18',
    updateDate: '2026-12-26',
    faqItems: [
      {
        q: '電腦卡一下又好了，怎麼查是哪個程式？',
        a: '要事先開著會記錄的工具。Argus 縮在背景會持續記錄，卡完再打開「歷程記錄」，點那個時間的曲線，下面就列出當時最忙的程式。我們實測卡 10 秒以上的 12 次全部查得到，只卡 3 秒的 6 次查到 3 次。',
      },
      {
        q: 'Argus 免費嗎？可以在公司用嗎？',
        a: '免費，授權是 AGPL-3.0，自己用和公司內部使用都不用付費。如果要把它的程式碼改成自己的產品給別人用，就要照授權公開原始碼。',
      },
      {
        q: 'Argus 一直開著會拖慢電腦嗎？',
        a: '我們在 i9-13900KF 上量，縮到最小時只用一個核心的 1.1%、71 MB 記憶體。同一時間縮小的內建工作管理員用了 42% 的一個核心，所以工作管理員看完建議直接關掉。',
      },
      {
        q: 'Argus 會抓到記憶體外洩嗎？',
        a: '不會主動提醒。它的洩漏標記只看控制代碼、子程式累積和殘留程式，不看記憶體。要抓記憶體外洩，用 Process Explorer 看 Private Bytes 有沒有一直變大。',
      },
      {
        q: '要用 Argus 取代內建的工作管理員嗎？',
        a: '不用。兩個可以同時存在。取代功能要另外安裝高權限的服務，官方文件也寫明卡巴斯基和 Malwarebytes 可能把它報成可疑。',
      },
    ],
    featured: false,
  },
  {
    slug: 'nvidia-parakeet-vs-whisper-chinese-broadcast',
    title: '中文錄音轉文字該用哪個免費工具？選 Whisper turbo，NVIDIA Parakeet 聽不懂中文',
    metaDescription:
      '想在自己電腦把中文錄音轉成文字，選 Whisper turbo 還是 NVIDIA Parakeet？同一段音檔實測：Whisper turbo 中文錯 3.9%，Parakeet 不懂中文，只適合大量英文。另外測了 NVIDIA Broadcast 去雜音值不值得裝。',
    excerpt:
      '想在自己電腦把中文錄音變成文字，用免費的 Whisper turbo 就好，實測中文錯 3.9%。NVIDIA 的 Parakeet 只懂 25 種歐洲語言，丟中文進去會變成一串像拼音的字母，只適合大量英文。錄音有雜音可以裝 NVIDIA Broadcast，聽起來會舒服，但逐字稿不會更準。',
    category: 'AI 工具',
    tags: ['NVIDIA', 'Parakeet', 'Whisper', '語音辨識', '逐字稿', 'NVIDIA Broadcast', 'MCP', 'RTX 4070'],
    publishDate: '2027-01-16',
    faqItems: [
      {
        q: 'Parakeet 有中文版嗎？',
        a: 'Hugging Face 上開放下載的 Parakeet 沒有中文版，最新多語版 v3 只支援 25 種歐洲語言。NVIDIA Riva／NIM 目錄有簡體中文的 parakeet-ctc-0.6b-zh-cn，要走 NVIDIA 的推論服務，這篇沒測。',
      },
      {
        q: '中文逐字稿用 Whisper turbo 還是 large-v3？',
        a: '實測兩者在純中文都是 3.9% 字錯誤率，turbo 快 3.7 倍、顯存少一半，選 turbo。中英混雜 large-v3 準一點（8.0% 對 10.2%），在意專有名詞可以用 large-v3。',
      },
      {
        q: 'Parakeet 長音檔為什麼這麼慢？',
        a: '5.6 分鐘整段直接丟，顯存漲到約 9 GB、要 141 秒。先用 Silero VAD 切成短段再轉，只要 6.23 秒。',
      },
      {
        q: '沒有 webcam 能用 NVIDIA Broadcast 嗎？',
        a: '可以。麥克風去雜音、去回音和喇叭去雜音不需要鏡頭；鏡頭特效要接上實體 webcam 才能開。',
      },
      {
        q: 'Broadcast 去雜音會讓 Whisper 更準嗎？',
        a: '這次測的噪音下不會，加噪音版和去雜音版 Whisper turbo 錯誤率都是 1.2%。去雜音主要改善聽感。',
      },
    ],
    featured: false,
  },
  {
    slug: 'anarlog-chinese-meeting-notes-test',
    title: '會議錄音不能上傳，逐字稿和摘要怎麼做？anarlog 中文實測：有顯卡可以用，沒有先別裝',
    metaDescription:
      '會議錄音不能傳上網，可以用免費開源的 anarlog 在自己電腦轉逐字稿、寫摘要。Windows 中英夾雜實測：有 NVIDIA 顯卡，93 秒會議 10 秒轉完；沒有顯卡，一小時要等 3 小時以上。附設定步驟和長會議漏結論的修法。',
    excerpt:
      'anarlog 是免費開源的會議筆記軟體，錄音、逐字稿、摘要都留在自己電腦，適合不能上傳錄音的會議。中英夾雜實測：Windows 有 NVIDIA 顯卡、多接一支小程式就能用；沒有顯卡，一小時的會議要等 3 小時以上，先別裝。會議一長，摘要還會漏掉開頭，要先調設定。',
    category: 'AI 工具',
    tags: ['anarlog', '會議記錄', '語音轉文字', 'Whisper', 'Ollama', '本機 AI', '實測'],
    publishDate: '2027-01-22',
    faqItems: [
      {
        q: 'anarlog 免費嗎？',
        a: '本機功能免費，程式碼是 MIT 授權。雲端轉錄、排程自動錄音、自訂範本要付費，Pro 方案每月 14 美元。不訂也能錄音、本機轉錄、寫摘要。',
      },
      {
        q: 'anarlog 支援中文嗎？',
        a: '支援。介面有簡體中文，轉錄和摘要都能設中文。內建小模型的中英夾雜準確度不夠，這次錯誤率是 29%；改用顯卡跑 large-v3-turbo 是 8.8%。',
      },
      {
        q: 'anarlog 沒有網路可以用嗎？',
        a: '模型下載好之後可以。這次的轉錄和摘要都在本機跑，沒有用到雲端帳號。',
      },
      {
        q: 'anarlog 用 Ollama 寫摘要，為什麼變成英文？',
        a: '先檢查會議長度。超過 Ollama 的上下文，中文指示會被一起截掉，我們 6 次被截斷的摘要全部變成英文。把上下文調大，再重新產生一次。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-best-practice-ab-test',
    title: '怎麼讓 Claude Code 少做錯又省錢？先把規則寫下來，規劃和複查多花錢也沒全對',
    metaDescription:
      'Claude Code 的最佳實踐哪些值得照做？挑 9 條反覆實測：把專案規則寫下來，6 次全對、費用只多 4%；先規劃、開 subagents、找第二個 Claude 複查，費用 1.4 到 3.5 倍，沒有一次全對。附先提問的提示詞和五個步驟。',
    excerpt:
      '網路上的 Claude Code 建議很多，哪些真的有用？我們從 claude-code-best-practice 挑 9 條反覆實測：把 AI 猜不到的規則寫進專案，6 次全對，費用只多 4%；先規劃、開多個分身、找第二個 Claude 複查，費用 1.4 到 3.5 倍，沒有一次全對。文中附可以照抄的提示詞。',
    category: 'AI 工具',
    tags: ['Claude Code', '最佳實踐', 'plan mode', 'subagents', 'CLAUDE.md', 'A/B 測試', '實測'],
    publishDate: '2027-01-24',
    faqItems: [
      {
        q: 'Claude Code 每次都要先進 plan mode 嗎？',
        a: '小任務不用。我們在十幾個檔案的專案上測，先進 plan mode 平均通過 22.0 項，直接做是 21.8 項，費用是 1.40 倍。跨很多模組的大型改動這次沒有測。',
      },
      {
        q: '叫 Claude Code 用 subagents，答案會比較好嗎？',
        a: '這次只好一點，但很貴：平均 22.7 項對 21.8 項，費用 3.49 倍、時間 3.7 倍。官方文件也寫明，把同一件事交給 subagent 不會讓答案更好，它適合平行工作、隔開冗長輸出和獨立複查。',
      },
      {
        q: 'CLAUDE.md 應該寫什麼？',
        a: '寫 Claude 讀程式碼也看不出來的事，例如時區、捨入方式、事件命名規則和測試指令。我們寫明測試指令後，跑測試從平均 3.5 個指令降到 1.1 個，費用少 39%。',
      },
      {
        q: '怎麼找出自己沒寫清楚的需求？',
        a: '動手前先請 Claude 不要改檔案，把沒交代的地方列成問題並附上預設值。我們測了 22 次，每次都列出時區問題。要把預設值看完再同意，Haiku 6 次的預設都選了 UTC。',
      },
    ],
    featured: false,
  },
  {
    slug: 'rusty-teams-unofficial-teams-client-review',
    title: '嫌 Teams 太重，能換成 rusty-teams 嗎？公司帳號先問 IT，想看看先用示範模式',
    metaDescription:
      'rusty-teams 是免費開源的非官方 Teams 程式。讀完原始碼並實際執行：硬碟省約一半，沒找到追蹤套件，但聊天快取沒有加密，公司的禁止複製限制可能失效。附不用登入的試法和該問 IT 的五件事。',
    excerpt:
      'rusty-teams 是免費開源的非官方 Teams 程式，硬碟空間大約是官方版的一半。我們讀完原始碼、實際跑過：沒找到追蹤使用者的套件，但聊天紀錄存在電腦裡沒有加密，公司的禁止複製限制也可能失效。公司帳號先問過 IT，只是好奇就用不必登入的示範模式。',
    category: 'AI 工具',
    tags: ['rusty-teams', 'Microsoft Teams', 'Rust', '開源工具', '資訊安全', '權杖', 'MCP', 'Windows 11'],
    publishDate: '2027-01-28',
    updateDate: '2026-12-26',
    faqItems: [
      {
        q: 'rusty-teams 是微軟官方的嗎？',
        a: '不是。它是社群開發的開源專案，MIT 授權，README 寫明與微軟無關。它使用 Teams 網頁版的服務，微軟改動時功能可能會壞。',
      },
      {
        q: 'rusty-teams 會拿到我的密碼嗎？',
        a: '照它的設計，密碼是在微軟的登入頁輸入，程式拿的是登入後的權杖。不過權杖可以代表你讀寫聊天、檔案和行事曆，所以一樣要小心保管這台電腦。',
      },
      {
        q: 'rusty-teams 可以用公司帳號登入嗎？',
        a: '技術上不需要公司先註冊應用程式，但能登入不代表公司允許。有人回報公司的禁止複製限制在它裡面沒有生效，建議先取得 IT 同意。',
      },
      {
        q: 'rusty-teams 比官方 Teams 省記憶體嗎？',
        a: '我們只量到登入前：登入畫面 86 MB、示範模式 122 MB。登入後它會多開一個隱藏的 Teams 網頁，我們沒有登入，所以不能說它比官方版省多少。',
      },
      {
        q: '不登入可以先試 rusty-teams 嗎？',
        a: '可以。用 --demo 參數啟動，會載入假的聊天資料，不會啟動登入流程。',
      },
    ],
    featured: false,
  },
  {
    slug: 'cloudflare-free-tier-full-stack-app',
    title: '小工具想免費放上網，Cloudflare 免費方案夠用嗎？個人工具夠，通知信會最先用完',
    metaDescription:
      '想把小工具放上網又不想付主機費？用 Cloudflare 免費方案做出有網頁、後端、資料庫和圖片上傳的服務，附完整程式，並算出哪個額度最先用完、什麼情況該付費。',
    excerpt:
      '個人工具、作品集和活動頁，用 Cloudflare 免費方案就能上線；已經有客人在用的服務，先付每月 5 美元。我們用它做了一面能留言、能傳圖的「許願牆」，附完整程式，在自己的電腦就能跑。最先用完的是通知信，一天 100 封；資料庫記得加索引，不然首頁打開 250 次就用掉一天的讀取額度。',
    category: '工程實作',
    tags: ['Cloudflare', 'Cloudflare Workers', 'Cloudflare D1', 'Cloudflare R2', 'Turnstile', '免費額度', 'wrangler', '實測'],
    publishDate: '2027-02-05',
    faqItems: [
      {
        q: 'Cloudflare 免費方案超過額度會被收費嗎？',
        a: 'Workers、D1、KV 的免費方案用完會回錯誤，不會收費，每天台灣早上 8 點重置。R2 不同，開通時要走結帳流程，超過免費額度會開始收費。',
      },
      {
        q: '新專案要用 Cloudflare Pages 還是 Workers？',
        a: '用 Workers。官方文件建議新的靜態網站和全端專案從 Workers 開始，網頁檔案的請求一樣免費且不限次數。Pages 仍可繼續使用。',
      },
      {
        q: 'D1 為什麼讀 20 筆資料會算成 20,000 列？',
        a: 'D1 算的是掃過幾列。一萬列的表沒有索引時，要整張掃過再排序，我們量到 20,000 列；在排序欄位加索引後只算 20 列。',
      },
      {
        q: '沒有 Cloudflare 帳號可以先試嗎？',
        a: '可以。wrangler 會在本機模擬 D1、R2、佇列和限流，Turnstile 也有官方公開的測試金鑰。部署到正式環境時才需要帳號。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ltx-2-5-gguf-rtx-4070-comfyui-test',
    title: '12GB 顯卡能自己生有聲影片嗎？LTX-2.5 主角比 Wan2.2 清楚，但 64GB 記憶體會被吃到見底',
    metaDescription:
      'RTX 4070 12GB 用 LTX-2.5 生 5 秒有聲影片，花 199 秒。和 Wan2.2 5B 比畫面、速度和記憶體，告訴你該選哪個，附 ComfyUI 流程檔、防當機腳本、聲音放大和授權重點。',
    excerpt:
      'LTX-2.5 是 Lightricks 公開的影片模型，畫面和聲音一起生成，12 GB 的 RTX 4070 跑 5 秒影片花 199 秒。要主角清楚就選它；要邊跑邊工作，或一次排很多支，選 Wan2.2 5B。LTX 很吃電腦記憶體，64 GB 最低只剩 2.7 GB，3 次有 2 次被自動停掉，開跑前要先清出空間。',
    category: 'AI 工具',
    tags: ['LTX-2.5', 'ComfyUI', 'GGUF', 'RTX 4070', 'Wan2.2', 'AI 影片', '本機部署', '實測'],
    publishDate: '2027-02-07',
    faqItems: [
      {
        q: 'LTX-2.5 用 12 GB 顯卡跑得動嗎？',
        a: '可以。RTX 4070 12 GB 用 UD-Q4_K_XL GGUF，1024×576、5 秒的有聲影片花 199 秒。要注意的是 RAM，64 GB 的電腦最低只剩 2.7 GB 可用。',
      },
      {
        q: 'LTX-2.5 和 Wan2.2 5B 要選哪個？',
        a: '要主角清楚、有聲音，選 LTX-2.5。RAM 不夠、要邊跑邊工作或一次排很多支，選 Wan2.2 5B，它跑的時候還剩 22 GB 可用 RAM。',
      },
      {
        q: 'LTX-2.5 可以免費商用嗎？',
        a: '年營收未滿 1,000 萬美元可以，關係企業的營收要合併計算。公開內容要標明是機器生成，也不能拿來做和 Lightricks 直接競爭的產品。',
      },
      {
        q: 'LTX-2.5 生成的聲音很小聲怎麼辦？',
        a: '用 ffmpeg 的 volume 濾鏡放大。這次原始檔平均 −56.1 dB，放大 30 dB 後是 −26.1 dB，最大值 −5.8 dB，沒有爆音。',
      },
      {
        q: 'ComfyUI 吃光記憶體，怎麼避免電腦當機？',
        a: '用 Windows Job Object 限制整組程式的記憶體，再用看門狗盯可用 RAM，低於 4 GB 持續 30 秒就停掉。文章附了可以直接用的 safe_run.py。',
      },
    ],
    featured: false,
  },
  {
    slug: 'openspec-spec-driven-development-test',
    title: '開完會規則各說各話？用 OpenSpec 先寫規格再請 AI 寫程式，時間要花在審提案',
    metaDescription:
      'OpenSpec 是免費開源的規格工具，先把會議結論寫成規格，審過才請 AI 寫程式。實測 3 輪，驗收都是 14/14；但檢查指令只看格式，兩個單位改同一條規則還會互相蓋掉。附流程、分工表和補強的檢查程式。',
    excerpt:
      '開完會每個人記得的規則都不一樣，可以用免費開源的 OpenSpec：先把會議結論寫成規格，大家審過才請 AI 寫程式。我們跑了 3 輪都通過驗收，AI 還會主動列出會議沒講清楚的事。要注意它的檢查只看格式，兩個單位改同一條規則時，後面的還會蓋掉前面的。',
    category: 'AI 工具',
    tags: ['OpenSpec', '規格驅動開發', 'Spec-Driven Development', 'Claude Code', '需求管理', '跨部門協作', 'CI', '實測'],
    publishDate: '2027-02-03',
    faqItems: [
      {
        q: 'OpenSpec 一定要搭配 AI 才能用嗎？',
        a: '不用。規格是一般的 Markdown 檔，可以手寫，validate 和 archive 也不需要 AI。不過兩個提案改同一條需求時，命令列歸檔會直接覆蓋，要先檢查重疊。',
      },
      {
        q: 'OpenSpec 可以用中文寫規格嗎？',
        a: '可以，內文、需求名稱、情境名稱都能用中文。Requirement、Scenario、SHALL、MUST、WHEN、THEN 要保留英文，檢查工具靠這些字判斷。',
      },
      {
        q: '已經在跑的舊專案怎麼開始用 OpenSpec？',
        a: '先替接下來要改的那一塊寫現況規格，不用一次補齊整個系統。之後每次變更都走提案，規格會跟著長大。',
      },
      {
        q: 'openspec validate 通過就代表規格沒問題嗎？',
        a: '不代表，它只檢查格式。我們放進去的 6 種內容錯誤它全部放行，數字、矛盾和是否符合程式，要靠人或 AI 審查，再加上測試。',
      },
    ],
    featured: false,
  },
  {
    slug: 'longcat-video-avatar-1-6-rtx-4070-latentsync-test',
    title: '一張照片能變成說話影片嗎？12GB 顯卡用 LongCat 做得到，已經有本人影片就用 LatentSync 1.5',
    metaDescription:
      '手上只有一張照片，想做會說話的影片？RTX 4070 12GB 實測 LongCat-Video-Avatar 1.6 和 LatentSync 1.5／1.6，告訴你該選哪個、解析度怎麼設、要等多久，附 ComfyUI 步驟。',
    excerpt:
      'LongCat-Video-Avatar 1.6 是美團開源的模型，用一張照片加一段語音做出說話影片，眼睛、頭和肩膀都會動。12 GB 的 RTX 4070 跑 8.6 秒中文約 5 分鐘，解析度先用 384×512。已經有本人講話的影片，只想改台詞，用 LatentSync 1.5 比較快，畫質也保留。',
    category: 'AI 工具',
    tags: ['LongCat-Video-Avatar', 'LatentSync', 'ComfyUI', '數位分身', 'RTX 4070', '12GB 顯存', 'AI 影片', '實測'],
    publishDate: '2027-02-09',
    faqItems: [
      {
        q: 'LongCat-Video-Avatar 1.6 在 12GB 顯卡跑得動嗎？',
        a: '跑得動。RTX 4070 12GB 用 int8 量化版、384×512，8.6 秒的影片花 313 秒。512×768 會在第 2 段爆顯存。',
      },
      {
        q: 'LongCat 和 LatentSync 差在哪？',
        a: 'LongCat 從一張照片重新生成整個畫面，眼睛、頭、肩膀都會動。LatentSync 是在既有影片上只改嘴巴，其他部位不變，所以適合已經有本人講話影片的情況。',
      },
      {
        q: 'LatentSync 1.6 為什麼在 12GB 顯卡特別慢？',
        a: '官方寫的最低推論顯存是 18GB。在 12GB 卡上會溢出到共享記憶體，我們跑 9 秒左右的影片，推論花了約 42 分鐘；1.5 版只要 127 秒。',
      },
      {
        q: 'LongCat-Video-Avatar 1.6 可以商用嗎？',
        a: '可以，模型權重和官方程式都是 MIT 授權，但不包含美團的商標和專利權。ComfyUI 節點是 GPL-3.0。使用真人的照片或聲音，還要另外取得本人同意。',
      },
    ],
    featured: false,
  },
  {
    slug: 'memhub-windows-shared-memory-claude-codex',
    title: 'Codex 決定好的事，怎麼讓 Claude Code 也知道？Windows 用這支小程式，Mac 可以先試 MemHub',
    metaDescription:
      '在 Claude Code 和 Codex 之間切換，不想每次重講？MemHub 到 2026-12-30 還不支援 Windows，這篇附一支小程式讓兩邊互查對話，有完整步驟、實測和使用前要知道的代價。',
    excerpt:
      'MemHub 是騰訊開源的共用記憶工具，讓 Claude Code、Codex 等工具查同一份本機對話，但到 2026-12-30 還不支援 Windows。這篇附一支小程式，讓 Windows 上的 Claude Code 和 Codex 互查對話。用當初的詞提問找得到，換句話說會落空；客戶資料要隔離的人不要用。',
    category: 'AI 工具',
    tags: ['MemHub', 'Claude Code', 'Codex', 'Agent 記憶', 'SQLite', 'Windows'],
    publishDate: '2027-02-11',
    faqItems: [],
    featured: false,
  },
  {
    slug: 'openai-plugins-codex-presentation-test',
    title: '用 Codex 做 PowerPoint 該裝哪個外掛？用內建的就好，有重要數字再把思考強度調高',
    metaDescription:
      '用 Codex 做 PPT 不用另外裝外掛，內建的 presentations 版面就很乾淨。21 份實測：預設強度 12 份都照抄加錯的合計，調成 high 後 3 份都抓到。附選擇表、只存本機的提示詞和中文字型修正程式。',
    excerpt:
      '想用 Codex 做同事能接著改的 PowerPoint，用它內建的 presentations 就好，OpenAI 公開的 65 個外掛裡沒有專門做簡報的。我們做了 21 份來比：內建外掛讓版面變乾淨，但預設強度不會發現加錯的合計，有重要數字的簡報要把思考強度調成 high。',
    category: 'AI 工具',
    tags: ['Codex', 'OpenAI', 'PowerPoint', 'AI 簡報', 'Codex Plugin', 'Claude', 'pptx', '實測'],
    publishDate: '2027-01-26',
    faqItems: [
      {
        q: 'openai/plugins 裡有做簡報的外掛嗎？',
        a: '沒有專門做簡報的。build-web-data-visualization 附了一份簡報自動化說明，figma、canva、google-drive 也有各自平台的簡報 skill。專門做 PPT 的是 Codex 內建的 presentations。',
      },
      {
        q: 'Codex 做的 PPT 可以編輯嗎？',
        a: '可以。這次 15 份的文字、表格和折線圖都能改。要留意長條圖可能是手畫矩形，開啟 presentations 的 6 份都沒有這個問題。',
      },
      {
        q: '要不要另外付錢？',
        a: '這次用 ChatGPT Plus 方案內的 Codex 額度，沒有付 API 費用。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-caught-cloudflare-dns-lying',
    title: "Cloudflare 換 NS 後 1.1.1.1 還查到舊的？用 4 家 DNS resolver 對驗切換有沒有生效",
    excerpt: "網域 NS 從 Porkbun 切到 Cloudflare 後，dig @1.1.1.1 連續 30 分鐘回舊 NS，同一時間 8.8.8.8、9.9.9.9、208.67.222.222 三家都已回新 NS——切換其實早就生效，是 1.1.1.1 的快取還沒過期。文內附一次打 4 家 resolver 的 dig 迴圈與判讀規則，以及用 dig +trace、直接問權威 NS 確認的做法。",
    category: "AI 部署",
    tags: ["DNS", "Cloudflare", "1.1.1.1", "AI 協作", "Claude Code", "網域註冊", "SRE", "DevOps", "DNS 多解析器"],
    publishDate: "2026-05-21",
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: "我可以直接設 TTL 很短來避免這問題嗎？",
        a: "可以但有副作用。把 TTL 設成 60 秒，cache 失效快、切換驗證輕鬆，但 DNS 查詢量會暴漲、終端使用者的瀏覽延遲也會增加。建議只在「準備切換的前 24 小時」把 TTL 暫時降到 60-300 秒，切完再調回正常的 3600-86400。",
      },
      {
        q: "為什麼只有 1.1.1.1 回舊的？",
        a: "因為我在切換前後一直問它。第一次查的時候，它把舊的 NS 紀錄存了起來，這份紀錄要等 TTL 到期才會更新。其他三家我之前沒問過，第一次查就拿到新的。所以這不是哪一家特別差，是「誰手上剛好有舊答案」的問題。想提早清掉，可以用 Cloudflare 官方的 1.1.1.1 Purge Cache 頁面。",
      },
      {
        q: "如果四家 resolver 都不一致怎麼辦？",
        a: "那真的是有東西壞了。順序：（1）跑 dig +trace yanchen.app NS 看權威 NS 是什麼；（2）對著權威 NS 直接問 dig @<authoritative-ns> yanchen.app NS；（3）如果連權威 NS 都回奇怪結果，回 registrar 後台看 NS 設定有沒有打錯字。99% 是第一步就破案。",
      },
      {
        q: "這個經驗對非 DNS 場景有什麼啟發？",
        a: "「同一個事實，問多個來源交叉驗證」這件事在很多 infra debug 場景都成立。例子：API status 不一致 → 同時打 production / staging / 從不同地區的 server；SSL 憑證問題 → 同時用 curl / openssl s_client / 瀏覽器 / SSL Labs；GitHub Actions 跑很久 → 同時看 workflow log / API status / Twitter @githubstatus。AI 在「我懶得多查」這個地方贏很多次。",
      },
      {
        q: "那我以後就不用 1.1.1.1 了嗎？",
        a: "不用為了這件事換 resolver。日常瀏覽繼續用就好，做 DNS 切換的時候多問幾家。",
      },
      {
        q: "AI 怎麼知道要打多家？是它聰明還是它被訓練過？",
        a: "兩者都有，但更接近後者。Claude / GPT 這類 LLM 在訓練資料裡看過大量「DNS debug」的對話、文章、Stack Overflow 答案，「stale cache 就要多家對驗」這個 pattern 在資料裡反覆出現。所以它不是即時推理出來的 — 是「這類問題的標準操作」內化在裡面。但這已經夠用了，因為人類連這個標準操作都常常忘記。",
      },
    ],
    featured: false,
  },
  {
    slug: 'wallrally-squash-sprite-head-alignment',
    title: '像素角色動畫一直晃怎麼修？AI 整張重畫變大頭被退件，逐格對齊頭部讓 40 組動作 38 組穩在 1 像素內',
    metaDescription:
      '迴牆對決壁球遊戲的角色動畫頭部逐格亂跳，最多 20.42 像素。ComfyUI 照骨架重畫頭穩了但細節少 29%；改成不重畫、以頭髮重心逐格平移對齊，38/40 組壓到 1 像素內，附演算法與未解問題。',
    excerpt:
      '迴牆對決是我做的原創壁球網頁遊戲，四位像素角色動起來頭部逐格亂跳，最多 20.42 像素。ComfyUI 照骨架重畫頭穩了卻變大頭、細節少 29%，被退件——改成不重畫、只把手繪格子逐格對齊頭部，40 組動作 38 組壓到 1 像素內。',
    category: '工程實作',
    tags: ['像素動畫', 'Sprite Sheet', '遊戲開發', 'ComfyUI', 'ControlNet', 'Python', 'Claude Code', '迴牆對決'],
    publishDate: '2026-12-21',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: '像素角色動畫看起來在晃，要先量什麼？',
        a: '先量同一個動作、同一個朝向裡，每格頭部的水平位置。迴牆對決用頭髮像素最上方 8 列的 x 重心當頭部位置，最大值減最小值就是頭部全距；修正前最嚴重的一組是 20.42 原生像素，目標是 1 像素以內。',
      },
      {
        q: '用 ComfyUI ControlNet 照骨架重畫 sprite 為什麼不行？',
        a: '姿勢和頭的位置確實會被鎖住，跑步頭部擺動從 4.94 降到 0.94；但臉型比例、衣服細節和明暗都由模型重新決定。這次重畫後角色變成大頭 Q 版，每格不透明像素平均從 1410 掉到 998，萊姆綠滾邊和球拍網線都不見了。',
      },
      {
        q: '逐格對齊會不會把角色的手或球拍裁掉？',
        a: '對齊演算法只做水平平移，平移量夾在不裁切的範圍內。所有格子都放得下時頭會完全鎖住；放不下時取裁切最少的折衷。小白飛撲的背面、正面兩列兩手張開佔滿 88 像素格子，所以只從 27.71 降到 21.71。',
      },
      {
        q: 'left 朝向是 right 的鏡像，球拍跑到左手怎麼辦？',
        a: '由 right 列鏡像產生 left 列時，球拍留在 right 列原本的位置、上移 1 像素、畫在身體後面，看起來仍是右手持拍。手臂姿勢本身還是鏡像，真正換手要重畫，這次沒有做。',
      },
    ],
    featured: false,
  },
  {
    slug: 'voicestudio-no-gpu-dubbing-taigi-test',
    title: 'VoiceStudio 沒有顯卡能用嗎？只用 CPU 實測安裝、影片配音、長文和台語',
    metaDescription:
      'VoiceStudio v0.6.2 不用顯卡實測：約 19 分鐘裝好、占 6.5 GB，GGUF 版算 1 秒語音要 1.4 秒。複製聲音可用，影片配音要逐句校對，台語要輸入台羅。附安裝指引、授權提醒與試聽檔。',
    excerpt:
      'VoiceStudio 是能在自己電腦上複製聲音、幫影片配音的開源軟體，我關掉顯卡，只用 CPU 測了 v0.6.2。單句中文和複製聲音可以用；影片配音會有數字被聽錯，台語要改餵台羅，預設模型也不能商用。',
    category: 'AI 工具',
    tags: ['VoiceStudio', 'OmniVoice', 'AI 配音', '文字轉語音', '聲音複製', '台語', 'GGUF', '開源工具'],
    publishDate: '2026-12-24',
    faqItems: [
      {
        q: 'VoiceStudio 沒有獨立顯卡能用嗎？',
        a: '能用，但比較慢。在 i9-13900KF 上只用 CPU，預設引擎算 1 秒中文語音要 2.3 秒，GGUF Q4 版 8 步要 1.4 秒，兩者的機器回聽錯字率都是 2.3%。',
      },
      {
        q: 'VoiceStudio 安裝要多久、占多少空間？',
        a: 'v0.6.2 的 CPU 版加「快速」模型套件，這次從下載到裝好約 19 分鐘、占約 6.5 GB。Windows 官方文件建議留約 10 GB。',
      },
      {
        q: 'VoiceStudio 可以念台語嗎？',
        a: '可以試，要輸入台羅拼音。三句測試裡，直接輸入台語漢字的版本意思全部跑掉，輸入台羅的版本大意都在，細節仍有錯。',
      },
      {
        q: 'VoiceStudio 可以商用嗎？',
        a: '預設模型不行。程式授權是 AGPL-3.0，但預設的 OmniVoice 模型權重是 CC-BY-NC，只限非商業用途；接案前要換成允許商用的模型。',
      },
      {
        q: '設計聲音的描述為什麼有些條件沒套用？',
        a: '那一格是拿固定詞表比對。實測「低音調、四川話」用繁體輸入會漏掉，改成簡體就全部套用；沒有台灣口音，語氣只有耳語。',
      },
    ],
    featured: false,
  },
  {
    slug: 'chatgpt-color-grading-prompt-repaints-photo',
    title: '用 ChatGPT 調色其實會重畫照片：實測 SSIM 掉到 0.78，以及只拿顏色、不動人物的做法',
    metaDescription:
      'AI 調色會重畫照片，同一張人像 SSIM 掉到 0.78。但單純換色也會掉到 0.84。我們把 AI 的顏色抽出來套回原圖，人物一格不動，附免上傳工具與 .cube 下載。',
    excerpt:
      '我們把 AI 調色拆成「換顏色」和「重新畫」兩部分來量，發現不能只看 SSIM 下結論。最實用的做法是只拿 AI 的顏色，再套回原圖。附瀏覽器工具、.cube 下載、提示詞寫法和更正說明。',
    category: 'AI 工具',
    tags: ['ChatGPT', 'AI 修圖', '調色', '提示詞', 'LUT', 'SSIM', '攝影後製'],
    publishDate: '2026-11-26',
    updateDate: '2026-12-24',
    faqItems: [
      {
        q: '用 ChatGPT 調色，照片裡的人會變嗎？',
        a: '會有風險。生圖工具是把整張照片重新畫一次，我們的測試裡，頭髮邊緣、草地和天空都變了，即使提示詞寫了不要改變人物和物件。',
      },
      {
        q: '怎麼只拿 AI 的色調，不改到照片內容？',
        a: '把原圖和 AI 圖疊在一起，算出每種顏色變成什麼顏色，再套回原圖。我們的瀏覽器工具會自動完成，並可下載 JPG 和 .cube。',
      },
      {
        q: 'SSIM 變低就代表照片被重畫嗎？',
        a: '不一定。我們只換顏色、完全不移動像素，SSIM 也會掉到 0.84。要先扣掉顏色的影響，剩下的差別才是重畫。',
      },
      {
        q: '這個方法什麼時候會失敗？',
        a: 'AI 裁切或移動主體、只改局部顏色，或原圖已經過曝時會失準。AI 新畫的夕陽和光線也拿不回來。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ralph-loop-real-world',
    title: 'Ralph Loop 實戰：6 個 README 沒講的 Claude Code Stop Hook 踩坑（含 TDD 收斂 prompt 模板）',
    excerpt:
      'Ralph Loop 不是新模型也不是黑科技，本質就是 Claude Code Stop hook 攔住 exit + 同 prompt 重餵。本文拆解機制、實戰場景、4 個踩坑、2 個進階組合，以及一份可複製貼上的 TDD 收斂 prompt 模板。配合 ralph-loop-skill 那篇一起讀。',
    category: 'Claude Code',
    tags: ['Claude Code', 'Ralph Loop', 'Stop Hook', 'TDD', 'Hooks', '踩坑筆記'],
    publishDate: '2026-05-11',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'Ralph Loop 跟 Claude Code 內建的 agent 模式差在哪？',
        a: 'Agent 模式是「分派一個任務給子 agent，等它回來」，子 agent 自己決定何時結束。Ralph Loop 是「攔住主 session 的 exit，逼它繼續」。Agent 適合「我清楚這事可以一次做完」，Ralph 適合「這事需要多輪迭代收斂」。兩個可以組合（在 ralph-loop 的 prompt 裡呼叫 sub-agent）。',
      },
      {
        q: '跑到一半想停怎麼辦？',
        a: '跑 /cancel-ralph 會刪掉 .claude/ralph-loop.local.md 狀態檔，Stop hook 下次就放行。但如果 Claude 正在思考中得等它這輪結束才會觸發 Stop。最快是 Ctrl+C 中斷當前輪 + /cancel-ralph 二連發。',
      },
      {
        q: 'Claude 為了脫身亂講 promise 怎麼防？',
        a: '三招齊下：(1) completion-promise 設成可驗證事實陳述，例如「ALL TESTS PASS WITH ZERO FAILURES」而非「DONE」；(2) prompt 裡明寫驗收腳本路徑，退出碼 0 才能 promise；(3) 給 Claude 一條正當退出路徑（寫 status.md 然後不輸出 promise，讓迴圈自然停）。三招都做才不會被 Claude 騙。',
      },
      {
        q: 'max-iterations 該設多少？',
        a: '修 1-2 個測試設 10-15、修整個模組設 20-30、重構大改設 30-50。永遠不要用 --max-iterations 0（無限），除非你親眼盯著。實測有過 promise 字串對不上導致 80 輪空轉燒 24 鎂的案例。',
      },
      {
        q: 'Ralph Loop 適合 production debug 嗎？',
        a: '不適合。Ralph 缺 production 上下文（log、流量模式、使用者狀態），會亂改一通。Production debug 該用 targeted debugging：撈 log → 定位 → 單點修復。Ralph 的甜蜜點是「規格固定 + 驗收客觀 + 操作重複」三件齊備的場景。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ruflo-multi-agent-claude',
    title: '「60 個 agent、省 75%」的 ruflo 實測：同一題各跑 3 次，swarm 貴 5.1 倍、抓到的 bug 一樣多',
    excerpt:
      '我們拿 ruflo 3.88.1 官方 README 的第一個任務，在埋了 3 個 bug 的小專案裡和單一 Claude Code 各跑 3 次。兩組都抓到 3/3 個 bug，ruflo 平均 $0.517、90 秒，單一 agent $0.102、35 秒。init 預設只裝 17 個 agent，登記成 Haiku 的 agent 實際由 Sonnet 子代理執行。',
    category: 'AI Agent',
    tags: ['Multi-Agent', 'ruflo', 'Claude Code', 'AI Agent', '成本實測', '對照實驗'],
    publishDate: '2026-05-09',
    updateDate: '2026-12-23',
    faqItems: [
      {
        q: 'ruflo 裝完真的有 60 個 agent 嗎？',
        a: '3.88.1 版預設 init 只寫進 17 個 agent 定義檔，加 --all-agents 是 89 個。README 寫 98 或 100+，社群貼文寫 60，都和實際安裝不同。',
      },
      {
        q: 'ruflo 能省 75% 的 API 費用嗎？',
        a: '在我們照 README 第一個任務跑的 3 次裡，它比單一 Claude Code 貴 5.1 倍（平均 $0.517 對 $0.102）。75% 出自社群推廣文，官方 README 沒有；Haiku 分流要走 agent_execute 加 ANTHROPIC_API_KEY 才會發生，用訂閱登入時不會。',
      },
      {
        q: 'ruflo swarm 的品質比單一 agent 好嗎？',
        a: '這個實驗裡打平。兩組 6 次全部抓到 3/3 個埋好的 bug，ruflo 多寫了 2 到 5 個測試，但沒有多抓到 bug。',
      },
      {
        q: 'ruflo init 會不會動到我電腦其他地方？',
        a: '預設會在 ~/.claude/CLAUDE.md 加一段，也會嘗試安裝 plugin、跑 npx skills add。加上 --no-global --no-plugin-install --no-skills-sh --no-codex-detect --no-signup 可以只寫專案資料夾。',
      },
      {
        q: '多 agent 還值得學嗎？',
        a: '值得，但先用 Claude Code 內建的子代理：把任務切成互不相依的幾塊、替便宜的工作指定便宜的模型，再量一次成本。量過還需要更多協調功能，再考慮 ruflo。',
      },
    ],
    featured: false,
  },
  {
    slug: 'claude-code-local-model-with-web-search',
    title: 'Claude Code 接本機模型怎麼上網搜尋？Ollama 免費實測，少給工具就從 3/6 變 6/6',
    excerpt:
      '用 RTX 4070 12GB 實測 Claude Code 接 Ollama 的 gpt-oss:20b，加上免金鑰的 DuckDuckGo 搜尋 MCP，附完整指令。內建 WebSearch 沒登入 Ollama 只對 1/6；接了搜尋 MCP、再把工具減到只剩讀寫改檔，6 題全對，一題 30 到 149 秒。',
    category: 'Claude Code',
    tags: ['Claude Code', 'Ollama', '本地 LLM', 'claude-code-router', 'Web Search', 'MCP'],
    publishDate: '2026-05-07',
    updateDate: '2026-12-28',
    faqItems: [
      {
        q: 'Claude Code 接本機模型還能用 WebSearch 嗎？',
        a: '接 Ollama 時，內建 WebSearch 會改用 ollama.com 的搜尋服務，要先登入帳號。我們沒有登入，實測每次都回 unavailable。不想註冊可以改接免金鑰的 DuckDuckGo 搜尋 MCP。',
      },
      {
        q: '本機模型接了搜尋還是不會用，怎麼辦？',
        a: '先減少工具。用 --tools 只留 Read、Write、Edit，再設 ENABLE_TOOL_SEARCH=false 讓搜尋工具一開始就載入。我們用 gpt-oss:20b 測，答對數從 3/6 變成 6/6。',
      },
      {
        q: '12GB 顯示卡跑得動嗎？',
        a: '可以。gpt-oss:20b 開 64K context 約佔 14 GB，Ollama 會把一部分放到主記憶體。電腦閒著時每秒產生 34 到 44 個 token。',
      },
      {
        q: 'Ollama 直連和 claude-code-router 選哪個？',
        a: '只接一個 Ollama 就直連，用 ollama launch claude 最省事。手上有好幾家供應商、想用一個入口切換，再裝 claude-code-router。',
      },
      {
        q: '搜尋內容會外流嗎？',
        a: '模型在本機跑，但搜尋關鍵字會送到搜尋引擎，打開的網頁也會看到你的連線。機密內容不要放進問題裡。',
      },
      {
        q: 'Ollama 的 :cloud 模型算本機嗎？',
        a: '不算。名稱帶 :cloud 的模型在 Ollama 的雲端執行，資料會離開你的電腦。',
      },
    ],
    featured: false,
  },
  {
    slug: 'kkterm-windows-terminal-ai',
    title: 'KKTerm 實測：SSH、RDP 收在一個視窗，195 個 MCP 工具安全嗎？',
    excerpt:
      'KKTerm 把 SSH、SFTP、RDP、VNC 收進同一個視窗，也能讓 AI 透過 MCP 操作。實際執行 3000.0.31 攜帶版：195 個工具有 64 個標成危險且預設拒絕，但打開後是一次全開。',
    category: 'AI 工具',
    tags: ['KKTerm', 'Tauri', 'Windows 終端機', 'SSH', 'RDP', 'MCP', 'Claude Code'],
    publishDate: '2026-05-31',
    updateDate: '2026-12-27',
    faqItems: [
      {
        q: 'KKTerm 只有 Windows 版嗎？',
        a: '不是。3000 系列已經有 Windows、macOS、Linux 版，攜帶版則只有 Windows。',
      },
      {
        q: 'KKTerm 沒有數位簽章，安全嗎？',
        a: '我們下載的免費版沒有簽章，SHA-256 和官方檔案相同，Defender 沒有發現威脅。這只能證明檔案沒有被換掉，介意的話可以用商店的付費版。',
      },
      {
        q: 'AI 會不會透過 MCP 亂下指令？',
        a: '名稱含 dangerous 的工具預設會被拒絕。打開 Allow all 之後 64 個全部放行，所以 AI 工具這一側要保留逐次批准。',
      },
      {
        q: '公司可以用嗎？',
        a: '授權已經從 MIT 改成 MIT 加 Commons Clause，限制把軟體本身拿去販售。使用前請負責的人讀過授權原文。',
      },
      {
        q: '怎麼接到 Claude Code？',
        a: '先打開 KKTerm，再用 claude mcp add 登記 kkterm-cli 的完整路徑，不需要額外參數。',
      },
    ],
    featured: false,
  },
  {
    slug: 'glm-ocr-local-document-text',
    title: '收據、公告不想上傳，怎麼轉成文字？GLM-OCR 在自己的電腦就能讀，金額和人名要核對',
    metaDescription:
      '收據要記帳、公告要轉貼、直排文章要打字，又不想上傳？用 2.7 GB 的 GLM-OCR 在自己的電腦轉成文字。8 份文件實測，附 Windows 指令、表格轉 Excel 的做法和會讀錯的例子。',
    excerpt:
      'GLM-OCR 是智譜開源的文件辨識模型，2.7 GB，下載後在自己的電腦把收據、公告、直排中文轉成文字，不用上傳。8 份文件有 6 份和大一倍多的模型一樣準，不必裝更大的。看不清的字會被換成別的字而且沒有提示，金額、日期和人名要自己核對。附可照抄的指令和轉成 Excel 檔的小程式。',
    category: 'AI 工具',
    tags: ['OCR', 'GLM-OCR', '圖片轉文字', '直排中文', '收據', '本機 AI', '開源模型'],
    publishDate: '2027-02-17',
    faqItems: [
      {
        q: '不上傳檔案，能在自己的電腦把圖片轉成文字嗎？',
        a: '可以。GLM-OCR 的模型檔 2.7 GB，下載後在本機執行。RTX 4070 上一頁約 4–8 秒，整張顯示卡的記憶體峰值約 4.4 GB。只用 CPU 也能跑，一張收據約 72 秒。',
      },
      {
        q: '直排的繁體中文讀得出來嗎？',
        a: '我們的直排楷體測試文章一字不錯，由右到左的順序也正確。Windows 內建的文字辨識字大多對，但句子順序會亂。',
      },
      {
        q: '文字辨識的模型越大越準嗎？',
        a: '在我們的 8 份文件上不是。6.7 GB 的 Unlimited-OCR-2 和 2.7 GB 的 GLM-OCR 有 6 份字錯率相同；清晰收據是大模型較好，罕用字是小模型較好。',
      },
      {
        q: '轉出來的金額可以直接拿去記帳嗎？',
        a: '不要直接用。我們的測試裡金額都對，但看不清的字會被換成別的字，而且沒有任何提示，例如「百頁豆腐」變成「百香豆麥」。先把小計加起來和合計比對，再核對日期與店名。',
      },
    ],
    featured: false,
  },
  {
    slug: 'train-your-own-voice-locally',
    title: '怎麼訓練自己的聲音唸旁白？錄 1 分鐘就能用，但別連語氣一起訓練',
    metaDescription:
      '想用自己的聲音做影片旁白？用免費的 GPT-SoVITS 在自己電腦訓練，錄 1 分鐘就能用。附錄音長度比較、不用訓練的 BreezyVoice 對照，以及唸太平、「AI」唸得怪、有雜音的解法。',
    excerpt:
      'GPT-SoVITS 是免費開源的聲音訓練工具，錄 1 分鐘自己的聲音，就能在自己的電腦上做出會唸旁白的分身。我用它唸了五支短片：只訓練聲音、語氣用原版才能用，照預設兩個都訓練，唸錯的字會從 4.6% 變成 41% 以上；57 句裡還是有 7 句得自己錄。',
    category: 'AI 工具',
    tags: ['GPT-SoVITS', 'BreezyVoice', '聲音複製', '語音合成', 'AI 配音', '影片旁白', '本機 AI', '開源'],
    publishDate: '2027-02-19',
    faqItems: [
      {
        q: '訓練自己的聲音要錄多久？',
        a: '先錄 1 分鐘就好，大約 11 個短句。我比過 1、2.3、3.6 分鐘，只訓練聲音時相似度都在 0.61～0.63。多錄幾種語氣，比錄更久有用。',
      },
      {
        q: '一定要訓練嗎？只給一段錄音行不行？',
        a: '可以。BreezyVoice 不用訓練，同樣 17 句的平均相似度是 0.659，比我訓練的 0.585 還高，唸錯的比例是 11.5% 對 9.7%。只做幾句旁白，先試它就好。',
      },
      {
        q: 'GPT-SoVITS 訓練完一直漏字或沒聲音怎麼辦？',
        a: '先把語氣的模型（GPT）換回原版，只留訓練過的聲音（SoVITS）。我兩個都訓練時唸錯 41%～81%，換回原版語氣就降到 5%～6%。原因我沒有查明，也可能跟我的電腦環境有關。',
      },
      {
        q: '需要什麼顯示卡？',
        a: '我用 RTX 4070 12GB，訓練一次約 6～7 分鐘，整張顯示卡的記憶體最多用到約 7～8 GB。更小的顯示卡我沒有測過。',
      },
    ],
    featured: false,
  },
  {
    slug: 'ai-todo-list-parallel-vs-one-by-one',
    title: '一串待辦丟給 AI，分工同時做比較好嗎？實測快三分之一，費用 2.2 倍',
    metaDescription:
      '同一份 6 件待辦，請 AI 一件一件做要 282 秒，分工同時做 180 秒，通過的檢查一樣多，費用卻是 2.2 倍。附能照抄的待辦清單、兩份提示詞，以及 noodle 在 Windows 的實測。',
    excerpt:
      '把同一份 6 件待辦交給 Claude Code 跑兩次：一件一件做 282 秒，分工同時做 180 秒，兩邊都通過 117 項檢查。分工的費用是 2.2 倍，所以待辦彼此獨立、你又在等結果時才划算；小待辦用一個對話照順序做就好。',
    category: '工作流',
    tags: ['Claude Code', 'AI agent', '待辦清單', '子代理', 'worktree', 'noodle', '工作流'],
    publishDate: '2027-02-23',
    faqItems: [
      {
        q: '分工時發生衝突怎麼辦？',
        a: '這次 6 件各改各的檔案，所以一次都沒發生，我也就沒有測到 AI 解衝突的能力。最省事的做法是事前避開：在「會改」那一行把檔案寫清楚，重疊的排先後。',
      },
      {
        q: '一次開越多個 AI 越快嗎？',
        a: '不一定。整體要等最慢的那件，總管還要一件一件合併。我另外比過一個多 AI 工具和單一 Claude Code，在很小的任務上，多 AI 那邊反而更慢，也更貴。',
      },
      {
        q: '可以自己重跑這個測試嗎？',
        a: '可以。待辦清單、一件一件做的提示詞、分工的提示詞和檢查用的測試都放在網站上。測試檔在做完之後再放進去，用 node acceptance.mjs <專案資料夾的完整路徑> 執行。兩邊用的模型都是 Claude Opus 5.6。',
      },
    ],
    featured: false,
  },
]

const wordCountOf = (s) => s.replace(/\s/g, '').length
const readingTimeOf = (s) => Math.max(1, Math.round(wordCountOf(s) / 400))

const SCORES_PATH = resolve('public/content-scores.json')
const BANNED_WORDS_PATH = resolve(homedir(), '.claude/skills/ig-create/banned-words.txt')

// 計算「結構分」/100。只算程式可客觀判定的 14 項;score-card 的「事實可追溯性」
// 與「SoT Diff Gate」(共 25 分)需人工核對 source-of-truth,程式算不了,不納入。
// 每項給原始分,加總後權重已直接設成總和 100,total 即為 /100 結構分。
function computeContentScore(content, post) {
  const lines = content.split('\n')
  const h2 = lines.filter((l) => /^## /.test(l))
  const h3 = lines.filter((l) => /^### /.test(l))
  const wc = wordCountOf(content)
  const emojiRe = /\p{Extended_Pictographic}/u

  // 禁用詞命中數(檔不存在則視為 0,不擋發文)
  let bannedHits = 0
  if (existsSync(BANNED_WORDS_PATH)) {
    const words = readFileSync(BANNED_WORDS_PATH, 'utf-8')
      .split('\n')
      .map((w) => w.trim())
      .filter((w) => w && !w.startsWith('#'))
    bannedHits = words.reduce(
      (n, w) => n + (content.includes(w) ? 1 : 0),
      0
    )
  }

  // 各項判定(每項 raw 分,加總=100)
  const items = {
    // 字數 2000-3000(以 CJK 字元數計,跟 wordCountOf 一致):15
    wordCount: wc >= 2000 ? 15 : wc >= 1500 ? 10 : 0,
    // 懶人包 blockquote:10
    tldr: /^> \*\*(TL;DR|懶人包)/m.test(content) ? 10 : 0,
    // TOC 目錄:5
    toc: /^## .*目錄/m.test(content) ? 5 : 0,
    // H2 數 ≥ 6:10 / 4-5:5 / <4:0
    h2Count: h2.length >= 6 ? 10 : h2.length >= 4 ? 5 : 0,
    // H2 帶 emoji 比例:5(內文型 H2 如「是什麼」可不帶,按比例給)
    h2Emoji: h2.length
      ? Math.round((h2.filter((l) => emojiRe.test(l)).length / h2.length) * 5)
      : 0,
    // 比較表(markdown table 至少 1 個):10
    table: /^\|.*\|.*\|/m.test(content) ? 10 : 0,
    // 內嵌圖 ≥ 1(markdown image 或 kroki 圖):10 / 否則 5(僅封面)
    image:
      (content.match(/!\[[^\]]*\]\(/g) || []).length +
        (content.match(/```kroki:/g) || []).length >=
      1
        ? 10
        : 5,
    // 踩坑段(H2/H3 含坑/踩/錯誤/失敗):5
    pitfall:
      h3.some((l) => /坑|踩|錯誤|失敗/.test(l)) ||
      h2.some((l) => /坑|踩|錯誤|失敗/.test(l))
        ? 5
        : 0,
    // FAQ ≥ 4 題(從 post.faqItems 數,非 grep markdown):10 / <4:5 / 無:0
    faq:
      (post.faqItems?.length || 0) >= 4
        ? 10
        : (post.faqItems?.length || 0) >= 1
          ? 5
          : 0,
    // 延伸資源段:5
    extLinks: /## .*延伸資源/m.test(content) ? 5 : 0,
    // 禁用詞:5,每命中 1 個扣 1,扣到 0 為止
    bannedWords: Math.max(0, 5 - bannedHits),
    // code fence 語言標籤:5。逐行掃,追蹤 in/out fence 狀態;
    // 「開頭 fence」(進入 code block 那一行)必須帶語言,否則違規→0。
    codeFence: (() => {
      // 依 CommonMark 配對:收尾 fence 不得帶 info string,長度不得少於開頭
      // fence。不記長度的話,````markdown 裡面的 ``` 會被當成收尾,之後每一行
      // fence 的開/收判斷就整串錯位。
      let openLen = 0
      let violation = false
      for (const raw of lines) {
        const l = raw.replace(/\r$/, '')
        const m = /^(`{3,})(.*)$/.exec(l)
        if (!m) continue
        if (openLen === 0) {
          // 這是開頭 fence,必須帶語言(fence 後接非空白)
          if (m[2].trim() === '') violation = true
          openLen = m[1].length
        } else if (m[1].length >= openLen && m[2].trim() === '') {
          openLen = 0 // 閉合 fence,不要求語言
        }
      }
      return violation ? 0 : 5
    })(),
  }

  const total = Object.values(items).reduce((a, b) => a + b, 0)
  return { total, breakdown: items }
}

// upsert 一篇分數進 public/content-scores.json(按 slug)
function writeScoreFile(slug, score, wordCount) {
  let data = { generatedAt: '', scores: {} }
  if (existsSync(SCORES_PATH)) {
    try {
      data = JSON.parse(readFileSync(SCORES_PATH, 'utf-8'))
      if (!data.scores) data.scores = {}
    } catch {
      data = { generatedAt: '', scores: {} }
    }
  }
  data.scores[slug] = {
    total: score.total,
    breakdown: score.breakdown,
    wordCount,
  }
  data.generatedAt = taipeiDate()
  writeFileSync(SCORES_PATH, JSON.stringify(data, null, 2) + '\n', 'utf-8')
}

// 缺 publishDate 的 fallback：用該文章資料夾的 git 最舊 commit 日（= 真正進倉日）。
// 比 `new Date()`(當天) 穩定可重現——重跑腳本不會把舊文蓋成執行當天。
// 用資料夾路徑而非 article.md：部分文章首次 commit 時檔名/路徑不同，
// --follow article.md 會斷；資料夾層級的最舊 commit 才抓得到。
// 取不到 git 紀錄（未進倉 / 非 git 環境）才退回今天。
function firstCommitDate(slug) {
  try {
    const out = execSync(
      `git log --format=%ad --date=short -- "public/images/blog/${slug}/"`,
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
    const lines = out.split('\n').filter(Boolean)
    if (lines.length) return lines[lines.length - 1] // 最舊那筆 = 首次進倉
  } catch {
    // fall through
  }
  return taipeiDate()
}

// 封面圖提示詞：約定放在 public/images/blog/<slug>/cover-prompt.txt
// （跟 cover.png 並列）。發圖時把生封面用的 prompt 順手寫進該檔，
// 發文時一起寫進 Firestore coverPrompt 欄位，未來重生 / 補圖才有依據。
// 該檔不進 git，換一個 worktree 就沒有；沒有檔或檔案是空的回 null，發布時保留 Firestore 既有值。
function readCoverPrompt(slug) {
  const p = resolve(`public/images/blog/${slug}/cover-prompt.txt`)
  if (!existsSync(p)) return null
  return readFileSync(p, 'utf-8').trim() || null
}

// 這幾個欄位沒設定時要從 Firestore 移除，所以固定列進 updateMask。
const CLEARABLE_FIELDS = ['updateDate', 'noindex', 'canonicalSlug']

// updateMask 列到的欄位才會被改；列了但 fields 沒給值 = 刪除，沒列到 = 保留原值。
function updateMaskParams(fields) {
  const paths = new Set([...Object.keys(fields), ...CLEARABLE_FIELDS])
  return [...paths].map((path) => `updateMask.fieldPaths=${path}`).join('&')
}

function buildFields(post) {
  const articlePath = resolve(`public/images/blog/${post.slug}/article.md`)
  const content = readFileSync(articlePath, 'utf-8')
  const wordCount = wordCountOf(content)
  const readingTime = readingTimeOf(content)
  const score = computeContentScore(content, post)
  const coverPrompt = readCoverPrompt(post.slug)

  return {
    fields: {
      slug: { stringValue: post.slug },
      title: { stringValue: post.title },
      excerpt: { stringValue: post.excerpt },
      content: { stringValue: content },
      author: { stringValue: '陳彥彤' },
      publishDate: {
        stringValue: post.publishDate || firstCommitDate(post.slug),
      },
      ...(coverPrompt ? { coverPrompt: { stringValue: coverPrompt } } : {}),
      category: { stringValue: post.category },
      tags: {
        arrayValue: {
          values: post.tags.map((t) => ({ stringValue: t })),
        },
      },
      readingTime: { integerValue: String(readingTime) },
      featured: { booleanValue: !!post.featured },
      published: { booleanValue: post.published !== false },
      ...(post.updateDate ? { updateDate: { stringValue: post.updateDate } } : {}),
      ...(post.noindex ? { noindex: { booleanValue: true } } : {}),
      ...(post.canonicalSlug ? { canonicalSlug: { stringValue: post.canonicalSlug } } : {}),
      faqItems: {
        arrayValue: {
          values: post.faqItems.map((item) => ({
            mapValue: {
              fields: {
                q: { stringValue: item.q },
                a: { stringValue: item.a },
              },
            },
          })),
        },
      },
      contentScore: {
        mapValue: {
          fields: {
            total: { integerValue: String(score.total) },
            breakdown: {
              mapValue: {
                fields: Object.fromEntries(
                  Object.entries(score.breakdown).map(([k, v]) => [
                    k,
                    { integerValue: String(v) },
                  ])
                ),
              },
            },
          },
        },
      },
    },
    wordCount,
    readingTime,
    score,
  }
}

// 只有「被當成 CLI 直接執行」時才跑發布流程。
// 被 import（語法檢查、測試、工具鏈掃描）進來時不產生任何副作用——
// 2026-08-03 踩過:用 `node -e "import('./scripts/publish-blog.mjs')"` 想做語法檢查,
// 結果直接對 Firestore 跑了真實 upsert。語法檢查請用 `node --check`。
// 用 pathToFileURL 而非字串拼 `file://`：argv[1] 在 Windows 是
// `C:\...` 或相對路徑，拼出來的 `file://scripts/publish-blog.mjs`
// 永遠對不上 import.meta.url 的 `file:///C:/...`，直接執行也會被當成
// 被 import 而跳過發布——且 exit code 仍是 0，看起來完全成功。
if (import.meta.url !== pathToFileURL(process.argv[1]).href) {
  // 被 import,不執行發布。
} else {
await main()
}

async function main() {
const args = process.argv.slice(2)
const allowDuplicates = args.includes('--allow-duplicates')
const onlySlugs = args.filter((a) => !a.startsWith('--'))
const targets = onlySlugs.length
  ? posts.filter((p) => onlySlugs.includes(p.slug))
  : posts
if (onlySlugs.length && !targets.length) {
  console.error('No matching slug:', onlySlugs)
  process.exit(1)
}

if (!allowDuplicates) {
  const duplicates = await findDuplicateDocs(targets.map((p) => p.slug))
  if (duplicates.length) {
    console.error(formatDuplicateWarning(duplicates))
    process.exit(1)
  }
}

// docId = slug 做 upsert,避免雙胞胎 doc。
// PATCH /documents/{COLLECTION}/{slug} 不帶 currentDocument 條件 = 不存在就建立、存在就更新。
// 帶 updateMask,只動 buildFields 產出的欄位與 CLEARABLE_FIELDS。
const accessToken = await getOwnerAccessToken()

let anyFail = false
for (const post of targets) {
  const { fields, wordCount, readingTime, score } = buildFields(post)
  const docPath = encodeURIComponent(post.slug)
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${COLLECTION}/${docPath}?key=${API_KEY}&${updateMaskParams(fields)}`
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ fields }),
  })
  const data = await res.json()
  if (!res.ok) {
    console.error(`FAIL [${post.slug}]`, JSON.stringify(data, null, 2))
    anyFail = true
    continue
  }
  writeScoreFile(post.slug, score, wordCount)
  console.log('OK doc id:', post.slug, '(upsert)')
  console.log(
    '  URL:',
    `https://yanchen.app/blog/${post.slug}/`
  )
  console.log('  reading time:', readingTime, 'min | word count:', wordCount)
  console.log('  content score:', score.total, '/ 100', JSON.stringify(score.breakdown))
}

process.exit(anyFail ? 1 : 0)
}
