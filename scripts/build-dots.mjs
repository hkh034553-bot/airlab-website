/**
 * Turns the hero words, research-area icons, page pictures and lab mark into dot grids
 * (src/content/dots.json), so the site ships numbers instead of an Urdu webfont and images.
 *
 *   node scripts/build-dots.mjs            (set BROWSER_PATH if Edge/Chrome is elsewhere)
 */
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const root = path.resolve(import.meta.dirname, '..')
const browserPath =
  process.env.BROWSER_PATH ||
  [
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((p) => fs.existsSync(p))

const font = fs
  .readFileSync(path.join(root, 'node_modules/@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-700-normal.woff2'))
  .toString('base64')

const latin = fs
  .readFileSync(path.join(root, 'node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2'))
  .toString('base64')
const mark = fs.readFileSync(path.join(root, 'public/air-lab-mark.png')).toString('base64')

const WORDS = { education: 'تعلیم', health: 'صحت', identity: 'شناخت', home: 'گھر', travel: 'سفر' }
const GRID = { cols: 112, rows: 70 }

// 100 x 100 drawings, sampled onto a small grid.
const ICONS = {
  security: '<path d="M50 6 88 20v28c0 24-16 39-38 47C28 87 12 72 12 48V20Z" fill="none" stroke="#000" stroke-width="11"/><path d="m33 50 13 13 23-26" fill="none" stroke="#000" stroke-width="11"/>',
  slm: '<rect x="25" y="25" width="50" height="50" fill="none" stroke="#000" stroke-width="11"/><rect x="43" y="43" width="14" height="14"/><path d="M36 4v16M50 4v16M64 4v16M36 80v16M50 80v16M64 80v16M4 36h16M4 50h16M4 64h16M80 36h16M80 50h16M80 64h16" stroke="#000" stroke-width="7"/>',
  vision: '<path d="M4 50C18 26 33 17 50 17s32 9 46 33C82 74 67 83 50 83S18 74 4 50Z" fill="none" stroke="#000" stroke-width="10"/><circle cx="50" cy="50" r="17"/>',
  speech: '<path d="M10 38v24M23 24v52M36 40v20M50 8v84M64 32v36M77 20v60M90 40v20" stroke="#000" stroke-width="9"/>',
  agents: '<path d="M50 50 18 20M50 50l34-28M50 50 20 82M50 50l32 30" stroke="#000" stroke-width="7"/><circle cx="50" cy="50" r="17"/><circle cx="17" cy="19" r="12"/><circle cx="84" cy="21" r="12"/><circle cx="19" cy="82" r="12"/><circle cx="83" cy="81" r="12"/>',
}

const PAGES = {
  projects: '<path d="M50 6 92 28 50 50 8 28Z"/><path d="m8 50 42 22 42-22M8 72l42 22 42-22" fill="none" stroke="#000" stroke-width="9"/>',
  grants: '<circle cx="50" cy="36" r="27" fill="none" stroke="#000" stroke-width="11"/><path d="m31 58-9 38 28-15 28 15-9-38" fill="none" stroke="#000" stroke-width="10"/><circle cx="50" cy="36" r="9"/>',
  papers: '<path d="M16 5h46l24 24v66H16Z" fill="none" stroke="#000" stroke-width="9"/><path d="M60 8v24h24M32 50h38M32 64h38M32 78h24" fill="none" stroke="#000" stroke-width="8"/>',
  blogs: '<path d="M8 92 16 66 68 14l18 18-52 52Z" fill="none" stroke="#000" stroke-width="10"/><path d="m56 26 18 18M50 93h43" stroke="#000" stroke-width="9"/>',
  team: '<circle cx="50" cy="27" r="16"/><path d="M22 90c0-24 11-37 28-37s28 13 28 37Z"/><circle cx="16" cy="38" r="10"/><circle cx="84" cy="38" r="10"/><path d="M0 80c0-17 6-26 16-26 4 0 7 1 9 4-5 6-8 13-9 22ZM100 80c0-17-6-26-16-26-4 0-7 1-9 4 5 6 8 13 9 22Z"/>',
  performers: '<path d="m50 5 13 30 33 3-25 22 8 33-29-18-29 18 8-33L4 38l33-3Z"/>',
  gallery: '<rect x="6" y="14" width="88" height="72" fill="none" stroke="#000" stroke-width="9"/><circle cx="32" cy="38" r="9"/><path d="m12 80 26-26 14 13 20-24 18 21v16Z"/>',
  contact: '<rect x="5" y="19" width="90" height="62" fill="none" stroke="#000" stroke-width="9"/><path d="m8 24 42 33 42-33" fill="none" stroke="#000" stroke-width="9"/>',
  apply: '<path d="M4 48 96 6 70 94 45 62Z" fill="none" stroke="#000" stroke-width="9"/><path d="M45 62 92 10" stroke="#000" stroke-width="8"/>',
  missing: '<path d="M27 32c1-15 11-24 24-24 14 0 24 9 24 22 0 18-25 19-25 38" fill="none" stroke="#000" stroke-width="13"/><circle cx="50" cy="88" r="9"/>',
}

const browser = await puppeteer.launch({ executablePath: browserPath, headless: true })
try {
  const page = await browser.newPage()
  await page.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${font})}@font-face{font-family:S;font-weight:400 900;src:url(data:font/woff2;base64,${latin})}</style><p style="font-family:N">تعلیم</p>`)
  const out = await page.evaluate(
    async ({ WORDS, GRID, ICONS, PAGES, mark }) => {
      await document.fonts.load('200px N', 'تعلیم')
      await document.fonts.load('800 200px S', 'AIR Lab')
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { willReadFrequently: true })

      // Average ink per cell gives the dot size, like a halftone print.
      const sample = (cols, rows, cell, floor) => {
        const { data, width } = ctx.getImageData(0, 0, cols * cell, rows * cell)
        const dots = []
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            let sum = 0
            for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) sum += data[((r * cell + y) * width + c * cell + x) * 4 + 3]
            const ink = sum / (cell * cell * 255)
            if (ink > floor) dots.push(c, r, Math.min(9, Math.round(ink * 9)))
          }
        return dots
      }

      const drawWord = (text, cols, rows, cell, pad, font = '200px N') => {
        canvas.width = cols * cell
        canvas.height = rows * cell
        ctx.font = font
        const m = ctx.measureText(text)
        const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
        const k = Math.min((canvas.width - 2 * pad * cell) / w, (canvas.height - 2 * pad * cell) / h)
        ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2)
        const x = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2
        const y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
        ctx.fillText(text, x, y)
        // Thicken a little so hairlines survive the grid.
        ctx.lineWidth = 4
        ctx.lineJoin = 'round'
        ctx.strokeText(text, x, y)
        ctx.setTransform(1, 0, 0, 1, 0, 0)
      }

      const words = {}
      for (const [key, text] of Object.entries(WORDS)) {
        drawWord(text, GRID.cols, GRID.rows, 10, 2)
        words[key] = sample(GRID.cols, GRID.rows, 10, 0.22)
      }

      // Icons are drawn small (cards) and large (the scroll scene and page headers).
      const picture = async (src, size, cell, floor) => {
        const img = new Image()
        img.src = src
        await img.decode()
        canvas.width = canvas.height = size * cell
        const k = Math.min(canvas.width / img.width, canvas.height / img.height)
        ctx.drawImage(img, (canvas.width - img.width * k) / 2, (canvas.height - img.height * k) / 2, img.width * k, img.height * k)
        return sample(size, size, cell, floor)
      }
      const svg = (body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-3 -3 106 106">${body}</svg>`)
      const icons = {}
      const glyphs = {}
      for (const [key, body] of Object.entries(ICONS)) {
        icons[key] = await picture(svg(body), 19, 12, 0.2)
        glyphs[key] = await picture(svg(body), 44, 10, 0.25)
      }
      for (const [key, body] of Object.entries(PAGES)) glyphs[key] = await picture(svg(body), 44, 10, 0.25)
      drawWord('ع', 19, 19, 12, 1)
      icons.language = sample(19, 19, 12, 0.2)
      drawWord('ع', 44, 44, 10, 2)
      glyphs.language = sample(44, 44, 10, 0.25)
      glyphs.mark = await picture('data:image/png;base64,' + mark, 44, 10, 0.25)
      drawWord('AIR Lab', 150, 40, 10, 1, '800 200px S')
      const wordmark = sample(150, 40, 10, 0.25)
      return { words, icons, glyphs, wordmark }
    },
    { WORDS, GRID, ICONS, PAGES, mark },
  )
  fs.writeFileSync(path.join(root, 'src/content/dots.json'), JSON.stringify({ grid: GRID, iconGrid: 19, glyphGrid: 44, wordmarkGrid: { cols: 150, rows: 40 }, ...out }))
  for (const [k, v] of Object.entries({ ...out.words, ...out.glyphs, wordmark: out.wordmark })) console.log(k, v.length / 3, 'dots')
} finally {
  await browser.close()
}
