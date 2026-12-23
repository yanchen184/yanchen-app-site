Write ONE self-contained HTML file that renders this animation.

Hard requirements:
1. One <canvas> filling a fixed 540x960 (9:16) stage. Body margin 0, black page background.
2. Animation length 3 seconds, looping.
3. Expose window.renderAt(t) (t in seconds). The frame must be a pure function of t: no reliance on frame count, Date.now() or performance.now() inside rendering. Calling renderAt(2) directly, or stepping 0..2 in 1/30 s steps, or calling renderAt(2.9) then renderAt(2), must all draw identical pixels.
4. Any randomness uses a seeded PRNG (e.g. mulberry32) that is re-seeded whenever the state is rebuilt. Simulations (physics) restart from t=0 when t goes backwards.
5. Set window.ready = true once renderAt can be called. Also run a requestAnimationFrame loop that calls renderAt(elapsed % 3) for normal preview, unless the URL contains ?capture=1.
6. Libraries only if the style needs them, loaded from jsDelivr with pinned versions (three@0.170.0 as ES module via importmap, matter-js@0.20.0). For WebGL use preserveDrawingBuffer: true.
7. No external images or fonts.

Style:
Blueprint 藍圖 (blueprint). Prussian-blue background (#0b3d91 range) with a fine 1px grid. A simple machine/house outline is drawn stroke-by-stroke in white 1px-2px lines, then dimension lines with arrowheads and measurements appear. Monospace annotations.

Return only the HTML in one ```html code block.