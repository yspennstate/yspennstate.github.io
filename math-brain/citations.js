import { db, esc, slug, home, pdfLink, paperHref, icon } from './core.js';

// Check the bibliography in the linked edition. Titles in CVs and topic overlaps do not qualify.
// Direction always runs from the paper containing the reference to the work named in that entry.
export const citations = [
  {"from":"1708.07175","to":"1706.08960","page":6,"ref":"GS17"},
  {"from":"1811.08454","to":"1706.08960","page":16,"ref":"GS18"},
  {"from":"2210.08415","to":"2303.08986","page":50,"ref":"19"},
  {"from":"2210.08415","to":"2310.03165","page":50,"ref":"18"},
  {"from":"2503.01922","to":"2310.03165","page":20,"ref":"10"},
  {"from":"2503.01922","to":"2303.08986","page":23,"ref":"46"},
  {"from":"moving-horseshoes","to":"dense-chaos","page":17,"ref":"10"},
  {"from":"cubical-horseshoes","to":"universal-windows","page":40,"ref":"47"},
  {"from":"cubical-horseshoes","to":"dense-chaos","page":40,"ref":"48"},
  {"from":"cubical-horseshoes","to":"moving-horseshoes","page":40,"ref":"49"},
  {"from":"residual-windows","to":"universal-windows","page":11,"ref":"5"},
  {"from":"toeplitz-moments","to":"2607.06249","page":12,"ref":"10"},
  {"from":"2608.07410","to":"2607.06249","page":16,"ref":"9"},
  {"from":"dissertation","to":"2310.03165","page":66,"ref":"9"},
  {"from":"dissertation","to":"2503.01922","page":66,"ref":"10"},
  {"from":"dissertation","to":"2303.08986","page":69,"ref":"54"},
  {"from":"dissertation","to":"2210.08415","page":69,"ref":"53"},
  {"from":"roe-reduction","to":"doubling-jamming","page":17,"ref":"9"},
  {"from":"z25631596","to":"z25621886","page":13,"ref":"Sh26"},
  {"from":"z25617782","to":"z24708106","page":10,"ref":"7"},
  {"from":"z25620987","to":"z25616628","page":15,"ref":"24"},
  {"from":"z25628294","to":"z25606774","page":20,"ref":"19"},
  {"from":"z25628161","to":"z25617711","page":12,"ref":"19"},
  {"from":"z25628161","to":"z25617782","page":12,"ref":"20"},
  {"from":"z25600619","to":"z25600676","page":20,"ref":"6"},
  {"from":"z25600676","to":"z25600619","page":14,"ref":"8"},
  {"from":"z25609159","to":"z24973142","page":18,"ref":"16"},
  {"from":"z25624876","to":"z25632195","page":16,"ref":"8"},
  {"from":"z25624876","to":"z25614358","page":16,"ref":"9"},
  {"from":"z25633161","to":"z25610502","page":15,"ref":"20"},
  {"from":"z25640352","to":"z25634772","page":8,"ref":"9"},
  {"from":"z25627200","to":"z25627178","page":11,"ref":"Sh"},
  {"from":"z25627067","to":"z24991582","page":15,"ref":"11"},
  {"from":"z25627151","to":"z24295299","page":16,"ref":"13"},
  {"from":"z25627189","to":"z24990603","page":15,"ref":"17"},
  {"from":"z25627196","to":"z24995362","page":20,"ref":"16"},
  {"from":"z25627135","to":"z24993803","page":39,"ref":"12"},
  {"from":"z25625539","to":"z24707920","page":15,"ref":"15"},
  {"from":"z25625539","to":"z23329508","page":15,"ref":"16"},
  {"from":"z25627167","to":"2607.07778","page":10,"ref":"3"},
  {"from":"z25627180","to":"z25173866","page":17,"ref":"18"},
  {"from":"z25627137","to":"z24995811","page":11,"ref":"16"},
  {"from":"z25627143","to":"z25007610","page":18,"ref":"21"},
  {"from":"z25627143","to":"z25627146","page":18,"ref":"22"},
  {"from":"z25627146","to":"z25007610","page":18,"ref":"18"},
  {"from":"z25627146","to":"z25627143","page":18,"ref":"19"},
  {"from":"z25627170","to":"z24995811","page":18,"ref":"7"},
  {"from":"z25627170","to":"z25160335","page":18,"ref":"8"},
  {"from":"z25627176","to":"2608.19594","page":24,"ref":"13"},
  {"from":"z25627176","to":"2303.08986","page":24,"ref":"14"},
  {"from":"z25625532","to":"z25232949","page":23,"ref":"11"}
];
export const referencesFor=id=>citations.filter(e=>e.from===id||e.to===id);
export const citationHref=id=>id?'#citations/'+slug(id):'#citations';
const sourceOf=e=>new URL(pdfLink(db.byId.get(e.from)),home).href+'#page='+e.page;
export const citationEdges=()=>citations.map(e=>({
  source:'paper:'+e.from,target:'paper:'+e.to,relation:'cites',reference:e.ref,page:e.page,evidence:sourceOf(e)
}));
const titleLink=(id,print=false)=>`<a href="${print?'/math-brain/library/'+slug(id)+'.html':paperHref(db.byId.get(id))}">${esc(db.byId.get(id).title)}</a>`;
function evidence(e){
  return `<a class="evidence" href="${esc(sourceOf(e))}" target="_blank" rel="noopener noreferrer" aria-label="Open reference [${esc(e.ref)}] on PDF page ${e.page} of ${esc(db.byId.get(e.from).title)}">[${esc(e.ref)}] · p. ${e.page} ↗</a>`;
}
export function bibliography(p,print=false,focus=false){
  const rows=referencesFor(p.id);
  if(!rows.length)return '';
  const route=(print?'/math-brain/':'')+citationHref(p.id);
  const parts=[['from','Cites','to'],['to','Cited by','from']].map(([where,label,other])=>{
    const links=rows.filter(e=>e[where]===p.id);
    if(!links.length)return '';
    return `<div><h3>${label}</h3><ul>${links.map(e=>`<li>${titleLink(e[other],print)} ${evidence(e)}</li>`).join('')}</ul></div>`;
  }).join('');
  return `<section class="${print?'shelf-section':'related'} reference-list">
  <div class="heading-row"><h2>Direct citations</h2>${focus?'':`<a class="text-btn" href="${route}">View on the citation map</a>`}</div>
  <p class="meta">Selected references within this library. Each number opens the citing paper at its bibliography.</p>
  ${parts}</section>`;
}

// Each cluster has its own coordinate space, so it remains readable in a narrow column.
const groups=[
 {name:'Learning and spectra',w:656,h:295,c:'#2152c8',cells:[
  ['dissertation',103,147,'Doctoral','dissertation'],
  ['2210.08415',327,90,'Accuracy','in training'],
  ['2503.01922',327,209,'Regularized','pruning'],
  ['2303.08986',550,90,'RMT–SVD','pruning'],
  ['2310.03165',550,209,'Accuracy and','random matrices']
 ]},
 {name:'Fixed points',w:448,h:295,c:'#7043af',cells:[
  ['1708.07175',110,85,'Atanassov’s','conjecture'],
  ['1811.08454',110,211,'Kakutani’s','theorem'],
  ['1706.08960',339,148,'Fixed points','and orbits']
 ]},
 {name:'Dynamical systems',w:656,h:251,c:'#00776a',cells:[
  ['residual-windows',103,60,'Residual','windows'],
  ['cubical-horseshoes',103,179,'Cubical','horseshoes'],
  ['moving-horseshoes',327,179,'Moving','horseshoes'],
  ['universal-windows',550,60,'Universal','windows'],
  ['dense-chaos',550,179,'Distributional','chaos']
 ]},
 {name:'Row submatrices',w:448,h:172,c:'#ae4e21',cells:[
  ['toeplitz-moments',110,46,'Toeplitz and','Hankel moments'],
  ['2608.07410',110,126,'Bounded-density','row submatrices'],
  ['2607.06249',339,86,'Gaussian row','submatrices']
 ]},
 {name:'Topological models',w:448,h:97,c:'#9a3265',cells:[
  ['roe-reduction',110,49,'Roe-algebraic','reduction'],
  ['doubling-jamming',339,49,'Doubling','and jamming']
 ]}
];
export const labels=new Map(groups.flatMap(g=>g.cells.map(([id,,,a,b])=>[id,a+' '+b])));
const shortLink=id=>labels.has(id)?`<a class="cite-label" href="${citationHref(id)}">${esc(labels.get(id))}</a>`:'';
const half=84;
// The longer curves turn around the outside of intervening nodes.
const curves={
  'dissertation/2303.08986':'M103 119 C103 -20 550 -20 550 57',
  'dissertation/2310.03165':'M103 175 C103 318 550 318 550 242',
  'cubical-horseshoes/dense-chaos':'M103 207 C103 257 550 257 550 211',
  'cubical-horseshoes/universal-windows':'M103 151 C103 90 550 148 550 93'
};
function connector(u,v){
  const key=u[0]+'/'+v[0];
  if(curves[key])return curves[key];
  const x=u[1]+half,y=u[2],xx=v[1]-half-5,yy=v[2],span=(xx-x)*.47;
  const dy=Math.sign(yy-y)*8;
  return `M${x} ${y+dy} C${x+span} ${y+dy} ${xx-span} ${yy-dy} ${xx} ${yy-dy}`;
}
export function citationPlot(group,i,active=''){
  const {name,w,h,c,cells}=group,ids=new Map(cells.map(n=>[n[0],n]));
  const mask=active&&ids.has(active),stamp='endcite'+i;
  const links=citations.filter(e=>ids.has(e.from)&&ids.has(e.to));
  const near=new Set([active,...referencesFor(active).flatMap(e=>[e.from,e.to])]);
  const arrows=links.map(e=>{
    const emphasize=!mask||e.from===active||e.to===active;
    return `<path data-from="${e.from}" data-to="${e.to}" d="${connector(ids.get(e.from),ids.get(e.to))}"
          stroke="${c}" opacity="${emphasize?1:.22}" marker-end="url(#${stamp})" stroke-width="2" fill="none"/>`;
  }).join('');
  const nodes=cells.map(([key,x,y,a,b])=>{
    const p=db.byId.get(key),on=active===key,dim=mask&&!near.has(key);
    return `<a class="source-box" href="${citationHref(key)}" aria-label="Explore citations for ${esc(p.title)}"${on?' aria-current="true"':''}>
      <title>${esc(p.title)}</title>
      <rect x="${x-half}" y="${y-28}" width="${half*2}" height="56" rx="10" fill="${on?c:'#fff'}" stroke="${dim?'#c9d4e6':c}" stroke-width="1.35"/>
      <text x="${x}" y="${y-3}" text-anchor="middle" font-weight="600" fill="${on?'#fff':dim?'#566677':'#152a4b'}" font-size="16">${esc(a)}<tspan x="${x}" dy="19" font-weight="450">${esc(b)}</tspan></text>
    </a>`;
  }).join('');
  const mobile=cells.map(([key])=>`<a href="${citationHref(key)}"${key===active?' aria-current="page"':''}>${esc(labels.get(key))}</a>`).join('');
  return `<article class="cite-group"><h2>${esc(name)}</h2>
  <svg role="group" aria-label="Citation diagram for ${esc(name)}" viewBox="0 0 ${w} ${h}" class="cite-plot">
   <defs><marker id="${stamp}" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6L1.5 3Z" fill="${c}"/></marker></defs>
   <g aria-hidden="true">${arrows}</g>${nodes}</svg><div class="citation-mobile">${mobile}</div></article>`;
}
export function referencePage(id=''){
  const focused=referencesFor(id).length>0,p=focused?db.byId.get(id):null;
  const plots=groups.map((g,i)=>!focused||g.cells.some(n=>n[0]===id)?citationPlot(g,i,id):'');
  const overview=`<div class="diagram-grid">
    <div>${plots[0]}${plots[2]}</div><div>${plots[1]}${plots[3]}${plots[4]}</div>
  </div>`;
  const index=`<div class="table-head"><h2>Check the references</h2><span>${citations.length} entries</span></div>
  <p class="meta">Each arrow goes from a citing paper to one entry in its bibliography. Open the PDF at that page to confirm the reference.</p>
  <ol class="reference-index">${citations.map(e=>`<li>
    <div>${shortLink(e.from)}${titleLink(e.from)}</div>
    <span class="cite-arrow"><span>cites</span> →</span>
    <div>${shortLink(e.to)}${titleLink(e.to)}</div>
    ${evidence(e)}</li>`).join('')}</ol>`;
  return `<section class="wrap library cite-page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#atlas">Atlas</a> <span>/</span> ${p?'<a href="#citations">Citation map</a>':'Citation map'}</nav>
    <div class="heading-row"><h1>${p?esc(labels.get(id)||'Citations'):'Citation map'}</h1>
      <div class="actions"><button class="button compact" data-act="copy">${icon('link',16)}Copy link</button>
      <button class="button compact" data-act="export-map">${icon('download',16)}Export graph</button></div>
    </div>
    ${p?`<p class="lead">${titleLink(id)}</p>`:`<p class="lead">Follow ${citations.length} references across ${new Set(citations.flatMap(e=>[e.from,e.to])).size} works. Arrows point to the work being cited. Choose a title to follow its references or see which papers cite it.</p>`}
    <div class="cite-nav">
      ${p?`<a class="button primary" href="${paperHref(p)}">Read this paper</a><a class="button" href="#citations">Show all citations</a>`:''}
      <a class="text-btn" href="#connect${p?'?from='+slug(id):''}">${icon('path',17)}Trace a path through topics</a>
    </div>
    ${p?`<div class="cite-focus">${plots.join('')}${bibliography(p,false,true)}</div>`:overview+index}
    <div class="cite-note"><h2>How to read these arrows</h2>
      <p>This map covers selected references in the academic library. The page numbers refer to the PDF viewer. An arrow records a bibliography entry. To see whether the authors rely on a theorem, look up the bracketed reference inside the citing paper. A missing arrow means that no entry has been added here.</p>
      <p><a href="#atlas">The topic map</a> groups papers by shared subjects. The complete graph download keeps those labels separate from citation records, which include the source page.</p></div>
  </section>`;
}
