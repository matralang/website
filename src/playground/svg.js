import { isMatraAST } from "@matra/core/browser-async"

const elements = new Set(["svg", "g", "circle", "ellipse", "rect", "line", "polyline", "polygon", "path", "title", "desc"])
const containers = new Set(["svg", "g"])
const textElements = new Set(["title", "desc"])
const numbers = new Set(["width", "height", "x", "y", "cx", "cy", "r", "rx", "ry", "x1", "x2", "y1", "y2", "stroke-width", "opacity", "fill-opacity", "stroke-opacity"])
const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i
const numericList = /^[\d+\-.,\seE]+$/
const colors = new Set(["fill", "stroke"])

function validAttribute(name, value) {
  if (typeof value !== "string" && typeof value !== "number") return false
  const text = String(value)
  if (numbers.has(name)) return numeric.test(text) && Number.isFinite(Number(text))
  if (name === "viewBox" || name === "points") {
    const parts = text.trim().split(/[\s,]+/)
    return numericList.test(text) && parts.every(part => numeric.test(part) && Number.isFinite(Number(part))) &&
      (name === "viewBox" ? parts.length === 4 : parts.length >= 2 && parts.length % 2 === 0)
  }
  if (colors.has(name)) return /^(?:[a-z]+|#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8})$/i.test(text)
  if (name === "d") return /^[\d+\-.,\seE MmZzLlHhVvCcSsQqTtAa]+$/.test(text)
  if (name === "transform") {
    return /^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\(\s*[+\-\d.eE]+(?:[\s,]+[+\-\d.eE]+)*\s*\)\s*)+$/.test(text)
  }
  if (name === "role") return text === "img" || text === "presentation"
  return name === "aria-label"
}

function validateSvg(node) {
  if (!elements.has(node.tag)) throw new TypeError(`Unsupported SVG element: ${node.tag}`)
  for (const [name, value] of Object.entries(node.props)) {
    if (!validAttribute(name, value)) throw new TypeError(`Unsupported SVG attribute or value: ${name}`)
  }
  for (const child of node.children) {
    if (isMatraAST(child)) {
      if (!containers.has(node.tag)) throw new TypeError(`SVG element ${node.tag} cannot contain elements`)
      validateSvg(child)
    } else if (!textElements.has(node.tag) || typeof child !== "string") {
      throw new TypeError(`Unsupported content in SVG element: ${node.tag}`)
    }
  }
}

export function validateSvgNodes(value) {
  if (Array.isArray(value)) {
    for (const child of value) validateSvgNodes(child)
  } else if (isMatraAST(value)) {
    if (value.tag.toLowerCase() === "svg") {
      validateSvg(value)
    } else {
      // The HTML renderer emits names, comments, and script text without escaping.
      if (value.tag !== "$root" && value.tag !== "#comment" && !/^[a-z][\w.:-]*$/i.test(value.tag)) {
        throw new TypeError(`Invalid HTML element name: ${value.tag}`)
      }
      for (const name of Object.keys(value.props)) {
        if (!/^[a-z_:][\w.:-]*$/i.test(name)) throw new TypeError(`Invalid HTML attribute name: ${name}`)
      }
      if (value.tag === "#comment" && String(value.children[0] ?? "").includes(">")) {
        throw new TypeError("Unsupported HTML comment content")
      }
      if (value.tag.toLowerCase() === "script" && value.children.some(child =>
        isMatraAST(child) || (typeof child === "string" && child.includes("<"))
      )) {
        throw new TypeError("Unsupported script content")
      }
      for (const child of value.children) validateSvgNodes(child)
    }
  }
}
