import { esc, paperHref, recordURL, home, zenURL, pdfLink } from './core.js';
import { lessons } from './readings.js';
import { illustration } from './diagrams.js';

export const firstRead=id=>Object.hasOwn(lessons,id)?lessons[id]:null;
// PDF page numbers refer to the edition linked from the reader.
const pages={
  "toeplitz-moments": 1,
  "matrix-spencer": 1,
  "toeplitz-avg": 1,
  "lsv-redundancy": 1,
  "2607.06249": 1,
  "2608.07410": 1,
  "2608.19594": 1,
  "meso-spikes": 1,
  "hunt-model-comparison": 1,
  "2609.00389": 1,
  "2607.11010": 1,
  "adv-balance": 1,
  "adv-fragility": 1,
  "2606.02608": 1,
  "2608.14638": 1,
  "relu-stability": 1,
  "dissertation": 3,
  "z23329636": 1,
  "2303.08986": 11,
  "2210.08415": 5,
  "2310.03165": 6,
  "2503.01922": 47,
  "2607.07778": 6
};
export function readingEvidence(p){
  const page=Object.hasOwn(pages,p.id)?pages[p.id]:null;
  if(page){
    const source=new URL(pdfLink(p),home);
    source.hash='page='+page;
    return {href:source.href,credit:'Based on the linked paper',label:'Read the source · PDF p. '+page+' ↗'};
  }
  if(p.abstractSource?.record){
    return {href:zenURL({id:p.abstractSource.record}),credit:'Based on the author abstract',label:'Read the abstract ↗'};
  }
  return {href:new URL(recordURL(p),home).href,credit:'Based on the linked paper',label:'Check the original source ↗'};
}

export function firstReading(p,print=false,shown=false){
  const unit=firstRead(p.id);
  if(!unit)return '';
  const [question,setting,reason,image,challenge,solution,caution]=unit;
  const {href:link,credit:source,label}=readingEvidence(p);
  const other=print?'/math-brain/'+paperHref(p)+'?worked=1':'#examples';
  const example=`<div class="work-through"><p>${esc(solution)}</p></div>`;
  return `<section class="first-reading" aria-label="Illustrated reading">
    <div class="reading-heading"><span>Illustrated reading</span>${print?'':`<a href="#examples/${esc(p.id)}">Open this question</a>`}<a href="${esc(other)}">${print?'Open the interactive edition':'Browse more examples'} →</a></div>
    <h2>${esc(question)}</h2>
    <div class="study-columns">
      <div class="study-argument"><h3>Where to start</h3><p>${esc(setting)}</p>
      <h3>What to follow</h3><p>${esc(reason)}</p></div>
      <figure>${illustration(image)}<figcaption>${esc(image[3])}</figcaption></figure>
    </div>
    <div class="try-it"><h3>Try a small case</h3><p>${esc(challenge)}</p>
      ${print?example:`<details class="worked"${shown?' open':''}><summary><span>Show the answer</span><span>Hide the answer</span></summary>${example}</details>`}
    </div>
    <p class="qualification"><strong>Scope</strong> ${esc(caution)}</p>
    <p class="lesson-credit">${source}. The example was written for the atlas. <a href="${esc(link)}">${esc(label)}</a></p>
  </section>`;
}
