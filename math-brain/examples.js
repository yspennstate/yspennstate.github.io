import { $, db, esc, slug, plural, icon, paperHref, searchBox, choose, subjectDot, saveButton } from './core.js';
import { readingEvidence } from './first-reading.js';
import { normalizeSearch } from './search.js';
import { illustration } from './diagrams.js';
import { lessons } from './readings.js';

const size=12, queryLimit=220;
const examples=()=>Object.keys(lessons).map(id=>db.byId.get(id)).filter(Boolean);
const number=n=>n.toLocaleString('en');
const areaTag=p=>`<span class="subject-tag">${subjectDot(db.area[p.area].color)}${esc(db.area[p.area].name)}</span>`;
const share=id=>'#examples'+(id?'/'+slug(id):'');
const exampleLink=(id,query='')=>esc(share(id)+(query?'?'+query:''));
const clip=(v,max)=>Number.isSafeInteger(v)&&v>0?Math.min(max,v):1;
const clean=p=>p?normalizeSearch(p).split(' ').filter(Boolean):[];
const figureFor=p=>illustration(lessons[p.id][3]);

function searchable(p){
 const [question,context,why,plot,task,solution,note]=lessons[p.id];
 return normalizeSearch([question,context,why,plot[3],task,solution,note,p.title,p.authors,p.year,p.id,p.topics.join(' '),db.area[p.area].name].join(' '));
}
function queryString(term,area,page){
 const result=new URLSearchParams();
 if(term)result.set('q',term);
 if(area)result.set('area',area);
 if(page>1)result.set('page',page);
 return result.toString();
}
function searchData(params){
 const deck=examples();
 const subjects=db.areas.map(a=>[a.id,a.name,deck.filter(p=>p.area===a.id).length]).filter(o=>o[2]);
 const area=subjects.some(row=>row[0]===params.get('area'))?params.get('area'):'';
 const term=(params.get('q')||'').slice(0,queryLimit);
 const index=new Map();
 function filtered(q,subject){
   const terms=clean(q);
   return deck.filter(p=>{
     if(subject&&p.area!==subject)return false;
     if(!terms.length)return true;
     if(!index.has(p.id))index.set(p.id,searchable(p));
     const haystack=index.get(p.id);
     return terms.every(s=>haystack.includes(s));
   });
 }
 return {deck,subjects,area,term,filtered};
}
function questionCard(p,query){
 const [question]=lessons[p.id];
 const href=exampleLink(p.id,query);
 return `<article class="example-card">
   <a class="example-open" href="${href}" aria-label="${esc(question)}">
     <div class="example-picture">${figureFor(p)}</div>
     <div class="example-name">${areaTag(p)}
       <h2>${esc(question)}</h2>
     </div>
   </a>
   <div class="example-bottom"><span aria-hidden="true">Try it →</span>
   <a class="example-source" href="${paperHref(p)}" aria-label="${esc('Read '+p.title)}">Paper ${icon('file',15)}</a></div>
 </article>`;
}
function strip(rows,page,term,area){
 const total=rows.length,pages=Math.max(1,Math.ceil(total/size));
 const link=(k,txt)=>`<a href="${exampleLink('',queryString(term,area,k))}" ${k===page?'aria-current="page"':''}>${txt}</a>`;
 if(pages===1)return '';
 const nums=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>0&&n<=pages).sort((a,b)=>a-b);
 return `<nav aria-label="Example pages" class="example-pages">
   ${page>1?link(page-1,'← Previous'):''}
   <div>${nums.map((n,i)=>(i>0&&n-nums[i-1]>1?'<span>…</span>':'')+link(n,n)).join('')}</div>
   ${page<pages?link(page+1,'Next →'):''}</nav>`;
}
export function gallery(params){
 const {deck,subjects,area,term}=searchData(params);
 const label=subjects.length>1?'Find a question in '+plural(subjects.length,'research area')+'.':'Choose a question to start with.';
 return `<div class="wrap section examples">
   <div class="heading-row"><h1>Illustrated examples</h1><a href="#papers?material=illustrated" class="button compact">${icon('file',17)}Paper list</a></div>
   <p class="lead">${esc(label)} Work through a small case, reveal the answer and follow the argument in the paper.</p>
   <div class="example-tools">
     ${searchBox(term,'search','Search questions, formulas or papers')}
     ${choose('example-area','Select research area',[['','All research areas'],...subjects.map(([id,name,n])=>[id,name+' ('+number(n)+')'])],area)}
   </div>
   <div class="example-status"><p class="meta" id="example-count" role="status">${plural(deck.length,'example')}</p>
   <a class="text-btn" id="example-clear" href="#examples" hidden>Clear filters</a></div>
   <div id="question-deck"></div>
 </div>`;
}
export function bindGallery(params){
 const {filtered}=searchData(params);
 const input=$('#search'),list=$('#question-deck'),filter=$('#example-area');
 input.maxLength=queryLimit;
 function display(want,write=true){
   const rows=filtered(input.value,filter.value),n=rows.length;
   const page=clip(want,Math.max(1,Math.ceil(n/size)));
   const start=(page-1)*size;
   const query=queryString(input.value,filter.value,page);
   if(write)history.replaceState(history.state,'',share('')+(query?'?'+query:''));
   $('#example-clear').hidden=!input.value&&!filter.value;
   $('#example-count').textContent=n>size?`${number(start+1)}–${number(Math.min(start+size,n))} of ${plural(n,'example')}`:plural(n,'example');
   list.innerHTML=n?`<div class="example-grid">${rows.slice(start,start+size).map(p=>questionCard(p,query)).join('')}</div>${strip(rows,page,input.value,filter.value)}`:
     `<div class="empty"><h2>No example matches these filters</h2><p>Try a single term or <a href="#examples">see every question</a>.</p>
     <a href="#papers?q=${esc(new URLSearchParams({q:input.value}).toString().slice(2))}" class="text-btn">Search all ${number(db.papers.length)} papers →</a></div>`;
 }
 input.addEventListener('input',()=>display(1));filter.addEventListener('change',()=>display(1));display(Number(params.get('page')),false);
}
export function exercise(id,params){
 if(!Object.hasOwn(lessons,id)||!db.byId.has(id))return null;
 const p=db.byId.get(id);
 const [prompt,setting,logic,image,task,solution,scope]=lessons[id];
 let {deck,term,area,filtered}=searchData(params);
 let rows=filtered(term,area);
 if(!rows.some(v=>v.id===id)){term='';area='';rows=deck;}
 const i=rows.findIndex(v=>v.id===id),page=1+Math.floor(i/size);
 const back=exampleLink('',queryString(term,area,page));
 const destination=k=>exampleLink(rows[k].id,queryString(term,area,1+Math.floor(k/size)));
 const neighbor=(k,label)=>k>=0&&k<rows.length?`<a href="${destination(k)}" class="exercise-more">
    <span>${label}</span>${esc(lessons[rows[k].id][0])}</a>`:'<span></span>';
 const original=readingEvidence(p);
 const label=term||area?' in this selection':'';
 const answer=params.get('answer')==='1';
 return {title:prompt,html:`<div class="wrap section exercise">
   <nav class="exercise-nav" aria-label="Question navigation">
     <a href="${back}">← Illustrated examples</a>
     <span>Question ${number(i+1)} of ${number(rows.length)}${label}</span>
     <button class="text-btn" data-act="copy">${icon('link',17)}Copy link</button>
   </nav>
   <div class="exercise-layout">
     <div class="exercise-statement">
       ${areaTag(p)}
       <h1>${esc(prompt)}</h1>
       <p>${esc(setting)}</p>
     </div>
     <figure class="example-canvas">${figureFor(p)}<figcaption>${esc(image[3])}</figcaption></figure>
     <div class="exercise-challenge">
       <h2>Try a small case</h2><p>${esc(task)}</p>
       <details id="reveal"${answer?' open':''}><summary><span>Reveal the answer</span><span>Hide the answer</span></summary>
       <p>${esc(solution)}</p></details>
     </div>
   </div>
   <section class="exercise-reading">
     <div><h2>How the example fits</h2><p>${esc(logic)}</p><p>${esc(scope)}</p></div>
     <div>
       <h3><a href="${paperHref(p)}">${esc(p.title)}</a></h3>
       <p>${esc(p.authors)} · ${esc(p.year)}</p>
       <div class="actions"><a class="button primary" href="${paperHref(p)}">Explore paper</a>${saveButton(p)}<a class="text-btn" href="workbench/${paperHref(p)}">Start a research brief →</a></div>
       <p class="example-credit">An example written for Math Brain. <a href="${esc(original.href)}">${esc(original.label)}</a></p>
     </div>
   </section>
   <nav class="exercise-end" aria-label="Adjacent examples">${neighbor(i-1,'← Previous question')}${neighbor(i+1,'Next question →')}</nav>
 </div>`};
}
export function bindExercise(id,params,signal){
 const panel=$('#reveal');
 let activeHash=location.hash;
 panel.addEventListener('toggle',()=>{
   if(signal.aborted||!panel.isConnected||location.hash!==activeHash)return;
   const q=new URLSearchParams(params);
   if(panel.open)q.set('answer','1');else q.delete('answer');
   const next=share(id)+(q.size?'?'+q:'');
   if(next!==activeHash){history.replaceState(history.state,'',next);activeHash=location.hash;}
 },{signal});
}