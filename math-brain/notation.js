// Only delimited mathematics is typeset. Plain text stays escaped and searchable.
import { esc } from './core.js';

export function mathParts(value){
  const text=String(value||''),out=[];
  const pattern=/(?<!\\)(\$\$)([\s\S]+?)(?<!\\)\$\$|(?<!\\)(\$)([^\n$]+?)(?<!\\)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  let pos=0;
  for(const m of text.matchAll(pattern)){
    if(m.index>pos)out.push({text:text.slice(pos,m.index)});
    const tex=(m[2]??m[4]??m[5]??m[6]).trim();
    const display=Boolean(m[2]||m[6]);
    out.push({text:m[0],tex,display,key:(display?'d':'i')+tex});
    pos=m.index+m[0].length;
  }
  if(pos<text.length)out.push({text:text.slice(pos)});
  return out;
}

const projectPattern=/https:\/\/github\.com\/yspennstate\/[a-zA-Z0-9_-](?:[a-zA-Z0-9_.-]*[a-zA-Z0-9_-])?(?:\/tree\/[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*)?(?=$|[\s)\],;:]|\.(?:\s|$))/g;
export function projectLinks(text){
  return [...new Set(Array.from(String(text||'').matchAll(projectPattern),m=>m[0]))];
}

function plain(text){
  const re=projectPattern;
  let at=0,s='';
  for(const m of text.matchAll(re)){
    const href=esc(m[0]);
    s+=esc(text.slice(at,m.index))+`<a href="${href}" rel="noopener noreferrer">${href}</a>`;
    at=m.index+m[0].length;
  }
  return s+esc(text.slice(at));
}

export function typeset(text,table){
  return mathParts(text).map(part=>{
    if(!part.tex)return plain(part.text);
    const m=table?.get(part.key);
    if(!m)return esc(part.text);
    return `<span class="formula${part.display?' display-math':''}" title="${esc(part.tex)}">${m}</span>`;
  }).join('');
}
