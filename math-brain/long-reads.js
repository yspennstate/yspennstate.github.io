const entries=new Map([
  ["least-imbalance-random-digit-series",["","theorem-1-2","lemma-2-1","part-2-1","lemma-3-1","corollary-3-3","section-4","figure-2","theorem-4-1","proposition-4-2","corollary-4-3","proposition-5-1","part-5-1","proposition-6-1","part-6-1","corollary-6-3","section-7","part-7-1","open-problems","declaration-of-generative-ai-and-ai-assisted-technologies","notation","notation","notation","notation"]],
  ["hunt-model-comparison",["","section-2","section-3","section-4","section-5","references","notation"]],
  ["distinct-windows-prescribed-distances",["","theorem-2-1","part-2-1","part-2-2","theorem-3-1","corollary-3-2","section-a","part-a-1","lemma-a-1","lemma-b-1","figure-3","figure-4","figure-5","lemma-c-1","figure-6","corollary-c-2","lemma-d-1","part-d-1","part-d-2","section-e","part-e-2","part-e-3","part-e-4","section-f","part-f-2","part-f-3","part-f-4","part-f-4","data-and-software-availability","data-and-software-availability","references","notation","notation","notation","notation","notation"]],
  ["tracking-costs-distributional-chaos",["","section-2","theorem-3-1","part-3-1","theorem-4-1","part-4-1","proposition-4-2","theorem-5-1","theorem-5-2","theorem-6-1","theorem-7-1","corollary-7-2","section-8","lemma-a-1","part-a-1","section-b","part-b-1","part-b-2","part-b-3","lemma-c-1","part-c-1","section-d","section-e","part-e-1","section-f","part-f-1","proposition-f-1","section-g","part-g-1","section-h","section-i","section-j","part-j-1","open-problems","data-and-software-availability","declaration-of-generative-ai-and-ai-assisted-technologies","references","notation","notation","notation","notation","notation","notation"]]
]);
export const readPaths=[...entries.keys()].map(id=>'articles/'+id+'/');
export function longRead(id,page=0){
  const positions=entries.get(id);
  if(!positions)return '';
  const section=Number.isInteger(page)&&positions[page-1];
  return '/math-brain/articles/'+id+'/'+(section?'#'+section:'');
}
