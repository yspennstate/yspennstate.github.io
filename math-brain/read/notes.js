import {esc,slug,db,related,paperHref,topicHref} from '../core.js';
import {guides} from '../guides.js';
import {longRead} from '../long-reads.js';
import {lessons} from '../readings.js';
import {illustration} from '../diagrams.js';
import {nearby,normal} from './landmarks.js';
import {anchor} from './editions.js';
import {notesFor,selectedNote,noteList,explain} from './interact.js';

const main=(p,query='')=>'../'+paperHref(p)+query;
const href=(url,body,cl='')=>`<a class="${cl}" href="${esc(url)}">${esc(body)}</a>`;
const links=items=>`<div class="link-row">${items.filter(Boolean).join('')}</div>`;
const start=t=>`<p class="kicker">${esc(t)}</p>`;

export function markLink(m,s,subtitle=''){
  const on=m.page===s.page&&s.item===m.id;
  return `<a class="list-link" href="${esc(anchor(s.p,s.ed,m.page,m.id,s.scroll))}" data-jump data-kind="${m.kind}"${on?' aria-current="true"':''}>
    <strong>${esc(m.label)}<b>p. ${m.page}</b></strong><span>${esc(subtitle||m.snippet)}</span></a>`;
}

function detail(s,label){
  const g=s.ed.primary&&guides[s.p.id];
  if(!g)return '';
  const p=s.p,[name,statement,after,n]=g.theorem;
  const parts=[];
  if(n===s.page)parts.push(`<section class="entry">
    ${start(label&&normal(name).startsWith(label+' ')?'Selected result · guide':'From the guide to this page')}
    <h3>${esc(name)}</h3><p class="read-statement"><strong>${esc(statement)}</strong></p><p>${p.id==='2607.07778'?`<strong>${esc(after)}</strong>`:esc(after)}</p>
    ${links([href(main(p,'?lab=1'),'Adjust the example'),g.walk?href('../'+g.walk,'Illustrated guide'):''])}
    ${links([href(main(p,'?result=1'),'Try the guide'),href('../workbench/'+paperHref(p)+'?result=1','Ask about this result')])}</section>`);
  for(const [index,[title,explain,pn,ref]] of g.steps.entries()){
    if(pn!==s.page)continue;
    const query='?step='+(index+1);
    parts.push(`<section class="entry">${start('Guide step '+(index+1)+' · '+ref)}
      <h3>${esc(title)}</h3><p>${esc(explain)}</p>
      ${links([href(main(p,query),'Follow this step'),href('../workbench/'+paperHref(p)+query,'Ask about this step')])}</section>`);
  }
  return parts.join('');
}

function smallCase(p){
  const item=lessons[p.id];
  if(!item)return '';
  const [q,setting,how,drawing,tryIt,solve,limit]=item;
  return `<section class="entry enote">${start('Worked example for the paper')}
    <h3>${esc(q)}</h3><p>${esc(setting)}</p>
    <figure>${illustration(drawing)}<figcaption>${esc(drawing[3])}</figcaption></figure>
    <p><strong>${esc(tryIt)}</strong></p>
    <details><summary>Show the calculation</summary><p>${esc(solve)}</p><p>${esc(how)}</p><p class="small">${esc(limit)}</p></details>
    ${href('../#examples/'+slug(p.id),'Open full example','action-link')}</section>`;
}

function bridge(s){
  const g=guides[s.p.id],e=lessons[s.p.id];
  if(!g&&!e)return '';
  const jump=g&&s.ed.primary?href(anchor(s.p,s.ed,g.theorem[3],'',s.scroll),'Main result · p. '+g.theorem[3]):'';
  return links([jump,g?.walk?href('../'+g.walk,'Detailed guide'):g?href(main(s.p),'Proof guide'):'',
    !s.ed.primary&&g?href(anchor(s.p,s.choices[0],g.theorem[3],'',s.scroll),'Use guide edition'):'',
    e?href('../#examples/'+slug(s.p.id),'Paper example'):'']);
}

export function study(s){
  const {p,ed}=s,g=guides[p.id];
  const area=db.area[p.area],hits=related(p).slice(0,4);
  const mainEd=s.choices[0];
  return `${start(area.name)}
    <h2>${esc(g?.title||'Explore the paper')}</h2>
    ${g?`<p>${esc(g.insight)}</p>`:''}
    ${!ed.primary?`<p class="small">The study links use ${esc(mainEd.title)}. Pagination can differ between files.</p>`:''}
    ${bridge(s)}
    ${g||longRead(p.id)?links([href('../results/#find?paper='+slug(p.id),'Compare passages from this paper')]):''}
    ${noteList(s)}
    ${g?`<h3>Follow the argument</h3>
      ${g.steps.map(([label,explain,n,ref],i)=>`<a class="list-link" data-jump href="${esc(anchor(p,mainEd,n,'',s.scroll))}">
        <strong>${i+1}. ${esc(label)}<b>p. ${n}</b></strong><span>${esc(ref)}</span></a>`).join('')}`:''}
    ${smallCase(p)}
    <h3>Paper and author</h3>
    ${links([href(main(p),'Overview and notes'),href('../library/'+slug(p.id)+'.html','Library entry'),href('../workbench/'+paperHref(p),'Research desk')])}
    ${p.topics.length?`<h3>Follow an idea</h3>${links(p.topics.map(t=>href('../'+topicHref(t),t)))}`:''}
    ${hits.length?`<h3>Other papers on these topics</h3><p class="small">These papers share a subject tag. A shared tag does not establish a citation.</p>
    ${hits.map(({paper,via})=>`<a class="list-link" href="#paper/${slug(paper.id)}"><strong>${esc(paper.title)}</strong><span>${esc(via.slice(0,3).join(' · '))}</span></a>`).join('')}`:''}`;
}

export function notes(s) {
  const info=s.index.get(s.page),m=info?.markers.find(m=>m.id===s.item);
  const r=selectedNote(s),list=notesFor(s),choices=noteList(s,true);
  const deck=r?'<button data-tab-link="study">All examples in this paper</button>':'';
  const intro=m?`<div class="selected">${start('Detected in the PDF · p. '+s.page)}
      <h2 tabindex="-1" id="selected">${esc(m.label)}</h2>
      ${r?'':`<p>${esc(m.snippet)}</p>`}
      <button data-look>Find this label</button>${deck||'<button data-tab-link="study">Paper materials</button>'}</div>`:
    r?`<div class="selected">${start('Reading note · p. '+s.page)}
      <h2 tabindex="-1" id="selected">${esc(r.label)}</h2>${deck}</div>`:
    `${start('Reading notes · p. '+s.page)}<h2>${esc(s.item?'Check this page':'On this page')}</h2>
    ${s.item&&info?'<p class="small">The requested label could not be identified. Check the printed statement.</p>':''}
    ${list.length?`<button class="all-examples" data-tab-link="study">Explore ${list.length} interactive examples</button>`:''}`;
  const others=info?.markers.filter(t=>t!==m)||[];
  const overview=others.length?`<section class="evidence"><p class="small">${m?'Other labels detected here':'Choose a label here or on the page.'}</p>
     ${others.map(t=>markLink(t,s)).join('')}</section>`:
    !m&&info&&!r&&!choices?`<p>No numbered heading detected. Try <button data-tab-link="outline">Headings</button> for the rest of the paper or <button data-tab-link="find">Find</button> for text.</p>`:'';
  const guide=detail(s,m?.label);
  const feature=s.ed.primary&&lessons[s.p.id]?smallCase(s.p):'';
  const nearby=m?'<div id="nearby"></div>':'';
  const more=overview+guide+feature;
  const body=r?explain(s,r)+nearby+
    (more?`<details class="more-notes"><summary>More on this paper and page</summary>${more}</details>`:''):
    choices+nearby+(m?guide+feature+overview:more);
  return intro+body+
    `<section class="entry">${start('Continue reading')}<h3>${esc(guides[s.p.id]?.title||'Follow a connection')}</h3>
    ${bridge(s)}${links([href(main(s.p),'Paper overview'),href('../workbench/'+paperHref(s.p),'Develop a question')])}
    <p><button data-tab-link="study">Explore topics and related papers</button></p></section>
    <p class="small">Headings come from the PDF text and can include cross-references. Compare the original page before citing.</p>`;
}

export function near(s){
  const m=s.index.get(s.page)?.markers.find(t=>t.id===s.item);
  const list=nearby(m,s.all);
  return list.length?`<div class="evidence">${list.map(([t,desc])=>markLink(t,s,desc)).join('')}
      <p class="small">These links use the label or position in the file. Check which result an example illustrates.</p></div>`:'';
}
