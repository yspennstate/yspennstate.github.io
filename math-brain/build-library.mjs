import { checkIntroductions } from './publication-checks.mjs';
import { longRead, readPaths } from './long-reads.js';
import { resultHead } from './results.js';
import { firstReading } from './first-reading.js';
import { bibliography } from './citations.js';
import {typeset} from './notation.js';
import {equations} from './equations.js';
// A plain HTML edition of the catalogue. Reading it needs no scripts or outside services.
import { db, loadData, esc, slug, plural, home, paperHref, topicHref, areaHref, zenURL, pdfURL, pdfLink, repoLink, related, editionText, abstractCredit } from './core.js';
import { guides, guideEdition } from './guides.js';
import { stepIdeas, ideaHref } from './ideas.js';
const prefix='library/';
const areaPath=id=>prefix+'subjects/'+slug(id)+'.html';
const titlePath=p=>prefix+slug(p.id)+'.html';
const url=path=>new URL(path,home).href;
const link=(href,label,cls='')=>`<a href="${esc(href)}"${cls?' class="'+esc(cls)+'"':''}>${esc(label)}</a>`;
const labels={
  probability:'Follow questions about random events, limits and fluctuations.',
  graphs:'Explore how discrete structures can force a pattern or rule it out.',
  dynamics:'Trace an orbit, ask what returns and compare what persists under iteration.',
  geometry:'Start with the shape of an object and look for what a deformation preserves.',
  algebra:'Explore structural questions about operations and representations.',
  analysis:'Study bounds, regularity and the behavior of functions.',
  matrices:'Compare spectral distributions, singular values and matrix models.',
  learning:'Read about learning, robustness and the effects of changing a network.',
  physics:'Examine models of interacting systems and their limiting behavior.'
};
function shell({name,description,pathname,content,article}){
  const canonical=url(pathname);
  const title=name+' · Math Brain';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="${article?'article':'website'}">
<meta property="og:title" content="${esc(name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<link rel="icon" href="/math-brain/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/math-brain/atlas.css">
<link rel="stylesheet" href="/math-brain/library.css">
</head>
<body class="shelf">
<a class="skip" href="#work">Skip to content</a>
<header class="bar"><div class="wrap">
<a class="brand" href="/math-brain/"><img alt="" src="/math-brain/mark.svg" width="46" height="46">Math Brain</a>
<nav aria-label="Primary"><a href="/math-brain/library/" aria-current="page" class="active">Library</a><a href="/math-brain/">Atlas</a><a href="/math-brain/#ideas">Ideas</a><a href="/math-brain/#guides">Proof guides</a></nav>
<div class="links"><a class="button compact" href="/math-brain/#collaborate">Collaborate</a></div>
</div></header>
<main id="work" class="wrap section" tabindex="-1">
${content}
</main>
<footer class="wrap"><a class="brand" href="/math-brain/"><img alt="" src="/math-brain/mark.svg" width="30" height="30">Math Brain</a>
<a href="/math-brain/library/">Paper library</a><a href="/">Yitzchak Shmalo</a><a href="/research.html">Academic bibliography</a>
<a href="https://github.com/yspennstate">GitHub</a><a href="/math-brain/#about">About the atlas</a></footer>
</body>
</html>
`;
}
const row=p=>`<li><div><a href="/math-brain/${titlePath(p)}">${esc(p.title)}</a>
<p>${esc(p.authors)}${longRead(p.id)?' · <strong>'+link(longRead(p.id),'Long paper with explanations')+'</strong>':''}${guides[p.id]?' · '+link('/math-brain/'+paperHref(p),'Proof guide'):''}</p></div><span>${esc(p.year)}</span></li>`;
const order=(p,q)=>q.year-p.year||p.title.localeCompare(q.title,'en');
function index(){
  return shell({name:'Paper library',pathname:prefix,description:'Choose a subject to find related mathematical papers, compare editions and explore the arguments step by step.',
    content:`<h1>Paper library</h1>
<p class="lead">Find a question by subject or use the ${link('/math-brain/#papers','interactive search')} across ${plural(db.papers.length,'title')}. Each entry links to the original paper and related work.</p>
<div class="actions">${link('/math-brain/articles/','Long papers with explanations','button primary')}</div>
<section class="area-list" aria-label="Subjects">
${db.areas.map(a=>`<a href="/math-brain/${areaPath(a.id)}" style="--accent:${a.color}"><span>${plural(db.area[a.id].papers.length,'title')}</span><h2>${esc(a.name)}</h2><p>${esc(labels[a.id])}</p></a>`).join('\n')}
</section>
<section class="shelf-section"><h2>With a proof guide</h2>
<p><a href="/math-brain/results/">Search results and proof steps across papers →</a></p>
<ul class="shelf-list">${db.papers.filter(p=>guides[p.id]).sort(order).map(row).join('\n')}</ul></section>
<p class="shelf-note">A title can have multiple public records. Dates for archive-only entries refer to the record. Inclusion in the library does not imply peer review.</p>`});
}
function areaPage(a){
  const papers=db.area[a.id].papers.slice().sort(order);
  const letters=[...new Set(papers.map(p=>p.year))];
  const content=`<nav class="crumbs" aria-label="Breadcrumbs"><a href="/math-brain/library/">Paper library</a><span class="sep">/</span>${esc(a.name)}</nav>
<h1>${esc(a.name)}</h1><p class="lead">${esc(labels[a.id])} ${link('/math-brain/'+areaHref(a.id),'Search this collection')}</p>
<div class="chips"><span class="meta">${plural(papers.length,'title')}</span>${letters.length===1?`<span class="meta">${letters[0]}</span>`:letters.map(n=>link('#y'+n,String(n),'chip')).join('')}</div>
${letters.map(y=>`<section class="shelf-section" id="y${y}"><h2>${y}</h2><ul class="shelf-list">
${papers.filter(p=>p.year===y).map(row).join('\n')}
</ul></section>`).join('\n')}
<p class="shelf-note">The list groups titles by year of publication or public record. Open a title for individual editions.</p>`;
  return shell({name:a.name+' papers',pathname:areaPath(a.id),description:labels[a.id]+' Papers, public editions and links to the interactive research atlas.',content});
}

function sourceList(p){
  const extra=[];
  if(p.pdf) extra.push(link(url(p.pdf),'Academic site PDF'));
  if(p.preprint) extra.push(link(p.preprint,p.preprintEdition===2?'Second edition on GitHub':'GitHub preprint'));
  if(p.arxiv) extra.push(link('https://arxiv.org/abs/'+slug(p.arxiv),'arXiv '+p.arxiv));
  if(p.doi) extra.push(link('https://doi.org/'+p.doi,'DOI '+p.doi));
  if(p.code) extra.push(link('https://github.com/yspennstate/'+slug(p.code)+'/tree/main/code','Code on GitHub'));
  return `<section class="shelf-section editions">
<h2>Sources and versions</h2>
${extra.length?`<div class="actions">${extra.join('')}</div>`:''}
${(p.records?.length||0)>1?'<p class="meta">These records share a title. Their files may differ.</p>':''}
${(p.records||[]).map(r=>`<section class="record"><h3>${link(zenURL(r),'Zenodo '+r.id)}${r.version?' · '+esc(editionText(r)):''}</h3>
${r.doi?link('https://doi.org/'+r.doi,r.doi):r.doiCheck?'<p class="meta">The DOI did not resolve on '+esc(r.doiCheck)+'. Use the archive record when citing this edition.</p>':''}
${r.authors?`<p class="meta">Record credits · ${esc(r.authors)}</p>`:''}
<ul>${r.files.map(f=>`<li>${link(pdfURL(r,f),f.name)}${f.pages?` <span>${plural(f.pages,'page')}</span>`:''}${f.github?' '+link(repoLink(...f.github),'GitHub copy'):''}</li>`).join('\n')}</ul></section>`).join('\n')}
</section>`;
}
function guideText(p){
  const g=guides[p.id];
  if(!g)return '';
  const pdf=url(pdfLink(guideEdition(p))),target='/math-brain/'+paperHref(p);
  return `<section class="shelf-section paper-guide">
<h2>${esc(g.question)}</h2>
<p>${esc(g.insight)}</p>
${g.walk?`<p>${link('/math-brain/'+g.walk,g.walkLabel)}</p>`:''}
<ol>${g.steps.map(([name,body,page,ref],i)=>{
  const terms=stepIdeas(p.id,i+1);
  return `<li id="step-${i+1}"><h3>${esc(name)}</h3>
<p>${esc(body)}</p>
<div class="actions">${link(pdf+'#page='+page,ref+' · PDF p. '+page)} ${link(target+'?step='+(i+1),'Interactive step '+(i+1))}
${terms.map(d=>link('/math-brain/'+ideaHref(d.id),d.title,'chip')).join(' ')}</div>
</li>`;
}).join('\n')}</ol>
<h3>${link(pdf+'#page='+g.theorem[3],g.theorem[0])}</h3><p><strong>${esc(g.theorem[1])}</strong></p><p>${esc(g.theorem[2])}</p>
<p class="scope">${esc(g.limit)}</p>
</section>`;
}
function paperPage(p){
  const a=db.area[p.area],g=guides[p.id];
  const title=p.title;
  const text=p.abstract||g?.insight||[p.title,p.authors,'Read the public sources and explore related papers on '+p.topics.join(', ')+'.'].join(' · ');
  const description=text.length>200?text.slice(0,192).replace(/\s+\S*$/,'')+'…':text;
  const near=related(p).slice(0,6);
  const opening=`<nav class="crumbs" aria-label="Breadcrumbs"><a href="/math-brain/library/">Library</a><span class="sep">/</span>${link('/math-brain/'+areaPath(a.id),a.name)}</nav>
<article>
<div class="entry-head">
<p class="meta">${esc(p.venue||(p.yearType?'Archive record':'Research'))}${p.venue?.includes(String(p.year))?'':' · '+esc(p.year)}</p>
<h1>${typeset(title,equations)}</h1><p class="authors">${esc(p.authors)}</p>
</div>
${resultHead(p,g,true)}
<div class="entry-tools">
<div class="chips">${p.topics.map(t=>link('/math-brain/'+topicHref(t),t,'chip')).join('')}</div>
<div class="actions">${longRead(p.id)?'<a class="button primary" href="'+longRead(p.id)+'"><strong>Long paper with explanations</strong></a>':''}${link('/math-brain/'+paperHref(p),g?'Interactive proof guide':'Paper overview','button')}${link(url(pdfLink(p)),'Read PDF','button')}${link('/math-brain/read/'+paperHref(p),longRead(p.id)?'Read page by page':'Read interactively',longRead(p.id)?'button':'button primary')}${g||longRead(p.id)?link('/math-brain/results/#find?paper='+p.id,'Results and proof steps','button'):''}</div>
</div>
${p.reading?`<p class="reading-link">${link(url('../'+p.reading),'Read the illustrated companion')}</p>`:''}
${firstReading(p,true)}${p.abstract?`<section class="shelf-section shelf-overview"><h2>${p.abstractSource?'Author abstract':'Overview'}</h2><p class="paper-overview" dir="auto">${typeset(p.abstract,equations)}</p>${abstractCredit(p)}</section>`:''}`;
  return shell({name:title,pathname:titlePath(p),description,article:true,
    content:opening+`
${guideText(p)}
${sourceList(p)}
${bibliography(p,true)}
<section class="shelf-section"><div class="heading-row"><h2>Connected papers</h2>${link('/math-brain/#connect?from='+slug(p.id),'Find a path','button compact')}</div>
${near.length?`<ul class="shelf-list related-list">
${near.map(({paper,via})=>`<li><div>${link('/math-brain/'+titlePath(paper),paper.title)}<p>Shared topic · ${via.map(esc).join(' · ')}</p></div></li>`).join('\n')}</ul>`:`<p>${link('/math-brain/'+areaPath(a.id),'Browse other work in '+a.name)}</p>`}
</section>
<p class="shelf-note">Connections follow shared topics. Open the source record to check the exact version before citing it.</p>
</article>`});
}
export function buildPages(catalog){
  if(db.papers.length)throw Error('Build with a fresh catalogue');
  checkIntroductions(catalog.papers);
  loadData(catalog);
  const pages=new Map();
  function add(path,html) {
    if(!/^library\/(subjects\/)?[a-z0-9.\-]+\.html$/.test(path)||path.includes('..')||pages.has(path))throw Error('Unexpected shelf path '+path);
    pages.set(path,html.replace(/^[ \t]+$/gm,'').replace(/[ \t]+\n/g,'\n'));
  }
  add(prefix+'index.html',index());
  for(const a of db.areas)add(areaPath(a.id),areaPage(a));
  for(const p of db.papers)add(titlePath(p),paperPage(p));
  const urls=['','updates.html','read/','workbench/','walks/work-with-the-brain/','articles/','articles/dssyk-chord-number/','articles/hayden-preskill-erasures/','articles/fast-scrambling-singleton-bound/','articles/quantum-double-ground-states/','results/','gallery/',...readPaths,...[...pages.keys()].map(k=>k.replace(/index\.html$/,'')),...Object.values(guides).map(g=>g.walk).filter(Boolean)];
  const xml=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(k=>`  <url><loc>${esc(url(k))}</loc></url>`).join('\n')}
</urlset>
`;
  pages.set('sitemap.xml',xml);
  return pages;
}
