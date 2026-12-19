import { PageLayout } from './page-layout.js';
import { cancelPage, renderPage } from './page.js';

// Render the visible pages and their immediate neighbors in a single queue.
// The PDF and the text index belong to the current edition of the reader.
export function continuous(s,{stage,stack,target,select,ready,unavailable}) {
  const slots=new Map(),count=s.pdf.numPages;
  const frame=typeof requestAnimationFrame==='function'?cb=>requestAnimationFrame(cb):cb=>setTimeout(cb,16);
  const stopFrame=typeof cancelAnimationFrame==='function'?n=>cancelAnimationFrame(n):n=>clearTimeout(n);
  const layout=new PageLayout(count,target);
  layout.gap=46;
  for(const [n,ratio] of s.ratios||[])if(n>=1&&n<=count&&ratio>0&&Number.isFinite(ratio))layout.ratios[n-1]=ratio;
  layout.size(target);
  let wanted=[],busy=false,closed=false,raf=0,lastY=0;
  let page=s.page,follow=true,notified=null;
  const height=()=>Math.max(100,stage.clientHeight||600);
  const top=()=>Math.max(0,stage.scrollTop);
  const point=()=>Math.min(height()*.28,layout.paperHeight(page)*.6);
  const scrollTo=y=>{
    stage.scrollTop=Math.max(0,Math.min(y,layout.height+layout.gap-height()));
    lastY=top();
  };
  const position=(slot,n)=>{
    slot.wrap.style.top=layout.top(n)+'px';
    slot.paper.style.height=layout.paperHeight(n)+'px';
    slot.paper.style.width=layout.width+'px';
  };
  function place(){
    stack.style.height=(layout.height+layout.gap)+'px';
    stack.style.width=layout.width+'px';
    slots.forEach(position);
  }
  const moved=()=>Math.abs(top()-lastY)>=.75;
  function measure(n,ratio){
    if(closed)return;
    s.ratios?.set(n,ratio);
    const displaced=moved();
    const sample=layout.bookmark(top(),point());
    if(!layout.set(n,ratio))return;
    place();
    scrollTo(layout.restore(sample,point()));
    if(displaced){lastY=-2;scrolled();}
  }
  function add(n){
    const wrap=document.createElement('section');
    wrap.dataset.leaf=n;wrap.setAttribute('aria-label','Page '+n+' of '+count);
    const paper=document.createElement('div');
    paper.className='leaf';paper.setAttribute('aria-busy','true');
    const load=document.createElement('span');
    load.className='loading';load.textContent='Opening page '+n+'…';paper.append(load);
    const footer=document.createElement('div');
    footer.className='under-page';
    const counter=document.createElement('span');
    counter.textContent='Page '+n+' of '+count;
    const show=document.createElement('button');
    show.type='button';show.dataset.pageNotes=String(n);
    show.textContent='Reading notes';show.setAttribute('aria-label','Reading notes for page '+n);
    show.disabled=true;
    footer.append(counter,show);wrap.append(paper,footer);
    const slot={wrap,paper,show,n,jobs:{},data:null,failed:false};
    slots.set(n,slot);position(slot,n);
    const next=[...stack.children].find(el=>Number(el.dataset.leaf)>n);
    stack.insertBefore(wrap,next||null);
    return slot;
  }
  function drop(n){
    const slot=slots.get(n);
    if(!slot)return;
    slots.delete(n);cancelPage(slot.jobs);
    if(slot.wrap.contains(document.activeElement)&&!closed)stage.focus({preventScroll:true});
    const canvas=slot.paper.querySelector('canvas');
    if(canvas)canvas.width=canvas.height=0;
    slot.wrap.remove();
  }
  function onReady(){
    const slot=slots.get(page);
    if(!slot||closed||notified===slot)return;
    if(moved()){scrolled();return;}
    if(!slot.data&&!slot.failed)return;
    notified=slot;
    const requested=follow;
    follow=false;
    if(slot.failed){unavailable(page);return;}
    ready(page,slot.paper,slot.data,requested);
    lastY=top();
  }
  async function drain(){
    if(busy||closed)return;
    busy=true;
    try{
      while(!closed){
        const n=wanted.find(p=>!slots.get(p)?.data&&!slots.get(p)?.failed);
        if(!n)break;
        const slot=slots.get(n);
        if(!slot)break;
        const current=()=>!closed&&slot===slots.get(n);
        try{
          // Bound retained canvas memory, including pages drawn before a fast scroll.
          const canvases=stack.querySelectorAll('canvas');
          let occupied=0;
          for(const node of canvases)occupied+=node.width*node.height;
          const remaining=wanted.filter(p=>!slots.get(p)?.data&&!slots.get(p)?.failed).length;
          const spare=Math.max(0,Math.min(7,count)-remaining-canvases.length);
          const budget=Math.max(600000,Math.min(4400000,Math.floor((13400000-occupied-630000*spare)/Math.max(remaining,1))));
          const data=await renderPage(s,n,slot.paper,layout.width,slot.jobs,current,budget,r=>measure(n,r));
          if(!data||!current())continue;
          slot.data=data;
          const tally=data.info.markers.length;
          if(tally>0)slot.show.textContent='Reading notes · '+tally+(tally===1?' label':' labels');
          slot.show.disabled=false;
        }catch{
          if(!current())continue;
          slot.failed=true;cancelPage(slot.jobs);
          const retry=document.createElement('button');
          retry.type='button';retry.className='retry-page';
          retry.textContent='Try page '+n+' again';
          retry.addEventListener('click',()=>{
            if(!current())return;
            drop(n);sync();
          });
          slot.paper.replaceChildren(retry);
        }
        slot.paper.setAttribute('aria-busy','false');
        onReady();
        if(current())sync();
      }
    }finally{busy=false;}
  }
  function sync(){
    if(closed)return;
    wanted=layout.nearby(top(),height(),page);
    for(const n of [...slots.keys()])if(!wanted.includes(n))drop(n);
    for(const n of wanted){
      const box=slots.get(n)||add(n);
      if(n===page)box.wrap.setAttribute('aria-current','page');
      else box.wrap.removeAttribute('aria-current');
    }
    onReady();void drain();
  }
  function scrolled(){
    if(closed||raf)return;
    raf=frame(()=>{
      raf=0;
      if(closed||!moved())return;
      const y=top();lastY=y;
      const n=y<1?1:y+height()>=layout.height+layout.gap-1?layout.count:layout.at(y+point());
      if(n!==page){
        page=n;follow=false;notified=null;
        select(page);
      }
      sync();
    });
  }
  function show(n,move=true,reveal=true){
    if(closed)return;
    page=Math.min(count,Math.max(1,n));
    notified=null;follow=reveal;
    if(move){scrollTo(layout.top(page));stage.scrollLeft=0;}
    else lastY=top();
    sync();
  }
  function resize(px){
    if(closed)return;
    const keep=layout.bookmark(top(),point());
    const pct=stage.scrollLeft/Math.max(layout.width,1);
    notified=null;follow=false;
    for(const n of [...slots.keys()])drop(n);
    layout.size(px);place();
    scrollTo(layout.restore(keep,point()));
    stage.scrollLeft=Math.max(0,layout.width*pct);
    sync();
  }
  function close(){
    closed=true;
    if(raf)stopFrame(raf);
    stage.removeEventListener('scroll',scrolled);
    for(const n of [...slots.keys()])drop(n);
    stack.style.width=stack.style.height='';
    stack.replaceChildren();
  }
  place();stage.addEventListener('scroll',scrolled,{passive:true});
  return {show,resize,measure,close};
}
