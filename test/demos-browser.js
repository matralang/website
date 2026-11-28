import assert from "node:assert/strict"
import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { chromium } from "playwright"

const dist = path.resolve("dist")
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname
  const file = path.resolve(dist, `.${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`)
  if (!file.startsWith(`${dist}${path.sep}`)) {
    response.writeHead(403).end()
    return
  }
  try {
    const body = await readFile(file)
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" }[path.extname(file)] ?? "application/octet-stream"
    response.writeHead(200, { "content-type": type }).end(body)
  } catch (error) {
    if (error.code !== "ENOENT") console.error(error)
    response.writeHead(error.code === "ENOENT" ? 404 : 500).end()
  }
})

await new Promise(resolve => server.listen(0, "127.0.0.1", resolve))
let browser
try {
  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const origin = `http://127.0.0.1:${server.address().port}`

  for (const route of ["/examples/", "/en/examples/"]) {
    await page.goto(`${origin}${route}`)
    const locale = route.startsWith("/en/") ? "en" : "ja"
    for (const [id, pointCount, functionName] of [
      ["line-chart", 5, "lineChart"],
      ["scatter-plot", 6, "scatterPlot"],
    ]) {
      const card = page.locator(`[data-chart="${id}"]`)
      const image = card.locator("img")
      await image.waitFor()
      const imageSelector = `[data-chart="${id}"] img`
      await page.waitForFunction(selector => {
        const element = document.querySelector(selector)
        return element?.complete && element.naturalWidth === 480 && element.naturalHeight === 320
      }, imageSelector)

      assert.equal(await image.getAttribute("alt"), await card.locator("h3").textContent())
      assert.equal(
        new URL(await image.getAttribute("src"), origin).pathname,
        `/assets/${locale}-${id}.svg`,
      )
      const source = await card.locator("pre code").textContent()
      assert.ok(source.includes(`import { ${functionName}, toSVG }`))
      assert.equal((source.match(/"x":/g) ?? []).length, pointCount)
    }
  }
  console.log("Graphics chart browser tests passed")
} finally {
  if (browser) await browser.close()
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
}
