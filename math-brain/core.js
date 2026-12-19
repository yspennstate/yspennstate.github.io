// Shared catalogue and small, local-only UI utilities.
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const esc = str => String(str ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
export const slug = s => encodeURIComponent(s).replaceAll("'", '%27');
export const fold = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const plural = (n, w = 'paper') => `${n.toLocaleString('en')} ${w}${n === 1 ? '' : 's'}`;
export const home = 'https://yspennstate.github.io/math-brain/';
const icons = {
  search:'<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  minus:'<path d="M5 12h14"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  full:'<path d="M9 4H4v5m0 6v5h5m6 0h5v-5m0-6V4h-5"/>',
  exit:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
  fit:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3.5v-.2"/>',
  book:'<path d="M12 6q-5-3-10-1v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8M8 16h6"/>',
  save:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5q0-2-2-2H5Q3 3 3 5v8q0 2 2 2"/>',
  download:'<path d="M12 3v12m5-5-5 5-5-5M4 16v4h16v-4"/>',
  link:'<path d="m9 15 6-6m-5 0 4-4a4.24 4.24 0 0 1 6 6l-4 4m-2 0-4 4a4.24 4.24 0 0 1-6-6l4-4"/>',
  network:'<path d="m8 6 9 3M5.5 8l3.8 9m3.8.8 4.9-5.5"/><circle cx="5" cy="5" r="3"/><circle cx="19" cy="10" r="3"/><circle cx="11" cy="19" r="3"/>',
  path:'<circle cx="5.5" cy="6" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M8 6h9a3 3 0 1 1 0 6H7a3 3 0 1 0 0 6h9"/>',
  note:'<path d="M5 3h14v18H5zM3 7h4m-4 5h4m-4 5h4m3-9h6m-6 4h5"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  filter:'<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.4M4 12h.4M4 18h.4"/>',
  sliders:'<path d="M6 3v9m0 5v4M18 3v4m0 5v9"/><circle cx="6" cy="14.5" r="2.5"/><circle cx="18" cy="9.5" r="2.5"/>',
  reset:'<path d="M3 4v6h6M3.5 9a9 9 0 1 1 1 8"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
export const icon = (id,w=18) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]||''}</svg>`;
export const iconBtn = (act,label,name,extra='') => `<button type="button" data-act="${act}" class="icon" title="${esc(label)}" aria-label="${esc(label)}" ${extra}>${icon(name,19)}</button>`;
export const subjectDot = c => `<span class="dot" style="--dot:${c}" aria-hidden="true"></span>`;
export const ext = (url,label,cl='') => `<a class="${cl}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

export const db = { papers:[], byId:new Map(), areas:[], area:{}, topics:{}, members:new Map(), n:0 };
export function loadData(catalog) {
  db.areas=catalog.areas;
  db.topics=catalog.topics;
  db.papers=catalog.papers;
  for (const a of db.areas) db.area[a.id]={...a,papers:[]};
  for (const p of db.papers) {
    db.byId.set(p.id,p);
    db.area[p.area].papers.push(p);
    for (const topic of p.topics) {
      if(!db.members.has(topic)) db.members.set(topic,[]);
      db.members.get(topic).push(p);
    }
    p.searchTitle=fold(p.title);
    p.search=fold([p.title,p.authors,p.year,p.id,p.arxiv,p.venue,p.doi,db.area[p.area].name,
      ...p.topics,...(p.records||[]).flatMap(r=>[r.id,r.doi,r.date]),p.abstract].join(' '));
    db.n+=(p.records||[]).length;
  }
}
export const paperHref = p => '#paper/'+slug(p.id);
export const topicHref = t => '#topic/'+slug(t);
export const areaHref = aid => '#papers?area='+slug(aid);
export const zenURL = r => 'https://zenodo.org/records/'+r.id;
export const pdfURL = (r,f) => zenURL(r)+'/files/'+slug(f.name);
export const repoLink = (repo,commit,path) => 'https://github.com/yspennstate/'+slug(repo)+'/blob/'+slug(commit)+'/'+path.split('/').map(slug).join('/');
export const recordURL = p => p.records?.length ? zenURL(p.records[0]) : p.preprint || p.pdf;
export function pdfLink(p) {
  if(p.pdf)return p.pdf;
  const r=p.records?.[0];
  if(r){
    const file=r.files.find(f=>!/supplement/i.test(f.name))||r.files[0];
    if(file) return pdfURL(r,file);
  }
  return p.preprint?.replace('github.com/','raw.githubusercontent.com/').replace('/blob/','/');
}
export function hits(query,papers=db.papers) {
  const q=fold(query);
  if(!q) return papers.slice();
  const parts=q.split(' ');
  return papers.filter(p=>parts.every(t=>p.search.includes(t)))
    .map(p=>[p,Number(p.searchTitle.startsWith(q))*20+Number(p.searchTitle.includes(q))*10+
      parts.reduce((n,t)=>n+Number(p.searchTitle.includes(t)),0)])
    .sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
}
export function related(p) {
  const found=new Map();
  for(const t of p.topics) for(const other of db.members.get(t)) {
    if(other===p)continue;
    if(!found.has(other)) found.set(other,{paper:other,via:[],score:0});
    const entry=found.get(other);
    entry.via.push(t);
    entry.score+=1/Math.sqrt(db.members.get(t).length);
  }
  return [...found.values()].sort((a,b)=>b.score-a.score);
}
export function areaLink(aid) {
  const a=db.area[aid];
  return `<a class="area-link" href="${areaHref(aid)}">${subjectDot(a.color)}${esc(a.name)}</a>`;
}
export const chip = t => `<a href="${topicHref(t)}" class="chip">${esc(t)}</a>`;
export const paperLine = p => `<a href="${paperHref(p)}" class="paper-line">${subjectDot(db.area[p.area].color)}<span>${esc(p.title)}</span><time>${p.year}</time></a>`;
export const choose = (id,label,options,chosen) => `<label class="select"><span class="sr">${esc(label)}</span><select id="${id}">${options.map(([key,name])=>`<option value="${esc(key)}" ${key===chosen?'selected':''}>${esc(name)}</option>`).join('')}</select>${icon('down',16)}</label>`;
export const searchBox = (val='',id='search',label='Search papers, topics or authors',shortcut=true) => `<label class="search">${icon('search',21)}<input type="search" id="${id}" aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(val)}" autocomplete="off" spellcheck="false">${shortcut?'<kbd>/</kbd>':''}</label>`;
let notifyTimer;
export function notify(text){
  clearTimeout(notifyTimer);
  const el=$('#notice');
  el.textContent=text;
  el.classList.add('shown');
  notifyTimer=setTimeout(()=>el.classList.remove('shown'),3600);
}
export function modal(title,body) {
  const d=$('#dialog');
  d.innerHTML=`<div class="dialog-inner"><header><h2 id="dialog-title">${esc(title)}</h2>${iconBtn('dismiss','Close','close')}</header>${body}</div>`;
  if(!d.open) d.showModal();
  d.scrollTop=0;
  return d;
}
export async function copy(value) {
  try { await navigator.clipboard.writeText(value); notify('Copied to clipboard'); }
  catch {
    const d=modal('Copy this text','<textarea id="copytext" rows="5" aria-label="Text to copy" readonly></textarea>');
    const el=$('#copytext',d);
    el.value=value;
    el.select();
  }
}
export function download(name,content,type='application/json') {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  document.body.append(a);
  a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}

const STORE='mathbrain.notes.1';
let saved={};
try { const value=JSON.parse(localStorage.getItem(STORE));if(value&&typeof value==='object'&&!Array.isArray(value)) saved=value; } catch {}
export const entry = p => saved[p.id]||{};
export const inBook = p => Boolean(entry(p).bookmark||entry(p).text);
export function updateEntry(p,changes){
  const next={...entry(p),...changes,updated:new Date().toISOString()};
  if(!next.bookmark&&!next.text) delete saved[p.id];
  else saved[p.id]=next;
  try { localStorage.setItem(STORE,JSON.stringify(saved)); return true; }
  catch { notify('Storage unavailable. Export your notes before leaving.'); return false; }
}
export const saveButton = p => `<button class="button save" data-save="${esc(p.id)}" aria-pressed="${Boolean(entry(p).bookmark)}">${icon('save',17)}${entry(p).bookmark?'Saved':'Save'}</button>`;

export function editionText(r){
  const v=String(r.version||'').trim();
  if(!v)return '';
  return /^(\d+\.){0,3}\d+$/.test(v)?'v'+v:v;
}

export function abstractCredit(p){
  const info=p.abstractSource;
  if(!info)return '';
  const record=p.records?.find(r=>String(r.id)===String(info.record));
  if(!record)return '';
  const license=info.license==='cc-by-4.0'?'<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>':'';
  const identity=record.authors||p.authors;
  const id=record.id;
  return `<p class="abstract-credit"><span>Abstract by ${esc(identity)}</span> · <a href="${esc(zenURL(record))}">Zenodo ${esc(id)}</a>${license?' · '+license:''} · ${info.via==='datacite'?'DataCite metadata':'Public record'}. ${info.reformatted?'Typesetting adjusted for this page.':''}</p>`;
}
