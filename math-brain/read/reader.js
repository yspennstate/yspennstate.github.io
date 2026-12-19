import { longRead } from '../long-reads.js';
import { $, $$, db, esc, home, loadData, hits, paperHref, slug } from '../core.js';
import { editions, selection, choiceForLink, anchor, verifyFile, fetchEdition } from './editions.js';
import { cancelPage, renderPage, position } from './page.js';
import { continuous } from './flow.js';
import { sortPages, matches, describePage, labelBox } from './landmarks.js';
import { markLink, notes, study, near } from './notes.js';
import { selectedNote, wireLabs } from './interact.js';

const wait=ms=>new Promise(done=>setTimeout(done,ms));
const narrow=()=>window.matchMedia('(max-width:919px)').matches;
const set=(id,text)=>{$('#'+id).textContent=text;};
const json=async url=>{
  const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error('Catalogue unavailable');
  return r.json();
};
let toast;
function message(text){
  clearTimeout(toast);set('notice',text);
  toast=setTimeout(()=>set('notice',''),3700);
}
function syncSheet(visible){
  $('#stage').hidden=!visible;
  for(const el of $$('.paper-bar button,.paper-bar input'))el.disabled=!visible;
}
const pagesText=n=>n+' page'+(n===1?'':'s');

export async function start(engine){
  const [catalog,checks]=await Promise.all([json('../catalog.json'),json('./editions.json')]);
  loadData(catalog);
  wireLabs($('#notes'));
  const title=document.title,per=12;
  let state=null,browsePage=0,resizeTimer;
  const active=s=>s&&state===s;
  const mobileJump=target=>{
    if(narrow())target.scrollIntoView({block:'start'});
  };
  function choose(){
    const q=$('#query').value.trim(),list=q?hits(q):db.papers,n=list.length;
    const max=Math.max(1,Math.ceil(n/per));
    browsePage=Math.min(max-1,Math.max(0,browsePage));
    const offset=browsePage*per;
    set('total',n?(offset+1)+'–'+Math.min(n,offset+per)+' of '+n+(n===1?' paper':' papers'):'No match. Try fewer words.');
    $('#featured').hidden=!!q||!!browsePage;
    $('#choices').start=offset+1;
    $('#choices').innerHTML=list.slice(offset,offset+per).map(p=>`<li>
      <a href="${esc(paperHref(p))}">${esc(p.title)}
      <small>${esc(db.area[p.area].name)} · ${esc(p.year)} · ${esc(p.authors)}</small></a></li>`).join('');
    $('#pager').innerHTML=max>1?`<button data-more="-1" ${browsePage===0?'disabled':''}>Previous</button>
      <button data-more="1" ${browsePage>=max-1?'disabled':''}>Next</button>`:'';
  }
  function cancelJob(s){
    if(!s)return;
    s.token++;
    cancelPage(s);
  }
  function closePaper(){
    if(!state)return;
    const s=state;state=null;
    s.pendingFile=null;clearTimeout(s.addressTimer);
    s.abort.abort();cancelJob(s);stopFlow(s);
    s.loading?.destroy().catch(()=>{});
    $('#sheet').replaceChildren();
    $('#file').value='';
    set('words','');
  }
  function picker(note=''){
    closePaper();document.title=title;
    $('#opening').hidden=false;$('#paper').hidden=true;$('#picker').hidden=false;
    $('#desk').href='../workbench/';
    set('load',note||'Search the collection or jump directly to a printed statement.');
    choose();window.scrollTo(0,0);
  }
  function tab(s,name,focus=false){
    if(!active(s))return;
    s.tab=name;
    for(const e of $$('.panel'))e.hidden=e.id!==name;
    for(const b of $$('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===name));
    if(name==='outline')outline(s);
    if(name==='find')find(s);
    $('#aside').scrollTop=0;
    if(focus&&name==='find')$('#term').focus({preventScroll:true});
    if(focus)mobileJump($('#aside'));
  }
  function outline(s){
    const kind=$('#kind').value,all=s.all.filter(t=>!kind||t.kind===kind);
    const cap=36,k=Math.max(1,Math.ceil(all.length/cap));
    s.listPage=Math.max(0,Math.min(s.listPage,k-1));
    const offset=s.listPage*cap;
    set('count',all.length+' detected · '+s.index.size+' of '+(s.pdf?.numPages||'…')+' pages checked');
    const nav=k>1?`<div class="pager"><button data-list="-1" ${!s.listPage?'disabled':''}>Previous</button>
     ${s.listPage+1} of ${k}<button data-list="1" ${s.listPage===k-1?'disabled':''}>Next</button></div>`:'';
    $('#headings').innerHTML=nav+all.slice(offset,offset+cap).map(m=>markLink(m,s)).join('')+
     (!all.length&&s.done?'<p>No labels matched. Try a word or number in Find.</p>':'');
  }
  function find(s){
    const q=$('#term').value.trim();
    if(!q){set('hits','Search the text in this edition. Equations and line breaks may differ from the page.');set('found','');return;}
    const out=matches(s.index,q,81);
    const extra=out.length>80;
    set('hits',(extra?'First 80 matches':out.length+' match'+(out.length===1?'':'es'))+
      ' in '+pagesText(s.index.size)+(s.done?'.':' scanned so far.'));
    $('#found').innerHTML=out.slice(0,80).map(({page,i,line})=>
      `<button type="button" class="list-link" data-line="${i}" data-page="${page}">
         <strong>Page ${page}</strong><span>${esc(line)}</span></button>`).join('');
  }
  function indexStatus(s){
    if(!active(s))return;
    s.all=sortPages(s.index).flatMap(p=>p.markers);
    const total=s.pdf.numPages;
    set('index-status',!s.done?'Looking for headings · '+s.index.size+' of '+pagesText(total):
      s.all.length+' possible headings in '+pagesText(s.index.size)+'.'+
      (s.errors?' Text unavailable on '+pagesText(s.errors)+'.':'')+' Always check the PDF.');
    if(s.tab==='outline')outline(s);
    if(s.tab==='find')find(s);
    const t=$('#nearby');if(t)t.innerHTML=near(s);
  }
  async function scan(s) {
    for(let page=1;page<=s.pdf.numPages;page++){
      if(!active(s))return;
      if(!s.index.has(page)){
        try{
          const pg=await s.pdf.getPage(page);
          if(!active(s))return;
          const vp=pg.getViewport({scale:1}),ratio=vp.height/vp.width;
          if(Number.isFinite(ratio)&&ratio>0){s.ratios.set(page,ratio);s.flow?.measure(page,ratio);}
          const content=await pg.getTextContent();
          if(!active(s))return;
          if(!s.index.has(page))s.index.set(page,describePage(content.items,page));
        }catch{if(active(s))s.errors++;}
      }
      if(page<6||page%6===0)indexStatus(s);
      await wait(22);
    }
    s.done=true;indexStatus(s);
  }
  function controls(s){
    if(!active(s))return;
    const last=s.pdf?.numPages;
    $('#page').value=String(s.page);$('#page').max=String(last||s.page);
    set('pages','/ '+(last||'…'));
    $('#back').disabled=!last||s.page<=1;
    $('#forward').disabled=!last||s.page>=last;
    set('fit',s.zoom===1?'Fit width':Math.round(s.zoom*100)+'% · Fit');
    $('#smaller').disabled=!last||s.zoom<=.65;
    $('#bigger').disabled=!last||s.zoom>=3;
    const article=longRead(s.p.id,s.page);
    $('#long').hidden=!article;
    if(article)$('#long').href=article;
    else $('#long').removeAttribute('href');
    $('#original').href=(s.ed.original||s.ed.url)+'#page='+s.page;
    $('#copy').disabled=false;
  }
  const width=()=>Math.max(210,$('#stage').clientWidth-20);
  function scrollMarker(s,target){
    const stage=$('#stage');
    if(!target){if(!s.scroll)stage.scrollTop=stage.scrollLeft=0;return;}
    const a=stage.getBoundingClientRect(),b=target.getBoundingClientRect();
    if(s.scroll||!narrow())stage.scrollTop+=b.top-a.top-Math.min(130,a.height*.24);
    if(b.left<a.left||b.right>a.right)stage.scrollLeft+=b.left-a.left-32;
  }
  function focusPage(s,sheet=$('#sheet'),move=true) {
    const target=$$('.label',sheet).find(b=>b.dataset.label===s.item);
    const root=s.scroll?$('#scroll-pages'):sheet;
    for(const line of $$('.selected-line',root))line.remove();
    for(const button of $$('.label',root))button.setAttribute('aria-pressed',String(button===target));
    let lineBox=null;
    if(Number.isInteger(s.line)&&s.lines[s.line]&&s.view){
      const m=s.lines[s.line],box=labelBox({...m,head:'x'.repeat(45)},s.view);
      if(box){
        box.w=Math.min(100-box.x,(m.w+4)*Math.abs(s.view.scale)*100/s.view.width);
        lineBox=document.createElement('span');lineBox.className='selected-line';lineBox.setAttribute('aria-hidden','true');
        position(lineBox,box);sheet.append(lineBox);
      }
    }
    if(move)scrollMarker(s,lineBox||target);
    $('#notes').innerHTML=notes(s);
    if($('#nearby'))$('#nearby').innerHTML=near(s);
    if(s.tab==='notes')$('#aside').scrollTop=0;
    if(s.intent==='inspect'||s.intent==='example'){
      tab(s,'notes',true);
      $('#selected')?.focus({preventScroll:true});
    }else if(s.intent==='visit'){
      tab(s,'notes');mobileJump(s.scroll?$('#page-column'):lineBox||target||$('#page-column'));
    }else if(s.intent==='match')mobileJump(s.scroll?$('#page-column'):lineBox||$('#page-column'));
    s.intent='';
  }
  function pageContent(s,n,{info,lines,view}){
    s.lines=lines;s.view=view;
    set('words',info.lines.join('\n')||'No extractable text was found on this page.');
    $('#transcript').hidden=false;
    const count=info.markers.length;
    set('progress',s.via+' · File matched · Page '+n+' · '+(count?count+' possible heading'+(count===1?'':'s'):'No headings detected'));
    s.rendered=n;
    if(!s.scanning){s.scanning=true;scan(s).catch(()=>{if(active(s))set('index-status','Indexing stopped. You can still turn pages.');});}
    indexStatus(s);
  }
  function errorPage(s,n){
    s.rendered=0;
    set('progress','This page could not be displayed. Try the original PDF or another page.');
    $('#notes').innerHTML=notes(s);
    $('#transcript').hidden=!s.index.has(n);
    set('words',s.index.get(n)?.lines.join('\n')||'');
  }
  function markMode(s) {
    const on=!!s.scroll;
    $('#continuous').setAttribute('aria-pressed',String(on));
    $('#stage').classList.toggle('flow',on);
    $('#stage').setAttribute('aria-label',on?'Continuous PDF pages':'Scrollable PDF page');
    $('#sheet').hidden=on;
    $('#scroll-pages').hidden=!on;
  }
  function stopFlow(s){
    if(s.flow){s.flow.close();s.flow=null;}
  }
  const locator=s=>anchor(s.p,s.ed,s.page,s.item,s.scroll);
  // Fast scrolling can cross many pages during one gesture. Coalesce URL updates
  // without delaying page content, explicit jumps, copied links or page notes.
  function followAddress(s){
    clearTimeout(s.addressTimer);
    const show=()=>{
      if(!active(s)||!s.scroll||selection(location.hash).id!==s.p.id)return;
      const path=locator(s);
      if(location.hash===path)return;
      try{history.replaceState(null,'',path);s.lastAddress=Date.now();}
      catch{/* The copy control always uses the actual page. */}
    };
    const delay=Math.max(0,360-(Date.now()-(s.lastAddress||0)));
    if(delay)s.addressTimer=setTimeout(show,delay);else show();
  }
  function setView(s,scroll){
    if(s.scroll===scroll)return;
    clearTimeout(s.addressTimer);
    cancelJob(s);stopFlow(s);
    s.scroll=scroll;s.rendered=0;
    $('#sheet').replaceChildren();
    $('#sheet').style.width=$('#sheet').style.height='';
    $('#stage').scrollTop=$('#stage').scrollLeft=0;
    markMode(s);
    $('#study').innerHTML=study(s);
    $('#notes').innerHTML=notes(s);
    if(s.tab==='outline')outline(s);
  }
  function drawContinuous(s,reflow){
    const stage=$('#stage'),stack=$('#scroll-pages');
    s.measured=width();
    const target=Math.min(1100,s.measured)*s.zoom;
    const live=n=>active(s)&&s.scroll&&n===s.page;
    const select=n=>{
      if(!active(s)||!s.scroll)return;
      s.page=n;s.item='';s.intent='';s.line=null;
      controls(s);
      followAddress(s);
      pending();
    };
    const pending=()=>{
      s.rendered=0;
      $('#transcript').hidden=true;
      set('progress','Opening page '+s.page+'…');
      $('#notes').innerHTML=notes(s);
    };
    const ready=(n,sheet,data,requested)=>{
      if(!live(n))return;
      pageContent(s,n,data);focusPage(s,sheet,requested);
    };
    const unavailable=n=>{if(live(n))errorPage(s,n);};
    controls(s);
    if(reflow&&s.flow){pending();s.flow.resize(target);return;}
    if(!s.flow)s.flow=continuous(s,{stage,stack,target,select,ready,unavailable});
    const follow=s.intent!=='inspect';
    if(s.rendered!==s.page)pending();
    s.flow.show(s.page,follow||!stack.querySelector('[data-leaf="'+s.page+'"]'),follow);
  }
  async function draw(s,reflow=false) {
    if(!active(s)||!s.pdf)return;
    if(s.scroll)return drawContinuous(s,reflow);
    cancelJob(s);
    const token=s.token,current=()=>active(s)&&token===s.token;
    const n=s.page,sheet=$('#sheet'),stage=$('#stage');
    const sx=stage.scrollLeft/Math.max(stage.scrollWidth,1),sy=stage.scrollTop/Math.max(stage.scrollHeight,1);
    const prior=s.rendered===n;
    s.rendered=0;
    if(!prior){sheet.replaceChildren();sheet.style.width='';sheet.style.height='';$('#transcript').hidden=true;}
    controls(s);
    set('progress','Opening page '+n+'…');sheet.setAttribute('aria-busy','true');
    try{
      const available=width();s.measured=available;
      const target=Math.min(1100,available)*s.zoom;
      const rendered=await renderPage(s,n,sheet,target,s,current);
      if(!current()||!rendered)return;
      sheet.setAttribute('aria-busy','false');
      pageContent(s,n,rendered);
      if(reflow&&prior){
        stage.scrollLeft=stage.scrollWidth*sx;stage.scrollTop=stage.scrollHeight*sy;
        for(const b of $$('#sheet .label'))b.setAttribute('aria-pressed',String(b.dataset.label===s.item));
        if(Number.isInteger(s.line))focusPage(s);
      }else focusPage(s);
    }catch{
      if(!current())return;
      sheet.setAttribute('aria-busy','false');sheet.replaceChildren();sheet.style.height='auto';
      errorPage(s,n);
    }
  }

  function go(s,n,item='',intent='visit',line=null){
    if(!active(s)||!s.pdf)return;
    const updated=Math.min(s.pdf.numPages,Math.max(1,Number.isSafeInteger(n)?n:1));
    clearTimeout(s.addressTimer);
    const hash=anchor(s.p,s.ed,updated,item,s.scroll);
    if(location.hash!==hash)history.pushState(null,'',hash);
    s.page=updated;s.item=item;s.intent=intent;s.line=line;
    controls(s);
    if(!s.scroll&&s.rendered===updated)focusPage(s);
    else draw(s);
  }
  function unavailable(s,problem) {
    if(!active(s))return;
    syncSheet(false);controls(s);
    $('#recovery').hidden=false;
    set('progress','PDF unavailable here');
    set('problem',problem);
    set('index-status','Heading links and search appear after the PDF opens.');
    set('file-info',(s.ed.name||s.ed.title)+' · '+s.ed.bytes.toLocaleString('en')+' bytes. No upload.');
    $('#download').href=s.ed.source;
    $('#file').disabled=false;
    tab(s,selectedNote(s)?'notes':'study');
  }
  async function load(s,file=null) {
    if(!active(s))return;
    const attempt=++s.attempt;
    const keep=()=>active(s)&&attempt===s.attempt;
    s.abort.abort();s.abort=new AbortController();
    const abort=s.abort;
    const t=setTimeout(()=>abort.abort(),32000);
    syncSheet(false);controls(s);
    $('#recovery').hidden=true;
    $('#no-engine').hidden=true;s.pendingFile=null;
    $('#file').disabled=true;
    set('progress',file?'Checking the copy on your device…':'Opening '+s.ed.title+' · Checking the public file…');
    let result;
    try{
      if(file) {
        if(file.size!==s.ed.bytes)throw Error('Size differs');
        result={bytes:await verifyFile(await file.arrayBuffer(),s.ed),via:'On this device'};
      }else result=await fetchEdition(s.ed,abort.signal);
    }catch{
      if(keep())unavailable(s,file?'That file did not match the selected public edition. Check the file and the edition, then try again.':
        'The public file could not be opened and checked in this browser. The archive may limit direct access or the file may have changed.');
      return;
    }finally{clearTimeout(t);}
    if(!keep())return;
    try{
      s.via=result.via;
      set('progress','File matched · Checking the PDF viewer…');
      try{s.lib=await engine();}
      catch{
        if(!keep())return;
        s.pendingFile=file;
        $('#no-engine').hidden=false;
        set('progress','PDF viewer unavailable');
        set('index-status','The study links remain available.');
        tab(s,selectedNote(s)?'notes':'study');
        return;
      }
      if(!keep())return;
      s.loading= s.lib.getDocument({data:result.bytes,useWasm:false,disableAutoFetch:true,verbosity:0,
        useWorkerFetch:false,enableXfa:false,stopAtErrors:false});
      s.pdf=await s.loading.promise;if(!keep())return;
      if(s.page>s.pdf.numPages){
        s.page=s.pdf.numPages;s.item='';history.replaceState(null,'',locator(s));
        message('Showing the last page of this edition.');
      }
      markMode(s);syncSheet(true);controls(s);
      tab(s,'notes');
      await draw(s);
    }catch{
      if(!keep())return;
      s.loading?.destroy().catch(()=>{});s.loading=null;
      set('progress','File matched. This browser could not display it. Use Original PDF or try a newer browser.');
      set('index-status','PDF view unavailable. The paper materials are still available.');
      tab(s,selectedNote(s)?'notes':'study');
    }
  }
  function route(){
    const {id,page,item,scroll=false}=selection(location.hash);
    const p=db.byId.get(id);
    if(!p)return picker(id?'That paper is not in this catalogue. Choose a title below.':'');
    let choices;
    try{choices=editions(p,checks);}catch{return picker('The catalogue and edition list disagree. Reload or use the paper library.');}
    const edition=choiceForLink(p,choices,location.hash);
    if(!edition)return picker('That edition is unavailable. Choose the paper again to see current files.');
    const prev=state;
    if(prev?.p===p&&prev.ed.id===edition.id){
      clearTimeout(prev.addressTimer);
      prev.page=prev.pdf?Math.min(page,prev.pdf.numPages):page;
      prev.item=prev.page===page?item:'';prev.line=null;
      setView(prev,scroll);
      if(prev.page!==page)history.replaceState(null,'',locator(prev));
      controls(prev);
      if(prev.pdf){
        prev.intent=selectedNote(prev)?'example':'visit';
        if(!prev.scroll&&prev.rendered===prev.page)focusPage(prev);
        else draw(prev);
      }else{
        $('#notes').innerHTML=notes(prev);
        tab(prev,'notes',true);
        $('#selected')?.focus({preventScroll:true});
      }
      return;
    }
    closePaper();
    const s=state={p,choices,ed:edition,page,item,scroll,ratios:new Map(),flow:null,attempt:0,abort:new AbortController(),index:new Map(),all:[],
      token:0,errors:0,done:false,scanning:false,tab:'notes',line:null,rendered:0,listPage:0,zoom:1,intent:''};
    document.title=p.title+' · Reader · Math Brain';
    $('#opening').hidden=true;$('#paper').hidden=false;markMode(s);
    set('title',p.title);set('authors',p.authors+' · '+p.year);
    $('#about').href='../library/'+slug(p.id)+'.html';set('about',db.area[p.area].name+' · Paper details ↗');
    $('#source').href=edition.source;
    $('#desk').href='../workbench/'+paperHref(p);
    $('#edition').innerHTML=choices.map(d=>`<option value="${esc(d.id)}">${esc(d.title)}</option>`).join('');
    $('#edition').value=edition.id;
    $('#term').value='';$('#kind').value='';
    $('#transcript').open=false;$('#transcript').hidden=true;
    $('#sheet').style.width='';$('#sheet').style.height='';
    set('index-status','');set('headings','');set('found','');set('hits','');
    $('#study').innerHTML=study(s);
    $('#notes').innerHTML=notes(s);
    tab(s,'notes');window.scrollTo(0,0);
    load(s);
  }
  function resize(){
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{
      const s=state;
      if(s?.pdf&&s.measured&&Math.abs(width()-s.measured)>2)draw(s,true);
    },150);
  }
  function zoom(value){
    const s=state;if(!s?.pdf)return;
    s.zoom=Math.min(3,Math.max(.65,Math.round(100*value)/100));
    draw(s,true);
  }
  function look(s,m){
    if(!m)return;
    $('#term').value=m.label;
    tab(s,'find',true);
  }
  $('#catalog-search').onsubmit=e=>{e.preventDefault();browsePage=0;choose();};
  $('#query').oninput=()=>{browsePage=0;choose();};
  $('.skip').onclick=e=>{e.preventDefault();$('#content').focus();};
  $('#help').onclick=()=>$('#guide').showModal();
  $('#back').onclick=()=>go(state,state.page-1,'','turn');
  $('#forward').onclick=()=>go(state,state.page+1,'','turn');
  $('#jump').onsubmit=e=>{e.preventDefault();go(state,Number($('#page').value));};
  $('#edition').onchange=e=>{
    const c=state.choices.find(ed=>ed.id===e.target.value);
    if(c)location.hash=anchor(state.p,c,1,'',state.scroll);
  };
  $('#file').onchange=e=>{
    const f=e.target.files[0];e.target.value='';if(f&&state)load(state,f);
  };
  $('#retry').onclick=()=>{if(state)load(state);};
  $('#load-engine').onclick=()=>{if(state)load(state,state.pendingFile);};
  $('#smaller').onclick=()=>zoom(state.zoom-.25);
  $('#bigger').onclick=()=>zoom(state.zoom+.25);
  $('#fit').onclick=()=>zoom(1);
  $('#continuous').onclick=()=>{
    const s=state;if(!s?.pdf)return;
    setView(s,!s.scroll);
    history.replaceState(null,'',locator(s));draw(s);
  };
  $('#markers').onclick=e=>{
    const off=$('#sheet').classList.toggle('mute');
    $('#scroll-pages').classList.toggle('mute',off);
    e.currentTarget.setAttribute('aria-pressed',String(!off));
  };
  $('#copy').onclick=async()=>{
    if(!state)return;
    const value=home+'read/'+locator(state);
    try{await navigator.clipboard.writeText(value);message('Link copied');}
    catch{$('#link-dialog').showModal();$('#address').value=value;$('#address').select();}
  };
  $('#term').oninput=()=>find(state);
  $('#search').onsubmit=e=>{e.preventDefault();find(state);};
  $('#kind').onchange=()=>{state.listPage=0;outline(state);};
  $('#to-notes').onclick=()=>mobileJump($('#aside'));
  $('#to-paper').onclick=()=>mobileJump($('#page-column'));
  document.addEventListener('click',e=>{
    const b=e.target.closest('a,button');if(!b)return;
    const s=state,d=b.dataset;
    if(b.hasAttribute('data-close')){b.closest('dialog').close();return;}
    if(d.more){browsePage+=Number(d.more);choose();$('#total').scrollIntoView({block:'start'});return;}
    if(!s)return;
    if(d.tab||d.tabLink){tab(s,d.tab||d.tabLink,true);return;}
    if(d.list){s.listPage+=Number(d.list);outline(s);$('#aside').scrollTop=0;mobileJump($('#outline'));return;}
    if(b.hasAttribute('data-look')){look(s,s.all.find(m=>m.page===s.page&&m.id===s.item));return;}
    if(d.label){go(s,Number(d.originPage)||s.page,d.label,'inspect');return;}
    if(d.pageNotes){go(s,Number(d.pageNotes),'','inspect');return;}
    if(d.line!==undefined){go(s,Number(d.page),'','match',Number(d.line));return;}
    if(b.hasAttribute('data-jump')&&s.pdf&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      const t=selection(b.hash);
      if(t.id===s.p.id&&choiceForLink(s.p,s.choices,b.hash)?.id===s.ed.id){
        e.preventDefault();go(s,t.page,t.item,b.hasAttribute('data-note')?'example':'visit');
      }
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||$('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
    const s=state;
    if(e.key==='/'){
      e.preventDefault();if(s)tab(s,'find',true);else $('#query').focus();
      return;
    }
    if(!s?.pdf||s.zoom>1)return;
    if(e.key==='ArrowLeft'&&s.page>1){e.preventDefault();go(s,s.page-1,'','turn');}
    if(e.key==='ArrowRight'&&s.page<s.pdf.numPages){e.preventDefault();go(s,s.page+1,'','turn');}
  });
  if(window.ResizeObserver)new window.ResizeObserver(resize).observe($('#stage'));
  else window.addEventListener('resize',resize);
  window.addEventListener('hashchange',route);
  route();
}
