import type { CSSProperties, ReactNode } from 'react';
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import { useSlidePageNumber } from '@open-slide/core';

export const design: DesignSystem = {
  palette: { bg: '#F3F0E8', text: '#17191C', accent: '#C23F1D' },
  fonts: {
    display: '"Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif',
    body: '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif',
  },
  typeScale: { hero: 144, body: 32 },
  radius: 0,
};

const muted = '#6E6B64';
const rule = '#CFC9BD';
const soft = '#B8B2A6';

const PAD_X = 160;
const PAD_Y = 112;

const fill: CSSProperties = {
  width: '100%',
  height: '100%',
  position: 'relative',
  boxSizing: 'border-box',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  fontFamily: 'var(--osd-font-body)',
  fontSize: 'var(--osd-size-body)',
  lineHeight: 1.5,
  padding: `${PAD_Y}px ${PAD_X}px`,
};

const serif: CSSProperties = { fontFamily: 'var(--osd-font-display)' };

const Label = ({ children }: { children: ReactNode }) => (
  <div style={{ fontSize: 28, lineHeight: '40px', color: 'var(--osd-accent)', letterSpacing: '0.08em' }}>
    {children}
  </div>
);

const PageNo = () => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        position: 'absolute',
        right: PAD_X,
        bottom: 64,
        fontSize: 28,
        lineHeight: '40px',
        color: muted,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
    </div>
  );
};

/* ---------- 1 封面 ---------- */

const Cover: Page = () => (
  <div style={fill}>
    <Label>稽核報告　·　12-Factor Agents</Label>
    <div style={{ position: 'absolute', left: PAD_X, top: 336, width: 1440 }}>
      <h1
        style={{
          ...serif,
          fontSize: 'var(--osd-size-hero)',
          fontWeight: 800,
          lineHeight: 1.1,
          margin: 0,
          letterSpacing: '-0.01em',
        }}
      >
        把 AI 助理拿去對
        <br />
        12-Factor Agents
      </h1>
      <p style={{ margin: '72px 0 0', fontSize: 40, lineHeight: '64px', color: muted, maxWidth: 1180 }}>
        12 條原則逐條找程式碼證據，再用 30 個故意埋的 bug 測防線。
      </p>
    </div>
  </div>
);

/* ---------- 2 稽核對象 ---------- */

const Stat = ({ value, unit }: { value: string; unit: string }) => (
  <div>
    <div style={{ ...serif, fontSize: 200, fontWeight: 800, lineHeight: '200px', fontVariantNumeric: 'tabular-nums' }}>
      {value}
    </div>
    <div style={{ fontSize: 32, lineHeight: '48px', color: muted, marginTop: 16 }}>{unit}</div>
  </div>
);

const Stage = ({ n, text }: { n: string; text: string }) => (
  <div style={{ flex: 1, paddingTop: 32 }}>
    <div style={{ fontSize: 28, lineHeight: '40px', color: muted, fontVariantNumeric: 'tabular-nums' }}>{n}</div>
    <div style={{ fontSize: 40, lineHeight: '56px', fontWeight: 600, marginTop: 8 }}>{text}</div>
  </div>
);

const Subject: Page = () => (
  <div style={fill}>
    <Label>稽核對象</Label>
    <h2 style={{ ...serif, fontSize: 80, fontWeight: 800, lineHeight: '104px', margin: '24px 0 0', width: 840 }}>
      每天在跑的
      <br />
      LINE AI 助理
    </h2>

    <div style={{ position: 'absolute', left: 1040, top: 152, display: 'flex', gap: 120 }}>
      <Stat value="72" unit="個 commit" />
      <Stat value="37" unit="個測試檔" />
    </div>

    <div style={{ position: 'absolute', left: PAD_X, right: PAD_X, top: 664 }}>
      <div style={{ fontSize: 32, lineHeight: '48px', color: muted, marginBottom: 48 }}>它每天做的四件事</div>
      <div style={{ display: 'flex', borderTop: '2px solid var(--osd-text)' }}>
        <Stage n="01" text="分類訊息" />
        <Stage n="02" text="開背景工作" />
        <Stage n="03" text="審查結果" />
        <Stage n="04" text="中斷後續跑" />
      </div>
    </div>
    <PageNo />
  </div>
);

/* ---------- 3 稽核結果 ---------- */

const Seg = ({ color, outline }: { color: string; outline?: boolean }) => (
  <div
    style={{
      flex: 1,
      height: 24,
      boxSizing: 'border-box',
      background: outline ? 'transparent' : color,
      border: outline ? `2px solid ${color}` : 'none',
    }}
  />
);

const ResultRow = ({
  count,
  verdict,
  color,
  children,
}: {
  count: string;
  verdict: string;
  color: string;
  children: ReactNode;
}) => (
  <div style={{ display: 'flex', borderTop: `1px solid ${rule}`, padding: '32px 0' }}>
    <div style={{ width: 400, display: 'flex', alignItems: 'baseline', gap: 24 }}>
      <span style={{ ...serif, fontSize: 96, fontWeight: 800, lineHeight: '96px', color }}>{count}</span>
      <span style={{ fontSize: 32, lineHeight: '48px' }}>{verdict}</span>
    </div>
    <div
      style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        columnGap: 48,
        fontSize: 30,
        lineHeight: '48px',
      }}
    >
      {children}
    </div>
  </div>
);

const Item = ({ f, text }: { f: string; text: string }) => (
  <div>
    <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', display: 'inline-block', width: 72 }}>{f}</span>
    {text}
  </div>
);

const Results: Page = () => (
  <div style={fill}>
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <h2 style={{ ...serif, fontSize: 72, fontWeight: 800, lineHeight: '88px', margin: 0 }}>12 條裡，6 條成立</h2>
      <Label>稽核結果</Label>
    </div>

    <div style={{ display: 'flex', gap: 6, margin: '40px 0 48px' }}>
      <Seg color="var(--osd-accent)" />
      <Seg color="var(--osd-accent)" />
      <Seg color="var(--osd-accent)" />
      <Seg color="var(--osd-accent)" />
      <Seg color="var(--osd-accent)" />
      <Seg color="var(--osd-accent)" />
      <Seg color={soft} />
      <Seg color={soft} />
      <Seg color={soft} />
      <Seg color={soft} />
      <Seg color={soft} />
      <Seg color="var(--osd-text)" outline />
    </div>

    <ResultRow count="6" verdict="成立" color="var(--osd-accent)">
      <Item f="F1" text="自然語言轉結構化呼叫" />
      <Item f="F4" text="工具就是結構化輸出" />
      <Item f="F5" text="執行狀態與業務狀態合一" />
      <Item f="F6" text="可暫停續跑" />
      <Item f="F10" text="小而專一的 agent" />
      <Item f="F11" text="哪裡都能觸發" />
    </ResultRow>
    <ResultRow count="5" verdict="部分成立" color={muted}>
      <Item f="F2" text="掌握 prompt" />
      <Item f="F3" text="掌握 context" />
      <Item f="F7" text="用工具呼叫聯絡人" />
      <Item f="F8" text="掌握控制流" />
      <Item f="F9" text="錯誤壓進 context" />
    </ResultRow>
    <ResultRow count="1" verdict="不成立" color="var(--osd-text)">
      <Item f="F12" text="無狀態 reducer" />
    </ResultRow>
    <PageNo />
  </div>
);

/* ---------- 4 F6 可暫停續跑 ---------- */

const Cell = ({ kind }: { kind: 'before' | 'kill' | 'after' }) => (
  <div
    style={{
      width: 88,
      height: 56,
      boxSizing: 'border-box',
      background: kind === 'before' ? 'var(--osd-text)' : kind === 'kill' ? 'var(--osd-accent)' : 'transparent',
      border: kind === 'after' ? '2px solid var(--osd-text)' : 'none',
    }}
  />
);

const RunRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div style={{ display: 'flex', alignItems: 'center' }}>
    <div style={{ width: 256, fontSize: 30, lineHeight: '48px' }}>{label}</div>
    <div style={{ display: 'flex', gap: 8 }}>{children}</div>
  </div>
);

const Fig = ({ value, unit, caption }: { value: string; unit?: string; caption: string }) => (
  <div style={{ borderTop: `1px solid ${rule}`, padding: '24px 0 32px' }}>
    <div style={{ ...serif, fontSize: 64, fontWeight: 800, lineHeight: '80px', fontVariantNumeric: 'tabular-nums' }}>
      {value}
      {unit && <span style={{ fontSize: 32, fontWeight: 600, marginLeft: 12 }}>{unit}</span>}
    </div>
    <div style={{ fontSize: 28, lineHeight: '40px', color: muted }}>{caption}</div>
  </div>
);

const LegendKey = ({ kind, text }: { kind: 'before' | 'kill' | 'after'; text: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <div
      style={{
        width: 28,
        height: 20,
        boxSizing: 'border-box',
        background: kind === 'before' ? 'var(--osd-text)' : kind === 'kill' ? 'var(--osd-accent)' : 'transparent',
        border: kind === 'after' ? '2px solid var(--osd-text)' : 'none',
      }}
    />
    <span>{text}</span>
  </div>
);

const Resume: Page = () => (
  <div style={fill}>
    <Label>最實用的一條　·　F6 可暫停續跑</Label>
    <h2 style={{ ...serif, fontSize: 72, fontWeight: 800, lineHeight: '96px', margin: '24px 0 0', width: 1040 }}>
      做到一半強制關掉，
      <br />
      --resume 接回來
    </h2>
    <p style={{ fontSize: 32, lineHeight: '48px', color: muted, margin: '32px 0 0', width: 1040 }}>
      claude -p 跑 8 步，分別在第 3、4、5 步強制關閉。
    </p>

    <div style={{ position: 'absolute', left: PAD_X, top: 560, display: 'flex', flexDirection: 'column', gap: 32 }}>
      <RunRow label="第 3 步關閉">
        <Cell kind="before" />
        <Cell kind="before" />
        <Cell kind="kill" />
        <Cell kind="after" />
        <Cell kind="after" />
        <Cell kind="after" />
        <Cell kind="after" />
        <Cell kind="after" />
      </RunRow>
      <RunRow label="第 4 步關閉">
        <Cell kind="before" />
        <Cell kind="before" />
        <Cell kind="before" />
        <Cell kind="kill" />
        <Cell kind="after" />
        <Cell kind="after" />
        <Cell kind="after" />
        <Cell kind="after" />
      </RunRow>
      <RunRow label="第 5 步關閉">
        <Cell kind="before" />
        <Cell kind="before" />
        <Cell kind="before" />
        <Cell kind="before" />
        <Cell kind="kill" />
        <Cell kind="after" />
        <Cell kind="after" />
        <Cell kind="after" />
      </RunRow>
      <div style={{ display: 'flex', gap: 48, fontSize: 28, lineHeight: '40px', color: muted, marginLeft: 256, marginTop: 16 }}>
        <LegendKey kind="before" text="關閉前" />
        <LegendKey kind="kill" text="關閉的那一步" />
        <LegendKey kind="after" text="--resume 後" />
      </div>
    </div>

    <div style={{ position: 'absolute', left: 1288, right: PAD_X, top: 216 }}>
      <Fig value="3 / 3" caption="次都做完 8 步" />
      <Fig value="0" unit="步" caption="重複執行" />
      <Fig value="25–32" unit="秒" caption="每次耗時" />
      <Fig value="0.06–0.08" unit="美元" caption="每次花費" />
    </div>
    <PageNo />
  </div>
);

/* ---------- 5 F9 對照 ---------- */

const cellBase: CSSProperties = { borderTop: `1px solid ${rule}`, padding: '24px 0' };

const RowLabel = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      ...cellBase,
      display: 'flex',
      alignItems: 'flex-end',
      fontSize: 30,
      lineHeight: '48px',
      color: muted,
    }}
  >
    {children}
  </div>
);

const Num = ({ children, accent, big }: { children: ReactNode; accent?: boolean; big?: boolean }) => (
  <div
    style={{
      ...cellBase,
      ...serif,
      fontSize: big ? 144 : 56,
      fontWeight: 800,
      lineHeight: big ? '144px' : '48px',
      color: accent ? 'var(--osd-accent)' : 'var(--osd-text)',
      fontVariantNumeric: 'tabular-nums',
    }}
  >
    {children}
  </div>
);

const ColHead = ({ title, sub, accent }: { title: string; sub: string; accent?: boolean }) => (
  <div style={{ paddingBottom: 24 }}>
    <div style={{ fontSize: 40, lineHeight: '56px', fontWeight: 700, color: accent ? 'var(--osd-accent)' : 'var(--osd-text)' }}>
      {title}
    </div>
    <div style={{ fontSize: 30, lineHeight: '48px', color: muted }}>{sub}</div>
  </div>
);

const ErrorContext: Page = () => (
  <div style={fill}>
    <Label>F9 錯誤壓進 context　·　對照實驗</Label>
    <h2 style={{ ...serif, fontSize: 72, fontWeight: 800, lineHeight: '96px', margin: '24px 0 0' }}>
      同樣 6 個 bug，給得少修得好
    </h2>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '360px 600px 600px',
        marginTop: 64,
      }}
    >
      <div />
      <ColHead title="只給一行錯誤" sub="約 130 字" accent />
      <ColHead title="整包遊戲狀態" sub="32–78 KB" />

      <RowLabel>修好</RowLabel>
      <Num big accent>6/6</Num>
      <Num big>5/6</Num>

      <RowLabel>平均花費</RowLabel>
      <Num accent>0.30 美元</Num>
      <Num>0.60 美元</Num>

      <RowLabel>平均耗時</RowLabel>
      <Num accent>30 秒</Num>
      <Num>41 秒</Num>
    </div>
    <PageNo />
  </div>
);

/* ---------- 6 F12 長條 ---------- */

const PER_BUG = 34;
const BAR_LEFT = 480;

const Bar = ({ label, value, accent }: { label: string; value: number; accent?: boolean }) => (
  <div style={{ display: 'flex', alignItems: 'center', height: 104 }}>
    <div style={{ width: BAR_LEFT, flexShrink: 0, fontSize: 30, lineHeight: '48px' }}>{label}</div>
    <div style={{ width: 30 * PER_BUG, flexShrink: 0 }}>
      <div
        style={{
          width: value * PER_BUG,
          height: 48,
          background: accent ? 'var(--osd-accent)' : 'var(--osd-text)',
        }}
      />
    </div>
    <div
      style={{
        ...serif,
        marginLeft: 32,
        fontSize: 56,
        fontWeight: 800,
        lineHeight: '56px',
        color: accent ? 'var(--osd-accent)' : 'var(--osd-text)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value}
    </div>
  </div>
);

const Engine: Page = () => (
  <div style={fill}>
    <Label>F12 無狀態 reducer　·　換遊戲引擎測</Label>
    <h2 style={{ ...serif, fontSize: 72, fontWeight: 800, lineHeight: '96px', margin: '24px 0 0' }}>
      在純函式規則引擎埋 30 個 bug
    </h2>

    <div style={{ position: 'relative', marginTop: 120 }}>
      <div
        style={{
          position: 'absolute',
          left: BAR_LEFT + 30 * PER_BUG,
          top: -56,
          bottom: 0,
          borderLeft: `2px dashed ${soft}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: BAR_LEFT + 30 * PER_BUG - 176,
          width: 160,
          textAlign: 'right',
          top: -64,
          fontSize: 28,
          lineHeight: '40px',
          color: muted,
        }}
      >
        埋入 30
      </div>
      <div style={{ borderTop: `1px solid ${rule}` }}>
        <Bar label="單元測試" value={29} />
        <Bar label="隨機對局・只查牌數守恆" value={4} accent />
        <Bar label="隨機對局・補上規則不變量" value={29} />
        <div style={{ borderTop: `1px solid ${rule}` }}>
          <Bar label="兩者合用" value={30} />
        </div>
      </div>
    </div>
    <PageNo />
  </div>
);

/* ---------- 7 學到什麼 ---------- */

const Lesson: Page = () => (
  <div style={fill}>
    <Label>學到什麼</Label>
    <p
      style={{
        ...serif,
        position: 'absolute',
        left: PAD_X,
        top: 304,
        margin: 0,
        fontSize: 112,
        fontWeight: 800,
        lineHeight: '152px',
      }}
    >
      隨機對局跑再多，
      <br />
      <span style={{ color: 'var(--osd-accent)' }}>檢查條件太弱</span>，就抓不到東西。
    </p>
    <div
      style={{
        position: 'absolute',
        left: 880,
        right: PAD_X,
        top: 728,
        borderTop: `1px solid ${rule}`,
        paddingTop: 32,
        fontSize: 32,
        lineHeight: '48px',
        color: muted,
      }}
    >
      同一套隨機對局：只查牌數守恆抓到 4 個，
      <br />
      補上規則不變量抓到 29 個。
    </div>
    <PageNo />
  </div>
);

/* ---------- 8 結尾 ---------- */

const Action = ({ n, title, detail }: { n: string; title: string; detail: string }) => (
  <div style={{ display: 'flex', borderTop: `1px solid ${rule}`, padding: '40px 0' }}>
    <div
      style={{
        ...serif,
        width: 120,
        fontSize: 72,
        fontWeight: 800,
        lineHeight: '80px',
        color: 'var(--osd-accent)',
      }}
    >
      {n}
    </div>
    <div>
      <div style={{ fontSize: 48, lineHeight: '64px', fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 30, lineHeight: '48px', color: muted, marginTop: 8 }}>{detail}</div>
    </div>
  </div>
);

const Closing: Page = () => (
  <div style={fill}>
    <div style={{ position: 'absolute', left: PAD_X, top: PAD_Y, width: 520 }}>
      <Label>結尾</Label>
      <h2 style={{ ...serif, fontSize: 104, fontWeight: 800, lineHeight: '128px', margin: '24px 0 0' }}>
        先做
        <br />
        這三件事
      </h2>
    </div>
    <div style={{ position: 'absolute', left: 800, right: PAD_X, top: 272 }}>
      <Action n="1" title="讓工作能中斷續跑" detail="F6：關掉再 --resume，8 步做完、0 步重複" />
      <Action n="2" title="錯誤只留一行關鍵" detail="F9：一行錯誤修好 6/6，整包狀態修好 5/6" />
      <Action n="3" title="把規則寫成每一步都檢查的條件" detail="F12：補上規則不變量，隨機對局從 4 抓到 29" />
    </div>
    <PageNo />
  </div>
);

export const notes: (string | undefined)[] = [
  `今天要講的是一次稽核：我把一個實際在用的 AI 助理，拿去對 12-Factor Agents 這套原則。
做法有兩段。第一段，12 條原則一條一條去程式碼裡找證據，不靠印象打分。
第二段，故意埋 30 個 bug，看防線到底擋不擋得住。
各位要把 AI 接進公司流程，最後要回答的都是同一題：出事的時候撐不撐得住。`,

  `稽核對象是一個每天在跑的 LINE AI 助理，不是展示用的範例。
規模大概是 72 個 commit、37 個測試檔。
它做四件事：分類進來的訊息、開背景工作、審查工作結果，還有被中斷之後接著跑。
最後這一項，等一下會單獨拿出來測。`,

  `先講結論。12 條裡 6 條成立：F1、F4、F5、F6、F10、F11。
5 條部分成立：F2、F3、F7、F8、F9，有做，但沒做滿。
只有 1 條不成立，F12，無狀態 reducer。
接下來挑三條講：最實用的 F6、有對照實驗的 F9，還有唯一不成立的 F12。`,

  `F6 是我覺得最實用的一條：工作要能暫停、能續跑。
實驗是這樣：claude -p 跑一個 8 步的工作，分別在第 3、第 4、第 5 步強制關掉，再用 --resume 接回去。
3 次都做完 8 步，沒有任何一步重複執行。
每次 25 到 32 秒，花 0.06 到 0.08 美元。
對公司流程來說，這代表機器重開、網路斷線，工作不用整個重來。`,

  `F9 講的是：錯誤要壓縮之後再放進 context。我們做了對照。
同樣 6 個 bug，A 組只給一行錯誤，大約 130 字；B 組把整包遊戲狀態塞進去，32 到 78 KB。
A 組 6 個全修好，平均 0.30 美元、30 秒。
B 組只修好 5 個，平均 0.60 美元、41 秒。
資料給得多，花得更多、等得更久，結果還比較差。`,

  `F12 是唯一不成立的一條，所以換一個場景測：遊戲的規則引擎，它本身就是純函式。
我們在裡面埋了 30 個 bug。
單元測試抓到 29 個。
原本的隨機對局只檢查牌數守恆，只抓到 4 個。
同一套隨機對局，補上規則不變量之後，抓到 29 個。
單元測試跟補強後的隨機對局合在一起用，30 個全部抓到。
長條是按比例畫的，最短那條就是 4。`,

  `這一頁只講一件事。
隨機對局跑再多局都沒用，如果每一步檢查的條件太弱，它就是抓不到東西。
同一套對局，4 跟 29 的差別不在跑多少，在檢查什麼。`,

  `回到各位自己的導入計畫，我建議先做這三件事。
第一，讓工作能中斷續跑。
第二，錯誤只留一行關鍵，不要整包丟給模型。
第三，把業務規則寫成每一步都會檢查的條件。
這三件都不需要換模型，就能讓 AI 在公司流程裡更穩。謝謝。`,
];

export const meta: SlideMeta = {
  title: '把 AI 助理拿去對 12-Factor Agents',
  createdAt: '2026-12-24T02:15:25.266Z',
};

export default [Cover, Subject, Results, Resume, ErrorContext, Engine, Lesson, Closing] satisfies Page[];
