"""從三個自家網站各複製一份，拆掉現有動畫，當作「哪裡該有動畫」的答案集。"""
import re, shutil, json, pathlib as P
W=P.Path('./repos'); BLOG=P.Path('./repos'); OUT=P.Path('fixtures')
def cp(src,dst,files):
    if dst.exists(): shutil.rmtree(dst)
    for f in files:
        for s in ([src/f] if (src/f).is_file() else [x for x in (src/f).rglob('*') if x.is_file()]):
            if re.search(r'test|\.svg$|\.png$|\.mp3$',str(s.relative_to(src))): continue
            d=dst/s.relative_to(src); d.parent.mkdir(parents=True,exist_ok=True); shutil.copy(s,d)
def sub(p,pairs):
    t=p.read_text(encoding='utf8')
    for a,b,*n in pairs:
        t2,c=re.subn(a,b,t,flags=re.S)
        assert c>=1,(p,a[:60]); t=t2
    p.write_text(t,encoding='utf8',newline='\n')
# ---------- blog
d=OUT/'find-blog'
cp(BLOG,d,['src/styles/global.css','src/layouts/RootLayout.astro','src/components/BlogFilters.tsx','src/components/NavbarNeub.astro','src/components/ReadingProgress.astro','src/components/ThemeSwitch.astro','src/components/BlogSeriesBlock.astro','src/components/BlogCardListItem.astro','src/components/BlogFeaturedHero.astro','src/components/FooterNeub.astro','src/components/EventTicker.astro','src/components/MessageBoard.tsx','src/pages/index.astro','src/pages/services.astro','src/pages/blog/index.astro','src/pages/blog/[slug].astro','package.json'])
sub(d/'src/styles/global.css',[
 (r'/\* 目錄箭頭.*?rotate\(180deg\);\n\}\n','.toc-caret {\n  display: inline-block;\n}\n'),
 (r'/\* hover 抬升.*?\*/\n\.lift \{.*?\n\}\n@media \(hover: hover\).*?\n\}\n\.lift:active \{.*?\n\}\n',''),
 (r'  transition: transform 100ms ease, background 120ms ease;\n(  min-height: 24px;\n\}\n)\.blog-prose \.code-block-copy:hover \{.*?\}\n\.blog-prose \.code-block-copy:active \{.*?\}\n',r'\1'),
 (r'  \.lift, \.lift:hover, \.lift:active, \.cover-img, \.mobile-menu-panel \{','  .cover-img {'),
])
sub(d/'src/components/BlogFilters.tsx',[
 (r'const CARD_OFFSET_PX.*?\n\}\n\nexport default','export default'),
 (r'setCardVisible\(el, show, animated\)','el.hidden = !show'),
])
t=(d/'src/components/BlogFilters.tsx').read_text(encoding='utf8'); print([l for l in t.split('\n') if 'hasApplied' in l or 'animated' in l])
t='\n'.join(l for l in t.split('\n') if 'hasApplied' not in l and 'animated' not in l and '首次套用' not in l); (d/'src/components/BlogFilters.tsx').write_text(t,encoding='utf8',newline='\n')
sub(d/'src/components/NavbarNeub.astro',[
 (r'  /\* 面板從右上.*?</style>','  .mobile-menu-panel {\n    height: calc(100vh - 60px);\n    height: calc(100dvh - 60px);\n  }\n</style>'),
 (r'\n<script>\n  const CLOSE_FALLBACK_MS.*?</script>',''),
 (r'  /\* Hamburger → X 動畫 \*/\n',''),
 (r'    transition: transform 0\.2s ease, opacity 0\.2s ease, top 0\.2s ease;\n',''),
])
# ---------- 情書
d=OUT/'find-letter'; cp(W/'board-game-love-letter',d,['src/components','src/styles','src/App.jsx','package.json'])
for f in ['src/components/COMPONENT_ARCHITECTURE.md','src/components/lobby/GameLobby.jsx','src/components/game/GameBoardFirebase.jsx']: (d/f).unlink(missing_ok=True)
c=d/'src/components'
sub(c/'lobby/CreateRoomModal.jsx',[
 (r'<motion\.div\n      initial=\{\{ opacity: 0 \}\}\n      animate=\{\{ opacity: 1 \}\}\n      exit=\{\{ opacity: 0 \}\}\n','<div\n'),
 (r'<motion\.div\n        initial=\{\{ scale: 0\.9.*?duration: 0\.5 \}\}\n','<div\n'),(r'</motion\.div>','</div>')])
sub(c/'lobby/GameLobbyFirebase.jsx',[(r'      <AnimatePresence>\n(        \{showCreateModal.*?)      </AnimatePresence>\n',r'\1'),
 (r'<motion\.div\n(\s+)key',r'<div\n\1key')])
t=(c/'lobby/GameLobbyFirebase.jsx').read_text(encoding='utf8'); i=t.index('<RoomCard'); print(t[i-420:i+260])
sub(c/'game/GameBoard.jsx',[
 (r'<AnimatePresence>\n(\s+\{gameState\.discardPile.*?)\s+</AnimatePresence>',r'\1'),
 (r'<motion\.div\n\s+initial=\{\{ scale: 0, rotate: -180 \}\}.*?rotate: 180 \}\}\n',r'<div data-x1\n'),
 (r'(<div) data-x1(\n.*?)</motion\.div>',r'\1\2</div>'),
 (r'<AnimatePresence>\n(\s+\{\[1, 5\]\.map.*?)\s+</AnimatePresence>',r'\1'),
 (r'\s+initial=\{\{ scale: 0, y: 50 \}\}.*?delay: index \* 0\.1 \}\}',''),
])
sub(c/'game/CardComponent.jsx',[(r'      initial=\{\{ rotateY: 180 \}\}\n      animate=\{\{ rotateY: 0 \}\}\n      transition=\{\{ duration: 0\.6, type: \'spring\' \}\}\n','')])
sub(c/'game/GameStatus.jsx',[(r'\n\s+whileHover=\{\{ scale: 1\.05 \}\}\n\s+whileTap=\{\{ scale: 0\.95 \}\}',''),(r'motion\.button','button')])
sub(c/'auth/LoginPage.jsx',[(r'            <AnimatePresence mode="wait">\n',''),(r'            </AnimatePresence>\n',''),
 (r'<motion\.form\n(\s+key=[^\n]+\n)\s+initial.*?duration: 0\.3 \}\}\n',r'<form\n\1'),(r'</motion\.form>','</form>'),(r'motion, AnimatePresence','motion')])
for f in c.rglob('*.jsx'):
    s=f.read_text(encoding='utf8')
    if 'AnimatePresence' in s and '<AnimatePresence' not in s: f.write_text(re.sub(r', AnimatePresence|AnimatePresence, ?','',s),encoding='utf8',newline='\n')
# ---------- 海鹽紙
d=OUT/'find-salt'; cp(W/'sea-salt-paper',d,['src/app','src/features','src/index.css','src/App.tsx','src/lib','package.json'])
shutil.rmtree(d/'src/features/game/anim'); (d/'src/lib/motion.ts').unlink(); (d/'src/app/MotionToggle.tsx').unlink()
sub(d/'src/features/game/GameView.tsx',[(r"import \{ AnimationLayer \}[^\n]+\n",''),(r"import \{ useAnimatedGame \}[^\n]+\n",''),(r"  const \{ shown: game, playing, done \} = useAnimatedGame\(latest\)\n",'  const game = latest\n'),(r"\s+\{playing && <AnimationLayer[^\n]+",'')])
sub(d/'src/features/game/PlayersPanel.tsx',[(r"import \{ useAnimations \}[^\n]+\n",''),(r"  const animate = useAnimations\(\)\n",''),(r" className=\{animate \? 'picking-wobble' : ''\}",'')])
sub(d/'src/features/game/CardView.tsx',[(r' transition-transform','')])
t=(d/'src/index.css').read_text(encoding='utf8'); i=t.find('picking-wobble'); print(t[max(0,i-500):i+60])
import subprocess
print(subprocess.run('grep -rn -i "motiontoggle\|anim\|playing\|latest" find-salt/src | head -30; grep -rn "picking\|motion" find-letter/src | grep -c motion',cwd=OUT,shell=True,capture_output=True,text=True,encoding='utf8').stdout)
sub(c/'lobby/GameLobbyFirebase.jsx',[(r'\n\s+whileHover=\{\{ y: -5 \}\}\n(\s+>\n\s+<RoomCard.*?)</motion\.div>',r'\n\1</div>')])
sub(d/'src/index.css',[(r'\n  \.anim-pop \{.*?(?=\n@keyframes picking)','\n}\n'),(r'\n@keyframes picking.*?\n\}\n(?=\n@media)','\n'),(r'\n@media \(prefers-reduced-motion: reduce\) \{\n  \.picking.*?\n\}\n','\n'),(r'\n@keyframes anim-pop \{.*?\n\}\n','\n')])
for f in (d/'src').rglob('*.tsx'):
    s=f.read_text(encoding='utf8'); s=re.sub(r"\s+data-anim-zone=(\{`[^`]*`\}|\{[^}]*\}|\"[^\"]*\")",'',s); f.write_text(s,encoding='utf8',newline='\n')
sub(d/'src/features/game/GameView.tsx',[(r' \|\| playing !== null','')])
for f in (OUT/'find-blog/src').rglob('*.astro'):
    s=f.read_text(encoding='utf8'); f.write_text(re.sub(r' lift(?=")|\blift ','',s),encoding='utf8',newline='\n')
