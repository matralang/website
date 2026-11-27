import assert from "node:assert/strict"
import { validateSvgNodes } from "../src/playground/svg.js"

const node = (tag, props = {}, children = []) => ({ tag, props, children })
const svg = children => node("svg", { width: 64, height: 64, viewBox: "0 0 64 64" }, children)

assert.doesNotThrow(() => validateSvgNodes(node("article", {}, [
  svg([node("g", { transform: "rotate(45 32 32)" }, [
    node("circle", { cx: 32, cy: 32, r: 20, fill: "tomato" }),
    node("path", { d: "M0 0 L10 10 Z", stroke: "#123" }),
  ]), node("title", {}, ["Circle & path"])]),
])))

for (const invalid of [
  svg([node("script")]),
  svg([node("foreignObject")]),
  svg([node("circle", { onload: "alert(1)" })]),
  svg([node("circle", { fill: "url(https://example.com/image)" })]),
  svg([node("circle", { style: "fill:red" })]),
  svg([node("circle", { r: "20px" })]),
  svg([node("circle", {}, [node("script")])]),
  node("SVG"),
  node("div><svg"),
  node("div", { 'x"><svg': "" }),
  node("#comment", {}, ['--><svg onload="alert(1)">']),
  node("script", {}, ['</script><svg onload="alert(1)">']),
  node("script", {}, [node("span")]),
]) {
  assert.throws(() => validateSvgNodes(invalid), TypeError)
}

console.log("playground SVG validation tests passed")
