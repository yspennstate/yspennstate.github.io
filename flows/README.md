# flows

Pages for following bitcoin from one transaction to the next, served at
https://yspennstate.github.io/flows/. Plain HTML, CSS and JavaScript: no build step, no libraries,
nothing loaded from other sites (the wallet page reads transactions from a public explorer). Opening
`index.html` from disk also works.

## Adding a page

1. Make a folder here with an `index.html`, for example `flows/mytool/index.html`.
2. Start from this:

   ```html
   <!doctype html>
   <html lang="en">
   <head>
   <meta charset="utf-8">
   <meta name="viewport" content="width=device-width, initial-scale=1">
   <title>My tool</title>
   <link rel="stylesheet" href="../style.css">
   </head>
   <body>
   <nav id="nav" data-root="../" data-here="mytool/" aria-label="Pages"><a href="../">Flows</a></nav>
   <h1>My tool</h1>

   <script src="../tools.js"></script>
   <script src="../nav.js"></script>
   </body>
   </html>
   ```

3. Add one entry to `tools.js` with its `name`, `link` (`"mytool/"`) and a one-sentence `description`.

The front page card and the menu on every page come from that entry. To rename, reorder or take down a
page, edit `tools.js` only (and delete the folder if the page is going for good).

## What is where

| file | what it does |
| --- | --- |
| `index.html`, `hub.js` | front page: the picture of the first 10,000 blocks and the cards |
| `tools.js` | the list of pages |
| `nav.js` | the menu |
| `style.css` | the look of every page |
| `flow.js` | draws flow diagrams and the moving dots |
| `models.js` | turns the block data or a made-up ledger into what `flow.js` draws |
| `play/` | rule playground; the four tracing rules are in `play/rules.js` |
| `chain/` | the first 10,000 blocks; `chain/data.js` is generated, do not edit it by hand |
| `wallet/` | from one wallet to another: `walk.js` follows the money and adds it up, `sources.js` reads the explorer or a typed ledger |
| `test/` | checks for the diagrams and for the wallet trace |

The wallet page is the one page that goes to another site: it asks mempool.space, or blockstream.info, about
the addresses the visitor types.

To draw a diagram of your own, load `flow.js` and call
`Flow.sankey(element, { nodes, links }, { width, height })`. The comment at the top of `flow.js`
says what a node and a link are. Amounts are whole satoshis.

## Checking

```
node flows/test/flows.test.js
node flows/test/wallet.test.js
```

The second runs the wallet trace on made-up ledgers and a made-up explorer; it does not use the network.

It checks that no diagram loses or makes up value, both in the amounts and in the drawn widths, over the
block data and a few thousand random ledgers. Run it after changing `flow.js`, `models.js`,
`play/rules.js` or `chain/data.js`.
