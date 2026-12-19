// Publication checks for editorial copy. Byline credits, author abstracts and
// the text of the original works are preserved separately.
import { leads } from './results.js';
import { guides } from './guides.js';
import { lessons } from './readings.js';
import { editions } from './read/editions.js';

const promotion=/\b(?:research (?:by|of)|the (?:research|work) of|papers by|published by|written by|authored by|work by|by (?:dr\.?\s*)?yitzchak|Yitzchak Shmalo[’']s)\b/i;
const inventory=/\b(?:proof audit(?:s|ing)?|audit of (?:the |our )?proofs?|(?:\d+|a dozen|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\s+(?:full[- ]colou?r\s+|new\s+|original\s+|illustrated\s+)?(?:figures|diagrams|illustrations|finite checks|verification scripts)|(?:this (?:repo(?:sitory)?|project)|the repo(?:sitory)?) (?:has|includes|contains|offers|features|provides))\b/i;
export function checkOpening(text,id) {
  const opening=String(text||'').replace(/\s+/g,' ').trim();
  if(!opening||promotion.test(opening)||inventory.test(opening))
    throw Error('Describe the problem or result in the opening of '+id);
}
export function checkIntroductions(papers) {
  for(const p of papers) {
    if(!p.abstractSource)checkOpening(p.abstract,p.id);
    if(guides[p.id]) {
      const row=leads[p.id];
      if(!row||row.length!==3)throw Error('Supply the result for '+p.id);
      checkOpening(row[1],p.id);
      checkOpening(row[2],p.id);
    }
    if(lessons[p.id])checkOpening(lessons[p.id].slice(0,3).join(' '),p.id);
  }
}
export function checkReader(papers,checks,previous=null) {
  const ids=new Set(papers.map(p=>p.id));
  if(ids.size!==papers.length||Object.keys(checks).some(key=>!ids.has(key)))throw Error('Review title identifiers');
  const digestSet=new Map();
  for(const p of papers) {
    if(!p.title?.trim()||!p.authors?.trim()||!p.year||!p.area||!p.topics?.length||!p.abstract?.trim())throw Error('Incomplete paper entry '+p.id);
    const list=editions(p,checks);
    if(list.length!==Object.keys(checks[p.id]).length||new Set(list.map(ed=>ed.id)).size!==list.length)
      throw Error('Edition count or key mismatch for '+p.id);
    for(const e of list) {
      const other=digestSet.get(e.digest);
      if(other&&other!==p.id)throw Error('An identical file belongs to two titles. Check '+other+' and '+p.id);
      digestSet.set(e.digest,p.id);
    }
  }
  for(const [id,sources] of Object.entries(previous||{})) {
    for(const [ed,stamp] of Object.entries(sources)) {
      const revision=ed==='github'&&!checks[id]?.github&&checks[id]?.['github-2']&&papers.find(p=>p.id===id)?.preprintEdition===2;
      if(!revision&&JSON.stringify(stamp)!==JSON.stringify(checks[id]?.[ed]))
        throw Error('Preserve the existing edition and assign a new key for '+id+' / '+ed);
    }
  }
  return digestSet.size;
}
