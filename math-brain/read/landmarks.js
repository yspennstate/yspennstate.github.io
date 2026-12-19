// Reading aids are derived in this tab from the selected edition.
// A typographic match is a navigation suggestion. It is never a verification of a result.

const names = ['Theorem','Lemma','Definition','Proposition','Corollary','Conjecture',
  'Example','Exercise','Question','Problem','Assumption','Observation','Claim',
  'Remark','Algorithm','Fact','Property','Notation','Hypothesis','Postulate','Axiom'];
const numbered = new RegExp('^('+names.join('|')+')\\s*'+
  '((?:[A-Z](?:\\.\\d+)*|\\d+[a-z]?(?:\\.\\d+[a-z]?)*)(?:[′\\u0027*])?)(?=$|[\\s.():\\[—–-])'+
  '(\\.|:)?\\s*(.*)$','i');
const proof = /^Proof(?:\s+(?:of|for)\s+(?:the\s+)?(Theorem|Lemma|Proposition|Corollary|Claim|Conjecture|Fact|Property)\s*([A-Z](?:\.\d+)*|\d+[a-z]?(?:\.\d+[a-z]?)*))?\s*(?:[.:]|$|\s*[(\[])/i;
const titleCase = v=>v.charAt(0).toUpperCase()+v.slice(1).toLowerCase();
export const normal = (s='')=>String(s).normalize('NFKC').replace(/[\u200b-\u200f\u00ad\ufeff]/g,'')
  .replace(/\s+/g,' ').trim();
const keyFor = t=>normal(t).toLowerCase().replace(/[’′']/g,'-prime').replace(/\*/g,'-star').replace(/[^a-z0-9.]+/g,'-').replace(/^-+|-+$/g,'');
const kindOf = label=>label==='Proof'?'proof':['Example','Exercise','Algorithm'].includes(label)?'example':
  ['Definition','Notation','Assumption','Hypothesis','Axiom','Postulate'].includes(label)?'definition':
  ['Problem','Question','Conjecture'].includes(label)?'question':
  label==='Remark'?'remark':'result';

export function heading(raw) {
  const str=normal(raw).slice(0,460);
  if (!str || /[.…]\s*[.…]\s*[.…].*\d+$/.test(str)) return null;
  const pr=str.match(proof);
  if(pr) {
    const ref=pr[1]?titleCase(pr[1])+' '+pr[2]:'';
    return {name:'Proof',num:'',label:ref?'Proof of '+ref:'Proof',ref,kind:'proof',head:pr[0].trim()};
  }
  const parts=str.match(numbered);
  if(!parts)return null;
  const [,topic,num,punctuation,rest]=parts;
  const name=titleCase(topic);
  if(!/^[A-Z]/.test(topic)||!/^\d|^[A-Z]/.test(num))return null;
  if(!punctuation&&/^\((?:with|in|as|of|or|at|and|which|where|from|see|by|applied|for|to|used|taking|is|stated|under|when|above|below)\b/.test(rest))return null;
  if(!punctuation&&/^\((?:[a-z]|[ivx]{2,6}|[0-9]{1,5})\)(?:\s+[a-z]|[,.;]|$)/.test(rest))return null;
  if(/^\d+$/i.test(rest)&&!punctuation)return null;
  if(rest&& !punctuation && !/^[([“‘A-Z0-9]/.test(rest))return null;
  if(!punctuation&&/^(?:And|Also|See|Is|Of|In|For|From|Follows|Here|We use|As in|Implies|Gives|Above|Below|Applied|Proves|Shows|Yields)\b/i.test(rest))return null;
  if(/^[,;=]/.test(rest))return null;
  const label=name+' '+num;
  return {name,num,label,ref:'',kind:kindOf(name),head:topic+' '+num+(punctuation||'')};
}

export function linesOnPage(items) {
  const lines=[];
  let current=null,chars=0;
  const emit=()=>{
    if(!current)return;
    const {x,baseline,right,h,text}=current,s=normal(text);
    if(s&&s.length<3200)lines.push({x,baseline,w:Math.max(right-x,h),h,text:s});
    current=null;
  };
  for(const item of items) {
    if(chars>550000||lines.length>25000)break;
    if(typeof item?.str!=='string'||!item.transform)continue;
    const [a,b,c,d,x,y]=item.transform;
    const h=Math.hypot(c,d)||Math.hypot(a,b)||Number(item.height);
    if(!(h>0&&h<500)||!Number.isFinite(x+y+h)||Math.abs(b)>Math.abs(a)*.25)continue;
    const w=Math.max(0,Number(item.width)||0);
    const s=item.str,empty=!s.trim();
    chars+=s.length;
    if(current) {
      const gap=x-current.right,limit=Math.max(current.h,h);
      if(!empty&&(Math.abs(y-current.baseline)>limit*.47||gap>limit*3.2||x<current.x-limit*.4))emit();
    }
    if(!current&&!empty)current={x,baseline:y,right:x,h,text:''};
    if(current) {
      if(x-current.right>Math.max(current.h,h)*.16&&!/\s$/.test(current.text))current.text+=' ';
      current.text+=s;
      current.right=Math.max(current.right,x+w);
    }
    if(item.hasEOL)emit();
  }
  emit();
  return lines;
}

// Items in running text can look like headings. Keep the visible label and its context.
export function describePage(items,page) {
  const original=linesOnPage(items),markers=[],counters=new Map();
  const lines=original.map(({text})=>text);
  for(const [i,line] of original.entries()) {
    const m=heading(line.text);
    if(!m)continue;
    const base=keyFor(m.label),n=(counters.get(base)||0)+1;
    counters.set(base,n);
    const id=base+(n>1?'-'+n:'');
    const snippet=(line.text.length>m.label.length+5?line.text:
      (line.text+' '+(lines[i+1]||''))).slice(0,180);
    const {x,baseline,h,w}=line;
    markers.push({...m,id,page,i,snippet,x,baseline,h,w});
    if(markers.length>=180)break;
  }
  return {page,markers,lines};
}

export function labelBox(m,viewport) {
  if(!viewport||!m)return null;
  const width=Math.min(m.w+3,m.h*Math.max(3.5,Math.min(23,m.head.length*.65+1.4)));
  const bounds=[m.x-2,m.baseline-.25*m.h,m.x+width,m.baseline+m.h*.94];
  const point=(x,y)=>{
    const [a,b,c,d,e,f]=viewport.transform;
    return [a*x+c*y+e,b*x+d*y+f];
  };
  const [x1,y1,x2,y2]=viewport.transform?
    [...point(bounds[0],bounds[1]),...point(bounds[2],bounds[3])]:viewport.convertToViewportRectangle(bounds);
  const clip=v=>Math.min(100,Math.max(0,v));
  const x=clip(100*Math.min(x1,x2)/viewport.width),y=clip(100*Math.min(y1,y2)/viewport.height);
  const w=clip(100*Math.max(x1,x2)/viewport.width)-x,h=clip(100*Math.max(y1,y2)/viewport.height)-y;
  if(!(w>0&&h>0))return null;
  return {x,y,w,h};
}

export const sortPages=pages=>[...pages.values()].sort((a,b)=>a.page-b.page);
export function nearby(m,markers) {
  if(!m)return [];
  const exact=markers.filter(n=>(n.ref&&n.ref===m.label)||(m.ref&&m.ref===n.label));
  const after=n=>n.page>m.page||n.page===m.page&&n.i>m.i;
  const examples=markers.filter(n=>n.kind==='example'&&!(n.page===m.page&&n.id===m.id));
  const rank=n=>Math.abs(n.page-m.page)*10000+Math.abs(n.i-m.i)+(after(n)?0:40);
  const closest=examples.slice().sort((a,b)=>rank(a)-rank(b)).slice(0,2);
  return [...exact.slice(0,2).map(n=>[n,'Matching label']),...closest.map(n=>[n,'Nearby in the paper'])];
}

export const folded=s=>normal(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[‐‑–—−]/g,'-');
export function matches(pages,value,limit=80) {
  const q=folded(value).slice(0,128),hits=[];
  if(!q)return hits;
  for(const {page,lines} of sortPages(pages)){
    for(let i=0;i<lines.length;i++){
      const line=lines[i],tail=lines[i+1]||'';
      const x=folded(line);
      let at=x.indexOf(q),shown=line;
      if(at===-1&&tail&&q.length>2){
        const combined=x.endsWith('-')?x.slice(0,-1)+folded(tail):x+' '+folded(tail);
        const p=combined.indexOf(q);
        if(p>=0&&p<x.length){at=p;shown=line+' '+tail}
      }
      if(at<0)continue;
      const j=Math.max(0,at-50),end=Math.min(shown.length,at+q.length+82);
      hits.push({page,i,line:(j?'…':'')+shown.slice(j,end)+(end<shown.length?'…':'')});
      if(hits.length>=limit)return hits;
    }
  }
  return hits;
}
