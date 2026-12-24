import React from 'react'
import { AbsoluteFill, Composition, interpolate, registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender } from 'remotion'
const h = delayRender('font')
const f = new FontFace('TC', `url(${staticFile('tc.ttf')})`)
f.load().then(() => { (document as any).fonts.add(f); continueRender(h) })
const ROWS = [['agent-browser', 24655], ['Playwright CLI', 34804], ['Playwright MCP', 60880]] as const
const Bars: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig()
  const head = spring({ frame, fps, config: { damping: 14 } })
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#07131d,#1d4257)', fontFamily: 'TC', color: '#fff', padding: 90 }}>
      <div style={{ fontSize: 84, lineHeight: 1.25, marginTop: 160, opacity: head, transform: `translateY(${(1 - head) * 80}px)` }}>同樣 10 個任務<br />誰最省 token？</div>
      {ROWS.map(([name, v], i) => {
        const p = spring({ frame: frame - 20 - i * 12, fps, config: { damping: 18 } })
        return (
          <div key={name} style={{ marginTop: i ? 70 : 140, opacity: Math.min(1, p * 2) }}>
            <div style={{ fontSize: 46 }}>{name}</div>
            <div style={{ display: 'flex', alignItems: 'center', marginTop: 16 }}>
              <div style={{ height: 84, width: (v / 60880) * 640 * p, borderRadius: 12, background: i === 0 ? '#ffd27a' : '#5b8aa3' }} />
              <div style={{ fontSize: 52, marginLeft: 20 }}>{Math.round(interpolate(p, [0, 1], [0, v])).toLocaleString('en-US')}</div>
            </div>
          </div>
        )
      })}
    </AbsoluteFill>
  )
}
registerRoot(() => <Composition id="Bars" component={Bars} width={1080} height={1920} fps={30} durationInFrames={150} />)
