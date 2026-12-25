import { longRead } from './long-reads.js';
import { resultHead } from './results.js';
import { gallery, bindGallery, exercise, bindExercise } from './examples.js';
import { firstReading, firstRead } from './first-reading.js';
import { bibliography, referencePage, labels as citationLabels, referencesFor } from './citations.js';
import { normalizeSearch, passage, searchTerms } from './search.js';
import { mathParts, projectLinks, typeset } from './notation.js';
import { $, $$, db, home, loadData, esc, slug, fold, plural, icon, iconBtn, subjectDot, ext, paperHref, topicHref, areaHref, zenURL, pdfURL, pdfLink, repoLink, recordURL, hits, related, areaLink, chip, paperLine, choose, searchBox, notify, modal, copy, download, entry, inBook, updateEntry, saveButton, editionText, abstractCredit } from './core.js';
import { atlasPage, bindAtlas, graphDownload, mapGuide } from './map.js';
import { guides, guideEdition, featureSection, guideView, bindGuide } from './guides.js';
import { ideasHome, bindIdeas, ideaPage, connectionPage } from './idea-view.js';
import { byIdea, connections } from './ideas.js';
const main=$('#main');
let page;
const title=t=>document.title=t+' · Math Brain';
const query=(s)=>new URLSearchParams(s);
function setPage(name,html) {
  title(name);main.innerHTML=html;
}
function box(s,c=''){
  return `<div class="wrap section ${c}">${s}</div>`;
}
function crumbs(list){
  return `<nav class="crumbs" aria-label="Breadcrumbs">${list.map(([href,label])=>href?`<a href="${href}">${esc(label)}</a>`:`<span>${esc(label)}</span>`).join('<span class="sep" aria-hidden="true">/</span>')}</nav>`;
}
function notFound(){
  setPage('Page unavailable',box(`<h1>Page unavailable</h1><p class="lead">This address doesn’t match a paper, topic or guide in this edition.</p><div class="actions"><a class="button" href="#papers">Browse papers</a><a class="button" href="#atlas">Open the atlas</a></div>`));
}
function empty(what,action){
  return `<section class="empty"><h3>${esc(what)}</h3>${action}</section>`;
}
const scopeOptions=[['all','All fields'],['title','Title'],['authors','Authors'],['topics','Topics and areas'],['abstracts','Abstracts and overviews'],['identifiers','Year, venue or ID']];
const searchLimit=350;
const materialOptions=[['','Any material'],['long','Long paper with explanations'],['guided','Guided reading'],['illustrated','Illustrated example'],['overview','Abstract or overview'],['project','Linked project'],['code','Linked code'],['git','PDF on GitHub'],['saved','In notebook']];
const hasMaterial=(p,type)=>{
  if(type==='long')return Boolean(longRead(p.id));
  if(type==='guided')return Boolean(guides[p.id]);
  if(type==='illustrated')return Boolean(firstRead(p.id));
  if(type==='overview')return Boolean(p.abstract);
  if(type==='project')return Boolean(p.code||projectLinks(p.abstract).length);
  if(type==='code')return Boolean(p.code);
  if(type==='git')return Boolean(p.preprint?.startsWith('https://github.com/')||p.records?.some(r=>r.files.some(f=>f.github)));
  if(type==='saved')return inBook(p);
  return true;
};

function excerpt(p,text,scope){
  if(!text||!['all','abstracts'].includes(scope))return '';
  const raw=passage(text,p,mathParts);
  if(!raw.length)return '';
  return `<p class="match">${p.abstractSource?'<span>Abstract</span>':'<span>Overview</span>'}
    ${raw.map(token=>{
      const part=token.math?`<span data-match-math>${esc(token.raw)}</span>`:esc(token.raw);
      return token.hit?`<mark>${part}</mark>`:part;
    }).join('')}</p>`;
}

function formatResults(){
  const math=$$('[data-match-math]');
  if(!math.length)return;
  import('./equations.js').then(({equations})=>{
    for(const token of math)if(token.isConnected)token.innerHTML=typeset(token.textContent,equations);
  }).catch(()=>{});
}

function searchHelp(){
  return `<details class="query-help"><summary>${icon('info',17)} Search tips</summary>
  <p>Use quotes for an exact phrase, such as <a href="#papers?q=%22random%20walk%22">“random walk”</a>. For symbols, <a href="#papers?q=%CE%BB">λ</a>, <a href="#papers?q=lambda">lambda</a> and <a href="#papers?q=%5Clambda">\\lambda</a> give the same results. Try an abbreviation like <a href="#papers?q=RMT">RMT</a> or paste a DOI, arXiv or Zenodo link.</p>
  <p>The index searches titles, authors, research areas, topics, abstracts, overviews and publication details. A year refers to the listed edition. You can also <a href="library/">browse the static library</a>.</p>
  </details>`;
}
function row(p,text='',scope='all'){
  return `<article class="catalog-row">
    <div class="row-info">
      <div class="meta">${areaLink(p.area)}<span>·</span><span>${p.year}${p.yearType?' record':''}</span>
      ${longRead(p.id)?`<a class="guide-badge" href="${longRead(p.id)}">${icon('book',15)} <strong>Long paper with explanations</strong></a>`:'' }
      ${guides[p.id]?`<a class="guide-badge" href="${paperHref(p)}">${icon('book',15)} Guided reading</a>`:''}
      ${firstRead(p.id)?`<a class="guide-badge sketch-badge" href="#examples/${slug(p.id)}">${icon('network',15)} Illustrated example</a>`:''}</div>
      <h3><a href="${paperHref(p)}">${esc(p.title)}</a></h3>
      <p class="authors">${esc(p.authors)}</p>
      ${excerpt(p,text,scope)}
      <div class="chips">${p.topics.map(chip).join('')}</div>
    </div>
    <div class="row-end">${saveButton(p)}${ext(pdfLink(p),'PDF','text-btn')}</div>
  </article>`;
}
function topicsIndex(q=''){
  const entries=Object.keys(db.topics).filter(t=>normalizeSearch(t).includes(normalizeSearch(q))).sort((a,b)=>a.localeCompare(b));
  return `<div class="topic-index">${entries.map(t=>`<a href="${topicHref(t)}">${subjectDot(db.area[db.topics[t]].color)}<span>${esc(t)}</span><small>${db.members.get(t).length}</small></a>`).join('')}</div>`;
}
function papersPage(params,topic) {
  if(topic&&!db.members.has(topic))return notFound();
  const mode=params.get('view')==='topics'&&!topic?'topics':'papers';
  const a=params.get('area')||'', q=(params.get('q')||'').slice(0,searchLimit),sort=params.get('sort')||'relevance';
  const deck=topic?db.members.get(topic):db.papers;
  const header=topic?crumbs([['#atlas','Atlas'],['#papers?view=topics','Topics'],[null,topic]])+
    `<h1>${esc(topic)}</h1><p class="lead">${plural(deck.length)} filed under this topic. ${areaLink(db.topics[topic])}</p>`:
    `<div class="heading-row"><h1>Paper index</h1><a class="button compact" href="#connect">${icon('path')}Find a path</a></div>
      <p class="lead">Browse ${db.papers.length} titles across ${db.areas.length} research areas. Search the collection or <a href="library/">browse by subject and year</a>.</p>
      <nav class="tabs" aria-label="Index views"><a href="#papers" ${mode==='papers'?'aria-current="page"':''}>Papers <span>${db.papers.length}</span></a><a href="#papers?view=topics" ${mode==='topics'?'aria-current="page"':''}>Topics <span>${db.members.size}</span></a><a href="#examples">Examples</a></nav>`;
  setPage(topic||'Paper index',box(`${header}
    <div class="filters research-filters">
      <div class="scope-row">
        ${searchBox(q,'search',mode==='topics'?'Search topics':'Find a phrase, symbol, author or DOI')}
        ${mode==='papers'?choose('scope','Search within',scopeOptions,params.get('scope')||'all'):''}
      </div>
      ${mode==='papers'?`<div class="refine-row">
        ${choose('area','Filter by research area',[['','All research areas'],...db.areas.map(x=>[x.id,x.name])],a)}
        ${choose('material','Filter by available material',materialOptions,params.get('material')||'')}
        ${choose('year','Year of listed edition',[['','All years'],...[...new Set(deck.map(p=>String(p.year)))].sort().reverse().map(y=>[y,y])],params.get('year')||'')}
        ${choose('sort','Order papers',[['relevance','Recommended order'],['recent','Newest records'],['old','Oldest records'],['az','Title A–Z'],['guides','Guides first']],sort)}
      </div>`:''}
    </div>
    ${mode==='papers'?searchHelp():''}
    <div class="also" hidden></div>
    <div id="count" class="count" role="status"></div><div id="entries"></div><div id="pages"></div>`,'library'));
  const input=$('#search');
  input.maxLength=searchLimit;
  let limit=30;
  function list(reset=true,write=true){
    if(reset)limit=30;
    const text=input.value,filter=$('#area')?.value||'', order=$('#sort')?.value||'';
    const year=$('#year')?.value||'', scope=$('#scope')?.value||'all', material=$('#material')?.value||'';
    const data=query('');
    if(year)data.set('year',year);
    if(scope!=='all')data.set('scope',scope);
    if(material)data.set('material',material);
    if(mode==='topics')data.set('view','topics');
    if(text)data.set('q',text);
    if(filter)data.set('area',filter);
    if(order&&order!=='relevance')data.set('sort',order);
    if(write)history.replaceState(history.state,'',location.hash.split('?')[0]+(data.size?'?'+data:''));
    let n=0,html='';
    if(mode==='topics'){
      html=topicsIndex(text);
      n=Object.keys(db.topics).filter(t=>normalizeSearch(t).includes(normalizeSearch(text))).length;
    }else{
      const result=hits(text,deck.filter(p=>(!filter||filter===p.area)&&(!year||String(p.year)===year)&&hasMaterial(p,material)),scope);
      const variants=searchTerms(text).slice(1), other=$('.also');
      other.hidden=!variants.length;
      other.textContent=variants.length?'Also searching for '+variants.join(' · '):'';
      if(order==='az')result.sort((x,y)=>x.title.localeCompare(y.title));
      if(order==='recent')result.sort((x,y)=>y.year-x.year||(y.records?.[0].id||0)-(x.records?.[0].id||0));
      if(order==='old')result.sort((x,y)=>x.year-y.year||(x.records?.[0].id||0)-(y.records?.[0].id||0));
      if(order==='guides')result.sort((x,y)=>Number(!!guides[y.id])-Number(!!guides[x.id]));
      if(!text&&!filter&&!topic&&order==='relevance')result.sort((x,y)=>(guides[y.id]?.rank||0)-(guides[x.id]?.rank||0));
      n=result.length;
      html=result.slice(0,limit).map(p=>row(p,text,scope)).join('');
    }
    $('#count').innerHTML=`<span>${plural(n,mode==='papers'?'paper':'topic')}</span>${text||filter||year||scope!=='all'||material||(order&&order!=='relevance')?'<button id="clear" class="text-btn">Clear filters</button>':''}`;
    $('#entries').innerHTML=n?html:empty('No matches','<p>Check the spelling or use a shorter search.</p>');
    if(text)formatResults();
    $('#pages').innerHTML=mode==='papers'&&n>limit?`<button class="button" id="more">Show ${Math.min(30,n-limit)} more</button><span>Showing ${limit} of ${n}</span>`:'';
    $('#more')?.addEventListener('click',()=>{
      const prev=limit;limit+=30;list(false);
      $$('.catalog-row')[prev]?.querySelector('h3 a')?.focus({preventScroll:true});
    });
    $('#clear')?.addEventListener('click',()=>{
      input.value='';$$('.filters select').forEach(el=>el.selectedIndex=0);list();input.focus();
    });
  }
  input.oninput=()=>list();$$('.filters select').forEach(el=>el.onchange=()=>list());
  list(true,false);
}
function sourceLinks(p){
  const sources=[];
  if(p.pdf)sources.push(ext(p.pdf,'Academic site PDF','text-btn'));
  if(p.preprint)sources.push(ext(p.preprint,p.preprintEdition===2?'Second edition on GitHub':'Preprint on GitHub','text-btn'));
  if(p.arxiv)sources.push(ext('https://arxiv.org/abs/'+slug(p.arxiv),'arXiv '+esc(p.arxiv),'text-btn'));
  if(p.doi)sources.push(ext('https://doi.org/'+p.doi,'DOI '+esc(p.doi),'text-btn'));
  if(p.code)sources.push(ext('https://github.com/yspennstate/'+slug(p.code)+'/tree/main/code','Code on GitHub','text-btn'));
  return `<section class="source-list" id="sources"><h2>Sources and versions</h2>
    ${sources.length?`<div class="actions">${sources.join('')}</div>`:''}
    ${(p.records||[]).length>1?'<p>These records share a title. Each file has its own source and may differ in content.</p>':''}
    ${(p.records||[]).map(r=>`<div class="record">
      <p>${ext(zenURL(r),'Zenodo '+r.id)} ${r.version?'· '+esc(editionText(r)):''} ${r.doi?`· ${ext('https://doi.org/'+r.doi,esc(r.doi))}`:''}</p>
      ${r.doiCheck?'<p class="meta">The DOI did not resolve on '+esc(r.doiCheck)+'. Use the archive record when citing this edition.</p>':''}
      ${r.authors?`<p class="meta">Record credits · ${esc(r.authors)}</p>`:''}
      ${r.files.map(f=>`<div class="src-file">${icon('file',17)}${ext(pdfURL(r,f),esc(f.name))}<span>${f.pages?plural(f.pages,'page'):''}</span>${f.github?ext(repoLink(...f.github),'GitHub copy'):''}</div>`).join('')}
    </div>`).join('')}</section>`;
}
function linked(p) {
  const matches=related(p);
  const cards=matches.map(({paper,via})=>`<article><p class="meta">${subjectDot(db.area[paper.area].color)}Shared topic · ${via.map(esc).join(' · ')}</p>
      <h3><a href="${paperHref(paper)}">${esc(paper.title)}</a></h3></article>`);
  return `<section class="related"><div class="heading-row"><h2>Connected papers</h2><a href="#connect?from=${slug(p.id)}" class="button compact">${icon('path')}Find a path</a></div>
    ${cards.length?`<div class="connections">${cards.slice(0,4).join('')}</div>
    ${cards.length>4?`<details><summary>Show ${cards.length-4} more</summary><div class="connections">${cards.slice(4).join('')}</div></details>`:''}`:`<p>No other title has this exact topic yet. ${areaLink(p.area)}</p>`}
    </section>`;
}
function noteView(p) {
  return `<div class="notes-editor"><h3>Reading notes</h3>
    <textarea id="note" aria-label="Private notes on this paper" rows="7" placeholder="A question, a proof step, or a connection to another paper…">${esc(entry(p).text||'')}</textarea>
    <p class="meta" id="save-state" role="status">Notes stay in this browser. Export a copy from your <a href="#notebook">notebook</a>.</p>
  </div>`;
}
function bindNotes(p) {
  const input=$('#note');if(!input)return;
  input.oninput=()=>{
    const ok=updateEntry(p,{text:input.value});
    $('#save-state').textContent=ok?'Saved on this device':'Storage unavailable. Copy your notes before leaving.';
  };
}
function reader(p) {
  const guide=guides[p.id];
  const tabs=[
    ...(guide?[['guide','Guide','network'],['study','With source','book']]:[]),
    ['paper','Paper','file'],['notes','Notes','note']
  ];
  const active=guide?'guide':'paper';
  return `<section class="reader ${guide?'with-guide':''}">
    <nav class="reader-tabs" aria-label="Reader tools">${tabs.map(([k,label,name])=>`<button data-pane="${k}" aria-pressed="${k===active}">${icon(name,17)}${label}</button>`).join('')}
      ${ext(pdfLink(guideEdition(p)),'Open PDF','pdf-new')}</nav>
    ${guide?`<div data-block="guide">${guideView(guide,p)}</div>`:''}
    <div data-block="paper" ${guide?'hidden':''}>
      <div class="pdf-box" id="pdf"></div>
    </div>
    <div data-block="notes" hidden>${noteView(p)}</div>
  </section>`;
}
function bindReader(p,opts) {
  const g=guides[p.id], host=$('.reader'), tabs=$$('.reader-tabs button');
  const edition=guideEdition(p),url=pdfLink(edition), pdf=$('#pdf'), def=g?'guide':'paper';
  let pane=tabs.some(b=>b.dataset.pane===opts.get('pane'))?opts.get('pane'):def;
  let focusLab=!!g&&pane==='guide'&&opts.get('lab')==='1';
  let step=g?Math.max(0,Math.min(g.steps.length-1,(parseInt(opts.get('step'),10)||1)-1)):0;
  let result=!!g&&opts.get('result')==='1',external=false,last='',activeHash=location.hash;
  let sample=g?(opts.get('example')||'').slice(0,128):'';
  const atPage=()=>g?(result?g.theorem[3]:g.steps[step][2]):1;
  function href() {
    const params=new URLSearchParams();
    if(pane!==def)params.set('pane',pane);
    if(focusLab&&pane==='guide')params.set('lab','1');
    if(g&&(step||opts.has('step')))params.set('step',step+1);
    if(result)params.set('result',1);
    if(g&&sample)params.set('example',sample);
    if(answer?.open)params.set('worked','1');
    return paperHref(p)+(params.size?'?'+params:'');
  }
  function sync(){
    // A delayed details toggle can arrive after navigation but before hashchange.
    if(!host.isConnected||location.hash!==activeHash)return;
    const next=href();
    if(next!==location.hash){
      history.replaceState(history.state,'',next);
      activeHash=location.hash;
    }
    $('.reader-tabs .pdf-new').href=url+(g?'#page='+atPage():'');
  }
  function open(){
    if(!host.isConnected||location.hash!==activeHash||!['paper','study','notes'].includes(pane))return;
    if(edition.pdf||external){
      const src=url+(g?'#page='+atPage()+'&view=FitH':'#view=FitH');
      if(last===src)return;
      last=src;
      pdf.innerHTML=`${g?`<div class="page-label">${icon('file',16)} PDF page ${atPage()} ${ext(url+'#page='+atPage(),'Open separately','text-btn')}</div>`:''}<iframe title="${esc(p.title)}" src="${esc(src)}" referrerpolicy="no-referrer"></iframe>`;
    }else if(last!=='prompt-'+atPage()){
      const rec=edition.records?.[0],f=rec?.files.find(f=>!/supplement/i.test(f.name))||rec?.files[0];
      pdf.innerHTML=`<div class="pdf-prompt">
        <div class="sheet">${icon('file',40)}</div>
        <h3>${esc(p.title)}</h3>
        <p>${f?plural(f.pages,'page')+' · Zenodo '+rec.id:'Preprint on GitHub'}</p>
        <div class="actions">${ext(url+(g?'#page='+atPage():''),'Open PDF','button')}<a href="read/${paperHref(p)}${g?'?page='+atPage()+(p.preprintEdition===2?'&amp;edition=github-2':''):''}" class="button primary">Interactive reader</a>${ext(recordURL(edition),'Source record','button')}<button class="button" id="embed">Embed PDF</button></div>
        <p class="meta">Embedding loads a file from ${f?.github?'GitHub':rec?'Zenodo':'GitHub'}. If your browser blocks the preview, open the PDF above.</p>
      </div>`;
      last='prompt-'+atPage();
      $('#embed').onclick=()=>{external=true;open();};
    }
  }
  function show(id,focus=true){
    pane=id;if(focus)focusLab=false;
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(pane===b.dataset.pane)));
    const split=pane==='study'||pane==='notes';
    host.classList.toggle('split',split);
    host.classList.toggle('study',pane==='study');
    $$('[data-block]').forEach(el=>{
      const part=el.dataset.block;
      el.hidden=!(part===pane||(split&&part==='paper')||(pane==='study'&&part==='guide'));
    });
    sync();open();
    if(pane==='notes'&&focus)$('#note').focus({preventScroll:true});
  }
  const answer=$('.first-reading .worked');
  if(answer)answer.addEventListener('toggle',sync);
  tabs.forEach(b=>b.onclick=()=>show(b.dataset.pane));
  bindNotes(p);
  if(g)bindGuide(p,g,{step,result,preset:sample,updated:value=>{sample=value;sync();},changed:(i,shown)=>{
    if(step!==i||shown)focusLab=false;
    step=i;result=shown;sync();open();
  }});
  show(pane,false);
  if(focusLab||opts.has('step')||opts.has('pane')||result||sample||answer?.open){
    requestAnimationFrame(()=>{
      if(!host.isConnected)return;
      const target=focusLab?$('.lab'):result&&pane==='guide'?$('.theorem'):
        answer?.open&&!opts.has('step')&&!opts.has('pane')&&!sample?$('.first-reading'):host;
      if(focusLab)target.focus({preventScroll:true});
      if(target)target.scrollIntoView({block:'start'});
    });
  }
}
function formatPaper(p) {
  const heading=$('.entry-head h1'), abstract=$('.paper-overview');
  if(!/[$\\]/.test(p.title+' '+(p.abstract||''))){
    if(abstract&&p.abstract.includes('https://github.com/'))abstract.innerHTML=typeset(p.abstract);
    return;
  }
  import('./equations.js').then(({equations})=>{
    if(!heading?.isConnected)return;
    heading.innerHTML=typeset(p.title,equations);
    if(abstract?.isConnected)abstract.innerHTML=typeset(p.abstract,equations);
  }).catch(()=>{}); // The original source text stays visible offline.
}

function paperPage(p,opts) {
  if(!p)return notFound();
  const guide=guides[p.id];
  setPage(p.title,box(`${crumbs([['#atlas','Atlas'],['#papers','Papers'],[areaHref(p.area),db.area[p.area].name]])}
    <div class="entry-head"><div class="meta">${areaLink(p.area)} · ${esc(p.venue||((p.yearType?'Zenodo record · ':'')+p.year))}</div>
    <h1>${esc(p.title)}</h1>
    <div class="paper-mast">
      <div class="byline"><p class="authors">${esc(p.authors)}</p></div>
      <div class="mast-actions">
        ${longRead(p.id)?`<a class="button primary" id="read-long" href="${longRead(p.id)}">${icon('book',18)}<strong>Long paper with explanations</strong></a>`:''}
        <a class="button${longRead(p.id)?'':' primary'}" id="read-interactive" href="read/${paperHref(p)}">${icon('book',18)}${longRead(p.id)?'Read page by page':'Read full paper'}</a>
        ${ext(pdfLink(p),'Open PDF ↗','button')}</div>
    </div></div>
    ${resultHead(p,guide)}
    ${p.abstract?`<details class="abstract" ${guide?'':'open'}><summary>${p.abstractSource?'Author abstract':'Overview'}</summary><p class="paper-overview" dir="auto">${esc(p.abstract)}</p>${abstractCredit(p)}</details>`:''}
    <div class="entry-tools"><div class="chips">${p.topics.map(chip).join('')}</div>
      <div class="actions">
        ${saveButton(p)}<button data-act="copy" class="button">${icon('link')}Copy link</button>
        <button class="button" id="cite">Cite</button>
        <a class="button" href="library/${slug(p.id)}.html">Print view</a>
        ${guide||longRead(p.id)?`<a class="button" id="result-list" href="results/#find?paper=${slug(p.id)}">Results and proof steps</a>`:''}
        <a class="button" id="desk-paper" href="workbench/${paperHref(p)}">Research desk</a>
      </div>
    </div>
    ${p.reading?`<p class="reading-link">${icon('book')} <a href="../${esc(p.reading)}">Read the illustrated companion on the academic site</a></p>`:''}
    ${firstReading(p,false,opts.get('worked')==='1')}
    ${reader(p)}${bibliography(p)}${linked(p)}${sourceLinks(p)}`,'paper-page'));
  formatPaper(p);
  bindReader(p,opts);
  $('#cite').onclick=()=>{
    const info=[p.authors,p.title,p.venue||p.year,p.doi?'https://doi.org/'+p.doi:p.arxiv?'https://arxiv.org/abs/'+p.arxiv:p.records?.[0]?.doi?'https://doi.org/'+p.records[0].doi:new URL(recordURL(p),home).href].filter(Boolean).join('. ');
    const d=modal('Citation',`<p class="citation">${esc(info)}</p><div class="actions"><button class="button primary" id="copy-cite">${icon('copy')}Copy citation</button>${ext(recordURL(p),'Check source','button')}</div><p class="meta">Review the author list, date and version in the original record before citing.</p>`);
    $('#copy-cite',d).onclick=()=>copy(info);
  };
}

function notebook(){
  const list=db.papers.filter(inBook).sort((a,b)=>entry(b).updated.localeCompare(entry(a).updated));
  const content=list.map(p=>`<article class="note-row">${row(p)}
    ${entry(p).text?`<blockquote>${esc(entry(p).text)}</blockquote>`:''}
    <button class="text-btn" data-edit="${esc(p.id)}">${entry(p).text?'Edit note':'Add a note'}</button>
  </article>`).join('');
  setPage('Notebook',box(`<div class="heading-row"><h1>Notebook</h1>${list.length?`<button class="button" id="export-notes">${icon('download')}Export notes</button>`:''}</div>
    <p class="lead">Saved papers and notes live in this browser. Export them before clearing site data or switching devices.</p>
    <p><a href="workbench/#saved" class="text-btn">Use saved papers at the research desk</a> · Only the papers you select go into a brief.</p>
    ${content||empty('Your notebook is empty',`<p>Save a paper or add a note while you read.</p><a class="button primary" href="#papers">Browse papers</a>`)}`,'library notebook'));
  $('#export-notes')?.addEventListener('click',()=>{
    const content=list.map(p=>`## ${p.title}\n\n${p.authors} · ${p.year}\n\n${home}${paperHref(p)}\n\n${entry(p).text||''}\n`).join('\n');
    download('math-brain-notes.md','# Math Brain · Reading notes\n\n'+content,'text/markdown;charset=utf-8');
  });
  $$('[data-edit]').forEach(el=>el.onclick=()=>{
    const p=db.byId.get(el.dataset.edit);
    modal('Notes on this paper',`<p>${esc(p.title)}</p>${noteView(p)}<div class="actions"><button class="button" data-act="dismiss">Done</button></div>`);
    bindNotes(p);$('#note').focus();
    $('#dialog').addEventListener('close',()=>{if(location.hash==='#notebook')notebook();},{once:true});
  });
}
function collaborate(){
  const email='Yitzchak.Shmalo@mail.huji.ac.il';
  setPage('Collaborate',box(`${crumbs([['#atlas','Atlas'],[null,'Collaborate']])}
    <h1>Research with Math Brain</h1>
    <p class="lead">What would you like to understand or prove? Start with one question and link the closest result you can find.</p>
    <div class="two-col">
      <form id="request">
        <label>Your name<input name="name" required maxlength="90" autocomplete="name"></label>
        <label>Email for replies<input name="email" type="email" required maxlength="150" autocomplete="email"></label>
        <label>Research area or paper<input name="subject" required maxlength="140" placeholder="e.g. Random walks on graphs"></label>
        <label>Your question<textarea name="question" rows="6" required maxlength="1100" placeholder="What is the problem? What have you tried? A link to a public paper is helpful."></textarea></label>
        <div class="actions"><button class="button primary" type="submit">${icon('mail')}Prepare email</button></div>
      </form>
      <aside class="prose"><h2>How it works</h2>
        <p><a href="walks/work-with-the-brain/">Read a sample request and the five steps of a collaboration</a>. Check the <a href="walks/work-with-the-brain/#limits">privacy and authorship terms</a> before you share material.</p>
        <p>Use the <a href="workbench/">research desk</a> to frame a question and attach references to specific proof steps. The brief stays on your device. You choose what to include here.</p>
        <p>Math Brain organizes definitions, statements, proof ideas and open questions into linked cards. A collaboration can involve finding relevant results, checking a step, or working through examples with research agents.</p>
        <p>Requests go to Yitzchak for review. If the project is a fit, you can agree by email on the question, what the agents may work with and how to check the results.</p>
        <p>Include only material you can share. This form prepares a draft on your device. You choose whether to send it from your mail app.</p>
        <p><a href="mailto:${email}">${email}</a></p>
      </aside>
    </div>`,'collaboration'));
  $('#request').onsubmit=e=>{
    e.preventDefault();
    const form=new FormData(e.currentTarget), read=k=>String(form.get(k)).trim();
    if(!['name','email','subject','question'].every(k=>read(k))){notify('Fill in each field first.');return;}
    const sub='Math Brain collaboration · '+read('subject');
    const body=`Hello Yitzchak,\n\n${read('question')}\n\n${read('name')}\n${read('email')}`;
    const url='mailto:'+email+'?subject='+slug(sub)+'&body='+slug(body);
    const d=modal('Review your email',`<p>To ${esc(email)}</p><p><strong>${esc(sub)}</strong></p><p class="draft">${esc(body)}</p>
      <div class="actions"><a href="${esc(url)}" class="button primary">Open email app</a><button class="button" id="copy-draft">Copy draft</button></div>
      <p class="meta">Nothing has been sent. Check the draft in your mail app before sending.</p>`);
    $('#copy-draft',d).onclick=()=>copy(email+'\n\n'+sub+'\n\n'+body);
  };
}
// Breadth-first search on the full membership graph, independent of the displayed sample.
function findPath(start,end,allowArea=false){
  const prev=new Map([[start,null]]),queue=[start],used=new Set();
  for(const u of queue){
    if(u===end)break;
    const sets=u.topics.map(t=>[t,db.members.get(t),true]);
    if(allowArea)sets.push([u.area,db.area[u.area].papers,false]);
    for(const [key,neighbors,topic] of sets){
      if(used.has(key))continue;
      used.add(key);
      for(const v of neighbors)if(!prev.has(v)){
        prev.set(v,{from:u,key,topic});queue.push(v);
      }
    }
  }
  if(!prev.has(end))return [];
  const chain=[];
  for(let p=end;p;p=prev.get(p)?.from)chain.unshift({paper:p,edge:prev.get(p)});
  return chain;
}
function connect(params) {
  const a=db.byId.get(params.get('from'))||db.byId.get('1708.07175');
  const b=db.byId.get(params.get('to'))||db.byId.get('2608.14638');
  const which={from:a,to:b};
  function field(k,label){
    return `<div class="path-field"><label for="${k}">${label}</label>
      ${searchBox('',k,'Find a paper by title or topic',false)}
      <div class="path-results" hidden></div>
      <div class="selected-paper"></div></div>`;
  }
  setPage('Find a path',box(`${crumbs([['#atlas','Atlas'],[null,'Find a path']])}
    <div class="heading-row"><h1>Find a path</h1><button class="button" data-act="copy">${icon('link')}Copy link</button></div>
    <p class="lead">Choose any two papers to trace a route through shared topics. Each step is a suggested reading connection. For references in the papers themselves, see the <a href="#citations">citation map</a>.</p>
    <div class="path-form">${field('from','Start with')}${field('to','Connect to')}</div>
    <div id="path" aria-live="polite"></div>`,'library path-page'));
  function show(){
    const {from,to}=which;
    for(const k of ['from','to']){
      const p=which[k];
      $('#'+k).closest('.path-field').querySelector('.selected-paper').innerHTML=paperLine(p);
    }
    history.replaceState(null,'','#connect?from='+slug(from.id)+'&to='+slug(to.id));
    const exact=findPath(from,to),route=exact.length?exact:findPath(from,to,true);
    if(!route.length){$('#path').innerHTML=empty('No path in this edition','<p>Try another paper, or browse all the <a href="#papers?view=topics">topics</a>.</p>');return;}
    if(route.length===1){$('#path').innerHTML=empty('One paper selected','<p>Choose two different papers.</p>');return;}
    $('#path').innerHTML=`<h2>${plural(route.length,'paper')} · ${plural(route.length-1,'connection')}</h2>
      <p>${exact.length?'This is a shortest path through shared topics.':'The topic networks are separate. This route also uses broad research areas, marked below.'}</p>
      <ol>${route.map(({paper:p,edge})=>`<li>
      ${edge?`<p class="between">${edge.topic?'Shared topic':'Shared research area'} <a href="${edge.topic?topicHref(edge.key):areaHref(edge.key)}">${esc(edge.topic?edge.key:db.area[edge.key].name)}</a></p>`:''}
      <div class="path-item" style="--area:${db.area[p.area].color}"><h3><a href="${paperHref(p)}">${esc(p.title)}</a></h3><p class="meta">${esc(p.authors)} · ${p.year}</p></div>
      </li>`).join('')}</ol>`;
  }
  for(const k of ['from','to']){
    const inp=$('#'+k),menu=inp.closest('.path-field').querySelector('.path-results');
    function search(){
      const items=hits(inp.value).slice(0,8);
      menu.innerHTML=items.map(p=>`<button class="paper-line" data-pick="${esc(p.id)}">${subjectDot(db.area[p.area].color)}${esc(p.title)}</button>`).join('')||'<p>No matches</p>';
      menu.hidden=false;
    }
    inp.oninput=search;inp.onfocus=search;
    inp.onkeydown=e=>{
      if(e.key==='Enter')$('button',menu)?.click();
      if(e.key==='ArrowDown'){e.preventDefault();$('button',menu)?.focus();}
      if(e.key==='Escape')menu.hidden=true;
    };
    menu.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      which[k]=db.byId.get(button.dataset.pick);
      inp.value='';menu.hidden=true;show();
    };
    document.addEventListener('pointerdown',e=>{
      if(!e.target.closest('.path-field')?.contains(inp))menu.hidden=true;
    },{signal:page.signal});
  }
  show();
}
function about() {
  setPage('About',box(`<h1>About the atlas</h1>
    <p class="lead">Find a mathematical question, read the paper that addresses it and trace a shared idea into another subject.</p>
    <div class="prose"><h2>What’s here</h2>
    <p>This edition brings together the <a href="../research.html">academic bibliography</a>, selected public preprints and ${db.n} open Zenodo records. Identical normalized titles appear together with their separate source links. A title can have several versions and supplementary files. The archive year describes the record and may differ from the year a paper first appeared.</p>
    <p>Entries include preprints and a dissertation. Their presence here does not imply peer review or independent verification. Read the linked edition for exact hypotheses, proofs and corrections. The guides distinguish a paper’s claims from examples written to explain them.</p>
    <p>Where available, author abstracts come from the linked public edition. The <a href="https://support.datacite.org/docs/rest-api">DataCite public index</a> supplies DOI metadata. Each imported abstract identifies its source. An “Overview” is a short introduction from the academic bibliography or an editorial summary of a public preprint.</p>
    <p>The <a href="articles/">long papers</a> include the full text of each selected edition. Open an explanation beside a result or change the numbers in an example. Follow a symbol back to its definition in the text.</p>
    <p>An <a href="#examples">illustrated reading</a> gives you a starting question, a diagram and a short exercise. Its scope note states which assumptions matter. The longer <a href="#guides">proof guides</a> also cite the pages that support each step. You can <a href="results/">search the steps</a> across papers and compare two of them.</p>
    <h2>Following a connection</h2>
    <p>Each title has a primary research area and one or more editorial topics. A <a href="#connect">topic path</a> follows shared subjects. The <a href="#citations">citation map</a> lists references checked against the bibliographies. Neither kind of link alone establishes a proof dependency. A guide describes stronger relationships individually and gives the relevant source pages.</p>
    <p>The <a href="#ideas">network of ideas</a> has a separate set of illustrated definitions, worked examples and side-by-side comparisons. Every card links to a proof guide and its source page. Its export includes both ends of each link and the reason for the comparison.</p>
    <p>The downloadable graph contains these public paper, area and topic cards and their links. The interactive atlas is built from public research. Personal notes are kept separately on this device.</p>
    <div class="actions"><button class="button primary" data-act="export-map">${icon('download')}Export graph as JSON</button><a class="button" href="#connect">Find a path</a></div>
    <h2>Follow the library</h2>
    <p><a href="updates.html">What’s new</a> lists recent papers, examples and diagrams with links to the changes on GitHub. Add the <a href="feed.xml">Atom feed</a> to a feed reader to follow new entries.</p>
    <h2>Visits and privacy</h2>
    <p>The interactive atlas uses the academic site’s <a href="https://www.cloudflare.com/web-analytics/">Cloudflare Web Analytics</a> to count eligible page openings and measure loading time. Automatic tracking of in-page navigation is off. Moving between proof steps does not count as a new page opening.</p>
    <p>The atlas skips measurement when the browser signals Global Privacy Control or Do Not Track, when you open a search with a query, or when you arrive directly at the notebook or collaboration form. The site does not send the contents of notes, forms or searches as analytics events. The printable library and illustrated companions contain no measurement script.</p>
    <h2>Read and contribute</h2><p>Use the slash key to search from the atlas or the index. Save a title to your notebook, write down a step you want to revisit and export your notes as Markdown. Clearing browser data can remove saved notes.</p>
    <p>For a correction, include the exact edition, page and proposed change in a <a href="#collaborate">research request</a>. You can also explore the <a href="https://github.com/yspennstate">author’s GitHub repositories</a>.</p></div>`,'about'));
}
function route(){
  page?.abort();page=new AbortController();
  if($('#dialog').open)$('#dialog').close();
  const [hash,qs='']=(location.hash.slice(1)||'atlas').split('?');
  const [view,...pieces]=hash.split('/');
  let id;
  try{id=decodeURIComponent(pieces.join('/'));}catch{id='';}
  const active=({examples:'papers',paper:'papers',topic:'papers',connect:'atlas',citations:'atlas',idea:'ideas',link:'ideas'})[view]||view;
  $$('.bar a[href^="#"]').forEach(a=>{
    const chosen=a.getAttribute('href')==='#'+active;
    a.classList.toggle('active',chosen);
    if(chosen)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  if(view==='atlas'||view==='main'){ setPage('Research atlas',atlasPage(featureSection()));bindAtlas(page.signal); }
  else if(view==='papers')papersPage(query(qs));
  else if(view==='topic')papersPage(query(qs),id);
  else if(view==='paper')paperPage(db.byId.get(id),query(qs));
  else if(view==='examples'){
    const opts=query(qs);
    if(id){
      const item=exercise(id,opts);
      if(!item)notFound();
      else{setPage(item.title,item.html);bindExercise(id,opts,page.signal);}
    }else{setPage('Illustrated examples',gallery(opts));bindGallery(opts);}
  }
  else if(view==='ideas'){
    setPage('Network of ideas',ideasHome(query(qs).get('view')||''));
    bindIdeas();
  }
  else if(view==='idea'){
    const d=byIdea.get(id);
    if(!d)notFound();else setPage(d.title,ideaPage(d));
  }
  else if(view==='link'){
    const e=connections.find(edge=>edge.from+'/'+edge.to===id||edge.to+'/'+edge.from===id);
    if(!e)notFound();
    else setPage(byIdea.get(e.from).title+' and '+byIdea.get(e.to).title,connectionPage(e));
  }
  else if(view==='guides')setPage('Proof guides',featureSection(true)+'<p class="wrap"><a class="button" href="results/">Search results and proof steps →</a></p>');
  else if(view==='notebook')notebook();
  else if(view==='collaborate')collaborate();
  else if(view==='about')about();
  else if(view==='citations'){
    if(id&&!citationLabels.has(id)&&!referencesFor(id).length)notFound();
    else setPage(id?'Citations · '+(citationLabels.get(id)||db.byId.get(id).title):'Citation map',referencePage(id));
  }
  else if(view==='connect')connect(query(qs));
  else notFound();
  window.scrollTo(0,0);
  if(!main.contains(document.activeElement))main.focus({preventScroll:true});
}
async function start(){
  const res=await fetch('./catalog.json');
  if(!res.ok)throw Error('Paper index unavailable');
  loadData(await res.json());
  document.addEventListener('click',e=>{
    const anchor=e.target.closest('a');
    if(anchor?.classList.contains('skip')){e.preventDefault();main.focus();return;}
    if(anchor?.getAttribute('href')===location.hash&&location.hash){e.preventDefault();route();return;}
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.save){
      const p=db.byId.get(b.dataset.save);
      const state=!entry(p).bookmark;
      const ok=updateEntry(p,{bookmark:state});
      if(location.hash==='#notebook')notebook();
      else if($('#material')?.value==='saved'&&!inBook(p)){
        $('#material').dispatchEvent(new Event('change',{bubbles:true}));
        $('#material')?.focus();
      }else b.outerHTML=saveButton(p);
      if(ok)notify(state?'Saved to notebook':entry(p).text?'Bookmark removed. Your note is still saved.':'Bookmark removed');
    }
    switch(b.dataset.act){
      case 'dismiss':$('#dialog').close();break;
      case 'copy':copy(location.href);break;
      case 'export-map':graphDownload();break;
    }
  });
  $('#dialog').addEventListener('click',e=>{if(e.target===$('#dialog'))$('#dialog').close();});
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.metaKey||e.altKey||e.ctrlKey||e.target.closest('input,textarea,select,[contenteditable]')||$('#dialog').open)return;
    const search=$('#search');
    if(search){
      e.preventDefault();
      if($('.idea-plot')&&!$('.idea-index.full')){
        window.addEventListener('hashchange',()=>$('#search')?.focus(),{once:true});
        location.hash='#ideas?view=list';
      }else {search.focus();search.select();}
    }
  });
  window.addEventListener('hashchange',route);
  route();
}
start().catch(error=>{
  console.error(error);
  setPage('Could not load the atlas',box('<h1>Could not load the atlas</h1><p class="lead">Refresh this page or open the <a href="library/">paper library</a> to read without scripts.</p>'));
});
