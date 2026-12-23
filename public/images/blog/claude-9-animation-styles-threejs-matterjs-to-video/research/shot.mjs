import { chromium } from 'playwright'
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 540, height: 960 } })
await page.goto(process.argv[2], { waitUntil: 'load' }); await page.waitForFunction(() => window.ready === true)
await page.evaluate(() => window.renderAt(1))
const a = Date.now(); await page.screenshot({ timeout: 170000 }); console.log('screenshot ms', Date.now() - a)
const b = Date.now(); await page.evaluate(() => { window.renderAt(1.5); return document.querySelector('canvas').getContext('2d').getImageData(0, 0, 1, 1).data[0] }); console.log('getImageData ms', Date.now() - b)
await browser.close()
