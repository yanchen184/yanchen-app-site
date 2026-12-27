/** /courses/ 三門課的大綱。minutes 依序是 1、2、3 小時版的分鐘數，0 代表該版本不含這一課。 */
export interface CourseLesson {
  title: string;
  takeaway: string;
  form: '示範' | '案例' | '動手';
  minutes: readonly [number, number, number];
  /** 佐證文章的 slug；未發布的文章不會顯示。 */
  evidence: readonly string[];
  /** 「不用境外雲端」版本的差異。 */
  localOnly?: string;
  /** true：課名旁標示「準備中」。 */
  preparing?: boolean;
}

export interface CourseOutline {
  slug: string;
  name: string;
  lead: string;
  audience: string;
  outcomes: readonly string[];
  localOnly: string;
  /** 對應的學習路線單元 slug（src/data/curriculum.json）。 */
  relatedUnits: readonly string[];
  lessons: readonly CourseLesson[];
}

export const COURSE_HOURS = [1, 2, 3] as const;

/** 1、2、3 小時版的休息分鐘數，排在第 4 課之後。 */
export const BREAK_MINUTES = [0, 0, 10] as const;
export const BREAK_AFTER_LESSON = 4;

export const courseOutlines: readonly CourseOutline[] = [
  {
    slug: 'chatbot-to-agent',
    name: '從 Chatbot 到 AI Agent',
    lead: '聊天機器人會回答，agent 會把事情往下做。這門課帶你分辨哪些工作適合 agent，以及上線前要補哪些東西。',
    audience: '用過 ChatGPT 這類聊天工具，想把 AI 放進業務流程的承辦人、資訊人員和主管。不用會寫程式。',
    outcomes: [
      '判斷一件工作該用聊天、固定流程還是 agent',
      '畫出一條含人工核准點的 agent 流程',
      '列出上線前要驗收的項目，以及哪些資料不能交給模型'
    ],
    localOnly: '示範全部改用在場內機器執行的開源模型和自架流程引擎。範例只用公開或虛構資料，學員不用註冊任何境外服務。',
    relatedUnits: [
      'multi-agent',
      'llm-local-agent-frameworks'
    ],
    lessons: [
      {
        title: '聊天機器人和 agent 差在哪',
        takeaway: '用「流程固定還是開放」判斷一件工作該用哪一種。',
        form: '示範',
        minutes: [10, 15, 15],
        evidence: [
          'hermes-to-langgraph-migration',
          'claude-code-lesson-1'
        ],
        localOnly: '示範改用本機模型'
      },
      {
        title: '看懂一個 agent 的流程',
        takeaway: '認得狀態、分流、重試和人工核准，知道人該站在哪一步。',
        form: '示範',
        minutes: [10, 20, 25],
        evidence: [
          'langgraph-state-node-edge',
          'langchain-vs-langgraph-2026'
        ],
        localOnly: '流程引擎裝在場內機器'
      },
      {
        title: '客服只接模型為什麼不夠',
        takeaway: '只接模型答對 77/150，補滿 8 層是 147/150，看懂差在哪幾層。',
        form: '案例',
        minutes: [15, 20, 20],
        evidence: [
          'enterprise-ai-8-layers-chloe'
        ]
      },
      {
        title: '讓 agent 照內部文件回答',
        takeaway: '會用命中率檢查 AI 有沒有翻對文件，而不是憑感覺。',
        form: '案例',
        minutes: [0, 15, 20],
        evidence: [
          'personal-knowledge-base-obsidian-claude-code'
        ],
        localOnly: '文件索引留在內網'
      },
      {
        title: '哪些模型能留在自己的機器',
        takeaway: '四顆本機模型的完成率和速度，以及怎麼估顯卡記憶體。',
        form: '示範',
        minutes: [10, 15, 20],
        evidence: [
          'omniroute-claude-code-free-test',
          'dense-vs-moe-llm-architecture'
        ],
        localOnly: '這一課加長，當作主軸'
      },
      {
        title: '擋下藏在文件裡的指令',
        takeaway: '用權限、資料分開、輸出檢查、測試四層防 prompt injection。',
        form: '案例',
        minutes: [0, 15, 20],
        evidence: [
          'prompt-injection-defense-four-walls'
        ]
      },
      {
        title: '高風險決策怎麼留證據',
        takeaway: '公式交給程式算，每一步都留下來源，事後查得到。',
        form: '案例',
        minutes: [0, 0, 15],
        evidence: [
          'hermes-agent-medical-cdss',
          'arize-phoenix-llm-tracing-medical-cdss'
        ]
      },
      {
        title: '畫出你自己的 agent 流程',
        takeaway: '拿一件手邊的工作，畫出流程和核准點，帶回去就能討論。',
        form: '動手',
        minutes: [0, 0, 20],
        evidence: [
          '12-factor-agents-lessons'
        ]
      }
    ]
  },
  {
    slug: 'llm-wiki-openspec',
    name: 'LLM Wiki × OpenSpec 跨部門協作',
    lead: '文件散在各單位、規格改了沒人知道。這門課用 AI 把文件整理成同一份知識庫，再用同一份規格管理每次變更。',
    audience: '要把多個單位的文件和需求收攏成一份依據的專案經理、系統分析師、承辦人和資訊人員。',
    outcomes: [
      '替文件標出來源、日期和查證狀態',
      '用命中率驗收知識庫，不靠印象',
      '把一份會議結論改寫成可以驗收的規格'
    ],
    localOnly: '知識庫和規格都是純文字檔，可以整套放在內網，由在場內機器執行的開源模型讀取。範例只用公開或虛構資料。',
    relatedUnits: [
      'context-memory-token'
    ],
    lessons: [
      {
        title: '寫一份別單位信得過的筆記',
        takeaway: '標好出處、日期和實測狀態，讀的人知道哪些要重查。',
        form: '示範',
        minutes: [10, 10, 15],
        evidence: [
          'ai-tool-learning-notes-writing-breakdown'
        ]
      },
      {
        title: 'LLM Wiki：把散落文件編成知識庫',
        takeaway: '看懂建庫流程，也知道建庫成本高，查詢不一定比搜原文便宜。',
        form: '示範',
        minutes: [15, 20, 25],
        evidence: [
          'llm-wiki-claude-code-obsidian-setup',
          'personal-knowledge-base-para-code-line-tasks'
        ],
        localOnly: '改接本機模型，速度較慢'
      },
      {
        title: '怎麼確認 AI 翻對了文件',
        takeaway: '用命中率驗收，並知道調哪兩個參數最有感。',
        form: '案例',
        minutes: [0, 15, 20],
        evidence: [
          'personal-knowledge-base-obsidian-claude-code'
        ],
        localOnly: '索引留在內網'
      },
      {
        title: '開工前先把需求問清楚',
        takeaway: '先問再做，做對的規則從 4.5 條升到 8 條以上。',
        form: '案例',
        minutes: [10, 20, 20],
        evidence: [
          'mattpocock-skills-ai-agent-discipline'
        ]
      },
      {
        title: 'OpenSpec：一份規格走完提案到歸檔',
        takeaway: '每次變更都先寫提案、審過再做，各單位看的是同一份。',
        form: '示範',
        minutes: [15, 20, 25],
        evidence: [
          'openspec-spec-driven-development-test'
        ],
        localOnly: '規格檔放內網 Git'
      },
      {
        title: '規格交給 AI 前先審一輪',
        takeaway: '會找出對話中途改過、文件卻沒更新的舊數字。',
        form: '案例',
        minutes: [0, 15, 20],
        evidence: [
          'google-egm-elephant-goldfish-spec-review'
        ]
      },
      {
        title: '把一份會議結論改成規格',
        takeaway: '現場把一段會議結論改成看得出過不過的驗收條件。',
        form: '動手',
        minutes: [0, 0, 25],
        evidence: [
          'google-egm-elephant-goldfish-spec-review',
          'mattpocock-skills-ai-agent-discipline'
        ]
      }
    ]
  },
  {
    slug: 'claude-code-in-practice',
    name: 'Claude Code 實務應用',
    lead: '看 AI 怎麼讀檔案、改程式、跑測試。全程由講師示範，重點放在看懂能力範圍和風險，學員不用安裝。',
    audience: '想知道 AI 能動手到什麼程度的資訊人員、開發者和技術主管。',
    outcomes: [
      '說得出 AI 動手做事的範圍和四種權限模式',
      '替自己的單位寫出第一份規則檔草稿',
      '知道哪些危險動作要先擋、怎麼擋'
    ],
    localOnly: 'Claude Code 使用境外雲端模型，所以這個版本只看講師在自己電腦上用虛構資料示範，學員不登入、不上傳。規則檔、收工檢查和權限設計這些方法，可以帶回去用在機關核准的工具上。',
    relatedUnits: [
      'claude-code-basics',
      'skills-hooks-mcp',
      'specs-review-security',
      'docs-slides-diagrams'
    ],
    lessons: [
      {
        title: 'AI 從回答變成動手',
        takeaway: '看四個示範任務，分清楚四種權限模式各放行什麼。',
        form: '示範',
        minutes: [15, 15, 20],
        evidence: [
          'claude-code-lesson-1'
        ],
        localOnly: '只看講師示範'
      },
      {
        title: '規則檔怎麼寫才有用',
        takeaway: '知道哪些規則量得到效果，以及太長要付多少成本。',
        form: '示範',
        minutes: [10, 15, 20],
        evidence: [
          'claude-md-too-long-context-audit',
          'karpathy-claude-skills',
          'claude-code-lesson-2'
        ]
      },
      {
        title: '把重複工作做成固定流程',
        takeaway: '分得出 Skill、Subagent、指令各管什麼，也知道 13 行何時就夠。',
        form: '示範',
        minutes: [0, 20, 20],
        evidence: [
          'claude-code-lesson-3',
          'superpowers-vs-handcrafted-skills'
        ],
        localOnly: '只看講師示範'
      },
      {
        title: '寫一個會擋人的收工檢查',
        takeaway: '擋下時的說明文字，決定 AI 會不會真的去跑測試。',
        form: '案例',
        minutes: [0, 15, 15],
        evidence: [
          'zenbu-powers-claude-code-plugin-design'
        ]
      },
      {
        title: '讓 AI 先找一輪漏洞',
        takeaway: '知道 AI 審查抓得到什麼、會漏什麼，怎麼和掃描工具搭配。',
        form: '案例',
        minutes: [10, 15, 20],
        evidence: [
          'claude-code-security-review-action',
          'cloudflare-security-audit-skill-test'
        ]
      },
      {
        title: '擋住危險動作',
        takeaway: '看 12 種寫法怎麼繞過規則，以及怎樣才真的擋得住。',
        form: '示範',
        minutes: [10, 20, 20],
        evidence: [
          'claude-code-mod-validate-force-push',
          'hol-guard-claude-code-codex-runtime-test'
        ]
      },
      {
        title: '操作手冊讓腳本重拍',
        takeaway: '系統改版時重跑腳本，截圖和標註一起更新。',
        form: '示範',
        minutes: [0, 0, 15],
        evidence: [
          'app-screenshots-claude-code-skill'
        ],
        localOnly: '可用離線腳本示範'
      },
      {
        title: '先算成本，再決定擴大',
        takeaway: '比較同一題三種做法的花費，列出單位可以先試的一件工作。',
        form: '動手',
        minutes: [0, 0, 20],
        evidence: [
          'claude-code-ultrawork-harness-engineering'
        ]
      }
    ]
  }
];
