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
  for (const route of ["/play/", "/en/play/"]) {
    await page.goto(`${origin}${route}`)
    async function run(source, state) {
      await page.locator("#playground-source").fill(source)
      await page.locator("#playground-run").click()
      await page.locator(`#playground-status[data-state="${state}"]`).waitFor()
    }

    await run('article { p { "Before" }; svg(width=64 height=64 viewBox="0 0 64 64") { circle(cx=32 cy=32 r=20 fill="tomato") {} } }', "success")
    const preview = page.frameLocator("#playground-preview")
    const circle = preview.locator("svg circle")
    await circle.waitFor()
    assert.deepEqual(await circle.evaluate(element => ({
      namespace: element.namespaceURI,
      cx: element.getAttribute("cx"),
      cy: element.getAttribute("cy"),
      r: element.getAttribute("r"),
      fill: getComputedStyle(element).fill,
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
    })), { namespace: "http://www.w3.org/2000/svg", cx: "32", cy: "32", r: "20", fill: "rgb(255, 99, 71)", width: 40, height: 40 })
    assert.equal(await preview.locator("p").textContent(), "Before")

    for (const source of [
      'svg { script { "alert(1)" } }',
      'svg { foreignObject { p { "unsafe" } } }',
      'svg { circle(r=20 onload="alert(1)") {} }',
      'svg { circle(r=20 fill="url(https://example.com/image)") {} }',
      'svg { a(href="https://example.com") {} }',
    ]) {
      await run(source, "error")
      assert.match(await page.locator("#playground-status").textContent(), /Unsupported SVG/)
      assert.equal(await page.locator("#playground-preview").getAttribute("srcdoc"), "")
    }
    await run('p { "HTML still works" }', "success")
    assert.equal(await preview.locator("p").textContent(), "HTML still works")
  }
  console.log("playground browser tests passed")
} finally {
  if (browser) await browser.close()
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
}
