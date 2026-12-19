(()=>{
'use strict';
const byId=id=>document.getElementById(id);
const q=s=>document.querySelector(s);
const qa=s=>Array.from(document.querySelectorAll(s));
const small=window.matchMedia('(max-width: 965px)');
const rail=byId('contents'), toggle=byId('menu-toggle'),size=byId('text-size');
const inside=el=>el&&rail.contains(el);
const input=byId('filter'), clear=byId('clear'), counter=byId('filter-status');
const dictionary=byId('dictionary');
const convert=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[\s\\{}_$]/g,'').toLowerCase();
const entries=Array.from(dictionary.tBodies[0].rows,tr=>[tr,convert(tr.cells[0].textContent+' '+tr.cells[1].textContent)]);
const alertBox=byId('alert');
let notification;
function tell(text){clearTimeout(notification);alertBox.textContent=text;notification=setTimeout(()=>{alertBox.textContent=''},2200)}
const back=byId('return'), jumps=[];
function showMenu(open,focus=false){
   const mobile=small.matches,visible=!mobile||open;
   rail.hidden=!visible;
   toggle.hidden=!mobile;
   toggle.setAttribute('aria-expanded',String(open&&mobile));
   toggle.textContent=open&&mobile?'Close':'Contents';
   document.body.classList.toggle('menu-open',mobile&&open);
   if(mobile&&open&&focus)rail.querySelector('a').focus();
   if(visible)syncRail();
}
const items=qa('.paper [data-part]');
const toc=qa('#chapters a'),allLinks=qa('#contents a[href^="#"]');
let cur='';
function syncRail(){
 if(!cur)return;
 const active=toc.find(x=>x.hash==='#'+cur);
 if(active&&!rail.hidden&&rail.scrollHeight>rail.clientHeight&&!inside(document.activeElement)){
  const a=active.getBoundingClientRect(),b=rail.getBoundingClientRect();
  if(a.top<b.top||a.bottom>b.bottom)rail.scrollTop+=a.top-b.top-70;
 }
}
function refresh(){
   const h=document.documentElement.scrollHeight-innerHeight;
   byId('meter').style.transform='scaleX('+(h>0?Math.min(1,Math.max(0,scrollY/h)):0)+')';
   let low=0,high=items.length;
   while(low<high){const mid=(low+high)>>1;if(items[mid].getBoundingClientRect().top<innerHeight*.28+20)low=mid+1;else high=mid}
   const id=low?items[low-1].id:'';
   if(id!==cur){
     cur=id;
     for(const a of allLinks){if(cur&&a.hash==='#'+cur)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
   }
}
let tick=0;
const request=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;refresh()})};
showMenu(false);
refresh();
addEventListener('scroll',request,{passive:true});
addEventListener('resize',request);
small.addEventListener('change',()=>showMenu(false));
toggle.addEventListener('click',()=>{const open=rail.hidden;showMenu(open,open)});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'&&small.matches&&!rail.hidden){showMenu(false);toggle.focus()}
 else if(ev.key==='Tab'&&small.matches&&!rail.hidden){
   const active=Array.from(rail.querySelectorAll('a,summary')).filter(el=>el.getClientRects().length>0);
   if(ev.shiftKey&&document.activeElement===active[0]){toggle.focus();ev.preventDefault()}
   else if(!ev.shiftKey&&document.activeElement===active.at(-1)){toggle.focus();ev.preventDefault()}
   else if(document.activeElement===toggle&&ev.shiftKey){active.at(-1)?.focus();ev.preventDefault()}
 }
});
function filterRows(){
 const terms=input.value.trim().split(/\s+/).map(convert).filter(Boolean);
 let count=0;
 for(const [tr,txt] of entries){tr.hidden=!terms.every(t=>txt.includes(t));if(!tr.hidden)count++}
 counter.textContent=count?count+' of '+entries.length+' entries':'No matches. Try a symbol, a TeX name or a word from the definition.';
 clear.disabled=!input.value;request();
}
input.addEventListener('input',filterRows);
clear.addEventListener('click',()=>{input.value='';filterRows();input.focus()});
filterRows();q('.symbol-search').hidden=false;
function jumpTarget(hash=location.hash){
 if(!hash||hash.length>160)return null;
 try{return byId(decodeURIComponent(hash.slice(1)))}catch{return null}
}
function openPath(target){
 if(!target)return;
 if(dictionary.contains(target)&&target.closest('tr')?.hidden){input.value='';filterRows()}
 for(let el=target;el;el=el.parentElement)if(el.localName==='details')el.open=true;
}
function follow(){
 const el=jumpTarget();
 if(!el)return;
 openPath(el);
 el.scrollIntoView({block:'start',behavior:'instant'});
 if(el.localName==='details')el.querySelector('summary')?.focus({preventScroll:true});
 else if(el.hasAttribute('tabindex'))el.focus({preventScroll:true});
 request();
}
const notePosition=el=>{
 if(jumps.length>25)jumps.shift();
 jumps.push({el,y:scrollY,offset:el.getBoundingClientRect().top,hash:location.hash});
 back.hidden=false;
};
back.addEventListener('click',()=>{
 const checkpoint=jumps.pop();back.hidden=!jumps.length;
 if(!checkpoint)return;
 const {el,y,offset,hash}=checkpoint;
 history.replaceState(null,'',location.pathname+location.search+hash);
 openPath(el);
 const delta=el.isConnected?el.getBoundingClientRect().top-offset:y-scrollY;
 window.scrollTo({top:Math.max(0,scrollY+delta),behavior:'instant'});
 if(el.isConnected)el.focus({preventScroll:true});
 request();
});
document.addEventListener('click',async ev=>{
 if(ev.defaultPrevented||ev.button!==0||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
 const a=ev.target.closest('a[href^="#"]');
 if(!a)return;
 const target=jumpTarget(a.hash);
 if(!target)return;
 if(inside(a)&&small.matches)showMenu(false);
 if(a.classList.contains('permalink')){
    ev.preventDefault();
    const address=location.origin+location.pathname+a.hash;
    history.replaceState(null,'',location.pathname+location.search+a.hash);
    try{await navigator.clipboard.writeText(address); tell('Link copied')}
    catch{tell('Passage link is in the address bar')}
    return;
 }
 if(a.getAttribute('href')==='#top'){
    jumps.length=0;back.hidden=true;
 }else if(!inside(a)&&a.closest('main')&&a.hash!==location.hash)notePosition(a);
 openPath(target);
 if(location.hash===a.hash){ev.preventDefault();follow()}
});
addEventListener('hashchange',()=>{showMenu(false);follow()});
document.addEventListener('toggle',request,true);
size.hidden=false;
size.addEventListener('click',()=>{
  const active=document.body.classList.toggle('large-text');
  size.setAttribute('aria-pressed',String(active));
  request();
});
const dialog=byId('zoom'),sheet=byId('sheet');
let expanded=null;
function zoom(scale){
 if(!expanded)return;
 const s=Math.max(1,Math.min(4,scale));
 expanded.style.width=s*100+'%';expanded.dataset.scale=String(s);
 byId('zoom-out').disabled=s===1;byId('zoom-in').disabled=s===4;byId('fit').disabled=s===1;
}
if(typeof dialog.showModal==='function'){
 byId('zoom-in').addEventListener('click',()=>zoom(Number(expanded.dataset.scale)+.5));
 byId('zoom-out').addEventListener('click',()=>zoom(Number(expanded.dataset.scale)-.5));
 byId('fit').addEventListener('click',()=>zoom(1));
 dialog.addEventListener('close',()=>{expanded=null;sheet.replaceChildren()});
 for(const link of qa('[data-view]'))link.addEventListener('click',e=>{
    if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const name='Figure '+link.dataset.view;
    byId('zoom-name').textContent=name;
    expanded=link.querySelector('img').cloneNode(false);
    expanded.loading='eager';
    sheet.replaceChildren(expanded);
    const caption=link.closest('figure').querySelector('figcaption').cloneNode(true);
    for(const el of caption.querySelectorAll('strong:first-child,.paper-page,.permalink,annotation'))el.remove();
    for(const a of caption.querySelectorAll('a'))a.replaceWith(a.textContent);
    byId('zoom-caption').replaceChildren(...caption.childNodes);
    zoom(1);dialog.showModal();sheet.scrollLeft=sheet.scrollTop=0;sheet.focus();
 });
}
for(const box of qa('[data-kind].experiment')){
 try{activateExample(box)}
 catch(e){box.querySelector('[data-readout]').textContent='The controls could not load. See the worked example and the original source below.'}
}
if(location.hash){follow();document.fonts?.ready.then(()=>{if(location.hash&&Math.abs(jumpTarget()?.getBoundingClientRect().top-innerHeight/8)<250)follow()})}
request();

function activateExample(box){
 const kind=box.dataset.kind;
 const find=s=>box.querySelector(s), fields=box.querySelectorAll('[data-value]'), selectors=box.querySelectorAll('[data-choose]');
 const results=find('[data-result]'), reading=find('[data-readout]');
 const seeds=['00010111','01010101','00010110'];
 const defaults={base:36,len:3,gap:3,start:6,time:5,word:0,order:2,rate:30,sort:false,bits:seeds[0]};
 const state={...defaults};
 const fixed=(v,n=2)=>v.toFixed(n).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
 const frac=(a,b)=>{let u=a,v=b;while(v){let t=u%v;u=v;v=t}return b===u?String(a/u):a/u+'/'+b/u};
 const ratio=n=>n===0?'0':frac(n,60);
 const show=(k,v)=>{const t=find('[data-name="'+k+'"]');if(t)t.textContent=v};
 const listData=kind==='cutoff'?[...document.querySelectorAll('#table-2 tbody tr')].map(tr=>{
   const cells=Array.from(tr.cells,c=>c.textContent.trim());
   if(cells.length!==9||cells.slice(1,7).some(x=>!/^\d+$/.test(x)))throw Error('Table layout changed');
   return {title:cells[0],scores:cells.slice(1,7).map(Number),stop:cells[8]};
 }):[];
 const elem=(tag,cls='',text='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=='')e.textContent=text;return e};
 function balance(){
   const v=state.base,b=v/12,a=frac(v,12);
   const same=(v-12)/(2*v),pair=same/3,optimal=(v-12)*(2*v-60)/(6*v*(2*v-12));
   const data=[['Same draw',same,frac(v-12,2*v)],['A reflected pair',pair,frac(v-12,6*v)],['Optimal coupling',optimal,frac((v-12)*(2*v-60),6*v*(2*v-12))]];
   show('base',a);
   results.replaceChildren();
   for(const [idx,[title,value,fraction]] of data.entries()){
     let row=elem('div','difference choice-'+idx);
     const p=elem('div','row-label');
     p.append(elem('span','',title),elem('strong','',fraction+' ≈ '+value.toFixed(5)));
     const track=elem('div','track'),fill=elem('span');
     fill.style.width=value*200+'%';
     track.append(fill);row.append(p,track); results.append(row);
   }
   reading.textContent='At b = '+a+', the optimal coupling reduces the reflected-pair error by '+fixed((1-optimal/pair)*100,1)+'%.';
 }
 function cutoff(){
    if(listData.length!==11)throw Error('Expected eleven settings');
    const column=state.time-1;
    const sorted=[...listData].sort((a,b)=>b.scores[column]-a.scores[column]);
    const high=sorted[0].scores[column],rowlist=state.sort?sorted:listData;
    const ties=sorted.filter(t=>t.scores[column]===high);
    results.replaceChildren();
    for(const r of rowlist){
      const v=r.scores[column];
      const line=elem('div','race'+(v===high?' ahead':''));
      const lane=elem('div','track'),bar=elem('span');
      bar.style.width=100*v/407+'%';
      lane.append(bar);
      line.append(elem('span','rowname',r.title),lane,elem('b','points',String(v)),elem('span','stop',r.stop));
      results.append(line);
    }
    const at=['one hour','two hours','four hours','eight hours','the common budget','the individual stopping times'][column];
    reading.textContent='At '+at+', '+ties.map(x=>x.title).join(' and ')+(ties.length===1?' leads':' share the lead')+' with '+high+' consecutive passes. '+(column===5?'These endpoints have different elapsed times.':'The last column shows how each run eventually ended.');
 }
 const bits=find('.bits');
 if(bits)for(let j=0;j<8;j++){
   const button=elem('button');
   button.type='button';
   button.addEventListener('click',()=>{state.bits=state.bits.slice(0,j)+(1-Number(state.bits[j]))+state.bits.slice(j+1);state.word=seeds.indexOf(state.bits);redraw()});
   bits.append(button);
 }
 function windows(){
   const {bits:s,len,gap,start}=state;
   const cut=i=>(s+s).slice(i%8,i%8+len);
   const xs=Array.from({length:8},(_,i)=>i);
   const bad=xs.filter(i=>cut(i)===cut(i+gap));
   const a=cut(start),b=cut(start+gap),second=(start+gap)%8;
   [...bits.children].forEach((button,i)=>{
      button.textContent=s[i];button.setAttribute('aria-label','Position '+i+' is '+s[i]+'. Toggle bit');
      button.classList.toggle('at-first',i===start);
      button.classList.toggle('at-next',i===second);
   });
   results.replaceChildren();
   const lines=elem('div','pair');
   for(const [i,w] of [[start,a],[second,b]]){
      const line=elem('div','window-sample');
      line.append(elem('span','', 'Start '+i));
      const seq=elem('div','sequence');
      for(let j=0;j<len;j++){
         const c=elem('b',a[j]===b[j]?'matching':'different',w[j]);
         if(i+j===8)c.classList.add('wrap-point');
         seq.append(c);
      }
      line.append(seq);lines.append(line);
   }
   results.append(lines);
   const all=elem('div','compare-starts');
   all.append(elem('div','labels','Choose a start · = marks a collision'));
   const buttons=elem('div','starts');
   for(const i of xs){
      const collision=bad.includes(i);
      const button=elem('button',collision?'hit':'');
      button.type='button';
      button.append(elem('b','',String(i)),elem('span','',collision?'=':'≠'));
      button.setAttribute('aria-label','Start '+i+', '+(collision?'equal':'different')+' windows');
      button.setAttribute('aria-pressed',String(i===start));
      button.addEventListener('click',()=>{state.start=i;redraw();find('.starts').children[i].focus({preventScroll:true})});
      buttons.append(button);
   }
   all.append(buttons);results.append(all);
   reading.textContent=(a===b?'These windows coincide. ':'These windows differ. ')+bad.length+' of 8 starts give equal windows at distance '+gap+'. '+(bad.length?'This word fails the distance rule.':'This word passes for this distance.');
 }
 const svgNode=(tag,attrs={},txt='')=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(txt)el.textContent=txt;return el};
 function series(){
   const {order:k,rate:r}=state, power=k*r/60,passed=k*r<=60;
   const partial=[0],harmonic=[0];
   for(let n=1;n<=256;n++){partial.push(partial[n-1]+Math.pow(n,-power));harmonic.push(harmonic[n-1]+1/n)}
   show('rate',ratio(r)+' ≈ '+fixed(r/60,3));
   results.replaceChildren();
   const margin=49,maxY=Math.max(partial[256],harmonic[256])*1.09;
   const px=n=>margin+450*Math.log2(n)/8,py=y=>210-184*y/maxY;
   const plot=svgNode('svg',{viewBox:'0 0 532 260',role:'img','aria-label':'Partial sums at 1 to 256 terms, on a doubling scale. Selected sum at 256 terms is '+fixed(partial[256],3)+' and the harmonic sum is '+fixed(harmonic[256],3)+'.'});
   for(let i=0;i<=4;i++){
      const y=maxY*i/4;
      plot.append(svgNode('line',{x1:margin,x2:501,y1:py(y),y2:py(y),stroke:'#dde3ee'}),svgNode('text',{x:margin-8,y:py(y)+5,'text-anchor':'end'},fixed(y,1)));
   }
   for(const n of [1,2,4,8,16,32,64,128,256])plot.append(svgNode('text',{x:px(n),y:231,'text-anchor':'middle'},String(n)));
   plot.append(svgNode('text',{x:margin,y:16},'Partial sum'),svgNode('text',{x:273,y:254,'text-anchor':'middle'},'Number of terms'));
   const mark=(arr,color,dash)=>{
      const line=svgNode('polyline',{fill:'none',stroke:color,'stroke-width':dash?3:3.1,points:arr.slice(1).map((q,i)=>px(i+1).toFixed(2)+','+py(q).toFixed(2)).join(' ')});
      if(dash)line.setAttribute('stroke-dasharray','7 6');
      plot.append(line);
      if(!dash)for(const n of [1,4,16,64,256])plot.append(svgNode('circle',{cx:px(n),cy:py(arr[n]),r:4,fill:color,stroke:'#fff','stroke-width':1.3}));
   };
   mark(harmonic,'#986233',true);
   mark(partial,'#234ee5',false);
   const key=elem('div','legend');
   key.append(elem('span','chosen','Selected · '+fixed(partial[256],3)),elem('span','limit','Harmonic · '+fixed(harmonic[256],3)));
   results.append(plot,key);
   reading.textContent='kγ = '+ratio(k*r)+'. '+(k*r===60?'At equality the curves coincide. The harmonic series diverges.':passed?'The exponent is below one. The series diverges.':'The exponent is above one. The series converges.')+' '+(passed?'This example passes the cost test.':'This example fails the cost test.');
 }
 function redraw(){
   for(const button of selectors)button.setAttribute('aria-pressed',String(state[button.dataset.choose]===Number(button.value)));
   for(const input of fields){const k=input.dataset.value;input.value=state[k];show(k,String(state[k]))}
   if(find('[data-sort]'))find('[data-sort]').checked=state.sort;
   ({balance,windows,series,cutoff})[kind]();
 }
 for(const field of fields)field.addEventListener('input',()=>{state[field.dataset.value]=Number(field.value);redraw()});
 for(const button of selectors)button.addEventListener('click',()=>{
    const k=button.dataset.choose;
    state[k]=Number(button.value);
    if(k==='word')state.bits=seeds[state.word];
    redraw();
 });
 find('[data-sort]')?.addEventListener('change',e=>{state.sort=e.target.checked;redraw()});
 find('[data-reset]').addEventListener('click',()=>{Object.assign(state,defaults);redraw()});
 redraw();
 find('.controls').hidden=false;find('[data-reset]').hidden=false;
}
})();
