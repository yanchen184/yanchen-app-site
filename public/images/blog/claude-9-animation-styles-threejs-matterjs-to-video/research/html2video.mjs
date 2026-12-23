#!/usr/bin/env node
// html2video: render a page that exposes window.renderAt(t) into an MP4, frame by frame.
// usage: node html2video.mjs <url> <out.mp4> [--sec 3] [--fps 30] [--w 540] [--h 960] [--workers 1] [--crf 20]
import { chromium } from 'playwright'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

const argv = process.argv.slice(2)
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1] }
const [url, out] = argv
if (!url || !out) { console.error('usage: html2video <url> <out.mp4> [--sec 3] [--fps 30] [--w 540] [--h 960] [--workers 1]'); process.exit(2) }
const SEC = +opt('sec', 3), FPS = +opt('fps', 30), W = +opt('w', 540), H = +opt('h', 960)
const WORKERS = +opt('workers', 1), CRF = opt('crf', '20')
const total = Math.round(SEC * FPS)
const dir = mkdtempSync(join(tmpdir(), 'h2v-'))
const t0 = Date.now()
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const errors = []
async function worker(from, to) {
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(url, { waitUntil: 'load' })
  await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 })
  // The first 2D-canvas screenshot after load can rasterize differently from later ones; render and discard one frame.
  await page.evaluate(t => window.renderAt(t), from / FPS)
  await page.screenshot({ type: 'jpeg' })
  for (let f = from; f < to; f++) {
    await page.evaluate(t => window.renderAt(t), f / FPS)
    await page.screenshot({ path: join(dir, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 })
  }
  await page.close()
}
const chunk = Math.ceil(total / WORKERS)
await Promise.all(Array.from({ length: WORKERS }, (_, i) => worker(i * chunk, Math.min(total, (i + 1) * chunk))))
await browser.close()
const t1 = Date.now()
const ff = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(dir, '%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', CRF, out], { stdio: 'inherit' })
rmSync(dir, { recursive: true, force: true })
const t2 = Date.now()
console.log(JSON.stringify({ out, frames: total, workers: WORKERS, capture_s: (t1 - t0) / 1000, encode_s: (t2 - t1) / 1000, ms_per_frame: Math.round((t1 - t0) / total), errors: errors.length ? errors : 'none' }))
process.exit(ff.status ?? 1)
