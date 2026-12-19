import { $, $$, db, esc, slug, icon, paperHref, areaLink, pdfLink, ext, plural } from './core.js';
import { figure, experiment } from './labs.js';
import { ideaHref, stepIdeas } from './ideas.js';

// Page numbers refer to the edition linked by the guide. Archive references pin a record.
export const guides={
  '2210.08415':{
    rank:97.5,lab:'slab',title:'Can lower loss mean fewer correct answers?',kind:'Learning theory',
    question:'What can keep a classifier accurate while its loss decreases?',
    insight:'For four binary examples, let every correct-class margin start at 0.2. Change three margins to 2 and one to −0.2. The mean log loss falls from about 0.60 to 0.29, yet accuracy falls from 100% to 75%. The paper looks for conditions that prevent large drops after a strong start.',
    steps:[
      ['Measure the margin','Subtract the largest competing score from the score of the correct class. A positive gap counts as correct. In the binary example above, a gap m gives loss log(1 + exp(−m)). Improving several already positive gaps can compensate for moving another through zero.',5,'Definition 1.1'],
      ['Cut a slab','Pick a unit normal u and a center s. The points with |(x − s) · u| ≤ w/2 form a slab of width w. In the plane this is the strip between two parallel lines. The blue strip in the example has this width. The green extension doubles it.',12,'Definition 3.1'],
      ['Compare masses','A truncation clips the slab to an allowed region. As width grows by a factor κ, the mass must reach at least the smaller of δ and (1 + σ) times its previous value. The condition covers a prescribed family and range of scales. In this example all points have equal weight and the full strip grows by κ = 2. Set the starting width to 40 and then to 80.',13,'Definitions 3.2–3.3'],
      ['Use the starting margin','At the starting time most data must have a sufficiently large positive gap, and the theorem also excludes a far negative tail. The required margin, width scales and network constants are linked by inequalities. A high count of correct labels by itself leaves their distances from zero unknown.',16,'Theorem 3.6, conditions (17)–(18)'],
      ['Group small margins','Under the hypotheses of the proof, the mass near the decision boundary is constrained by how the mass grows across widths. Work backward from the bound on points below the target margin. Each available growth step gives a tighter bound in the thinner interval. Group the remaining gaps in bands whose endpoints grow by κ.',42,'Section 6.2, interval estimates'],
      ['Pay for each error','For each band, multiply its mass bound by an upper bound on loss there. Add the contributions. Training loss stays below this starting loss. Each error costs at least log 2, so an upper bound on loss gives a lower bound on accuracy. The floor is informative when C₂ is small.',43,'Section 6.2, loss estimate (53)']
    ],
    theorem:['Theorem 3.6 · Stability of training accuracy','Assume the specified uniform doubling condition on the data and the network, scale and starting-margin hypotheses of Theorem 3.6. For almost every network in the stated class, at all later training times the loss is at most log(2) C₂ and accuracy is at least 1 − C₂.','An incorrectly classified point has a competing score at least as large as the correct score. The probability assigned to the correct label is at most one half, so its cross-entropy costs at least log(2). A uniform loss bound therefore limits the total weight of errors.',16],
    limit:'The 20 points illustrate a single test of the mass inequality. The example does not verify the uniform condition over a family of truncated slabs or train a network. The accuracy guarantee concerns the training set and permits fluctuations above a floor.',
    next:['2310.03165','Compare this condition on training data with a spectral model for the weights inside a network.']
  },
  '1706.08960':{
    rank:95,lab:'henon',title:'A return hidden in a grid',kind:'Topological dynamics',
    question:'How can a few signs tell us where an orbit comes back?',
    insight:'At each corner, draw the displacement between the starting point and the end of the trip. A winding that survives subdivision gives the topological argument. The colors in the example suggest where to look more closely.',
    steps:[
      ['Choose a window','Take a region with coordinates like a rectangle. In one direction we want the dynamics to carry points across it. In the other direction we want their images to stay between its sides. A change of coordinates lets the actual window bend.',10,'Definition 4.1'],
      ['Check the sides','In the planar saddle case, the image of the first square lies in the horizontal strip through the target. The two vertical edges must land beyond opposite sides of the target. Their left-to-right order may reverse. These are conditions on entire sets, including points between samples.',11,'Definition 4.2'],
      ['Record directions','Write g for the map in the two coordinate systems. Compare g(z) with z. A label specifies which closed quadrant contains g(z) − z. On an axis there may be a choice. If the labels at the corners include three different quadrants, their intersection is the origin. This makes the cell completely labeled.',11,'Condition O'],
      ['Keep the index','The index counts with orientation. For a nondegenerate labeling it agrees with a degree up to sign. Contributions along shared faces cancel under subdivision. A nonzero total cannot be a sum of zeros, so some small cell must carry nonzero index.',6,'Proposition 2.4 and Lemma 2.5'],
      ['Close the cycle','Arrange windows so each is correctly aligned with the next and the last with the first. The cycle theorem supplies an orbit visiting them in order and returning after k steps. The extra hypotheses in the proposition govern localization in smaller cells.',20,'Proposition 4.12'],
      ['Try seven steps','Start with f(x,y) = (1.25 − x² + 0.3y, x) and take seven iterates. Near (−0.1242, −1.3628), refine the grid and look for the highlighted cells. Our picture keeps all four quadrants. The paper combines two of them in its three-label picture.',23,'Section 5, Figures 7–8']
    ],
    theorem:['Proposition 4.12 · Following a cycle','For a cycle of k correctly aligned windows under the map, there is a point in the first window whose successive images visit the specified windows and whose kth image is the original point.','The return equation is fᵏ(z) = z. If the orbit closes sooner, its least period divides k. Proving that the least period equals k would require ruling out each earlier return that divides k.',20],
    limit:'The grid checks only the vertices. It shows candidate cells and the residual at one center. It does not check alignment, boundary nondegeneracy or the index. Zero candidates on a coarse grid can miss a return.',
    next:['1708.07175','Follow the same idea of counting with labels into a different setting, a triangulated polytope.']
  },
  '2109.03306':{
    rank:99,lab:'planar',title:'Why a loop is worth d',kind:'Diagram algebras',
    question:'If a drawing stands for an algebra element, what should its square look like?',
    insight:'Stack two rectangles. Follow each strand that starts on the outside. What remains in the seam consists of closed loops. Each one contributes the same scalar, so the entire answer fits into one drawing and a power of d.',
    steps:[
      ['Pair the ends','Put n endpoints on the top and n on the bottom. Each endpoint has exactly one partner. Strands can bend without changing the diagram, provided no strands cross and all partners stay the same. The picture with straight vertical strands acts as the identity.',3,'Section 1.2'],
      ['Count the choices','Read the boundary cyclically, reversing direction along the top. If the first point connects to another, the two remaining arcs of the boundary each need an even number of points. With three strands, the three legal positions for the first partner leave 2, 1 and 2 choices. That makes five diagrams.',4,'The Catalan count'],
      ['Record a pairing','In a connection matrix each row has a single 1. Symmetry records that pairing i to j also pairs j to i. The matrix does not enforce planarity by itself. Once a chord divides the disk, a later chord cannot join points on opposite sides of it.',4,'Section 2.1'],
      ['Build the basis','The paper grows partially filled diagrams by extending the allowed connections. The example here recursively fills the two regions on either side of the first chord. Every final diagram has a unique first chord, so no diagram is counted twice.',7,'Generating diagrams'],
      ['Trace the product','Glue the top of the lower box to the bottom of the upper box. An outer endpoint starts a path ending at exactly one other outer endpoint. The paper uses matrix powers to detect connections. In this example the browser groups connected points and counts the components that never meet the outside.',9,'Section 2.2'],
      ['Square a generator','Choose two strands and set both inputs to D2. This diagram pairs the two top endpoints with each other and likewise the two lower endpoints. The inner arcs close into one loop and the two outer arcs stay put. The drawing gives the generator relation U₁² = dU₁.',10,'Section 3']
    ],
    theorem:['Basis count · Catalan numbers','The loop-free planar pairings give a basis of TLₙ(d). Its size is the Catalan number Cₙ = (2n)! / (n! (n + 1)!).','To count by the first chord, put 2j of the remaining points on one side and 2(n − 1 − j) on the other. Pair the sides independently and sum Cⱼ Cₙ₋₁₋ⱼ over j from 0 to n − 1, starting from C₀ = 1. The first five counts available here are 2, 5, 14, 42 and 132.',4],
    limit:'The diagram numbers belong to this example. We put the first factor below the second and keep d formal. The experiment illustrates multiplication in the diagram algebra. Computing a braid representation requires additional choices.',
    next:['1708.07175','Compare two ways a planar picture controls a count. A chord separates two regions here, while labels pick out particular triangles in a subdivision.']
  },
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
    <div class="step-map${g.steps.length>4?' long':''}" role="group" aria-label="Steps of the argument" style="--steps:${g.steps.length}">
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
export function bindGuide(p,g,{step=0,result=false,changed=()=>{},preset='',updated=()=>{}}={}){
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
  experiment(g.lab,$('.lab'),{preset,updated});
}
