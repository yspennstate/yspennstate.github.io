import { esc, paperHref, recordURL, home } from './core.js';
import { lessons } from './readings.js';
import { illustration } from './diagrams.js';

export const firstRead=id=>Object.hasOwn(lessons,id)?lessons[id]:null;
export function firstReading(p,print=false,shown=false){
  const unit=firstRead(p.id);
  if(!unit)return '';
  const [question,setting,reason,image,challenge,solution,caution]=unit;
  const source=p.abstractSource?'Based on the author abstract':'Based on the linked paper';
  const link=new URL(recordURL(p),home).href;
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
    <p class="lesson-credit">${source}. The example was written for the atlas. <a href="${esc(link)}">Check the original source ↗</a></p>
  </section>`;
}
