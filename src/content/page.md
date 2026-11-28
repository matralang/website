# Shared page body

The site renderer uses this Matra template for page content. Copy and styles remain in their own source files.

````page.matra
let content = page.data;
main {
  section.hero {
    div.shell.hero-inner {
      p.eyebrow { content.eyebrow }
      h1 { content.heading }
      p.lede { content.intro }
      div.actions {
        ...for (action in content.actions) {
          a(class=action.className href=action.href) { action.label }
        }
      }
      p.release-note { content.releaseNote }
      if (content.quickInstall) {
        div.quick-install {
          p { content.quickInstall.status }
          div.code-card {
            pre { code { content.quickInstall.command } }
          }
        }
      }
    }
  }
  if (content.getStarted) {
    section.showcase(id="get-started") {
      div.shell {
        div.section-heading {
          h2 { content.getStarted.title }
          p { content.getStarted.status }
        }
        div.spec-document {
          ...for (step in content.getStarted.sections) {
            article.spec-section {
              h3 { step.title }
              p { step.text }
              pre { code { step.code } }
              a.text-link(href=step.link) { step.linkLabel }
            }
          }
        }
        p.playground-help { content.getStarted.notice }
      }
    }
  }
  section.showcase {
    div.shell {
      if (!content.specSections) {
        div.section-heading {
          p.eyebrow { content.sampleEyebrow }
          h2 { content.sampleTitle }
          p { content.sampleDescription }
        }
      }
      if (content.specSections) {
        div.spec-document {
          if (content.specLegendEnabled) {
            ul.spec-legend(aria-label=content.specLegendLabel) {
              ...for (item in content.specLegend) {
                li {
                  span(class=("syntax-swatch syntax-" + item.type)) {}
                  span { item.label }
                }
              }
            }
          }
          ...for (section in content.specSections) {
            article.spec-section {
              p.card-index { section.index }
              h3 { section.title }
              p { section.text }
              if (section.codeParts) {
                pre {
                  code {
                    ...for (part in section.codeParts) {
                      if (part.type == "plain") {
                        part.text
                      } else {
                        span(class=("syntax-" + part.type)) { part.text }
                      }
                    }
                  }
                }
              }
              if (!section.codeParts && section.code) {
                pre { code { section.code } }
              }
            }
          }
        }
      }
      if (content.sampleEnabled && !content.playgroundEnabled && !content.specSections) {
        div.sample-comparison {
          p.playground-help { content.sampleExplanation }
          div.showcase-grid {
            article.code-card {
              header.code-header {
                span { "MARKDOWN" }
                small { "example.md" }
              }
              pre { code { content.sampleSource } }
            }
            article.code-card {
              header.code-header {
                span { "HTML" }
                small { "generated output" }
              }
              pre { code { content.sampleOutput } }
            }
          }
        }
      }
      if (content.playgroundEnabled) {
        div.playground-panel(id="playground" data-playground="true") {
          div.playground-heading {
            div {
              p.eyebrow { "MATRA DOCUMENT" }
              h3 { content.playgroundLabel }
            }
            div.playground-actions {
              button.button.primary(id="playground-run" type="button") {
                content.playgroundRunLabel
              }
              button.button.secondary(id="playground-stop" type="button" disabled=true) {
                content.playgroundStopLabel
              }
            }
          }
          p.playground-help { content.playgroundHelp }
          div.playground-grid {
            div.playground-editor {
              label(for="playground-source") { content.playgroundLabel }
              textarea(
                id="playground-source"
                rows="16"
                spellcheck="false"
                autocapitalize="off"
                autocomplete="off"
                aria-label=content.playgroundLabel
              ) { content.playgroundSource }
            }
            div.playground-output {
              p.playground-output-label { content.playgroundPreviewLabel }
              iframe(
                id="playground-preview"
                title=content.playgroundPreviewLabel
                sandbox=""
                referrerpolicy="no-referrer"
              ) {}
            }
          }
          p.playground-status(
            id="playground-status"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          ) { content.playgroundInitialStatus }
        }
      }
    }
  }
  if (content.demosEnabled) {
    section.showcase.demo-section(id="demos") {
      div.shell {
        div.section-heading {
          p.eyebrow { "INTERACTIVE DEMOS" }
          h2 { content.demosTitle }
          p { content.demosDescription }
        }
        p.playground-help { content.demosScope }
        div.showcase-grid {
          ...for (demo in content.demos) {
            article.demo-card(data-demo=demo.id data-demo-label=demo.title) {
              h3 { demo.title }
              p.playground-help { demo.description }
              div.demo-controls {
                ...for (control in demo.controls) {
                  div.demo-control {
                    label(for=control.inputId) { control.label }
                    output(for=control.inputId) { control.value }
                    input(
                      id=control.inputId name=control.name type=control.type
                      min=control.min max=control.max step=control.step value=control.value
                      disabled=true required=true aria-describedby=("demo-status-" + demo.id)
                    ) {}
                  }
                }
              }
              div.demo-preview(data-demo-preview=true) { demo.preview }
              p.playground-status(
                id=("demo-status-" + demo.id)
                data-demo-status=true role="status" aria-live="polite" aria-atomic="true"
              ) { content.demosInitialStatus }
              details.demo-source {
                summary { content.demosSourceLabel }
                pre { code(data-demo-source=true) { demo.source } }
              }
            }
          }
        }
      }
    }
  }
  if (content.chartDemosEnabled) {
    section.showcase.demo-section(id="charts") {
      div.shell {
        div.section-heading {
          p.eyebrow { "GRAPHICS API" }
          h2 { content.chartDemosTitle }
          p { content.chartDemosDescription }
        }
        p.playground-help { content.chartDemosScope }
        div.showcase-grid {
          ...for (demo in content.chartDemos) {
            article.demo-card(data-chart=demo.id) {
              h3 { demo.title }
              p.playground-help { demo.description }
              div.demo-preview {
                img(src=demo.src alt=demo.title width=480 height=320) {}
              }
              details.demo-source {
                summary { content.chartDemosSourceLabel }
                pre { code { demo.source } }
              }
            }
          }
        }
      }
    }
  }
  if (!content.specSections) {
    section.features {
      div.shell {
        div.section-heading {
          p.eyebrow { content.featuresEyebrow }
          h2 { content.featuresTitle }
        }
        div.feature-grid {
          ...for (card in content.cards) {
            article.feature-card {
              p.card-index { card.index }
              h3 { card.title }
              p { card.text }
              if (card.code) {
                pre { code { card.code } }
              }
              ...for (link in card.links) {
                a.text-link(href=link.href) { link.label }
              }
            }
          }
        }
      }
    }
  }
  section.notice-section {
    div.shell.notice-card {
      div {
        p.eyebrow { content.noticeEyebrow }
        h2 { content.noticeTitle }
        p { content.notice }
      }
      a.button.secondary(href=content.noticeLink) { content.noticeLinkLabel }
    }
  }
}
````
