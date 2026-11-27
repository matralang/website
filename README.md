# Matra Website

[English](./README.md) | [日本語](./README.ja.md)

The official Matra website for developers arriving from the technical book distributed at TechBookFest. It prioritizes CLI setup, runnable examples, data model/AST/grammar specifications, and public APIs and source, with matching Japanese and English pages. Broader introductory content is planned alongside GUI builder development; the builder is not presented as available.

## Development

Use Node.js 22 or 24.

```sh
npm ci
npm test
npm run build
npm run serve
```

All pages and assets are published through `@matra/site-generation`. The Matra templates are named code blocks inside readable Markdown documents: `src/content/page.md` renders page bodies, and `src/content/site.md` is the shared document layout. The site-generation preview keeps each page's copy in that Markdown file's YAML front matter; `src/site-generation-preview/pages.mjs` contains only route and source configuration. Each page requires exactly one Markdown `#` heading, which supplies its visible `h1` and defaults the document `<title>`; an explicit front-matter `title` overrides only the document title. Styles and browser JavaScript stay in their own files. `src/build.mjs` extracts the named Matra blocks, executes the runnable example, prepares demo data, bundles browser scripts with esbuild, and passes page data, source, layouts, and components directly to `generateSite()`. The site-generation preview defines a `Card(props, children)` component in `src/site-generation-preview/components/` and reuses it from both a page and its layout.

Source/output panels display the complete `src/content/example.md` beside its actual renderer output. Include the front matter and JavaScript value fence, not just the Matra entry: readers need to see where `content` comes from. The shared bilingual explanation describes the value binding.

The example shares `content.title` with `h1` and calls the JavaScript `content.pageTitle` function to append the site name for `title`. Passing a function, rather than merely sharing static data, demonstrates why `.js.part` is used. The function runs during the build, not in the generated page.

Core 0.3.1 and site-generation 0.1.0 support named ESM module fences, imports between fences, and Python fences in literate documents. Site pages and layouts resolve prepared dependencies from the site root; the build-time example uses the repository root. This enables reusable helpers and richer build-time data processing, but does not reduce the current site's page-data boilerplate by itself. Python execution uses bundled Pyodide and is not a security sandbox.

`generateSite()` accepts page data and Matra source as JavaScript objects, so the build does not need to generate Markdown front matter as an intermediate file. The preview instead reads each page's authored YAML front matter and passes it directly to the API. Site-generation components are compiled from `.matra` sources in `site.components` and passed to pages and layouts. A component such as `fn Card(props, children) { ... }` can be called with `Card({ title: "Heading" }, [p { "Body" }])`; it expands to ordinary HTML without FrontMatter or Shadow DOM. The preview exercises this in both its page and layout.

The interactive demos and Playground Worker use Core's asynchronous browser parser with ESM code splitting. Their initial static import graphs stay within the 32 KB and 128 KB budgets; Acorn is emitted as a separate chunk and loaded only when a document contains JavaScript syntax. The tokenizer chunk is still downloaded when needed, so this lowers initial transfer rather than total bytes. The browser builds must keep ESM splitting enabled and publish all emitted chunks.

Prefer pretty HTML where formatting preserves content and display. The comparison example uses the renderer's `pretty: true` option. The current renderer can insert significant whitespace between inline elements or inside nested preformatted content, so arbitrary Playground documents and demos retain compact output. Site pages also retain compact output because the current site-generation package does not expose a pretty setting. Do not post-process generated HTML to work around these limitations.

The build recreates `.matra-site/assets/` as temporary staging for browser bundles and passes its path to `generateSite()`. Page data and sources are passed directly in memory; no generated page/layout files or site config are written. Only build trusted Matra source; the literate API is experimental and Node.js-only.

Brand assets are grouped in `src/assets/brand/`: `logo-horizontal.svg` (mark with path-based MatraLang lettering to its right) is used in the header and footer; `logo-stacked.svg` provides the lettering below the mark; `logo-mark.svg` is mark-only for the favicon; and `og-image.png` is a 1280×800 social preview image. Replace the SVG variants together and regenerate the PNG when the logo changes. For example, with librsvg and ImageMagick: `rsvg-convert -w 1120 -h 560 src/assets/brand/logo-stacked.svg | magick png:- -background '#f3f7fd' -gravity center -extent 1280x800 -alpha remove -alpha off PNG24:src/assets/brand/og-image.png`. The logo retains its 2:1 aspect ratio and is centered on the 1280×800 canvas. These files are copied to `assets/brand/` at build time. The site UI uses the logo blue (`#006fe5`) with deeper blue accents and cool, light-blue neutrals. The absolute OGP image URL uses `SITE_ORIGIN` (default `https://www.matralang.org`, with no trailing slash) and `SITE_BASE_PATH`.

To add, update, or remove a page, edit its Japanese and English definitions in `src/content/pages.mjs`, including navigation and sitemap links. Update the expected route list in `test/run.js` when changing public routes. The preview routes retain their own page/layout sources in `src/site-generation-preview/`, but now use the same build and output manifest as the rest of the site.

## URLs

| URL | Purpose |
| --- | --- |
| `/`, `/en/` | Japanese and English home pages |
| `/about/`, `/en/about/` | What Matra is |
| `/examples/`, `/en/examples/` | Build-time example and interactive SVG/MathML demos |
| `/docs/`, `/en/docs/` | Setup and documentation |
| `/spec/`, `/en/spec/` | v0.3 specifications and release scope |
| `/play/`, `/en/play/` | HTML-only browser Playground |
| `/packages/`, `/en/packages/` | Published packages |
| `/blog/`, `/en/blog/` | Development log |

The existing `/spec/data-model/`, `/spec/ast/`, `/spec/grammar/`, and `/spec/parser/` URLs remain available as overview pages. Set `SITE_BASE_PATH` for GitHub Pages project paths; CI obtains it from the Pages configuration.

The site-generation demonstration pages remain available at `/site-generation-preview/` and `/en/site-generation-preview/`.

Home links return to the matching language (`/` or `/en/`). `npm test` checks the full
Core/HTML/site-generation dependency tree, the complete expected route set, page metadata and headings,
internal links and script/stylesheet references with and without a base path, and byte-identical HTML
for every route on repeated builds. Isolated migration tests cover page addition, updates, deletion,
route changes, asset updates/deletion, unmanaged-file preservation, and output/manifest preservation
after page-rendering or asset-build failures.

The migration retains all 26 public routes. The stylesheet intentionally moves from `/app.css` to
`/assets/app.css`; browser bundle names are unchanged. During migration, all 24 pre-existing non-preview
pages matched the old HTML after this stylesheet URL substitution, and CSS/JavaScript contents matched.
The preview copy now describes the unified build. Browser checks of navigation, responsive layouts,
Playground execution, and demos remain necessary before publishing a release.

## Deployment

GitHub Pages deploys only from `production`. Push the verified commit to `production` to publish, or manually run the Pages workflow on that branch. The `github-pages` environment must allow only the `production` branch. Pushes to `develop` or `main` do not deploy.

## Scope

The website build uses `@matra/core@0.3.1`, `@matra/site-generation@0.1.0`, and `@matra/html@0.3.1`. The literate API remains experimental, targets Node.js 22/24, and does not require Rust, a neighboring checkout, or an additional compiler download at runtime. The generated site is static HTML/CSS plus client/Worker assets for the Playground and focused demos.

`dist/.matra-site-manifest.json` tracks generated pages and assets between builds. The build does not delete `dist/`: the generator removes only obsolete managed files and preserves files outside the manifest. Failed builds preserve the previous published output and manifest. When migrating an existing `dist/` without a manifest, review and remove obsolete old outputs such as `app.css` manually; a fresh checkout generates only the new output paths.

Dependency audit warnings remain unresolved and are not cleared by this migration. Review `npm audit` and assess their impact before publishing.

`/examples/` and `/en/examples/` include an SVG demo with circle count/radius controls and a MathML `a × x²` demo with coefficient a/input x controls. Numeric inputs are checked for range and step before being passed into fixed Matra documents. The Core browser API and HTML renderer update both the preview and executed source. Arbitrary code is not accepted; execution runs on the main thread, not in a Worker. Initial results are generated at build time and remain visible without JavaScript (controls are disabled).

These demonstrate Core/HTML v0.3.1 document structure and browser-native SVG/MathML, not dedicated `@matra/graphics`/`@matra/math` API support, symbolic computation, or mathematical equivalence. Numeric calculation uses Core's basic arithmetic. Demo definitions, validation, and rendering live in `src/demos/render.mjs`; bilingual copy lives in `src/content/pages.mjs`. `npm test` verifies input bounds, output, bilingual pages, and base paths.

`/play/` and `/en/play/` provide an HTML-only browser Playground prototype. It bundles the Core browser API and HTML renderer into a Worker, with explicit Run, manual stop, a 10-second timeout, syntax/runtime error display, and a sandboxed iframe preview.

A representative integrated Chromium measurement was 3,374 bytes for the client (1,464 bytes gzip) and 17,588 bytes for the Worker (5,722 bytes gzip). A short sample responded in 25 ms on its first run and 16–18 ms over the next four runs. These are local observations, not performance guarantees.

SVG nodes in HTML output support `svg`, `g`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`, `path`, `title`, and `desc`, with a restricted set of geometry, paint, transform, and accessibility attributes. Unsupported elements, attributes, and values produce an error; links, styles, and external resources are not supported. Run `npm run test:browser` after installing Playwright's Chromium (`npx playwright install chromium`) to exercise the preview.

Allowed attributes are `width`, `height`, `viewBox`, `x`, `y`, `cx`, `cy`, `r`, `rx`, `ry`, `x1`, `x2`, `y1`, `y2`, `points`, `d`, `fill`, `stroke`, `stroke-width`, `opacity`, `fill-opacity`, `stroke-opacity`, `transform`, `role`, and `aria-label`. Geometry uses unitless numbers, and colors use names or hex values. To prevent markup from bypassing SVG validation, HTML names are checked, comments cannot contain `>`, and script content cannot contain `<` or child elements.

The Playground is experimental and does not provide Math, JavaScript module imports, copy/download, or a general-purpose security sandbox. Worker termination and iframe sandboxing do not guarantee isolation from malicious source. Do not run untrusted source or input containing sensitive information. The `@matra/core/experimental/literate` API is also Node.js-only and provides no OS sandbox or timeout guarantee.
