const REPO = 'https://github.com/danieldaeschle/rusty-teams';
const BASE_QUESTIONS = [
  `公司允許用非微軟的客戶端登入 Teams 嗎？rusty-teams 的 README 寫明它不是微軟官方產品。（${REPO}）`,
  '它沒有自己的應用程式註冊，而是借用隱藏的 Teams 網頁拿到的權杖。登入紀錄裡分得出是它還是 Teams 網頁版嗎？',
];
const FACTS = [
  { id: 'copy', on: true, label: '公司禁止在某些裝置上複製或下載 Teams 內容',
    ask: `我們有限制複製與下載的政策。v0.11.0 有使用者回報複製限制沒有生效，作者也說依裝置判斷的那一種限制，程式看不到。可以接受嗎？（${REPO}/issues/1439）` },
  { id: 'device', on: true, label: '公司規定只有受管理的電腦才能登入',
    ask: '我們的條件式存取規則會怎麼對待它？登入走 WebView2，之後的 API 請求由程式自己送出，兩段都要符合規則嗎？' },
  { id: 'store', on: true, label: '聊天內容有保存、加密或離職清除的規定',
    ask: '聊天會存在電腦裡的 cache.sqlite3，這個檔案本身沒有加密。硬碟加密與離職清除流程有涵蓋 %LOCALAPPDATA%\\RustyTeams 嗎？' },
  { id: 'install', on: false, label: '安裝軟體要先列入核准清單',
    ask: `Windows 執行檔沒有 Windows 程式碼簽章，只有 GitHub 的建置證明。這樣能列入核准清單嗎？（${REPO}/blob/v0.12.0/SECURITY.md）` },
  { id: 'update', on: false, label: '軟體版本要由 IT 控管',
    ask: '它在 Windows 會自動更新。需要由 IT 設定環境變數 RUSTY_TEAMS_DISABLE_UPDATES=1 來固定版本嗎？' },
  { id: 'mcp', on: false, label: '有人想把 Teams 聊天接給 AI 工具',
    ask: `它內建 MCP，預設關閉，打開後 AI 工具可以讀取選定的聊天。公司允許把聊天內容交給哪些 AI 服務？（${REPO}/blob/v0.12.0/docs/agent-actions.md）` },
];
const buildMail = (chosen) => {
  const asks = [...BASE_QUESTIONS, ...FACTS.filter((fact) => chosen.includes(fact.id)).map((fact) => fact.ask)];
  return ['主旨：想確認能不能使用非官方的 Teams 客戶端 rusty-teams', '', '您好：', '',
    '我想在公司電腦使用開源的 Teams 客戶端 rusty-teams（MIT 授權，目前查的是 v0.12.0）。還沒有用公司帳號登入，想先確認：', '',
    ...asks.map((ask, index) => `${index + 1}. ${ask}`), '', '如果不允許，我會繼續用官方版本。謝謝。'].join('\n');
};
