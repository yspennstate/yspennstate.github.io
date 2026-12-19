# Math Brain

[Open the research atlas](https://yspennstate.github.io/math-brain/) · [What’s new](https://yspennstate.github.io/math-brain/updates.html) · [Browse by subject](https://yspennstate.github.io/math-brain/library/) · [Explore an idea](https://yspennstate.github.io/math-brain/#ideas)

This directory is the public research companion to [Yitzchak Shmalo’s academic site](https://yspennstate.github.io/). It uses ordinary web pages, ES modules, native MathML and SVG. The site needs no account. Notes and bookmarks stay in the reader’s browser until exported.

## Sources

The library combines the academic bibliography with public editions on Zenodo. Each catalogue entry has a stable ID. When a normalized title has multiple records, the entry lists the public files separately. Open a source to check the authors, year, version and any corrections. Original papers remain at their existing URLs.

An **Overview** is an introduction from the academic bibliography or an editorial description of a public edition. An **Author abstract** comes from a named public edition, with metadata matched by DOI, title and authors. The import uses the [DataCite public catalogue](https://support.datacite.org/docs/rest-api). The page links to the record and credits its authors. Typesetting can differ from the source, including restored accents, spacing and mathematical symbols. Source publications retain their own licenses.

The [citation map](https://yspennstate.github.io/math-brain/#citations) links the citing paper to a work in its bibliography. Open a bracketed reference to see the PDF page. The graph export stores these links as `cites` edges with a reference label, PDF page and evidence URL. It covers a selection of the references inside the library.

The main map connects papers by editorial topic. The illustrated idea network explains more specific relationships and gives a route to the worked example and source page. A shared topic by itself says nothing about whether one theorem proves the other.

## Read the PDF with notes

The [interactive reader](https://yspennstate.github.io/math-brain/read/) starts with a searchable catalogue. For example, [open Theorem 4.2 on page 14](https://yspennstate.github.io/math-brain/read/#paper/2503.01922?page=14&item=theorem-4.2). A link stores a paper ID, a physical page number, an optional heading and an edition key when needed. It contains no local file name.

- **This page** highlights detected labels and offers an explanation where a guide covers the page.
- **Headings** finds numbered statements and proofs in the selected PDF. A typographical match can be a reference in prose. Check the statement and its hypotheses in the original.
- **Find** searches extracted text on the device, including words split over line breaks. Symbols and reading order may differ from the typeset page.
- **Explore** connects the paper to original worked examples, guided steps and other titles on the same topic. A nearby example in the PDF can illustrate a different statement.

The browser first requests one public file from the academic site, a versioned GitHub copy where available, or Zenodo. Some archives limit access from other sites. A reader can choose a matching downloaded copy instead. The reader checks the byte count and SHA-256 digest from `read/editions.json` before display. A match identifies a file and says nothing about the validity of its results. Supplementary files and other editions use separate keys. Page-specific guide material follows the guide’s edition.

The [Mozilla PDF.js](https://mozilla.github.io/pdf.js/) engine and worker load on demand from [pdfjs-dist 6.5.438](https://github.com/mozilla/pdf.js/releases/tag/v6.5.438) via jsDelivr, with unpkg as a second source. Each module must match the byte length and SHA-256 digest in [engine.js](read/engine.js) before the browser runs it. These requests omit cookies and referrers and include no paper information. The providers can see the network address of a browser making a request. See the [Apache 2.0 license](read/pdfjs/LICENSE.txt). Search and file selection stay in the tab. The reader has no analytics beacon.

## Follow a full proof

The long guides have numbered figures, cited pages and links to individual sections. They can be read and printed with JavaScript disabled. The interactive controls live in the corresponding paper reader.

- [A cycle in disguise](https://yspennstate.github.io/math-brain/walks/arc-transitive-graphs-that-mimic-the-cycle/) follows a random walk through a ring of copies.
- [How steep is a narrow cap?](https://yspennstate.github.io/math-brain/walks/law-of-robustness/) traces a fixed-width bound for two-layer neural networks from an individual crease to a uniform probability estimate.
- [Which weights can a network lose?](https://yspennstate.github.io/math-brain/walks/pruning-by-random-matrix-theory/) uses 30 diagrams to follow the two pruning theorems, derive the exact penalty change and examine five reported ImageNet comparisons.

## Solve an example

The [illustrated examples](https://yspennstate.github.io/math-brain/#examples) open with a question, a figure and a small case to work out. Search within the questions, explanations and paper titles, or narrow the list by research area. The link to an individual question keeps the current filters. Open the answer before copying the link to share the worked solution as well. Every [machine learning paper](https://yspennstate.github.io/math-brain/#examples?area=learning) has a question. Its source link opens the relevant PDF page or the record used for the author abstract. The research desk link adds the underlying paper to a new brief.

## Find a passage

Use the [paper index](https://yspennstate.github.io/math-brain/#papers) to search within a title, author, topic, abstract or publication record. Quotation marks keep the words together. For instance, [“random walk”](https://yspennstate.github.io/math-brain/#papers?q=%22random%20walk%22) is a phrase search. You can paste a DOI link, enter a symbol such as λ, use TeX notation or type its name. The search box shows when it has expanded an abbreviation. Search covers the catalogue and the available abstracts and overviews. Open the PDF to search the complete article.

## Read the source

- `catalog.json` holds the public metadata and edition links.
- `search.js` normalizes mathematical notation, ranks matching fields and selects the passages shown with search results.
- `map.js` lays out the atlas and exports the paper and topic network.
- `citations.js` pairs bibliography labels with pages and draws the citation diagrams.
- `readings.js` contains concise introductions with original examples, separate from the author abstracts. `first-reading.js` and `diagrams.js` present the same material in the interactive and printable editions.
- `examples.js` builds the illustrated gallery and shareable question pages from the same material. Figures are local SVG with text descriptions.
- `guides.js` links each proof step to the PDF page used by the reader.
- `ideas.js` stores the illustrated concepts and the explanation of each comparison.
- `notation.js` matches delimited formulas to `equations.js`, a local dictionary of MathML built with [KaTeX](https://katex.org/). Readers do not load an external math service.
- `build-library.mjs` exports `buildPages(catalog)`, a pure page generator for the paper library and sitemap. Call it once in a fresh module context. Its result maps relative paths to complete HTML or XML strings. Readers can open the generated pages without JavaScript.

## Research desk

[Bring a problem to Math Brain](https://yspennstate.github.io/math-brain/walks/work-with-the-brain/) explains how to write a first request, what an invitation covers and how the project treats private material and credit. The desk can be used without requesting a collaboration.

[Bring a question](https://yspennstate.github.io/math-brain/workbench/) or [start with an exact step](https://yspennstate.github.io/math-brain/workbench/#paper/2607.07778?step=3). Each brief can include eight papers. The browser generates a JSON file to reopen, Markdown, plain text or a printable copy. The editor requests the public catalogue and runs without site analytics, uploads or automatic mail. It uses the local notebook only to show a list of saved titles. Personal notes stay out of the brief. The editor has no automatic draft storage. Save a copy before leaving.

`workbench/brief.js` checks imported files against the current edition name, source URL, page and step label. If a citation has changed, preserve the JSON and check the text against the relevant edition. A matching label does not establish that a theorem is correct or unchanged.

## Following the work

The [illustrated change history](https://yspennstate.github.io/math-brain/updates.html) includes direct links to each example, guide or map. Subscribe with the [Atom feed](https://yspennstate.github.io/math-brain/feed.xml). Release times use UTC. The original papers keep their own dates and versions.

## Visit counts

The public atlas reuses the academic homepage’s public Cloudflare Web Analytics site identifier. The path filter for this page is `/math-brain/` with `/math-brain/index.html` as an alternate path. The script skips local previews and opt-out signals. It disables [single-page navigation measurement](https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/). The measurement omits many visits, including script blockers. Counts describe eligible page openings. They cannot identify individual readers or recover earlier visits.

## Preview

Serve the repository root with a local HTTP server and open `/math-brain/`. A file URL cannot load all the modules. The static edition starts at `/math-brain/library/`. A proof step can also be shared directly, for example [step three in the guide to Atanassov’s conjecture](https://yspennstate.github.io/math-brain/#paper/1708.07175?step=3).
