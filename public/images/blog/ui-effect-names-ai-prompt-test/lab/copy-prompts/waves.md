Add Distortion waves from Libraries.dev to my React app: a colourful wave
that opens from the element that started it and carries one view into
another, bending my own DOM as it passes.

Install: npm install distortion-waves (React 18+, WebGL2).

Usage:
import { useRef, useState } from "react";
import { DistortionWave } from "distortion-waves";

function Transfer() {
  const [sent, setSent] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <DistortionWave
      revealed={sent}
      source={button}
      revealedContent={<Receipt />}
      overlay={<button ref={button} onClick={() => setSent(true)}>Confirm</button>}
      style={{ width: 620, borderRadius: 28, overflow: "hidden" }}
    >
      <Review />
    </DistortionWave>
  );
}

- revealed: true sends the wave out, false collapses it into the source.
- children / revealedContent: the two views, my own DOM, stacked; give both an opaque background. With no revealedContent the wave carries the element into itself (start it with ref.play()).
- source: the element, ref or rect it opens from (the button, edge or avatar). Default: the control that was just pressed. A click on the source leans the wave toward the pointer; focus sets that point by hand.
- overlay: content that stays above the wave, unbent and live (the button that starts it, a spinner, a video). The wave bends a picture of the views, so anything animating inside them stands still while it passes.
- type: "vertical" (up from a button at the bottom), "horizontal" (right from a tall source at the left) or "center" (a ring from an avatar or icon in a dialog, the source held sharp so it can change in place).
- palette: "colorful" | "green" | "ocean" | "sunset" | "mono" | a hex colour. waveStyle: anticipation, travel, returnSpeed, amplitude, lensWidth, aberration, blur, rimWidth, particleCount…
- cornerRadius defaults to the element's own border-radius: give the element its corners and overflow: hidden.
- onFinish(revealed), scrub (0–1), live, resolution, reducedMotion; ref: play(), reverse(), reset(), prepare().
- Images and fonts from another origin need CORS to appear in the picture; iframes are left out.

Match it to my app: pick the type from where the action starts, pass the element that starts it as source, and keep that element in overlay if it should stay live.

The package is MIT. Docs: https://libraries.dev/waves