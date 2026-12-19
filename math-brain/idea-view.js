import { $, $$, db, esc, home, fold, icon, paperHref, pdfLink, ext, download } from './core.js';
import { guides, guideEdition } from './guides.js';
import { ideas, connections, byIdea, ideaHref, nearby } from './ideas.js';
import { ideaFigure } from './idea-figures.js';

const sheets={
  "1706.08960":["Periodic returns","#005d77","#e0f6fc",209,566],
  "2109.03306":["Planar diagrams","#8646ab","#f8edff",592,566],
  "2210.08415":["Training accuracy","#a9354a","#feeced",991,566],
  '1708.07175':['Labeling a polytope','#2757c5','#eaf0ff',132,46],
  '1811.08454':['Fixed points','#754ac0','#f1eaff',132,502],
  'z25408391':['Dynamics','#007b71','#e2f5ef',603,46],
  '2310.03165':['Noise spectra','#b33b60','#feebf1',928,46],
  '2303.08986':['Matrix compression','#945314','#fff0de',1086,513]
};
const cardStyle=d=>{
  const [,ink,pale]=sheets[d.paper];
  return `--card-ink:${ink};--card-bg:${pale}`;
};
const guideStep=d=>{
  const g=guides[d.paper],p=db.byId.get(d.paper);
  const [title,,n,source]=g.steps[d.step-1];
  const pdf=pdfLink(guideEdition(p))+'#page='+n;
  const step=paperHref(p)+'?step='+d.step;
  return {p,g,n,pdf,source,title,step};
};
const isCross=e=>byIdea.get(e.from).paper!==byIdea.get(e.to).paper;
const hrefForBridge=(e)=>'#link/'+e.from+'/'+e.to;
export function ideaDoc(){
  return {
    schema:1,source:home+'#ideas',
    note:'Editorial reading links. Direction gives a suggested order. The relation label distinguishes proof steps from applications, calculations and comparisons.',
    nodes:ideas.map(d=>{
      const {p,n,pdf,source,title,step}=guideStep(d);
      return {...d,url:home+ideaHref(d.id),paperTitle:p.title,source:{name:source,pdfPage:n,pdf:new URL(pdf,home).href,section:title,guide:home+step}};
    }),
    links:connections.map(e=>({...e,url:home+hrefForBridge(e)}))
  };
}
const positions={"face-label":[132,101,142],"affine-map":[340,101,172],"cover-number":[132,197,176],"degree":[340,197,138],"direction-label":[132,335,174],"correspondence":[340,335,154],"separation":[132,437,170],"upper-semicontinuity":[340,437,201],"cocycle":[603,102,156],"transfer":[510,217,164],"periodic-data":[707,217,148],"jump":[603,337,186],"gram":[928,101,219],"mp-edge":[1090,181,144],"fit":[936,245,197],"singular-value":[912,352,166],"rank-split":[1086,407,174],"parameter-count":[902,460,183],"window":[139,643,171],"index":[139,747,187],"return-time":[343,643,192],"pairing":[591,643,150],"catalan":[517,747,170],"loop-factor":[704,747,155],"margin":[898,643,199],"slab":[1091,643,136],"mass-growth":[1080,747,193],"loss-bound":[885,747,175]};
const bends={"face-label/direction-label":[[28,101],[28,335]],"affine-map/direction-label":[[235,151],[235,257]],"upper-semicontinuity/jump":[[457,437],[536,393]],"singular-value/gram":[[800,317],[800,130]],"fit/rank-split":[[1086,286]],"mp-edge/parameter-count":[[1187,181],[1187,466],[1050,486]],"rank-split/transfer":[[719,407],[524,402],[464,343],[471,271]],"correspondence/separation":[[245,390]],"index/degree":[[26,747],[26,273],[340,273]],"direction-label/index":[[38,387],[38,699]],"return-time/periodic-data":[[572,495],[720,474]],"loop-factor/rank-split":[[755,531],[983,502],[1060,463]],"catalan/cover-number":[[421,794],[13,794],[13,197]]};
function graphLink(e){
  const [x1,y1]=positions[e.from],[x2,y2]=positions[e.to];
  const via=bends[e.from+'/'+e.to]||[];
  const knots=[[x1,y1],...via,[x2,y2]];
  const part=(a,b)=>a.map((p,i)=>p+(b[i]-p)*Math.min(.34,17/Math.hypot(a[0]-b[0],a[1]-b[1])));
  let path='M'+knots[0].join(' ');
  for(let i=1;i<knots.length-1;i++){
    const k=knots[i];
    path+=' L'+part(k,knots[i-1]).join(' ')+' Q'+k.join(' ')+' '+part(k,knots[i+1]).join(' ');
  }
  path+=' L'+knots.at(-1).join(' ');
  const label=byIdea.get(e.from).title+' and '+byIdea.get(e.to).title+' · '+e.relation;
  return `<a class="idea-edge ${isCross(e)?'bridge':''}" href="${hrefForBridge(e)}" aria-label="${esc(label)}" data-pair="${e.from} ${e.to}"><title>${esc(label)}</title>
    <path d="${path}" class="visible-edge"/><path d="${path}" class="wide-edge"/></a>`;
}
function graphNode(d){
  const [x,y,w]=positions[d.id];
  return `<a class="idea-node" data-idea="${d.id}" href="${ideaHref(d.id)}" aria-label="${esc(d.title)}" style="${cardStyle(d)}">
    <title>${esc(d.question)}</title><rect x="${x-w/2}" y="${y-21}" width="${w}" height="42" rx="21"/>
    <text x="${x}" y="${y+5.5}" text-anchor="middle">${esc(d.title)}</text></a>`;
}
function plot(force){
  return `<div class="idea-plot ${force?'requested':''}"><div class="plane">
    <svg viewBox="0 0 1200 818" role="group" aria-label="Network of ideas. Choose a name to read a card, or a line to compare two ideas.">
      ${connections.filter(e=>positions[e.from]&&positions[e.to]).map(graphLink).join('')}
      ${Object.values(sheets).map(([label,color,,x,y])=>`<text class="idea-legend" x="${x}" y="${y}" fill="${color}" text-anchor="middle">${esc(label)}</text>`).join('')}
      ${ideas.filter(d=>positions[d.id]).map(graphNode).join('')}
    </svg></div>
    <div class="idea-caption"><span><i></i>Within one guide</span><span><i class="dashed"></i>Across guides</span>
    <span class="hover-help">Choose a line to compare the ideas.</span></div>
  </div>`;
}
function listCard(d) {
  return `<a href="${ideaHref(d.id)}" class="idea-item" style="${cardStyle(d)}" data-idea-id="${d.id}">
    <span class="meta">${esc(sheets[d.paper][0])} · ${esc(d.kind)}</span><h3>${esc(d.title)}</h3><p>${esc(d.question)}</p></a>`;
}
function crossRow(e){
  return `<a class="idea-pair" href="${hrefForBridge(e)}"><span class="meta">${esc(e.relation)}</span><h3>${esc(byIdea.get(e.from).title)} <span>and</span> ${esc(byIdea.get(e.to).title.replace(/^[A-Z]/,x=>x.toLowerCase()))}</h3>
    <p>${esc(e.why)}</p></a>`;
}
export function ideasHome(mode='') {
  const narrow=window.matchMedia?.('(max-width:840px)').matches;
  const list=mode==='list'||(mode!=='map'&&narrow);
  const on=list?'All ideas':'Map';
  return `<section class="wrap section ideas-page">
    <div class="heading-row"><h1>Network of ideas</h1>
      <div class="actions"><div class="idea-switch">${[['Map','#ideas?view=map'],['All ideas','#ideas?view=list']].map(([l,h])=>`<a href="${h}" aria-current="${on===l?'page':'false'}">${l}</a>`).join('')}</div>
      <button class="quiet" id="export-ideas">${icon('download',17)}Export</button></div>
    </div>
    <p class="lead">${ideas.length} illustrated ideas and ${connections.length} connections. Pick a question, work through an example, then find the step that uses it.</p>
    ${list?'':plot(mode==='map')}
    <div class="idea-index ${list?'full':''}"><label class="search">${icon('search')}<input type="search" id="search" placeholder="Find a concept or example" aria-label="Find a concept or example"></label>
      <div class="idea-items">${ideas.map(listCard).join('')}</div><p class="no-ideas" role="status" hidden>No matching ideas. Try a shorter term.</p></div>
    <div class="bridges"><h2>Connections between papers</h2><p class="lead">What carries from one argument to the next, and where the comparison ends.</p>
      <div class="idea-items">${connections.filter(isCross).map(crossRow).join('')}</div>
    </div>
    <p class="idea-method">The cards use original examples to explain the cited passages. The links describe a method, a calculation or a comparison. Each comparison names both sources.</p>
  </section>`;
}

export function bindIdeas(){
  const field=$('#search'), items=$$('.idea-item');
  const lookup=ideas.map(d=>fold([d.title,d.question,d.kind,d.intro,d.example,d.scope,sheets[d.paper][0],db.byId.get(d.paper).title].join(' ')));
  field.oninput=()=>{
    const tokens=fold(field.value).split(' ');
    let count=0;
    items.forEach((el,i)=>{
      el.hidden=!tokens.every(t=>lookup[i].includes(t));
      if(!el.hidden)count++;
    });
    $('.no-ideas').hidden=count>0;
  };
  $('#export-ideas').onclick=()=>download('math-brain-ideas.json',JSON.stringify(ideaDoc(),null,2));
  const plot=$('.idea-plot');
  if(!plot)return;
  const nodes=$$('.idea-node',plot),edges=$$('.idea-edge',plot),hint=$('.hover-help',plot),initial=hint.textContent;
  function light(el){
    const selected=el?.dataset?.idea;
    const pair=el?.dataset?.pair;
    const near=new Set();
    edges.forEach(a=>{
      const endpoints=a.dataset.pair.split(' ');
      const active=pair?a===el:!!selected&&endpoints.includes(selected);
      a.classList.toggle('lit',active);
      if(active)endpoints.forEach(k=>near.add(k));
    });
    nodes.forEach(a=>{
      a.classList.toggle('dim',near.size>0&&!near.has(a.dataset.idea));
      a.classList.toggle('lit',selected===a.dataset.idea||!!pair&&near.has(a.dataset.idea));
    });
    hint.textContent=selected?byIdea.get(selected).question:pair?el.getAttribute('aria-label'):initial;
  }
  for(const el of [...nodes,...edges]){
    el.onpointerenter=el.onfocus=()=>light(el);
    el.onpointerleave=el.onblur=()=>light(null);
  }
}
const ret=()=>`<nav aria-label="Breadcrumbs" class="crumbs"><a href="#atlas">Atlas</a><span aria-hidden="true" class="sep">/</span><a href="#ideas">Network of ideas</a></nav>`;
function sourceOf(d){
  const {p,n,pdf,source,title,step}=guideStep(d);
  return `<section class="idea-source"><h3>In the paper</h3>
    <a class="paper-name" href="${paperHref(p)}">${esc(p.title)}</a>
    <p class="meta">${esc(p.authors)}</p>
    <div class="actions"><a class="button compact" href="${step}">${icon('book',17)}Step ${d.step} · ${esc(title)}</a>
    ${ext(pdf,esc(source)+' · PDF p. '+n,'ref')}</div></section>`;
}
function example(d){
  return `<figure class="idea-example"><div>${ideaFigure(d.figure)}</div><figcaption><h3>Worked example</h3><p>${esc(d.example)}</p></figcaption></figure>`;
}
export function ideaPage(d){
  const links=nearby(d.id);
  return `<section class="wrap section concept" style="${cardStyle(d)}">
    ${ret()}
    <div class="concept-body">
      <div class="concept-copy">
        <p class="concept-label">${esc(sheets[d.paper][0])} · ${esc(d.kind)}</p>
        <h1>${esc(d.title)}</h1><h2>${esc(d.question)}</h2>
        <p>${esc(d.intro)}</p>
        <p class="caveat">${esc(d.scope)}</p>
      </div>
      ${example(d)}
    </div>
    ${sourceOf(d)}
    <div class="heading-row"><h2>Connected ideas</h2><button class="quiet" data-act="copy">${icon('link',16)}Copy card link</button></div>
    <div class="idea-items">${links.map(e=>`<article class="neighbor" style="${cardStyle(e.other)}">
      <span class="meta">${esc(e.relation)}</span><h3><a href="${ideaHref(e.other.id)}">${esc(e.other.title)}</a></h3>
      <p>${esc(e.why)}</p><a class="text-btn" href="${hrefForBridge(e)}">Compare both ideas</a></article>`).join('')}
    </div>
  </section>`;
}
export function connectionPage(e){
  const cards=[byIdea.get(e.from),byIdea.get(e.to)];
  return `<section class="wrap section concept connection">
    ${ret()}
    <p class="concept-label">${esc(e.relation)} · ${isCross(e)?'Across two guides':'Inside one guide'}</p>
    <h1>${esc(cards[0].title)} and ${esc(cards[1].title.replace(/^[A-Z]/,x=>x.toLowerCase()))}</h1>
    <p class="lead">${esc(e.why)}</p>
    <div class="idea-compare">${cards.map(d=>`<section style="${cardStyle(d)}">
      <p class="concept-label">${esc(sheets[d.paper][0])} · ${esc(d.kind)}</p>
      <h2><a href="${ideaHref(d.id)}">${esc(d.title)}</a></h2>
      <p>${esc(d.intro)}</p>
      ${example(d)}
      <p class="caveat">${esc(d.scope)}</p>
      ${sourceOf(d)}
    </section>`).join('')}</div>
    <div class="actions"><a class="button" href="#ideas">${icon('network')}All connections</a><button class="quiet" data-act="copy">${icon('link',17)}Copy comparison link</button></div>
  </section>`;
}
