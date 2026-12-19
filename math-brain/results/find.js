import {wireLabs,miniLab} from '../read/interact.js';
import {resultExamples} from '../read/results.js';
import {esc} from '../core.js';

const $=(s,p=document)=>p.querySelector(s);
const $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const per=12;
const examples=new Map(resultExamples.map(r=>[r.key,r]));
const all=$$('.entry');
const byId=new Map(all.map(r=>[r.id,r]));
const typeBtns=$$('#kinds [data-type]');
const kinds=typeBtns.map(x=>x.dataset.type);
const kindNames=new Map(typeBtns.map(b=>[b.dataset.type,b.firstChild.textContent.trim()]));
const areas=new Set($$('#area option').map(o=>o.value));
const papers=new Map($$('#book option[value]').map(o=>[o.value,o]));
const masterTitle=document.title;
const pairSuggestions=$$('#pairs a');
const urlOK=/^[a-z0-9.-]+$/;
const glyphs={α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'epsilon',ϵ:'epsilon',η:'eta',κ:'kappa',λ:'lambda',μ:'mu',π:'pi',ρ:'rho',σ:'sigma',τ:'tau',φ:'phi',ω:'omega',ξ:'xi','∞':'infinity','√':'sqrt',ℓ:'ell',θ:'theta'};
function fold(s){
  return s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
    .replace(/[αβγδεϵηκλμπρστφωξ∞√ℓθ]/gu,x=>' '+glyphs[x]+' ')
    .replace(/[’']/g,'').replace(/\b(lemma|definition|theorem|remark|proposition|example|corollary)(\d)/g,'$1 $2')
    .replace(/[^\p{L}\p{N}.]+/gu,' ').replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim();
}
const text=(r,s)=>$(s,r).textContent.trim();
const titles=new Map();
const areaOf=new Map();
const data=new Map();
const selection=['main-2607.07778','reading-least-imbalance-random-digit-series-theorem-1-1','example-jump','step-z23329729-1',
 'reading-distinct-windows-prescribed-distances-theorem-2-2','example-split','main-1811.08454','reading-tracking-costs-distributional-chaos-theorem-3-1',
 'example-pruned','main-2109.03306','step-2210.08415-1','reading-hunt-model-comparison-table-2'];
const positions=new Map(),order=new Map();
for(const [i,r] of all.entries()){
 const book=r.dataset.book,n=positions.get(book)||0,k=selection.indexOf(r.id);
 order.set(r,k<0?selection.length+n*all.length+i:k);
 positions.set(book,n+1);
}
for(const [idx,r] of all.entries()){
 const {book,area,kind,pg}=r.dataset;
 const p=papers.get(book);
 areaOf.set(book,area);titles.set(r.id,text(r,'.entry-name'));
 const t=fold(titles.get(r.id)),ref=fold(text(r,'.ref-line'));
 const subject=fold(text(r,'.subject')+' '+text(r,'.source-line')+' '+$('#area option[value="'+area+'"]').textContent);
 const prose=fold(text(r,'.answer'));
 const extra=fold(p.dataset.keywords+' '+text(r,'.badge')+' '+book+' page '+pg);
 data.set(r,{idx,book,area,kind,t,ref,subject,prose,extra,hay:' '+[t,ref,subject,prose,extra].join(' ')+' '});
}
const fresh=()=>({q:'',kind:'all',area:'',paper:'',page:1});
let state=fresh(),pinned=[],compare=false,swipeTimer=0,rows=[],previousHash='',notifyTimer;
function notify(t){
 window.clearTimeout(notifyTimer);
 const line=$('#message');
 line.textContent=t;
 notifyTimer=window.setTimeout(()=>{line.textContent=''},4500);
}
function termMatch(text,token){
 return (token.length<3||/^\d+(?:[.]\d+)?$/.test(token))?(' '+text+' ').includes(' '+token+' '):text.includes(token);
}
function choose(){
 const q=fold(state.q),words=[...new Set(q?q.split(' '):[])];
 const ranking=[];
 const counts=Object.fromEntries(kinds.map(k=>[k,0]));
 for(const r of all){
   const d=data.get(r);
   if(state.area&&state.area!==d.area||state.paper&&state.paper!==d.book)continue;
   if(!words.every(w=>termMatch(d.hay,w)))continue;
   counts.all++;counts[d.kind]++;
   if(state.kind!=='all'&&d.kind!==state.kind)continue;
   const rank=!q?0:words.reduce((n,w)=>n+(termMatch(d.t,w)?17:termMatch(d.ref,w)?12:termMatch(d.prose,w)?6:termMatch(d.subject,w)?3:1),0)
    +(d.t.includes(q)?40:d.ref.includes(q)?25:d.prose.includes(q)?12:0);
   ranking.push([r,rank,state.paper?d.idx:order.get(r)]);
 }
 for(const b of typeBtns){
   $('span',b).textContent=counts[b.dataset.type];
   b.setAttribute('aria-pressed',String(b.dataset.type===state.kind));
 }
 return ranking.sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(([r])=>r);
}
function encode(s=state){
 const p=new URLSearchParams();
 for(const f of ['q','kind','area','paper','page'])if(s[f]&&s[f]!==fresh()[f])p.set(f,String(s[f]));
 return '#find'+(p.size?'?'+p:'');
}
function decode(s){
 const p=new URLSearchParams(s.slice(0,1200)),get=k=>p.get(k)||'';
 const r=fresh();
 r.q=get('q').replace(/[\x00-\x1f\x7f]/g,' ').trimStart().slice(0,140);
 if(kinds.includes(get('kind')))r.kind=get('kind');
 if(areas.has(get('area')))r.area=get('area');
 if(papers.has(get('paper')))r.paper=get('paper');
 if(r.paper&&r.area&&areaOf.get(r.paper)!==r.area)r.area='';
 const page=Number(get('page'));
 if(Number.isSafeInteger(page)&&page>0)r.page=page;
 return r;
}
function write(hash,push=false){
 if(location.hash!==hash)history[push?'pushState':'replaceState'](null,'',hash);
}
function lab(r){
 const el=$('[data-lab]',r);
 if(el&&!el.firstElementChild){
  const e=examples.get(el.dataset.lab);
  if(e)el.innerHTML=miniLab(e);
 }
}
function syncPins(){
 const bar=$('#tray');
 bar.hidden=compare||!pinned.length;
 document.body.classList.toggle('has-tray',!bar.hidden);
 for(const r of all){
   const b=$('.pin',r),chosen=pinned.includes(r.id);
   if(b.hidden!==compare)b.hidden=compare;
   if(b.dataset.chosen===String(chosen))continue;
   b.dataset.chosen=String(chosen);
   b.setAttribute('aria-pressed',String(chosen));
   b.setAttribute('aria-label',(chosen?'Remove from comparison, ':'Compare ')+titles.get(r.id));
   b.innerHTML=chosen?'<span aria-hidden="true">✓</span> Chosen':'<span aria-hidden="true">＋</span> Compare';
 }
 $('.picks').innerHTML=pinned.map((id,i)=>`<button type="button" data-remove="${i}" title="${esc(titles.get(id))}" aria-label="${esc('Remove '+titles.get(id))}"><span>${esc(titles.get(id))}</span> ×</button>`).join('');
 $('#pair').disabled=pinned.length!==2;
 $('#pair span').textContent=pinned.length+'/2';
}
function pin(id){
 if(!byId.has(id))return;
 if(pinned.includes(id))pinned=pinned.filter(k=>k!==id);
 else{
   if(pinned.length===2){notify('Two passages are selected. Remove one to change the pair.');return;}
   pinned.push(id);
 }
 syncPins();
 notify(pinned.length===1?'One selected. Choose a second passage anywhere in this index.':pinned.length===2?'Two selected. Choose Compare to open them together.':'Selection cleared.');
}
function focusAt(node,block='start'){
 node.focus({preventScroll:true});
 node.scrollIntoView({block});
}
function show({focus=false,open='',initial=false,push=false}={}){
 compare=false;
 $('#compare').hidden=true;$('#browse').hidden=false;$('#columns').replaceChildren();
 if($('#query').value!==state.q)$('#query').value=state.q;$('#area').value=state.area;$('#book').value=state.paper;
 for(const [id,opt] of papers)opt.disabled=!!(id&&state.area&&areaOf.get(id)!==state.area);
 rows=choose();
 const pages=Math.max(1,Math.ceil(rows.length/per));
 if(open){
   const target=byId.get(open);
   const idx=rows.indexOf(target);
   if(idx<0){state={...fresh(),paper:target.dataset.book};return show({open,focus})}
   state.page=1+Math.floor(idx/per);
 }
 state.page=Math.min(pages,state.page);
 const offset=per*(state.page-1);
 const visible=rows.slice(offset,offset+per);
 for(const r of visible){
   const fold=$('.fold',r);
   fold.open=r.id===open;
   if(fold.open)lab(r);
 }
 $('#entries').replaceChildren(...visible);
 const heading=state.paper?papers.get(state.paper).textContent:state.area?$('#area').selectedOptions[0].textContent:state.kind!=='all'?kindNames.get(state.kind):state.q.trim()?'Matching passages':'All passages';
 $('#list-title').textContent=heading;
 $('#nothing').hidden=!!rows.length;
 $('#count').textContent=!rows.length?'No matches':rows.length===1?'1 passage':(offset+1)+'–'+Math.min(rows.length,offset+per)+' of '+rows.length;
 $('.pager').hidden=pages<=1;
 $('#number').textContent='Page '+state.page+' of '+pages;
 $('#prev').disabled=state.page<=1;$('#next').disabled=state.page>=pages;
 document.title=open?titles.get(open)+' · Math Brain':masterTitle;
 if(!initial||location.hash&&location.hash!=='#main')write(open?'#'+open:encode(),push);
 syncPins();
 if(open)focusAt($('summary',byId.get(open)));
 else if(focus)focusAt($('#list-title'));
}
function compareHash(ids){return '#compare/'+ids.join('/')}
function pairOf(ids,update=false,restore=true){
 if(ids.length!==2||ids[0]===ids[1]||!ids.every(id=>urlOK.test(id)&&byId.has(id)))return false;
 if(!compare&&restore)previousHash=location.hash;
 compare=true;
 pinned=ids.slice();
 $('#browse').hidden=true;$('#compare').hidden=false;
 const pair=pinned.map(id=>byId.get(id));
 $('#columns').replaceChildren(...pair);
 for(const r of pair){$('.fold',r).open=true;lab(r)}
 syncPins();
 const suggestion=pairSuggestions.find(a=>[compareHash(ids),compareHash(ids.slice().reverse())].includes(a.hash));
 $('#heading').textContent=suggestion?text(suggestion,'span'):'Two passages';
 $('#prompt').textContent=suggestion?text(suggestion,'small'):'Read the conditions in each source. Which quantities are fixed, and which can change?';
 document.title=titles.get(ids[0])+' / '+titles.get(ids[1])+' · Math Brain';
 if(update)write(compareHash(ids),true);
 focusAt($('#heading'));
 return true;
}
function route(initial=false){
 clearTimeout(swipeTimer);
 const path=location.hash.slice(1);
 if(path==='main'){
   if(initial)show({initial:true});
   return;
 }
 if(path.startsWith('compare/')){
   if(pairOf(path.slice(8).split('/'),false,false))return;
   notify('Choose two different passages from the index.');
   state=fresh();show({focus:!initial});return;
 }
 if(byId.has(path)){
   if(initial||compare||!rows.includes(byId.get(path)))state={...fresh(),paper:byId.get(path).dataset.book};
   show({open:path,initial});
   return;
 }
 previousHash='';
 state=path.startsWith('find?')?decode(path.slice(5)):fresh();
 show({initial,focus:!initial});
}
function filter(push=false){
 clearTimeout(swipeTimer);state.page=1;show({push});
}
function clear(){
 state=fresh();
 filter(true);$('#query').focus();
}
function page(direction){
 clearTimeout(swipeTimer);state.page=Math.max(1,state.page+direction);show({focus:true,push:true});
}
function selectPair(ids){
 clearTimeout(swipeTimer);
 if(!compare)previousHash=location.hash||encode();
 pairOf(ids,true,false);
}
function backToList(){
 const h=previousHash;
 previousHash='';
 if(h&&(byId.has(h.slice(1))||h.startsWith('#find'))){
   write(h,true);route();return;
 }
 state=fresh();show({focus:true,push:true});
}
$('#query').addEventListener('input',e=>{
 clearTimeout(swipeTimer);
 state.q=e.target.value.slice(0,140);
 swipeTimer=setTimeout(()=>filter(),90);
});
$('#query').addEventListener('keydown',e=>{
 if(e.key==='Enter'){filter();focusAt($('#list-title'))}
});
$('#kinds').addEventListener('click',e=>{
 const b=e.target.closest('[data-type]');if(!b)return;
 state.kind=b.dataset.type;filter(true);
});
$('#area').addEventListener('change',e=>{
 state.area=e.target.value;
 if(state.area&&state.paper&&areaOf.get(state.paper)!==state.area)state.paper='';
 filter(true);
});
$('#book').addEventListener('change',e=>{state.paper=e.target.value;filter(true)});
$('#prev').onclick=()=>page(-1);
$('#next').onclick=()=>page(1);
$('#reset').onclick=clear;
$('#restore').onclick=clear;
$('#unpin').onclick=()=>{pinned=[];syncPins();$('#list-title').focus({preventScroll:true});notify('Selection cleared.')};
$('#pair').onclick=()=>selectPair(pinned);
$('#swap').onclick=()=>selectPair(pinned.slice().reverse());
let restoreFold=[];
function openBoth(){
 if(!compare)return;
 for(const item of $$('#columns .fold:not([open])')){restoreFold.push(item);item.open=true;}
}
function afterPrint(){
 for(const item of restoreFold)item.open=false;
 restoreFold=[];
}
window.addEventListener('beforeprint',openBoth);
window.addEventListener('afterprint',afterPrint);
$('#print').onclick=()=>{openBoth();window.print()};
$('#leave').onclick=backToList;
$('#copy-pair').onclick=async()=>{
 const url=new URL(location.pathname,location.origin);
 url.hash=compareHash(pinned);
 try{await navigator.clipboard.writeText(url.href);notify('Link copied. The two passages reopen with their starting values.')}
 catch{
   const d=$('#url');$('#address').value=url.href;
   if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
   $('#address').focus();$('#address').select();
 }
};
$('#close').onclick=()=>{const d=$('#url');if(d.close)d.close();else d.removeAttribute('open')};
$('#tray').addEventListener('click',e=>{
 const b=e.target.closest('[data-remove]');if(!b)return;
 pin(pinned[Number(b.dataset.remove)]);
 ($('[data-remove]')||$('#list-title')).focus({preventScroll:true});
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button.pin');
 if(b){pin(b.closest('.entry').id);return;}
 const summary=e.target.closest('.fold>summary');
 if(summary){
   const r=summary.closest('.entry');
   if(!summary.parentElement.open)lab(r);
   else if(location.hash==='#'+r.id)write(encode());
   return;
 }
 const a=e.target.closest('a');
 if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
 const href=a.getAttribute('href')||'';
 if(!href.startsWith('#')||href==='#main')return;
 if(href.startsWith('#compare/')){
   e.preventDefault();selectPair(href.slice(9).split('/'));
 }else if(byId.has(href.slice(1))||href.startsWith('#find?')){
   e.preventDefault();write(href,true);route();
 }
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||$('#url').open)return;
 if(e.key==='Escape'&&compare){e.preventDefault();backToList();return;}
 if(e.target.closest?.('input,textarea,select,[contenteditable]'))return;
 if(e.key==='/'&&!compare){e.preventDefault();$('#query').focus()}
});
$('#entries').addEventListener('toggle',e=>{
 const el=e.target;if(el.classList.contains('fold')&&el.open)lab(el.closest('.entry'));
},true);
wireLabs($('#main'));
window.addEventListener('hashchange',()=>route());
$('#filters').hidden=false;$('#pairs').hidden=false;
route(true);
