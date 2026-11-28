import { lineChart, scatterPlot, toSVG } from "@matra/graphics"

const chartDefinitions = [
  {
    id: "line-chart",
    functionName: "lineChart",
    render: lineChart,
    points: [
      { x: 1, y: 2 },
      { x: 2, y: 4.5 },
      { x: 3, y: 3.2 },
      { x: 4, y: 6 },
      { x: 5, y: 5.1 },
    ],
  },
  {
    id: "scatter-plot",
    functionName: "scatterPlot",
    render: scatterPlot,
    points: [
      { x: 1, y: 2.4 },
      { x: 2, y: 5.2 },
      { x: 3, y: 3.6 },
      { x: 4, y: 6.4 },
      { x: 5, y: 4.1 },
      { x: 6, y: 5.7 },
    ],
  },
]

export function renderChartDemos(copy, locale) {
  if (!copy || typeof copy !== "object" || !copy.axisLabels) {
    throw new TypeError("Chart demo copy must include axis labels and localized chart copy.")
  }
  if (locale !== "ja" && locale !== "en") {
    throw new TypeError(`Unsupported chart demo locale: ${locale}`)
  }
  for (const axis of ["x", "y"]) {
    if (typeof copy.axisLabels[axis] !== "string") {
      throw new TypeError(`Chart demo ${axis} axis label must be a string.`)
    }
  }

  return chartDefinitions.map(definition => {
    const text = copy[definition.id]
    if (!text || typeof text.title !== "string" || typeof text.description !== "string") {
      throw new TypeError(`Missing localized copy for chart demo: ${definition.id}`)
    }
    const options = {
      title: text.title,
      xLabel: copy.axisLabels.x,
      yLabel: copy.axisLabels.y,
    }
    const chart = definition.render(definition.points, options)
    const source = `import { ${definition.functionName}, toSVG } from "@matra/graphics";

const points = ${JSON.stringify(definition.points, null, 2)};
const svg = toSVG(${definition.functionName}(points, ${JSON.stringify(options, null, 2)}));`

    return {
      id: definition.id,
      title: text.title,
      description: text.description,
      fileName: `${locale}-${definition.id}.svg`,
      source,
      svg: toSVG(chart),
    }
  })
}
