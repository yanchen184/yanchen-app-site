const WHEN = { now: '現在正在卡', past: '剛剛卡，現在好了', yesterday: '昨天或更早' }
const KIND = { cpu: '風扇狂轉、什麼都慢', mem: '開越久越慢', disk: '點什麼都要等，硬碟燈一直亮', leak: '不知道，某個程式怪怪的' }
const INSTALL = 'Argus 要事先開著才有紀錄。這次沒有的話，先裝好等下一次。'
const HISTORY = (metric) => [
  '開 Argus，按「歷程記錄」。',
  `上方選「${metric}」，把時間範圍調到包含卡頓的那段。`,
  '點曲線突起的地方，下面會列出當時最忙的程式。',
]
const ADVICE = {
  now: {
    cpu: { tool: '內建工作管理員就夠', steps: ['按 Ctrl＋Shift＋Esc。', '點「CPU」欄位標題，讓最忙的排到最上面。', '看第一名是誰。'], why: '預設是照名稱排，所以一定要點一下 CPU。Argus 一打開就是照 CPU 排，少一步。' },
    mem: { tool: 'Process Explorer', steps: ['開 Process Explorer（微軟官網免費下載）。', '點「Private Bytes」欄位標題，讓最大的排到最上面。', '隔 10 分鐘再看一次，一直變大的就是它。'], why: '工作管理員的「記憶體」會騙人。我們測的 3 次外洩，數字最後都停住或變小，程式其實還在多拿。' },
    disk: { tool: '內建工作管理員或 Argus', steps: ['按 Ctrl＋Shift＋Esc。', '點「磁碟」欄位標題。', '看第一名是誰。'], why: 'Process Explorer 預設沒有磁碟欄，要自己加。' },
    leak: { tool: 'Argus', steps: ['打開 Argus，放著至少 10 分鐘。', '看「名稱」欄標題旁有沒有橘色標記。', '點標記，跳到可疑的程式。'], why: '它會抓控制代碼一直增加的程式。記憶體一直增加的不會標。' },
  },
  past: {
    cpu: { tool: 'Argus 或 Process Explorer（要事先開著）', steps: HISTORY('CPU'), why: '卡頓撐 10 秒以上，Argus 12 次全查到。Process Explorer 把滑鼠停在上方 CPU 小圖的突起處，也會顯示當時最忙的程式。' },
    mem: { tool: 'Argus（要事先開著）', steps: HISTORY('記憶體'), why: INSTALL },
    disk: { tool: 'Argus（要事先開著）', steps: HISTORY('磁碟'), why: INSTALL },
    leak: { tool: 'Argus（要事先開著）', steps: HISTORY('CPU'), why: '先從 CPU 看，再換記憶體、磁碟。同一個時間點三個都看一次。' },
  },
  yesterday: {},
}
for (const k of Object.keys(KIND)) {
  const metric = { cpu: 'CPU', mem: '記憶體', disk: '磁碟', leak: 'CPU' }[k]
  ADVICE.yesterday[k] = { tool: 'Argus（當時要開著）', steps: HISTORY(metric), why: `預設保留 30 天。內建工作管理員的曲線只有 60 秒。${INSTALL}` }
}
