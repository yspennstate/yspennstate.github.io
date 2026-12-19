import { $, $$, db, esc, slug, plural, hits, inBook, loadData, download, related, notify } from '../core.js';
import { guides } from '../guides.js';
import { maxRefs, maxBytes, blank, pin, sample, anyValue, parseBrief, fromLink, reference, outline, sections, limits, prompts } from './brief.js';

const choices = Object.fromEntries(['goal','status'].map(key=>[key,
  Object.fromEntries([...$('#'+key).options].map(o=>[o.value,o.textContent]))]));
const fields = [...Object.keys(choices),...Object.keys(limits)];
let draft=blank(), pending, saved='', initial='', page=0;
const groupSize=4;
const link=(url,label)=>`<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(label)}</a>`;
const paperUrl=p=>'../#paper/'+slug(p.id);
const current=()=>JSON.stringify(draft);
const leave=e=>{ e.preventDefault(); e.returnValue=true; };

function updatePreview(){
  const refs=draft.refs.map(r=>reference(r.id,r.n));
  $('#tally').textContent=plural(refs.length);
  $('#prompt').textContent=prompts[draft.goal];
  const body=sections.filter(([k])=>draft[k].trim()).map(([k,title])=>
    `<section><h3>${title}</h3><p dir="auto">${esc(draft[k].trim())}</p></section>`).join('');
  const sources=refs.map(({read,paper:r,pdf,name,page,label})=>`<li>
    ${link(read,r.title)}<p>${esc(r.authors)} · ${r.year}</p><p>${esc(label)}</p>
    ${link(pdf,name+' · PDF'+(page?' p. '+page:''))}
  </li>`).join('');
  $('#preview').innerHTML=`<div class="evidence">${esc(choices.goal[draft.goal])} · ${esc(choices.status[draft.status])}</div>
    ${body||(!sources?'<p class="preview-empty">Your question, assumptions and proof steps will appear here as you work.</p>':'')}
    ${sources?'<section><h3>Selected papers</h3><ol>'+sources+'</ol></section>':''}
    <p class="print-end">Prepared with the Math Brain research desk. Evidence labels are the reader’s assessment.</p>`;
  const checks=[...sections.map(([k,label])=>[label,Boolean(draft[k].trim())]),['Source paper',Boolean(sources)]];
  $('#review').innerHTML=checks.map(([k,yes])=>`<li class="${yes?'included':'missing'}">${k} · ${yes?'included':'empty'}</li>`).join('');
  const empty=!anyValue(draft);
  for(const button of $$('.exports button'))button.disabled=empty;
  $('#clear').disabled=empty;
  const changed=!empty&&saved!==current()&&initial!==current();
  window.removeEventListener('beforeunload',leave);
  if(changed)window.addEventListener('beforeunload',leave);
  $('#private-note').textContent=changed?'This draft stays in this tab. Save a copy before leaving.':(empty||initial===current())?'This draft stays in this tab. Download it to keep your work.':'Keep the JSON file to reopen this version.';
}
function refOptions(id,n){
  const g=guides[id];
  return [[0,'Whole paper'],...(g?[[-1,'Result · p. '+g.theorem[3]],...g.steps.map(([title,,number],i)=>[i+1,(i+1)+'. '+title+' · p. '+number])]:[])]
    .map(([key,title])=>`<option value="${key}" ${n===key?'selected':''}>${esc(title)}</option>`).join('');
}
function displayPins(){
  $('#pins').innerHTML=draft.refs.map(({id,n},i)=>{
    const {read,paper:p,pdf,name,label,page}=reference(id,n);
    return `<article class="pin">
      <div class="pinned-title"><h3>${link(read,p.title)}</h3><button type="button" data-remove="${i}" aria-label="Remove ${esc(p.title)}">Remove</button></div>
      ${guides[id]?`<select data-pin="${i}" aria-label="Passage from ${esc(p.title)}">${refOptions(id,n)}</select>`:''}
      <p class="source-note">${n?esc(label)+' · ':''}${link(pdf,name+' · PDF'+(page?' p. '+page:''))}</p>
    </article>`;
  }).join('');
  bridges();
}
function suggest(p,caption=''){
  return `<article>
    <div>${link(paperUrl(p),p.title)}
      <p>${esc(caption||(db.area[p.area].name+' · '+p.year+(guides[p.id]?' · Proof guide':'')))}</p>
    </div><button type="button" class="button compact" data-add="${esc(p.id)}" aria-label="Add ${esc(p.title)}" ${draft.refs.length>=maxRefs?'disabled':''}>Add</button>
  </article>`;
}
function selected(id){return draft.refs.some(r=>r.id===id);}
function bridges(){
  const box=$('#bridges');
  box.hidden=!draft.refs.length;
  if(box.hidden){box.replaceChildren();return}
  const start=db.byId.get(draft.refs[0].id);
  const other=draft.refs[1]&&db.byId.get(draft.refs[1].id);
  let line='';
  if(other){
    const shared=start.topics.filter(t=>other.topics.includes(t));
    const path='../#connect?from='+slug(start.id)+'&to='+slug(other.id);
    line=`<p>${shared.length?'The first two papers share '+esc(shared.join(' and '))+'.':'The first two papers have no topic label in common.'} ${link(path,'Trace a path')}</p>`;
  }
  const near=related(start).filter(({paper})=>!selected(paper.id)).slice(0,2);
  if(!near.length&&!line){box.hidden=true;box.replaceChildren();return}
  box.innerHTML=`<h3>Connections from your first paper</h3>${line}
    <p class="fine">Topic matches suggest what to read next. Check the sources for a citation or a proof dependency.</p>
    <div class="choices">${near.map(({paper,via})=>suggest(paper,'Shared topic · '+via.join(' · '))).join('')}</div>`;
}
function results(){
  const kind=$('#scope').value,q=$('#search').value.trim();
  let items=db.papers.filter(p=>!selected(p.id)&&(kind==='all'||(kind==='saved'?inBook(p):guides[p.id])));
  if(q)items=hits(q,items);
  else if(kind==='all')items.sort((a,b)=>Number(Boolean(guides[b.id]))-Number(Boolean(guides[a.id])));
  const total=items.length;
  page=Math.max(0,Math.min(page,Math.ceil(total/groupSize)-1));
  const first=groupSize*page;
  const count=total?`${first+1}–${Math.min(first+groupSize,total)} of ${plural(total)}`:kind==='saved'&&!q?'No more saved papers in this browser.':'No matches. Try a shorter phrase or another filter.';
  $('#counts').textContent=draft.refs.length===maxRefs?'Eight papers selected. Remove one to add another.':count;
  $('#choices').innerHTML=items.slice(first,first+groupSize).map(p=>suggest(p)).join('');
  $('#pages').innerHTML=total>groupSize?`<button type="button" data-next="-1" ${page?'':'disabled'}>Previous</button><button type="button" data-next="1" ${first+groupSize<total?'':'disabled'}>Next papers</button>`:'';
}
function rerender(){
  displayPins();results();updatePreview();
}
function replace(next,fromFile=false,focus=true){
  draft=next;
  initial='';
  saved=fromFile?current():'';
  for(const key of fields)$('#'+key).value=draft[key];
  $('#scope').value='all';$('#search').value='';page=0;
  rerender();
  if(focus)$('#question').focus();
}
function ask(next,description,fromFile=false){
  if(!anyValue(draft)){replace(next,fromFile);return}
  pending={next,fromFile};
  $('#confirm-body').textContent=description+' This replaces the current brief in this tab. To keep it, go back and save a copy first.';
  $('#confirm').showModal();
}
async function restore(e){
  const [file]=e.target.files;
  e.target.value='';
  if(!file)return;
  try{
    if(file.size>maxBytes)throw Error('Over size');
    const text=await file.text();
    const parsed=parseBrief(text,choices);
    ask(parsed,'Open the saved brief?',true);
  }catch(error){
    notify(error.message==='Edition mismatch'?'A source or proof step has changed. Your draft is untouched. Check the saved references.':'Choose a Math Brain brief in JSON format up to 128 KB. Your draft is unchanged.');
  }
}
function changePassage(el){
  const i=Number(el.dataset.pin);
  draft.refs[i]=pin(draft.refs[i].id,Number(el.value));
  displayPins();updatePreview();
  $('select[data-pin="'+i+'"]').focus({preventScroll:true});
}
function changePins(b){
  if(b.hasAttribute('data-add')){
    const id=b.dataset.add;
    if(!db.byId.has(id)||selected(id)||draft.refs.length>=maxRefs)return;
    draft.refs.push(pin(id));
    rerender();
    const i=draft.refs.length-1;
    const target=$('select[data-pin="'+i+'"]')||$('.pin:last-child a');
    target.focus();
    notify('Added to the brief. '+(guides[id]?'Choose a step to include its PDF page.':plural(i+1)+' selected.'));
  }else if(b.hasAttribute('data-remove')){
    const idx=Number(b.dataset.remove);
    draft.refs.splice(idx,1);
    rerender();
    ($('[data-remove="'+Math.min(idx,draft.refs.length-1)+'"]')||$('#search')).focus();
    notify('Paper removed from this brief.');
  }else if(b.hasAttribute('data-next')){
    const dir=b.dataset.next;
    page+=Number(dir);results();
    ($('[data-next="'+dir+'"]:not(:disabled)')||$('#pages button:not(:disabled)')||$('#search')).focus({preventScroll:true});
  }
}
function saveFile(isJSON){
  try{
    if(isJSON){
      const text=JSON.stringify(draft,null,2)+'\n';
      parseBrief(text,choices);
      download('math-brain-brief.json',text);
      saved=current();updatePreview();
      notify('JSON download requested. Check your downloads before leaving.');
    }else{
      download('math-brain-brief.md',outline(draft,choices,true),'text/markdown;charset=utf-8');
      notify('Markdown download requested.');
    }
  }catch{notify('Download unavailable. Use Copy to keep your text.')}
}
async function copyBrief(){
  const text=outline(draft,choices);
  try{await navigator.clipboard.writeText(text);notify('Brief copied.')}
  catch{
    $('#copy-value').value=text;
    $('#copy-text').showModal();
    $('#copy-value').select();
  }
}
function enable(){
  for(const k of fields){
    const el=$('#'+k);
    el.addEventListener(el.matches('select')?'change':'input',()=>{
      draft[k]=el.value;updatePreview();
    });
  }
  $('#search').addEventListener('input',()=>{page=0;results()});
  $('#scope').addEventListener('change',()=>{page=0;results()});
  $('#sources').addEventListener('click',e=>{
    const b=e.target.closest('button');if(b)changePins(b);
  });
  $('#pins').addEventListener('change',e=>{if(e.target.matches('select[data-pin]'))changePassage(e.target)});
  for(const el of $$('[data-sample]'))el.onclick=()=>ask(sample(el.dataset.sample),'Open the example “'+el.textContent+'”?');
  $('#restore').onclick=()=>$('#file').click();
  $('#file').onchange=restore;
  $('#clear').onclick=()=>ask(blank(),'Start over?');
  $('#confirm').oncancel=()=>{pending=null};
  $('#cancel').onclick=()=>{pending=null;$('#confirm').close()};
  $('#replace').onclick=()=>{
    const apply=pending;pending=null;$('#confirm').close();
    if(apply)replace(apply.next,apply.fromFile);
  };
  $('#save').onclick=()=>saveFile(true);
  $('#md').onclick=()=>saveFile(false);
  $('#copy').onclick=copyBrief;
  $('#close-copy').onclick=()=>{$('#copy-text').close()};
  $('#copy-text').addEventListener('close',()=>{$('#copy-value').value=''});
  $('#confirm').addEventListener('close',()=>{if(!$('#confirm').open)pending=null});
  $('#print').onclick=()=>window.print();
}
// No draft field is sent to the server, placed in a URL or written to site storage.
async function openDesk(){
  const response=await fetch('../catalog.json',{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('Catalogue unavailable');
  loadData(await response.json());
  const first=fromLink(location.hash);
  const next=blank();
  if(first)next.refs=[first];
  replace(next,false,false);
  if(first){initial=current();updatePreview()}
  if(location.hash==='#saved'){$('#scope').value='saved';results()}
  enable();
  $('#startup').hidden=true;
  $('#desk').hidden=false;
  if(location.hash==='#saved')$('#sources').scrollIntoView();
  if(first)notify('Paper added. Its reference is in the preview.');
  else if(location.hash.startsWith('#paper/'))notify('Unknown paper. Search for a title under Papers.');
  else if(['#sources','#test','#problem','#brief','#working-together'].includes(location.hash))$(location.hash)?.scrollIntoView();
}
await openDesk().catch(()=>{
  $('#startup').hidden=false;$('#desk').hidden=true;
  $('#startup').innerHTML='The editor could not open. Reload to try again or <a href="../library/">read the paper library</a>.';
});
