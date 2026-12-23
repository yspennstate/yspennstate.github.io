import { db, home, paperHref, pdfLink, recordURL, editionText } from '../core.js';
import { guides, guideEdition } from '../guides.js';

export const limits = { question:2400, assume:3200, prior:4800, check:3200 };
export const prompts = {
  step:'Which hypothesis does this step use? Try dropping it and describe the first failure.',
  proof:'What would count as a complete argument? State the smallest lemma you still need.',
  counter:'What is the smallest candidate you can test? Check every hypothesis before accepting it.',
  extend:'Change one assumption at a time. Identify what still follows and where the proof first needs a new idea.',
  model:'Pick one set of values. Work out the result by hand, then try a boundary case.',
  read:'Find a result that almost applies. Compare its hypotheses line by line with yours.'
};
export const examples={
  cap:{
    goal:'step',status:'example',source:['2607.07778',3],
    question:'How can a coefficient grow while the peak of a hinge on the sphere gets smaller?',
    assume:'Use a unit normal u in dimension at least three. On the unit sphere consider α max(0, ⟨u,x⟩ − t) with α > 0 and 0 < t < 1.',
    prior:'At (t, α) = (0.6, 5) the peak is 2 and the tangential jump is 4. At (0.96, 25) the peak is 1 and the jump is 7.',
    check:'Project u onto the tangent space at ⟨u,x⟩ = t. Recover the factor √(1 − t²). Explain why the jump controls a different quantity from the peak.'
  },
  cycle:{
    goal:'extend',status:'open',source:['z23329729',4],
    question:'Does the expected delay for choosing the right copy survive a change in the transition probabilities?',
    assume:'Start at a different position from the target on a cycle of eight positions, each with three copies. On arrival, sample the copy independently and uniformly.',
    prior:'With equal chances of moving left and right, the expected delay after first reaching the target position is two failed visits times eight steps, or 16 steps.',
    check:'Keep the independent copy choice. Bias the direction to the right with probability 3/4 at every position. Which part of the return-time calculation uses symmetry?'
  },
  storage:{
    goal:'model',status:'example',source:['2303.08986',4],
    question:'For a 120 × 80 layer, which integer ranks reduce the number of stored entries?',
    assume:'Store two dense factors, with shapes 120 × r and r × 80. Count scalar entries only. Take r to be a positive integer.',
    prior:'The original layer has 9,600 entries. The two factors store 200r entries. At r = 48 the two counts match.',
    check:'Compare ranks 47 and 49, then solve the strict inequality for general dimensions. What extra information would you need to judge prediction quality?'
  }
};
export const maxRefs=8, maxBytes=128*1024;
export function blank(){
  return {format:'mathbrain/research-brief/1',goal:'step',status:'open',question:'',assume:'',prior:'',check:'',refs:[]};
}
export function sample(name){
  const {source,...rest}=examples[name];
  return {...blank(),...rest,refs:[pin(...source)]};
}
function check(value){ if(!value)throw Error('Invalid brief'); }
export function anyValue(d){
  return Boolean(d.refs.length||d.goal!=='step'||d.status!=='open'||Object.keys(limits).some(k=>d[k]));
}
// -1 points to the result. 0 points to a paper. Positive indices point to proof steps.
export function reference(id,n=0) {
  const paper=db.byId.get(id),g=guides[id];
  check(paper&&Number.isInteger(n)&&(n===0||g&&(n===-1||n>=1&&n<=g.steps.length)));
  const result=n===-1,step=n>0?g.steps[n-1]:null;
  const edition=n===0?paper:guideEdition(paper);
  const rec=edition.records?.[0];
  const name=edition.pdf?(paper.arxiv?'arXiv '+paper.arxiv+' · site PDF':'Academic site PDF')
    :rec&&!edition.preprint?['Zenodo '+rec.id,editionText(rec)].filter(Boolean).join(' · '):paper.preprintEdition===2?'Second edition · GitHub':'GitHub preprint';
  const read=home+paperHref(paper)+(result?'?result=1':step?'?step='+n:'');
  const source=new URL(recordURL(edition),home).href;
  const page=result?g.theorem[3]:step?step[2]:null;
  const label=result?g.theorem[0]:step?'Step '+n+' · '+step[0]+' · '+step[3]:'Whole paper';
  const pdf=new URL(pdfLink(edition),home).href+(page?'#page='+page:'');
  return {id,n,paper,read,source,pdf,label,page,name};
}
export function pin(id,n=0){
  const {pdf,label,name}=reference(id,n);
  return {id,n,pdf,label,name};
}
export function fromLink(hash) {
  const part=hash.split('?');
  if(!part[0].startsWith('#paper/')||part.length>2)return;
  const id=part[0].slice(7);
  if(!db.byId.has(id))return;
  const query=new URLSearchParams(part[1]||'');
  const n=query.get('result')==='1'?-1:Number(query.get('step')||0);
  try { return pin(id,n); }catch{ return pin(id); }
}
export function parseBrief(text,choices){
  check(typeof text==='string'&&text.length<=maxBytes);
  const data=JSON.parse(text);
  const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
  check(exact(data,Object.keys(blank()))&&data.format===blank().format);
  for(const k of ['goal','status'])check(typeof data[k]==='string'&&Object.hasOwn(choices[k],data[k]));
  for(const [k,count] of Object.entries(limits)){
    check(typeof data[k]==='string'&&data[k].length<=count&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(data[k]));
    data[k]=data[k].replace(/\r\n?/g,'\n');
  }
  check(Array.isArray(data.refs)&&data.refs.length<=maxRefs&&new Set(data.refs.map(v=>v.id)).size===data.refs.length);
  data.refs=data.refs.map(r=>{
    check(exact(r,['id','n','pdf','label','name'])&&typeof r.id==='string'&&Number.isInteger(r.n));
    let current;
    try{current=pin(r.id,r.n)}catch{throw Error('Edition mismatch')}
    if(Object.keys(current).some(k=>r[k]!==current[k]))throw Error('Edition mismatch');
    return current;
  });
  return data;
}

export const sections=[
 ['question','Question'],
 ['assume','Setting and hypotheses'],
 ['prior','Evidence and attempts'],
 ['check','Next check']
];
export function outline(draft,choices,markdown=false){
  const lines=[(markdown?'# ':'')+'Research brief','',choices.goal[draft.goal]+' · '+choices.status[draft.status],''];
  const subsection=(title)=>lines.push((markdown?'## ':'')+title,'');
  // Markdown uses literal indented blocks so pasted links and HTML remain text.
  function literal(value){
    const str=value.trim();
    lines.push(markdown?str.split('\n').map(line=>'    '+line).join('\n'):str,'');
  }
  for(const [key,heading] of sections)if(draft[key].trim()){
    subsection(heading);
    literal(draft[key]);
  }
  if(draft.refs.length){
    subsection('Selected papers');
    for(const [index,item] of draft.refs.entries()){
      const {paper:p,read,pdf,page,label,name}=reference(item.id,item.n);
      literal((index+1)+'. '+p.title+'\n'+p.authors+' · '+p.year+'\n'+label+'\n'+name+(page?' · PDF p. '+page:''));
      if(markdown)lines.push('[Read in Math Brain](<'+read+'>) · [Open source PDF](<'+pdf+'>)','');
      else lines.push(read,pdf,'');
    }
  }
  lines.push('Prepared with the Math Brain research desk. Evidence labels are the reader’s assessment.','');
  return lines.join('\n');
}
