import { $, $$, db, esc, slug, icon, paperHref, areaLink, pdfLink, ext, plural } from './core.js';
import { figure, experiment } from './labs.js';
import { ideaHref, stepIdeas } from './ideas.js';

// Page numbers refer to the edition linked by the guide. Archive references pin a record.
export const guides={
  'z25408391':{
    rank:97,record:25408391,walk:'walks/equal-periodic/',walkLabel:'Try three illustrated experiments',lab:'jumps',title:'What a round trip can hide',kind:'Dynamical systems',
    question:'If all returns agree, can a continuous change of coordinates relate two systems?',
    insight:'Watch a frame move around a loop. Intermediate changes of coordinates cancel, even when the frames themselves jump. Two carefully placed jumps force incompatible choices for a continuous frame.',
    steps:[
      ['Compare returns','Start at a periodic point x. Compose the matrices in time order, with the first matrix on the right. The question asks whether identical return matrices at every such x force a continuous invertible change of coordinates C.',1,'The question'],
      ['Hide a shear','The construction chooses two nonperiodic orbits on a torus. A bounded shear s alternates between 0 and 1 on open regions approaching each of two special points. Its discontinuities survive at the level of the frames. In the actual matrix maps adjacent terms cancel, leaving smooth enough tails for each fixed finite r.',2,'A bounded shear'],
      ['Close the loop','The frame at one step cancels its inverse in the next. At a return the two remaining parameter-dependent diagonal factors commute with the diagonal product and cancel too. The return is consequently independent of the parameter.',3,'Periodic data'],
      ['Compare two jumps','After changing to the constructed frames, ergodicity and boundedness force a putative continuous transfer to reduce almost everywhere to a constant invertible diagonal matrix with entries c and d. Each oscillation then demands one value of d/c. The two demands disagree for distinct parameters.',3,'Why no continuous transfer exists']
    ],
    theorem:['Theorem · Equal periodic data','For every finite integer r ≥ 1 the authors construct a family of upper triangular Cʳ maps into SL(2, ℝ) over a mixing Anosov automorphism of the two-torus. The maps have identical periodic data, yet distinct parameters admit no continuous GL(2, ℝ) transfer.','For δ = t − u, continuity at the first point requires d/c = 1. Continuity at the second requires d/c = exp(δ). The constants are nonzero. Equality would force δ = 0, contrary to the choice of distinct parameters.',1],
    limit:'The example isolates the final incompatibility. The construction depends on r and does not settle the infinitely differentiable case.',
    next:['1811.08454','Compare the role of continuity in a positive fixed point result, where one instead constructs a point by approximation.']
  },
  '1708.07175':{
    rank:100,lab:'polygon',title:'Counting fully labeled simplices',kind:'Combinatorial topology',
    question:'How many small simplices must carry a full set of labels?',
    insight:'A label can be read as a destination. Sending each vertex to its destination turns a counting problem into a covering problem.',
    steps:[
      ['Label the vertices','Begin with a convex d-dimensional polytope with n vertices and a finite, face-to-face triangulation. Give the original vertices distinct labels. A new vertex on a face may take only a label from that face. A complete small simplex has d + 1 distinct labels.',4,'Theorem 3.1'],
      ['Build a map','Move every triangulation vertex to the original vertex with its label. Interpolate affinely on each small simplex. Pieces agree on shared faces. The image of every boundary face stays in that face.',4,'Realization in the proof'],
      ['Cover the polytope','The straight-line deformation from this map to the identity keeps each boundary face in itself. The map has degree one, so it covers the polytope. A missing interior point would contradict that degree.',3,'Degree and realization'],
      ['Count the pieces','With a repeated label, an image is the convex hull of at most d points and has dimension at most d − 1. Finitely many such images cannot fill a gap in the closed union of the other images. The covering bound therefore forces at least n − d complete simplices.',4,'Theorems 2.3 and 3.1']
    ],
    theorem:['Theorem 3.1 · Atanassov’s conjecture','Under the face and labeling conditions above, a triangulated convex d-polytope with n original vertices has at least n − d completely labeled d-simplices.','When the polytope is itself a simplex, n = d + 1 and the bound becomes one. That recovers the existence part of Sperner’s lemma. The polygon experiment realizes equality, while another triangulation can have more complete pieces.',4],
    limit:'The example is two-dimensional. The general lower bound uses the covering-number theorem cited on page 4. Distinct labels by themselves need not give an affinely independent image in higher dimensions.',
    next:['1811.08454','See how a labeled cell helps find a fixed point when each input can have many outputs.']
  },
  '2310.03165':{
    rank:98,lab:'spectra',title:'Finding the edge of a noise spectrum',kind:'Random matrices',
    question:'Which singular directions of a neural layer look like noise?',
    insight:'A random matrix has a predictable band of eigenvalues after normalization. The upper edge of that band gives a reference scale for inspecting trained weights.',
    steps:[
      ['Normalize the layer','For an N × M matrix W with M ≤ N, consider X = WᵀW / N. An eigenvalue of X is a squared singular value of W divided by N. Keep these units fixed when comparing two spectra.',6,'Section 4.1.1'],
      ['Locate the bulk','In the independent, centered model the limiting aspect ratio c = M/N and entry variance σ² give the edges λ± = σ²(1 ± √c)². The curve at right is this theoretical density. It is not a measured training run.',6,'Theorem 4.2'],
      ['Check the fit','The paper estimates a noise scale using bulk eigenvalues, then checks the fit before considering a split. A poorly fitting layer offers little justification for using this threshold.',8,'Algorithm 1'],
      ['Test the split','Prune a scheduled portion of small singular values, then factor the remaining layer. Keep the split only when it reduces the parameter count. A separate argument concerns changes to classification under the stated margin and model hypotheses.',24,'Theorem 5.4']
    ],
    theorem:['Theorem 4.2 · Marchenko–Pastur law','For independent, identically distributed entries with mean zero and variance σ², the empirical eigenvalue distribution of WᵀW / N approaches the Marchenko–Pastur law as dimensions grow at a fixed positive ratio c ≤ 1.','At c = 1/4 and σ² = 1 the predicted bulk runs from 1/4 to 9/4. These numbers refer to normalized eigenvalues. In singular-value units for W, take the square root after multiplying by N.',6],
    limit:'A trained matrix can violate the independence model. A location inside the bulk does not certify that a direction is dispensable or that accuracy will improve.',
    next:['2303.08986','Work out when replacing one dense layer by two thinner factors actually saves parameters.']
  },
  '1811.08454':{
    rank:96,lab:'fixed',title:'A fixed point with many possible outputs',kind:'Fixed points',
    question:'What replaces the crossing of a function and the diagonal?',
    insight:'For a set-valued map the target is membership. A fixed point is any x for which the vertical slice F(x) includes the height x.',
    steps:[
      ['Replace equality','A function has a single output. Kakutani allows a nonempty, compact, convex set of outputs. On an interval these sets are closed intervals, so a fixed point can lie anywhere the shaded graph meets the diagonal.',4,'Theorem 2.5'],
      ['Label directions','On a cube the paper uses signs of displacement vectors between a point and a possible image. Direction labels encode which way a putative fixed point could lie. A vertex that already belongs to its image ends the search.',11,'Section 4'],
      ['Refine the cells','Apply the hyperplane labeling argument on finer subdivisions. The proof handles the labels on faces before extracting cells whose directions cannot all be separated to one side.',8,'Theorem 3.4'],
      ['Pass to a limit','Subcells shrink while the cube stays compact. If a limit point were outside its compact convex image, a separating hyperplane would distinguish the point from that entire image. Upper semicontinuity keeps this separation near the point and contradicts the labeling conclusion.',12,'End of the proof of Theorem 4.1']
    ],
    theorem:['Theorem 4.1 · Kakutani on a cube','An upper semicontinuous map from a closed finite-dimensional cube to its nonempty compact convex subsets has a point x with x ∈ F(x).','Convexity fills the gaps between possible outputs. Upper semicontinuity prevents nearby output sets from suddenly escaping a neighborhood of the limiting image. Together these features let the separation argument survive refinement.',11],
    limit:'The interval model is a continuous family of closed bands. It illustrates membership and the role of convexity. The proof covers higher dimensions and upper semicontinuous maps.',
    next:['1708.07175','Trace the related idea of realizing combinatorial labels as a continuous map.']
  },
  '2303.08986':{
    rank:94,lab:'svd',title:'When does a low-rank split save space?',kind:'Machine learning',
    question:'Can reducing the rank of a layer increase the number of stored parameters?',
    insight:'A thin factorization has two matrices to store. Its inner dimension must be small enough to pay for both.',
    steps:[
      ['Factor the weights','Write the m × n weight matrix as UΣVᵀ. The diagonal entries of Σ are singular values. Keeping all nonzero directions gives back the same linear map.',11,'Section 4.1'],
      ['Choose directions','The paper compares the empirical spectrum with a spiked random-matrix model. It uses a fit criterion to decide when to try removing directions. The calculator lets you choose a rank yourself.',13,'Section 4.3'],
      ['Split the matrix','For rank r, move the square roots of the retained singular values into each factor. Write A = Uᵣ√Σᵣ and B = √ΣᵣVᵣᵀ. Applying B and then A realizes the rank-r approximation, with no nonlinearity inserted between them.',11,'Section 4.2'],
      ['Compare storage','The old layer stores mn entries. The two factors store mr + rn. A strict saving needs r < mn/(m+n). The training procedure has separate decisions about the fit and subsequent optimization.',14,'Section 4.4']
    ],
    theorem:['Worked consequence · Counting entries','Two dense factors of shapes m × r and r × n store fewer entries than the original m × n matrix exactly when r(m + n) < mn.','For a 100 × 100 matrix, rank 50 ties the original size. Rank 49 saves 200 entries. Rank 51 needs 200 more. This is a dimensional calculation from the factorization, independent of the training data.',11],
    limit:'This count excludes biases, metadata and the optimizer state. It tells you nothing about classification accuracy, runtime overhead or the cost of computing the factorization.',
    next:['2310.03165','Explore how the edge of a reference spectrum can inform a choice of directions.']
  }
};

export function featureSection(full=false){
  const collection=Object.entries(guides).filter(([id])=>db.byId.has(id)).sort((a,b)=>b[1].rank-a[1].rank).slice(0,full?undefined:3);
  return `<section class="wrap features ${full?'all':''}">
    <div class="heading-row">${full?'<h1>Proof guides</h1>':'<h2>Proof guides</h2><a class="text-btn" href="#guides">View all guides</a>'}</div>
    ${full?'<p class="lead">Follow an argument one step at a time. Change the example, inspect the theorem and check each step against the original paper.</p>':''}
    ${full?`<a class="idea-more" href="#ideas">${icon('network',19)} Explore the ideas behind these proofs</a>`:''}
    <div class="feature-grid">${collection.map(([id,g])=>{
      const p=db.byId.get(id);
      return `<a class="feature ${g.lab}" href="${paperHref(p)}">
        <div class="feature-img">${figure(g.lab)}</div>
        <div class="feature-copy"><p class="meta">${esc(g.kind)} <span>·</span> ${plural(g.steps.length,'step')}</p>
          <h3>${esc(g.title)}</h3><p>${esc(g.question)}</p>
        </div>
      </a>`;
    }).join('')}</div>
    ${full?`<section class="companions"><h2>More illustrated reading</h2>
      <div class="connections">
        ${collection.filter(([,g])=>g.walk).map(([,g])=>`<article><p class="meta">${esc(g.kind)}</p><h3><a href="${esc(g.walk)}">${esc(g.title)}</a></h3><p>${esc(g.walkLabel)}</p></article>`).join('')}
        <article><p class="meta">Quadratic stochastic operators</p><h3><a href="../four-type-iteration/">When a fixed point hides in a two-cycle</a></h3></article>
        <article><p class="meta">Ergodic theory</p><h3><a href="../prime-factor-averages/">One average, two kinds of convergence</a></h3></article>
      </div></section>`:''}
  </section>`;
}
export function guideEdition(p){
  const pin=guides[p.id]?.record;
  if(!pin)return p;
  const r=p.records?.find(r=>String(r.id)===String(pin));
  if(!r)throw Error('Missing guide edition '+pin);
  return {...p,pdf:null,records:[r]};
}
const ref=(p,page,label)=>ext(pdfLink(guideEdition(p))+'#page='+page,icon('file',15)+' '+esc(label)+' · PDF p. '+page,'ref');
export function guideView(g,p){
  const [name,statement,explain,n]=g.theorem;
  return `<div class="guide">
    <h2>${esc(g.question)}</h2><p class="insight">${esc(g.insight)}</p>
    ${g.walk?`<p class="walk-link"><a class="text-btn" href="${esc(g.walk)}">${icon('sliders',19)} ${esc(g.walkLabel)}</a></p>`:''}
    <div class="step-map" role="group" aria-label="Steps of the argument" style="--steps:${g.steps.length}">
      ${g.steps.map(([title],i)=>`<button data-step="${i}" aria-pressed="${i===0}"><span>${i+1}</span>${esc(title)}</button>`).join('')}
    </div>
    <div class="guide-detail">
      <div class="explanation">
        <section id="explain" aria-live="polite"></section>
        <details class="theorem"><summary>${esc(name)}${icon('down',18)}</summary>
          <p class="statement">${esc(statement)}</p>
          <p>${esc(explain)}</p>
          ${ref(p,n,'Read the source')}
        </details>
        <p class="scope"><strong>Scope.</strong> ${esc(g.limit)}</p>
      </div>
      <div class="lab"></div>
    </div>
    <div class="next-guide"><p class="meta">Continue reading</p>
      <a href="${paperHref(db.byId.get(g.next[0]))}">${esc(guides[g.next[0]].title)}</a><p>${esc(g.next[1])}</p>
    </div>
  </div>`;
}
export function bindGuide(p,g,{step=0,result=false,changed=()=>{}}={}){
  const proof=$('.theorem');
  let pos=step;
  function select(i,show=false,fromButton=false){
    pos=i;
    const [label,description,n,source]=g.steps[i];
    const terms=stepIdeas(p.id,i+1);
    $$('.step-map button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.step===i)));
    $('#explain').innerHTML=`<p class="meta">Step ${i+1} of ${g.steps.length}</p><h3 tabindex="-1">${esc(label)}</h3>
      <p>${esc(description)}</p>${ref(p,n,source)}
      ${terms.length?`<div class="in-step"><span class="meta">Explore</span>${terms.map(d=>`<a href="${ideaHref(d.id)}">${esc(d.title)}</a>`).join('')}</div>`:''}
      <div class="actions">
        <button class="button compact" data-prev ${i===0?'disabled':''}>Previous</button>
        <button class="button compact primary" data-next>${i===g.steps.length-1?'View result':'Next step'}</button>
        <button class="quiet" data-act="copy">${icon('link',16)}Copy step</button>
      </div>`;
    proof.open=show;
    changed(pos,show);
    if(fromButton){
      $('#explain h3').focus({preventScroll:true});
      $('#explain').scrollIntoView({block:'nearest'});
    }
    $('[data-prev]').onclick=()=>{if(i>0)select(i-1,false,true);};
    $('[data-next]').onclick=()=>{
      if(i<g.steps.length-1)select(i+1,false,true);
      else { proof.open=true;changed(pos,true);$('summary',proof).focus({preventScroll:true});proof.scrollIntoView({block:'nearest'}); }
    };
  }
  proof.ontoggle=()=>{if(proof.isConnected)changed(pos,proof.open);};
  $$('.step-map button').forEach(b=>b.onclick=()=>select(+b.dataset.step));
  select(step,result);
  experiment(g.lab,$('.lab'));
}
