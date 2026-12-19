// Greek letters, ordinary words and TeX can all describe the same symbol.
const notation = new Map(Object.entries({
  'α':'alpha','β':'beta','γ':'gamma','δ':'delta','ε':'epsilon','ϵ':'epsilon','ζ':'zeta','η':'eta','θ':'theta','ϑ':'theta','ι':'iota','κ':'kappa','λ':'lambda','μ':'mu','ν':'nu','ξ':'xi','ο':'omicron','π':'pi','ϖ':'pi','ρ':'rho','ϱ':'rho','σ':'sigma','ς':'sigma','τ':'tau','υ':'upsilon','φ':'phi','ϕ':'phi','χ':'chi','ψ':'psi','ω':'omega',
  '√':'sqrt','∑':'sum','∏':'prod','∫':'int','∂':'partial','∇':'nabla','ℓ':'ell','∞':'infty','≤':'leq','≥':'geq','≠':'neq','≡':'equiv','→':'to','↦':'mapsto','∈':'in','⊗':'otimes','∩':'cap','∪':'cup','⊂':'subset','⊆':'subseteq','∅':'emptyset','±':'pm','×':'times','∼':'sim','∣':'mid','⊥':'perp','∧':'wedge','∨':'vee'
}));
const synonyms = [
  ['rmt','random matrix theory','random matrices','random matrix'],
  ['gff','gaussian free field'],
  ['clt','central limit theorem','central limit theorems'],
  ['pde','partial differential equation','partial differential equations'],
  ['tasep','totally asymmetric simple exclusion process'],
  ['sde','stochastic differential equation','stochastic differential equations'],
  ['idla','internal diffusion limited aggregation'],
  ['dnn','deep neural network','deep neural networks'],
  ['cnn','convolutional neural network','convolutional neural networks'],
  ['vit','vision transformer','vision transformers'],
  ['relu','rectified linear unit'],
  ['fpt','fixed parameter tractable','fixed parameter tractability'],
  ['lln','law of large numbers'],
  ['gcd','greatest common divisor'],
  ['iid','i i d','independent identically distributed','independent and identically distributed'],
  ['psd','positive semidefinite','positive semi definite'],
  ['svd','singular value decomposition']
];

const greek=new Set([...notation].filter(([k])=>/\p{Script=Greek}/u.test(k)).map(([,v])=>v));
export const normalizeSearch=raw=>String(raw||'')
  .replace(/\\(?:mathrm|mathbb|mathit|text|operatorname|mathcal|mathbf|mathsf)\s*\{/g,' ')
  .replace(/\\var(phi|epsilon|rho|theta|sigma|pi)\b/g,'\\$1')
  .replace(/\\le\b/g,'\\leq').replace(/\\ge\b/g,'\\geq')
  .toLowerCase().normalize('NFKD')
  .replace(/[^\x00-\x7F]/gu,c=>notation.has(c)?' '+notation.get(c)+' ':c)
  .replace(/\p{M}/gu,'')
  .replace(/\binfinity\b/g,'infty').replace(/[’']/g,'')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();

export function prepareSearch(p,area){
  const fields={
    title:normalizeSearch(p.title),
    authors:normalizeSearch([p.authors,...(p.records||[]).map(r=>r.authors)].join(' ')),
    topics:normalizeSearch([area.name,...p.topics].join(' ')),
    identifiers:normalizeSearch([p.year,p.id,p.arxiv,p.venue,p.doi,...(p.records||[]).flatMap(r=>[r.id,r.doi,r.date,r.year])].join(' ')),
    abstracts:normalizeSearch(p.abstract)
  };
  const all=Object.values(fields).join(' | ');
  return {...fields,all};
}

function expanded(query){
  const result=new Set([query]);
  for(const group of synonyms){
    if(group.includes(query))for(const rule of group)result.add(rule);
    const abbr=group[0];
    if(!query.includes(' '+abbr+' ')&&!query.startsWith(abbr+' ')&&!query.endsWith(' '+abbr))continue;
    for(const alt of group.slice(1))result.add((' '+query+' ').replace(' '+abbr+' ',' '+alt+' ').trim());
  }
  return [...result];
}
function keyTerms(raw){
  const s=String(raw||'').trim().slice(0,350);
  const id=s.match(/^(?:(?:https?:\/\/)?(?:dx\.)?doi\.org\/|doi[: ]+)(10\.\d{4,9}\/[^\s?#]+)\b/i)
    ||s.match(/^(?:(?:https?:\/\/)?arxiv\.org\/(?:abs|pdf)\/|arxiv[: ]+)(\d{4}\.\d{4,5})(?:v\d+)?/i)
    ||s.match(/^(?:(?:https?:\/\/)?zenodo\.org\/records?\/|zenodo[: ]+)(\d{5,})/i)
    ||s.match(/^(10\.\d{4,9}\/[^\s?#]+)\b/i)
    ||s.match(/^(\d{4}\.\d{4,5})(?:v\d+)?$/i);
  const exact=s.match(/^(?:"|“)(.+)(?:"|”)$/);
  const word=normalizeSearch(id?.[1]||exact?.[1]||s);
  if(!word)return [];
  const variants=id||exact?[word]:expanded(word);
  return variants.map(phrase=>{
    const terms=phrase.split(' '),whole=Boolean(id||exact);
    return {phrase,terms,whole,identifier:Boolean(id)};
  });
}
const wordScore=(field,c)=>{
  if(!field)return 0;
  const exact=field===c.phrase;
  if(exact)return 10;
  const isWhole=c.whole||(c.terms.length===1&&(greek.has(c.phrase)||c.phrase.length<3));
  if((' '+field+' ').includes(' '+c.phrase+' '))return field.startsWith(c.phrase)?7:5;
  if(isWhole)return 0;
  if(!c.terms.some(t=>greek.has(t)||t.length<3)&&field.includes(c.phrase))return 3.5;
  return c.terms.every(t=>greek.has(t)||t.length<3?(' '+field+' ').includes(' '+t+' '):field.includes(t))?1:0;
};
export function searchPapers(query,papers,scope='all'){
  if(!['all','identifiers','topics','abstracts','title','authors'].includes(scope))scope='all';
  const clauses=keyTerms(query);
  if(!clauses.length)return String(query||'').trim()?[]:papers.slice();
  const jobs=[];
  for(const p of papers){
    const fields=p.fields;
    let score=0;
    for(const c of clauses){
      if(c.identifier&&scope==='all'){
        score=Math.max(score,20*wordScore(fields.identifiers,c));
        continue;
      }
      const match=wordScore(fields[scope]||'',c);
      if(!match)continue;
      if(scope==='all'){
        const title=wordScore(fields.title,c);
        score=Math.max(score,20*title+9*wordScore(fields.identifiers,c)+7*wordScore(fields.authors,c)+5*wordScore(fields.topics,c)+wordScore(fields.abstracts,c)+match);
      }else score=Math.max(score,match);
    }
    if(score>0)jobs.push([p,score]);
  }
  return jobs.sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
}

// Return a compact slice of the source. TeX is one token so an excerpt
// cannot cut a formula in half. No source text is treated as HTML here.
export function passage(query,p,split){
  if(!p.abstract||!p.fields.abstracts)return [];
  const clauses=keyTerms(query);
  let terms=[],best=0;
  for(const clause of clauses){
    const score=wordScore(p.fields.abstracts,clause);
    if(score>best){best=score;terms=clause.terms;}
  }
  if(!best)return [];
  const tokens=[];
  const match=word=>terms.some(t=>
    greek.has(t)||t.length<3?(' '+word+' ').includes(' '+t+' '):word.includes(t));
  let at=0;
  const take=(raw,math=false)=>{
    const key=normalizeSearch(raw);
    const hit=Boolean(key&&match(key));
    tokens.push({raw,math,hit,at,key});
    at+=raw.length;
  };
  for(const part of split(p.abstract)){
    if(part.tex){take(part.text,true);continue;}
    for(const token of part.text.matchAll(/[\p{L}\p{M}\p{N}’']+|[^\p{L}\p{M}\p{N}’']+/gu))take(token[0]);
  }
  let focus=-1,rank=-1;
  const phrase=terms.join(' ');
  for(let i=0;i<tokens.length;i++){
    if(!tokens[i].hit)continue;
    let line='';
    for(let j=i;j<tokens.length&&tokens[j].at<tokens[i].at+140;j++){
      if(tokens[j].key)line+=(line?' ':'')+tokens[j].key;
    }
    const score=(line.startsWith(phrase)?10:0)+terms.filter(t=>(' '+line+' ').includes(' '+t+' ')).length;
    if(score>rank){focus=i;rank=score;}
    if(rank>=10+terms.length)break;
  }
  if(focus<0)return [];
  let start=focus,end=focus+1;
  const left=Math.max(0,Math.min(tokens[focus].at-70,at-220));
  while(start>0&&tokens[start-1].at>=left)start--;
  while(start<focus&&!tokens[start].key)start++;
  while(end<tokens.length&&tokens[end].at<tokens[start].at+220)end++;
  const result=tokens.slice(start,end);
  if(start)result.unshift({raw:'… '});
  if(end<tokens.length)result.push({raw:' …'});
  return result;
}
export const searchTerms=q=>keyTerms(q).map(c=>c.phrase);
