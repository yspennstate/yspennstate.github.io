import { esc, paperHref, home, pdfLink } from './core.js';
import { guideEdition } from './guides.js';

export const leads={
  "2607.07778": [
    "Main result",
    "Even unlimited weights cannot guarantee a smooth fit to noisy labels.",
    "Fix the width of a one-hidden-layer network. For the stated input models, fitting below the noise level by a fixed margin typically forces larger slopes as the sample size grows."
  ],
  "z23329729": [
    "Main result",
    "Reaching the right copy can take much longer than reaching the right position.",
    "Replace each position on a cycle by r vertices. Join every vertex to every copy at the two neighboring positions. The mean time to reach a particular copy splits into travel around the cycle and a search within the target group."
  ],
  "z24453740": [
    "Main result",
    "Up to degree 41, influence controls Fourier entropy with one constant.",
    "A Boolean function spreads its Fourier weight over subsets of the input coordinates. Total influence measures how often individual bit flips change the output. The result bounds the spread in terms of that sensitivity."
  ],
  "2503.01922": [
    "Main result",
    "At a fixed training time, pruning has a loss bound that depends on how much is removed.",
    "In the paper’s wide-network model, replace a layer by its retained part. The squared size of the discarded part enters the comparison below. The guarantee depends on the model and gives no fixed percentage improvement for a particular network."
  ],
  "cantor-families-variation": [
    "Main result",
    "Continuous changes in a distribution can coexist with perfectly recoverable labels.",
    "Draw a label, then sample from the distribution attached to it. Disjoint supports let the observation identify the label. Even the distance between two laws of labels survives this two-stage sampling scheme."
  ],
  "distinct-windows-prescribed-distances": [
    "Main result",
    "The hardest list of M separations needs a window of logarithmic length.",
    "Compare blocks of symbols in a sequence at each prescribed separation. The paper asks how long the blocks need to be to keep them distinct. The entropy of the shift sets the scale."
  ],
  "invariant-chaos-finite-orders": [
    "Main result",
    "One invariant set can display distributional chaos at every finite order.",
    "Choose any finite group of distinct points in the set. Along some increasingly long observation periods the orbits are almost always close. Along others they are almost always separated. The separation scale may depend on group size."
  ],
  "least-imbalance-random-digit-series": [
    "Featured result",
    "The closest three Cantor variables can get to an average of ½ has mean absolute error 1/45.",
    "Each row consists of independent fair bits. You can coordinate the rows while keeping each row’s distribution. The result gives the smallest expected imbalance achievable by any such choice."
  ],
  "tracking-costs-distributional-chaos": [
    "Featured result",
    "A series sampled at doubling times decides whether the tracking budget is large enough.",
    "For ordinary observation times, evaluate the allowed error e at 1, 3, 7, 15 and so on. Raise each value to the order k and add them. Whether that sum diverges determines the answer."
  ],
  "2210.08415": [
    "Featured result",
    "A good margin can protect training accuracy at every later time.",
    "The data must satisfy a geometric condition that controls how mass grows when a thin region expands. Under the other assumptions of the theorem, the starting margin then gives a floor on training accuracy."
  ],
  "1706.08960": [
    "Featured result",
    "Correctly aligned windows can force a periodic orbit.",
    "Each window marks a region that the orbit should visit. If the alignment conditions hold all the way around the cycle, one point follows the prescribed route and returns to itself. Its smallest period may be shorter."
  ],
  "2109.03306": [
    "Key calculation",
    "The number of loop-free basis diagrams grows like the Catalan sequence.",
    "Pair points without crossings. Choosing a partner for the first point divides the remaining work into two smaller pairing problems. The resulting count gives the dimension of the diagram algebra."
  ],
  "z25408391": [
    "Main result",
    "Matching every periodic return matrix can still leave two systems inequivalent.",
    "Along each periodic orbit the two matrix products agree exactly. The obstruction appears when one tries to choose a single continuous change of coordinates that works at every point."
  ],
  "1708.07175": [
    "Main result",
    "More vertices force more fully labeled pieces.",
    "Start with a convex d-dimensional polytope whose n vertices carry distinct labels. In a face-to-face triangulation, each added vertex must use a label allowed by its face. A completely labeled piece has d + 1 distinct labels."
  ],
  "2310.03165": [
    "Reference theorem",
    "An independent-entry model gives a benchmark for the spectrum of a weight matrix.",
    "Square the singular values and divide by the number of rows. The limiting law predicts where a large share of those normalized values should lie in the model. Trained weights can depart from this benchmark."
  ],
  "1811.08454": [
    "Featured result",
    "A point can be fixed even when a map offers a whole set of choices.",
    "Instead of asking for one output equal to its input, ask whether the input belongs to its own set of possible outputs. Kakutani’s theorem gives conditions that guarantee such a point."
  ],
  "2303.08986": [
    "Worked consequence",
    "Splitting a dense layer into two smaller layers saves storage only below a specific rank.",
    "Keep the input and output sizes fixed. As the intermediate rank grows, so does the number of entries in the two factors. Counting them gives a break-even point before any model is trained."
  ],
  "z25015523": ["Main result","For every c ≥ 1, the potential of the sandpile identity on the square of side 2c + 1 is the potential for side 2c with the central row and column repeated.","So the odd identity is the even one cut into quarters and pulled apart, with a cross of heights read off the even potential and 0 at the centre."],
  "z25163681": ["Main result","The boundary of the Rauzy fractal of 1 → {12}, 2 → {13, 31}, 3 → {1} has Hausdorff dimension 2 log ψ / log λ ≈ 1.2545420790.","Here λ is the tribonacci number and ψ the real root of x³ − x² − 1. The boundary of the ordinary tribonacci fractal has dimension about 1.0933 (Ito and Kimura)."],
  "z25157917": ["Main result","In dyadic fractal percolation with 2^-d < p < 1 the largest number of retained sites on a directed path grows like 2^(γn), with 0 < γ < 1, on the event that the set survives.","The fluctuations of this maximum are of the order of its mean at all large levels."],
  "z24338392": ["Main result","Every connected graph on n vertices has relaxation time at most its Kemeny constant, which is at most n^3/54 + (37/8) n^(5/2).","Two cliques on about n/3 vertices joined by a path attain the leading term."],
  "z25488296": [
    "Main result",
    "The last vertex visited need not be close to uniform, even on a symmetric graph.",
    "Run a simple random walk from a fixed vertex until it has visited every vertex of a vertex-transitive graph. There are arbitrarily large such graphs on which the law of the final vertex stays at least a fixed distance from uniform, while no single vertex has probability above 2/n."
  ],
  "z25503849": [
    "Main result",
    "A smooth cubic table has a regular outer contact billiard orbit of period five.",
    "An outer contact billiard moves a point of projective space along a line through the table, using the symplectic form to choose the line. The cubic and the five vertices are given explicitly, and every step is locally smooth."
  ],
  "z25545528": [
    "Main result",
    "Fewer than linearly many colours keep disjoint triangles from matching.",
    "Colour the edges of a complete graph so that two triangles with no common vertex never carry the same three colours. On n vertices this can be done with fewer than 2176 n^(5/6) colours, and at least ((n − 1)/80)^(3/4) are needed."
  ]
};

// Each introduction is written for one result. The guide retains the printed
// statement label and the relevant edition, including references to earlier work.
export function resultHead(p,g,print=false){
  const entry=leads[p.id];
  if(!entry||!g)return '';
  const [category,line,description]=entry;
  const [name,statement,context,n]=g.theorem;
  const base=print?'/math-brain/':'';
  const page=base+'read/'+paperHref(p)+'?page='+n+(p.preprintEdition===2?'&edition=github-2':'');
  const main=base+paperHref(p);
  const source=new URL(pdfLink(guideEdition(p)),home).href+'#page='+n;
  const label=name.split(' · ')[0];
  const detail=p.id==='2607.07778'
    ? `<p>${esc(statement)}</p><p class="result-text"><strong>${esc(context)}</strong></p>`
    : `<p class="result-text"><strong>${esc(statement)}</strong></p><p>${esc(context)}</p>`;
  return `<section class="finding" aria-labelledby="key-result">
    <div class="finding-copy">
      <p class="finding-kicker">${esc(category)}<span aria-hidden="true"></span>${esc(label)}</p>
      <h2 id="key-result">${esc(line)}</h2>
      <p class="in-words">${esc(description)}</p>
    </div>
    <aside class="finding-side" aria-label="Explore this result">
      <a href="${esc(page)}"><b>Read the original</b><span>Interactive PDF · p. ${n}</span></a>
      <a href="${esc(main)}?step=1"><b>Follow the argument</b><span>${g.steps.length} steps with source links</span></a>
      <a href="${esc(main)}?lab=1"><b>Try the example</b><span>Change the inputs</span></a>
      ${g.walk?`<a href="${esc(base+g.walk)}"><b>Detailed guide</b><span>Figures and explanations</span></a>`:''}
    </aside>
    <div class="finding-formal">
      <h3>${esc(name)}</h3>
      ${detail}
      <div class="formal-links"><a href="${esc(source)}">Check the PDF · p. ${n} ↗</a>
        <a href="${esc(main)}?pane=study&amp;result=1">Compare with the paper</a></div>
    </div>
  </section>`;
}
