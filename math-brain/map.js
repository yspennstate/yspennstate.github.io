import { citationEdges, referencesFor, citationHref, citations } from './citations.js';
import { normalizeSearch } from './search.js';
import { $, $$, db, esc, slug, icon, iconBtn, subjectDot, hits, related, plural, paperLine, searchBox, paperHref, areaHref, topicHref, chip, modal, download, home } from './core.js';

// All views use the same paper–topic membership table. Layout is illustrative.
const LAB = {
  probability:[0,-1,'Probability'], graphs:[-4,-9,'Combinatorics'], dynamics:[-3,-6,'Dynamics'],
  geometry:[0,0,'Geometry'], algebra:[0,0,'Algebra'], analysis:[0,0,'Analysis'],
  matrices:[0,0,'Matrix theory'], learning:[0,0,'Machine learning'], physics:[0,0,'Statistical mechanics']
};
const positions = {
  probability:[441,272,122],graphs:[174,166,114],dynamics:[406,86,82],physics:[656,145,99],
  geometry:[121,396,91],algebra:[277,305,57],analysis:[331,465,61],matrices:[538,444,71],learning:[707,376,86]
};
const W=858, H=555;
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const fmt = n => Number(n.toFixed(1));
function hash(s) {
  let h=2166136261;
  for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619);
  return (h>>>0)/4294967296;
}
function cluster(entries,a,mode) {
  const [cx,cy,R]=positions[a.id];
  const n=entries.length, topic=mode==='topics', rot=hash(a.id)*Math.PI*2;
  const spread=topic?0.88:1;
  // Sort the spiral positions by angle to give related papers neighboring sectors.
  const spots=entries.map((item,i)=>{
    const frac=Math.sqrt((i+4)/(n+4)), angle=(i*2.39996323+rot)%(Math.PI*2);
    const jag=1+.11*Math.sin(5*angle+rot)+.065*Math.cos(8*angle)+.06*hash(item.key);
    const dist=(R*frac*jag)*spread;
    const x=cx+Math.cos(angle)*dist*1.08, y=cy+Math.sin(angle)*dist*.90;
    return {x:fmt(x),y:fmt(y),angle};
  }).sort((a,b)=>a.angle-b.angle);
  const order=entries.slice().sort((u,v)=>hash(u.tag)-hash(v.tag)||hash(u.key)-hash(v.key));
  const placed=[];
  return order.map((item,i)=>{
    let {x,y}=spots[i];
    const r=topic?3.8+Math.min(7,Math.sqrt(item.count)*1.3):item.r;
    if(Math.hypot(x-cx,y-cy)<18){ const k=18/(Math.hypot(x-cx,y-cy)||1);x=cx+(x-cx)*k;y=cy+(y-cy)*k; }
    for(let attempt=0;attempt<20;attempt++) {
      const near=placed.find(p=>Math.hypot(x-p.x,y-p.y)<r+p.r+2);
      if(!near)break;
      const a=Math.atan2(y-near.y,x-near.x);
      x+=Math.cos(a)*2.7; y+=Math.sin(a)*2.7;
    }
    const p={...item,x:fmt(x),y:fmt(y),r,area:a.id,color:a.color};
    placed.push(p);
    return p;
  });
}
export function layout(mode='papers'){
  const nodes=[],edges=[],pairs=new Set();
  const byKey=new Map();
  function add(u,v,kind,why) {
    if(!u||!v||u===v)return;
    const pair=[u.key,v.key].sort().join('~');
    if(pairs.has(pair))return;
    pairs.add(pair);
    edges.push({u,v,kind,why});
  }
  for(const a of db.areas){
    const [x,y]=positions[a.id];
    const hub={key:'a'+a.id,x,y,r:10,area:a.id,color:a.color,kind:'area',label:a.name,count:db.area[a.id].papers.length};
    const entries=mode==='papers'?db.area[a.id].papers.map(p=>({
      key:p.id,kind:'paper',label:p.title,tag:p.topics[0],paper:p,
      r:fmt(2.4+Math.pow(hash('size'+p.id),2)*2.9+Math.min(2,p.topics.length-1)*.76)
    })):Object.entries(db.topics).filter(([,id])=>id===a.id).map(([t])=>({
      key:t,kind:'topic',label:t,tag:t,count:db.members.get(t).length
    }));
    const part=cluster(entries,a,mode);
    nodes.push(...part,hub);
    for(const node of part) add(hub,node,'area',a.name);
  }
  // Check across neighboring clusters as well as within each one.
  const done=nodes.filter(n=>n.kind==='area');
  for(const n of nodes){
    byKey.set(n.key,n);
    if(n.kind==='area')continue;
    for(let i=0;i<20;i++){
      const near=done.find(m=>distance(n,m)<n.r+m.r+1);
      if(!near)break;
      const theta=Math.atan2(n.y-near.y,n.x-near.x);
      n.x=fmt(near.x+Math.cos(theta)*(n.r+near.r+1.2));
      n.y=fmt(near.y+Math.sin(theta)*(n.r+near.r+1.2));
    }
    done.push(n);
  }
  if(mode==='papers'){
    // A sparse, deterministic selection. Every paper-to-paper line has an actual shared topic.
    for(const [topic,members] of db.members) {
      const participants=members.map(p=>byKey.get(p.id));
      for(const u of participants){
        const others=participants.filter(v=>v!==u).sort((a,b)=>distance(a,u)-distance(b,u));
        for(const v of others.slice(0,3)) add(u,v,'shared',topic);
        const cross=others.find(v=>v.area!==u.area);
        if(cross) add(u,cross,'cross',topic);
        if(others.length>5)add(u,others[Math.floor(hash(topic+u.key)*others.length)],'shared',topic);
      }
    }
  }else{
    for(const p of db.papers) for(const [i,t] of p.topics.entries()) {
      for(const u of p.topics.slice(i+1))add(byKey.get(t),byKey.get(u),'shared',p.title);
    }
  }
  return {nodes,edges,byKey};
}
function graphContent(graph){
  const paths=graph.edges.map(({u,v,kind,why})=>{
    const cross=u.area!==v.area, bend=(hash(u.key+v.key)-.5)*(cross ? .64 : .45);
    const mx=(u.x+v.x)/2+(v.y-u.y)*bend, my=(u.y+v.y)/2+(u.x-v.x)*bend;
    const d=`M${u.x},${u.y} Q${fmt(mx)},${fmt(my)} ${v.x},${v.y}`;
    return `<path data-u="${esc(u.key)}" data-v="${esc(v.key)}" class="link ${cross?'bridge':kind}" stroke="${cross?'#8197bb':u.color}" d="${d}"/>`;
  }).join('');
  const dots=graph.nodes.filter(n=>n.kind!=='area').sort((a,b)=>b.r-a.r).map(n=>
    `<g class="map-node ${n.kind}" data-node-id="${esc(n.key)}" data-area="${n.area}" transform="translate(${n.x} ${n.y})" fill="${n.color}">
      ${n.r>=5.8?`<circle r="${fmt(n.r+3)}" opacity=".14"/>`:''}
      <circle r="${fmt(n.r)}" stroke="white" stroke-width=".8" fill-opacity=".95"/>
      <circle r="${Math.max(n.r+1.5,6)}" class="touch-target"/>
    </g>`).join('');
  const hubs=graph.nodes.filter(n=>n.kind==='area').map(n=>{
    const [dx,dy,label]=LAB[n.area];
    return `<g data-node-id="${esc(n.key)}" data-area="${n.area}" class="map-node hub" transform="translate(${n.x} ${n.y})" fill="${n.color}">
      <circle r="17" opacity=".20"/><circle r="12.5" stroke="white" stroke-width="2"/><circle r="4.25" fill="white"/>
      <text x="${dx}" y="${dy-22}" text-anchor="middle" fill="#152844" stroke="white" stroke-width="5.8" stroke-linejoin="round" paint-order="stroke">${esc(label)}</text>
    </g>`;
  }).join('');
  return `<g class="edges" fill="none">${paths}</g><g class="points">${dots}${hubs}</g>`;
}
export function atlasPage(section) {
  return `<section class="atlas-stage">
    <div class="wrap atlas-grid">
      <div class="intro">
        <a class="atlas-updates" href="updates.html"><span aria-hidden="true"></span>What’s new in the atlas <span aria-hidden="true">→</span></a>
        <h1>Research atlas</h1>
        <p>Which ideas connect these <b>${db.papers.length} papers</b>? Choose a dot to read a paper, or search by title, topic or formula.</p>
        <div class="ahead">${searchBox('','search','Search papers or topics')}
          <div class="results" hidden></div>
        </div>
        <a class="button primary long-entry" href="articles/">${icon('book',18)}<strong>Long papers with explanations</strong></a>
        <a class="start-example" href="results/">${icon('list',18)}Search results and proof steps →</a>

      </div>
      <div class="legend">
        <div class="legend-head"><h2>Research areas</h2><button class="reset-filter text-btn" hidden>Show all</button></div>
        <div class="areas">
          ${db.areas.map(a=>`<button data-area-filter="${a.id}" aria-pressed="false" style="--area:${a.color}">${subjectDot(a.color)}<span>${esc(a.name)}</span><span class="total">${db.area[a.id].papers.length}</span></button>`).join('')}
        </div>
        <div class="legend-foot"><button data-act="help" class="quiet">${icon('info',17)}Map guide</button><a href="#connect" class="quiet">${icon('path',18)}Find a path</a></div>
      </div>
      <section class="board" aria-label="Interactive research network">
        <div class="switcher" role="group" aria-label="Map nodes">
          <button data-mode="papers" aria-pressed="true">${icon('file',16)}Papers</button>
          <button data-mode="topics" aria-pressed="false">${icon('network',16)}Topics</button>
        </div>
        <div class="map-tools">${iconBtn('expand','Expand map','full')}</div>
        <svg id="map" aria-label="Paper map. Use plus or minus to zoom, arrow keys to pan, and 0 to reset. Use search, research area buttons or the paper index for all links." tabindex="0" viewBox="0 0 ${W} ${H}" role="img">
          <g id="network"></g>
        </svg>
        <div class="tooltip" aria-hidden="true" hidden></div>
        <div class="zoom">
          ${iconBtn('plus','Zoom in','plus')}${iconBtn('minus','Zoom out','minus')}${iconBtn('fit','Reset view','fit')}
        </div>
        <div class="map-hint"><span class="mouse"></span><span class="desktop-hint">Drag to pan · Select a node to explore</span><span class="touch-hint">Tap a node to explore</span></div>
        <aside class="map-preview" aria-label="Map selection" aria-live="polite" hidden></aside>
      </section>
    </div>
  </section>
  <nav class="wrap map-extras" aria-label="More ways to explore">
    <a href="#paper/z23329729">${icon('sliders',18)}Try a random walk on a ring</a>
    <a href="#citations">${icon('network',20)}Citation map <span>${citations.length} checked references</span></a>
    <a href="#ideas">${icon('link',18)}Ideas and comparisons</a>
    <a href="#examples">${icon('file',18)}Illustrated examples</a>
    <a href="read/">${icon('book',18)}Interactive reader</a>
    <a href="library/">${icon('list',18)}Printable library</a>
    <a href="workbench/">${icon('note',18)}Research desk</a>
  </nav>${section}`;
}
export function graphDoc(){
  const subjects=db.areas.map(({id,name})=>({id:'area:'+id,label:name,type:'area'}));
  const topics=Object.entries(db.topics).map(([t,a])=>({id:'topic:'+t,type:'topic',label:t,area:a}));
  const papers=db.papers.map(p=>({id:'paper:'+p.id,type:'paper',label:p.title,year:p.year,url:home+paperHref(p),zenodo:(p.records||[]).map(r=>r.id)}));
  const links=db.papers.flatMap(p=>[{source:'paper:'+p.id,target:'area:'+p.area,relation:'filed in'},...p.topics.map(t=>({source:'paper:'+p.id,target:'topic:'+t,relation:'has topic'}))]);
  for(const t of topics) links.push({source:t.id,target:'area:'+t.area,relation:'filed in'});
  links.push(...citationEdges());
  return {schema:2,source:home,relationNote:'Editorial topics and primary areas. A cites edge points from a citing paper to a work listed in its bibliography. References are selected and page numbers use the linked PDF edition. No proof dependencies are inferred.',nodes:[...subjects,...topics,...papers],links};
}
export function graphDownload(){
  download('math-brain-atlas.json',JSON.stringify(graphDoc(),null,2));
}
export function mapGuide(){
  modal('Reading the map',`<p>Each colored dot is a paper. The large rings mark research areas. Select a dot to see its title, source and topics. Switch to Topics for a smaller map of the ideas themselves.</p>
    <h3>What a line means</h3>
    <p>A line to a ring shows where a paper is filed. Two papers joined directly share a topic. In the topic view a line means a paper covers both ideas.</p>
    <p>The map shows a selection of these links to keep it legible. Distance and paper dot size serve the layout. They carry no citation or importance score. Larger topic dots have more papers.</p>
    <h3>Explore the network</h3>
    <p>Drag the map, use the zoom controls, or press +, − and 0 while the map has focus. Select a research area to isolate its papers. For keyboard navigation, use the searchable paper index.</p>
    <div class="actions"><a class="button primary" href="#papers">Paper index</a><a class="button" href="#connect">Find a path</a><a class="button" href="#citations">Citations</a><button class="button" data-act="export-map">${icon('download')}Export graph</button></div>`);
}

export function bindAtlas(signal) {
  const board=$('.board'), svg=$('#map'), net=$('#network'), preview=$('.map-preview'), hint=$('.map-hint');
  const tooltip=$('.tooltip'), results=$('.results'), search=$('#search');
  let mode='papers', graph, active='', area='', matched=null, zoom=1, tx=0,ty=0, dragged=false;
  const listeners={signal};
  let poseStart=null;
  const pointers=new Map();
  function draw(){
    graph=layout(mode);
    net.innerHTML=graphContent(graph);
    $$('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    refresh();
  }
  function refresh(){
    const sel=graph.byKey.get(active);
    const connected=new Set([active]);
    if(sel)for(const {u,v} of graph.edges) {
      if(u===sel)connected.add(v.key);
      if(v===sel)connected.add(u.key);
    }
    const condition=(key,aid)=> {
      if(matched)return matched.has(key);
      if(sel)return connected.has(key);
      return !area||area===aid;
    };
    for(const el of $$('.map-node',net)){
      const {nodeId:key,area:aid}=el.dataset;
      el.classList.toggle('muted',!condition(key,aid));
      el.classList.toggle('current',key===active||(!active&&aid===area&&el.classList.contains('hub')));
    }
    for(const el of $$('.link',net)){
      const {u,v}=el.dataset;
      const focus=sel&&(u===active||v===active);
      el.classList.toggle('focus',!!focus);
      el.classList.toggle('muted',!focus&&(!condition(u,graph.byKey.get(u).area)||!condition(v,graph.byKey.get(v).area)));
    }
    $$('.areas button').forEach(b=>b.setAttribute('aria-pressed',String(area===b.dataset.areaFilter)));
    $('.reset-filter').hidden=!area;
    hint.hidden=!!(active||area||matched);
  }
  function pose(){
    const limX=W*zoom*.85, limY=H*zoom*.85;
    tx=clamp(tx,W*.15-limX,W*.85-W*zoom*.15);ty=clamp(ty,H*.15-limY,H*.85-H*zoom*.15);
    net.setAttribute('transform',`translate(${tx},${ty}) scale(${zoom})`);
    $('[data-act="minus"]',board).disabled=zoom<=.66;
    $('[data-act="plus"]',board).disabled=zoom>=5;
    tooltip.hidden=true;
  }
  function resetPose(){ zoom=1; tx=ty=0; pose(); }
  function scale(f,x=W/2,y=H/2) {
    const prev=zoom;
    zoom=clamp(zoom*f,.66,5);
    tx=x-(x-tx)*zoom/prev;ty=y-(y-ty)*zoom/prev;
    pose();
  }
  function point(e){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  function clearSearch(){
    results.hidden=true;matched=null;search.value='';search.removeAttribute('aria-activedescendant');
  }
  function clearSelection(){
    area=active='';preview.hidden=true;tooltip.hidden=true;
    preview.replaceChildren();
  }
  function reset(){
    clearSearch();clearSelection();resetPose();refresh();
  }
  function peek(body){
    preview.innerHTML=iconBtn('clear','Close selection','close')+body;
    preview.hidden=false;
    tooltip.hidden=true;
  }
  function selectArea(id){
    const old=area;
    clearSelection();clearSearch();
    if(id!==old) {
      area=id;
      const a=db.area[id];
      peek(`<p class="meta">${subjectDot(a.color)} ${plural(a.papers.length)}</p>
        <h3>${esc(a.name)}</h3>
        <p class="preview-sub">${Object.keys(db.topics).filter(t=>db.topics[t]===id).slice(0,3).map(esc).join(' · ')}</p>
        <a class="button primary compact" href="${areaHref(id)}">Browse papers</a>`);
    }
    refresh();
  }
  function pick(n) {
    if(!n)return;
    if(n.kind==='area'){ selectArea(n.area);return; }
    clearSelection();clearSearch();
    active=n.key;
    const p=n.paper;
    if(p) {
      peek(`<p class="meta">${subjectDot(n.color)} ${esc(db.area[n.area].name)} · ${p.year}</p>
        <h3><a href="${paperHref(p)}">${esc(p.title)}</a></h3>
        <div class="chips">${p.topics.slice(0,3).map(chip).join('')}</div>
        <div class="actions"><a class="button primary compact" href="${paperHref(p)}">Open paper</a>
        ${referencesFor(p.id).length?`<a class="text-btn" href="${citationHref(p.id)}">Citations</a>`:''}<a class="text-btn" href="#connect?from=${slug(p.id)}">Find a path</a></div>`);
    }else {
      peek(`<p class="meta">${subjectDot(n.color)} ${plural(n.count)}</p>
        <h3><a href="${topicHref(n.label)}">${esc(n.label)}</a></h3>
        <a class="button primary compact" href="${topicHref(n.label)}">Explore topic</a>`);
    }
    refresh();
  }
  function expand(flag) {
    board.classList.toggle('expanded',flag);
    document.body.classList.toggle('no-scroll',flag);
    const b=$('[data-act="expand"]');
    b.title=flag?'Exit expanded view':'Expand map';
    b.setAttribute('aria-label',b.title);
    b.innerHTML=icon(flag?'exit':'full',19);
    tooltip.hidden=true;
    for(const el of $$('.bar,.skip,.legend,.intro,.features,footer'))el.inert=flag;
    (flag?svg:b).focus({preventScroll:true});
  }
  signal.addEventListener('abort',()=>{if(board.classList.contains('expanded'))expand(false);},{once:true});
  function click(e) {
    const el=e.target.closest('button');
    if(!el)return;
    if(el.dataset.mode){
      mode=el.dataset.mode;clearSearch();clearSelection();resetPose();draw();return;
    }
    if(el.dataset.areaFilter){selectArea(el.dataset.areaFilter);return;}
    if(el.classList.contains('reset-filter')) { reset();return; }
    switch(el.dataset.act){
      case 'help': mapGuide();break;
      case 'expand':expand(!board.classList.contains('expanded'));break;
      case 'fit':reset();break;
      case 'clear':clearSelection();refresh();break;
      case 'plus':scale(1.34);break;
      case 'minus':scale(1/1.34);break;
    }
  }
  $('.atlas-stage').addEventListener('click',click,listeners);
  svg.addEventListener('keydown',e=>{
    const key=e.key;
    if(key==='='||key==='+')scale(1.3);
    else if(key==='-')scale(1/1.3);
    else if(key==='0')reset();
    else if(key.startsWith('Arrow')){
      tx+=key==='ArrowLeft'?40:key==='ArrowRight'?-40:0;
      ty+=key==='ArrowUp'?40:key==='ArrowDown'?-40:0;
      pose();
    } else return;
    e.preventDefault();
  },listeners);
  function begin(){
    const [p,q]=[...pointers.values()];
    poseStart=p?{p,q,tx,ty,zoom}:null;
  }
  svg.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.pointerType==='touch'&&!board.classList.contains('expanded')&&zoom===1)return;
    pointers.set(e.pointerId,point(e));
    dragged=pointers.size>1;
    begin();
    board.classList.add('panning');
    tooltip.hidden=true;
  },listeners);
  svg.addEventListener('pointermove',e=>{
    if(pointers.has(e.pointerId)&&poseStart){
      pointers.set(e.pointerId,point(e));
      const [p,q]=[...pointers.values()],s=poseStart;
      if(!dragged&&distance(p,s.p)<4)return;
      dragged=true;
      try{ if(!svg.hasPointerCapture(e.pointerId))svg.setPointerCapture(e.pointerId); }catch{}
      if(q&&s.q){
        zoom=clamp(s.zoom*distance(p,q)/Math.max(1,distance(s.p,s.q)),.66,5);
        tx=(p.x+q.x)/2-((s.p.x+s.q.x)/2-s.tx)*zoom/s.zoom;
        ty=(p.y+q.y)/2-((s.p.y+s.q.y)/2-s.ty)*zoom/s.zoom;
      }else{tx=s.tx+p.x-s.p.x;ty=s.ty+p.y-s.p.y;}
      pose();return;
    }
    if(e.pointerType==='touch')return;
    const el=e.target.closest('[data-node-id]'), n=graph.byKey.get(el?.dataset.nodeId);
    if(!n){tooltip.hidden=true;return;}
    tooltip.innerHTML=`<strong>${esc(n.label)}</strong><span>${n.kind==='paper'?esc(n.tag)+' · '+n.paper.year:plural(n.count)}</span>`;
    tooltip.hidden=false;
    const rect=board.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    const tw=tooltip.offsetWidth,th=tooltip.offsetHeight;
    tooltip.style.left=clamp(x-tw/2,6,rect.width-tw-6)+'px';
    tooltip.style.top=(y>th+23?y-th-16:y+18)+'px';
  },listeners);
  svg.addEventListener('pointerleave',e=>{
    tooltip.hidden=true;
    if(!dragged&&pointers.size===1){pointers.clear();begin();board.classList.remove('panning');}
  },listeners);
  function finish(e){
    pointers.delete(e.pointerId);begin();
    if(!pointers.size)board.classList.remove('panning');
  }
  svg.addEventListener('pointerup',finish,listeners);
  svg.addEventListener('pointercancel',finish,listeners);
  svg.addEventListener('click',e=>{
    if(dragged){dragged=false;return;}
    const el=e.target.closest('[data-node-id]');
    if(el)pick(graph.byKey.get(el.dataset.nodeId));
    else{clearSelection();clearSearch();refresh();}
  },listeners);
  svg.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!board.classList.contains('expanded'))return;
    e.preventDefault(); const p=point(e);
    scale(Math.exp(-.002*clamp(e.deltaY,-170,170)),p.x,p.y);
  },{signal,passive:false});
  function autoComplete(){
    const query=search.value.trim();
    clearSelection();matched=null;
    if(!query){results.hidden=true;refresh();return;}
    const found=hits(query);const lower=normalizeSearch(query);
    const topics=Object.keys(db.topics).filter(t=>lower&&normalizeSearch(t).includes(lower));
    matched=new Set(mode==='papers'?found.map(p=>p.id):[...topics,...found.flatMap(p=>p.topics)]);
    results.innerHTML=`${topics.length?'<div class="chips">'+topics.slice(0,3).map(chip).join('')+'</div>':''}
      ${found.slice(0,4).map(paperLine).join('')}
      ${found.length?`<a class="all-results" href="#papers?q=${slug(query)}">View ${plural(found.length)}</a>`:'<p>No papers found. Try a shorter term.</p>'}`;
    results.hidden=false;refresh();
  }
  search.addEventListener('input',autoComplete,listeners);
  search.addEventListener('focus',()=>{if(search.value) autoComplete();},listeners);
  search.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&search.value.trim()){e.preventDefault();location.hash='papers?q='+slug(search.value.trim());}
    if(e.key==='ArrowDown'&&!results.hidden){e.preventDefault();$('a',results)?.focus();}
  },listeners);
  results.addEventListener('keydown',e=>{
    const items=$$('a',results), i=items.indexOf(document.activeElement);
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();
      if(i===0&&e.key==='ArrowUp')search.focus();
      else items[i+(e.key==='ArrowDown'?1:-1)]?.focus();
    }
  },listeners);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||$('#dialog').open)return;
    if(!results.hidden||active||area||matched)reset();
    else if(board.classList.contains('expanded'))expand(false);
  },listeners);
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.ahead')&&!results.hidden){results.hidden=true;}
  },listeners);
  draw();pose();
}
