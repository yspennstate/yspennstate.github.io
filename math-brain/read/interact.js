import {esc,db} from '../core.js';
import {anchor} from './editions.js';
import {resultExamples} from './results.js';
import {demo} from './demo.js';

const byKey=new Map(resultExamples.map(r=>[r.key,r]));
const values=new Map();
export const notesFor=s=>resultExamples.filter(r=>r.paper===s.p.id&&s.ed.id===r.edition);
export const selectedNote=s=>notesFor(s).find(r=>r.item===s.item&&r.page===s.page);
export const noteLink=(r,scroll=false)=>anchor({id:r.paper},{primary:true,id:r.edition},r.page,r.item,scroll);

function pick(r,s,text,detail){
  return `<a class="list-link example-link" href="${esc(noteLink(r,s.scroll))}" data-jump data-note>
    <strong>${esc(text)}<b>p. ${r.page}</b></strong><span>${esc(detail)}</span></a>`;
}

export function noteList(s,pageOnly=false){
  const list=notesFor(s).filter(r=>!pageOnly||r.page===s.page&&r.item!==s.item);
  if(!list.length)return '';
  return `<section class="note-links"><h3>${pageOnly?'Try an example on this page':'Interactive examples'}</h3>
    ${list.map(r=>pick(r,s,r.title,r.label)).join('')}</section>`;
}

function relatedNotes(s,r){
  return `<section class="note-links"><h3>Follow the mathematics</h3>
    ${r.related.map(([key,title])=>{
      const next=byKey.get(key);
      const hint=r.paper===next.paper?next.label:next.label+' · '+db.byId.get(next.paper).title;
      return pick(next,s,title,hint);
    }).join('')}</section>`;
}

export function miniLab(r){
  const [name,min,max,step,initial]=r.slider;
  const v=values.get(r.key)??initial;
  const {svg,result}=demo(r.key,v);
  const id='value-'+r.key;
  return `<div class="mini" data-mini="${r.key}">
    <div class="mini-line"><label for="${id}">${esc(name)}</label><output for="${id}">${v}</output></div>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${v}" id="${id}">
    <div class="mini-draw">${svg}</div>
    <p class="mini-answer" aria-live="polite" aria-atomic="true">${esc(result)}</p>
    <button type="button" data-restart>Reset example</button>
  </div>`;
}

export function noteBody(r){
  return `<div class="math-note">
    <p class="kicker">${esc(r.label)} · Explained</p>
    <h3>${esc(r.title)}</h3>
    <p class="statement"><strong>${esc(r.statement)}</strong></p>
    <div class="formula" tabindex="0" role="group" aria-label="Formula">${r.math}</div>
    <details class="assumptions"><summary>Conditions and notation</summary><p>${esc(r.note)}</p></details>
    <h4>Work through an example</h4>
    <p>${esc(r.example)}</p>
    ${miniLab(r)}
    <details class="interpret"><summary>Why it works</summary><p>${esc(r.why)}</p></details>
  </div>`;
}

export function explain(s,r){
  return noteBody(r)+relatedNotes(s,r);
}

// Rebuilding a page after a zoom must not change the reader's chosen values.
// They live in memory for this tab and are never sent to a server.
export function wireLabs(root){
  const refresh=(target,reset)=>{
    const lab=target.closest('[data-mini]');
    const r=byKey.get(lab?.dataset.mini);
    if(!r)return;
    const slider=lab.querySelector('input');
    const [,lo,hi,step,defaultValue]=r.slider;
    const x=reset?defaultValue:Number(slider.value);
    if(!Number.isFinite(x))return;
    const v=Number(Math.max(lo,Math.min(hi,lo+step*Math.round((x-lo)/step))).toFixed(7));
    values.set(r.key,v);
    slider.value=String(v);
    const {svg,result}=demo(r.key,v);
    lab.querySelector('output').textContent=String(v);
    lab.querySelector('.mini-draw').innerHTML=svg;
    lab.querySelector('.mini-answer').textContent=result;
  };
  root.addEventListener('input',e=>{
    if(e.target.matches('[data-mini] input[type="range"]'))refresh(e.target,false);
  });
  root.addEventListener('click',e=>{
    if(e.target.closest('[data-restart]'))refresh(e.target,true);
  });
}
