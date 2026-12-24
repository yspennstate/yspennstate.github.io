import { $, $$, db, esc, slug, icon, paperHref, areaLink, pdfLink, ext, plural } from './core.js';
import { figure, experiment } from './labs.js';
import { ideaHref, stepIdeas } from './ideas.js';

// Page numbers refer to the edition linked by the guide. Archive references pin a record.
export const guides={
  "2607.07778":{
    "rank": 101,
    "kind": "Learning theory",
    "lab": "capjump",
    "title": "How steep is a narrow cap?",
    "question": "When a network fits random labels, can enormous weights help keep the function smooth?",
    "insight": "A hidden unit creates a crease. Cross a point that belongs to just this crease and compare the slopes on either side. That local change controls how many different smooth functions a network can produce.",
    "walk": "walks/law-of-robustness/",
    "walkLabel": "Follow the full argument, from a single crease to a bound on every fit",
    "steps": [
      [
        "State the test",
        "Let x be uniform on the unit sphere in dimension d ≥ 3, or Gaussian with covariance I/d. The Lipschitz constant uses ordinary distance on the sphere or on the closed ball of radius 2, respectively. Beating the noise means a training mean squared error below the expected conditional variance of y given x. At fixed width the theorem controls all the fits at once.",
        3,
        "Theorem 1.2"
      ],
      [
        "Count slope changes",
        "The graph of a continuous piecewise-linear activation is an affine line plus one hinge at each change in slope. A network with m hidden units and K pieces per activation needs at most (K − 1)m hinges. Normalize each normal vector, merge identical hyperplanes and put any term that is affine on the domain into the affine part.",
        6,
        "Lemmas 2.1 and 2.2"
      ],
      [
        "Cross one crease",
        "At a point of one kink plane away from all the others, the two gradients each have length at most L. Their difference has length at most 2L. In the ball that length is |α|. On the sphere only the tangential jump |α|√(1 − t²) is visible. Here t is the plane’s distance from the origin.",
        6,
        "Lemmas 3.1 and 3.2"
      ],
      [
        "Check the dimension",
        "In dimension three a cutting plane meets the sphere along a circle. The other planes remove only finitely many points of it. In dimension two the corresponding cut on the circle has just two endpoints. Two other cuts can share one endpoint each, so the argument can fail. Proposition 3.3 gives a four-unit example with arbitrarily large jumps relative to the Lipschitz constant.",
        7,
        "Proposition 3.3 and Remark 3.4"
      ],
      [
        "Cover the narrow caps",
        "A large coefficient can sit on a small cap. Put γ = √(1 − t). A unit with Lipschitz jump at most 2L contributes at most 2Lγ in absolute value. Omit caps whose total size fits the error allowance, then group the others by scale and approximate them on finer grids. The paper bounds the number of grid choices without a bound on the original weights.",
        21,
        "Proposition 4.1, proof on pp. 21–23"
      ],
      [
        "Extract the noise",
        "Write z = y − E[y | x]. Except on a rare event, a good fit from a finite family has positive sample correlation with z. Center each function by subtracting its mean. Concentration on the sphere or under the Gaussian controls this centered sum. A single estimate for the sample mean of z handles the means of every function.",
        8,
        "Lemmas 5.3–5.5 and Theorem 5.6"
      ],
      [
        "Transfer the fit",
        "Use a finite set of Lipschitz functions within ε/32 of the candidates in the uniform norm. Project Gaussian inputs onto the ball and clip outputs to [−1, 1]. With high probability the projection leaves the sample unchanged. Clipping cannot increase squared error against a label in that interval. The approximating function keeps a gain of at least ε/2.",
        14,
        "Proof of Theorem 1.2, steps 1 and 2"
      ],
      [
        "Pay for the whole family",
        "The log of the number of functions is bounded by a constant times m̄d log(C₀m̄nd/ε). For small L, concentration supplies a factor proportional to d/L². For larger L, the proposed threshold already forces the family to be small enough. In either case the union bound rules out all sufficiently smooth fits on one high-probability event.",
        15,
        "Inequality (7) and the two cases on pp. 15–16"
      ],
      [
        "Change what is counted",
        "A union bound over widths 1 to M strengthens the sample-size requirement. Under the hypotheses of Theorem 1.5 a separate bound counts the actual distinct creases plus one when there are at most n creases. Equal and opposite coefficients on the same plane can cancel. This lowers the count even for a wide network.",
        4,
        "Theorem 1.5 and Corollary 1.4 on p. 3"
      ]
    ],
    "theorem": [
      "Theorem 1.2 · The fixed-width law",
      "Take n independent identically distributed pairs with |y| ≤ 1, σ² = E Var(y | x) > 0 and input x uniform on the unit sphere in dimension d ≥ 3 or Gaussian with covariance I/d. Use the sphere or the closed ball of radius 2 as the domain D, respectively. For a continuous piecewise-linear activation with K pieces put m̄ = (K − 1)m + 1. Let 0 < ε ≤ σ², 0 < δ < 1 and n ≥ C₀ ε⁻² log(8/δ). For Gaussian inputs also require d ≥ 2 log(8n/δ).",
      "With probability at least 1 − δ, every width-m network with one hidden layer, arbitrary real weights, biases and optional affine term whose training mean squared error is at most σ² − ε has Lip_D(f) ≥ c₀ ε √(n / (m̄ log(C₀m̄nd/ε))). Both constants are absolute. The logarithmic loss remains.",
      3
    ],
    "limit": "The picture shows one hinge α max(⟨u, x⟩ − t, 0) on a sphere, with ‖u‖ = 1. Its maximum and tangential gradient jump are exact before rounding. The theorem concerns whole networks fitted to random data. Its constants cannot be read off this picture.",
    "next": [
      "2503.01922",
      "Here the geometry bounds the changes a function can make. Follow a second argument about when removing a small singular component can lower a penalized loss."
    ]
  },
  "z23329729":{
    "rank": 100.5,
    "kind": "Random walks",
    "lab": "ringwalk",
    "title": "A cycle in disguise",
    "question": "If every directed edge looks the same, can a random walk still be slow?",
    "insight": "Choose one vertex as your destination. Getting to its position on the ring takes time. Choosing the correct copy at that position adds a second wait. You can calculate the two parts separately.",
    "record": 23329729,
    "walk": "walks/arc-transitive-graphs-that-mimic-the-cycle/",
    "walkLabel": "Follow the complete proof, from the first move to the limiting ratio",
    "steps": [
      [
        "Build the graph",
        "Put r copies at each of m positions around a cycle. Join all pairs at neighboring positions, with no edges inside a position. A rotation or reflection lines up any two directed edges of the original cycle. Permute the copies in each group to match the two endpoints exactly.",
        4,
        "Theorem 1.2(iii) and §3"
      ],
      [
        "Forget the copy",
        "One step chooses between two neighboring positions with equal probabilities. It also chooses a uniform copy at the new position. These choices are independent because every one of the 2r possible destinations is equally likely.",
        3,
        "Lemma 2.1"
      ],
      [
        "Hit the position",
        "Cut the ring at the target position and label both ends of the resulting segment 0 and m. The mean h(j) from position j equals one step plus the average of the two neighboring means. The quadratic h(j) = j(m − j) satisfies this recurrence and vanishes at both ends.",
        4,
        "Theorem 1.1, first-step equation"
      ],
      [
        "Find the copy",
        "Each visit to the right position succeeds with probability 1/r. There are r − 1 failed visits on average, each costing another m steps in expectation. If the starting vertex is a different copy at the target position, wait for the first return as well.",
        3,
        "Theorem 1.2(i)"
      ],
      [
        "Compare two clocks",
        "The longest mean round trip occurs across the ring. A random pair can be identical, so include zero in the average. The mean over all ordered pairs is (m² − 1)/6 + (r − 1)m. At fixed r the maximum one-way time grows like m²/4 and the mean like m²/6.",
        4,
        "Theorems 1.2(ii) and 1.1"
      ],
      [
        "Keep the slow mode",
        "An average over neighboring copies sends a function with zero sum in every group to zero. Functions constant in each group evolve exactly as on the cycle. The second eigenvalue is cos(2π/m), so the reciprocal spectral gap grows like m²/(2π²).",
        4,
        "Transition matrix and cycle spectrum"
      ],
      [
        "Read the limit",
        "With r fixed, n = rm. Both the longest mean round trip and the relaxation time have order n², and the ratio of the longest to the average mean round trip tends to 3/2. The paper asks what survives after identifying vertices with identical neighborhoods.",
        4,
        "End of Theorem 1.1 and Question 1.4 on p. 3"
      ]
    ],
    "theorem": [
      "Theorem 1.1 · Three quantities on a ring of copies",
      "Replace each of m ≥ 4 cycle positions by r ≥ 2 copies, joining all pairs in consecutive groups. This graph is arc-transitive and has n = rm vertices of degree 2r. For distinct vertices the mean hitting time is j(m − j) + (r − 1)m at nonzero offset j, and rm at offset zero. The maximal mean commute is 2⌊m²/4⌋ + 2(r − 1)m, the mean hitting time is (m² − 1)/6 + (r − 1)m and the relaxation time is 1/(1 − cos(2π/m)).",
      "As m grows with r fixed, the first and third quantities grow like n²/(2r²) and n²/(2π²r²). The maximal mean commute divided by twice the mean hitting time tends to 3/2.",
      2
    ],
    "limit": "The sliders show exact mean times from the formulas with rounded decimals. A single walk may finish much earlier or later. Offset zero selects another vertex in the same group. The theorem also covers m = 4, when the graph is complete bipartite.",
    "next": [
      "distinct-windows-prescribed-distances",
      "Here several vertices have the same neighbors. Now see how to keep two starting points on a loop distinguishable by reading a short block of symbols."
    ]
  },
  'z24453740':{
    rank:90,record:24453740,walk:'walks/entropy-bound/',walkLabel:'Explore four degree cutoffs and balance two levels',lab:'entropy',title:'How far does the entropy bound go?',kind:'Boolean functions',
    question:'How much uncertainty can a Boolean function have in its Fourier spectrum for each unit of influence?',
    insight:'Think of a random set of coordinates. Its probability is the square of the corresponding Fourier coefficient. Its mean size is the influence, and its uncertainty in bits is the Fourier entropy.',
    steps:[
      ['Count the bits','The Fourier weights sum to one. If all the weight is on a single set, there is no uncertainty. Equal weights on four sets give two bits. The degree tells us the largest size a set of positive weight can have.',1,'Fourier weights'],
      ['Use the signs','Average the function against a product of k signs while holding the other coordinates fixed. The numerator is an even integer. Each nonzero average has magnitude at least 2 raised to 1 − k. This relates an individual weight to the sum of weights on all its supersets.',2,'Granularity'],
      ['Group by size','Add the estimates for sets of equal size. A set of size j contains exactly binom(j, i) subsets of size i. Those counts let us replace many individual coefficients by a bound for each level. The largest level bound controls the ratio. At degree two, move the slider until the two values agree.',3,'Level bounds'],
      ['Test the cutoff','The certified upper estimate at degree 41 is 7.731784. At 42 the profile bound is at least 7.783666. The comparison value 7.77078 lies between them. Oddness, evenness and balance remove some possible weights and produce different cutoffs.',5,'Table 2']
    ],
    theorem:['Entropy and influence through degree 41','For every nonconstant Boolean function of degree at most 41, the Fourier entropy in bits is at most 7.731784 times the total influence.','The theorem uses a single profile bound for every function up to that degree. A nonconstant function has positive influence, so dividing both sides gives a bound on the ratio.',3],
    limit:'A lower bound on the optimized estimate is not a lower bound on the ratio attained by a Boolean function. The crossing at 42 leaves that question open.',
    next:['2310.03165','Compare another threshold. What can the edge of a reference spectrum tell us about a data matrix?']
  },
  "2503.01922":{
    "rank": 97.7,
    "lab": "penalty",
    "walk": "walks/pruning-by-random-matrix-theory/",
    "walkLabel": "Follow both theorem statements, the loss calculations and the reported results",
    "title": "What changes when you remove a layer’s noise?",
    "kind": "Machine learning",
    "question": "If you take a matrix apart, how much can the loss fall when you discard one piece?",
    "insight": "There are two costs to track. A classifier pays for poor predictions and for the size of its weights. A pruning argument needs to control what happens to both.",
    "steps": [
      [
        "Locate the noise scale",
        "For a tall matrix of independent, identically distributed entries of mean zero and variance σ², take squared singular values divided by the row count. As the aspect ratio approaches c, the limiting bulk has upper edge σ²(1 + √c)². A finite spike above the edge raises a question about that direction’s role.",
        6,
        "Theorem 2.2"
      ],
      [
        "Set the width condition",
        "The middle layer is square with width N. Equation (16) compares the size of the output weights times the size of the first-layer signal to a power of N. For each training input the ratio must tend to zero. This keeps the outer layers from magnifying the middle layer’s noise too much.",
        12,
        "Assumption 1 and equation (16)"
      ],
      [
        "Separate two terms",
        "At a fixed training time write the middle layer as W₂ = S₂ + R₂. The model puts centered Gaussian noise in R₂ and imposes rank and separation conditions on S₂. Keep the rest of the network fixed. Loss (22) includes cross-entropy and a squared-norm penalty with weight μ.",
        13,
        "Assumptions 2–3 and equation (22)"
      ],
      [
        "Hold the training time fixed",
        "Replace W₂ by S₂ at a fixed time. Theorem 4.2 compares the losses as width grows. The preceding Theorem 4.1 takes the training limit first and assumes that training converges to a local minimum.",
        14,
        "Theorem 4.2 and equation (26)"
      ],
      [
        "Check what the network predicts",
        "A small change in each output controls the change in the part of the loss that depends on the predictions. Lemma 4.4 bounds the change for an input s with high probability. Read the factors in the bound to see why width alone cannot justify the argument.",
        16,
        "Equation (30) of Lemma 4.4"
      ],
      [
        "Account for the penalty",
        "The proof turns to the contribution of the small singular directions. Orthogonal directions contribute separate squares to the Frobenius norm. For an arbitrary split, however, the difference of squares also contains twice the inner product of the two components. Try the cancellation example below.",
        47,
        "Appendix D.3, proof of Theorem 4.2"
      ],
      [
        "Return to an experiment",
        "Read the first pair of columns for DeiT-S. Top-1 accuracy moves from 79.80% to 78.91%, a difference of 0.89 percentage points. The reported saving of 23.72% concerns floating-point operations. The theorem does not predict either number.",
        12,
        "Table 1"
      ]
    ],
    "theorem": [
      "Theorem 4.2 · A bound at fixed training time",
      "Assume conditions 1–3 of the paper and use μ > 0 as in (22). Write L(W₂) and L(S₂) for the losses with the original and replaced layers. For fixed training time and every ε > 0, the probability that L(S₂) < (1 + ε)(L(W₂) − μ‖R₂‖²_F) tends to one as width N grows.",
      "The factor 1 + ε multiplies the entire parenthesis. This is a high-probability comparison in a limit. It gives no exact drop on a single finite network.",
      14
    ],
    "limit": "The picture uses two diagonal entries as coordinates. It measures μ‖W‖²_F before and after replacing W by S. It does not fit a noise distribution, train a model or compute cross-entropy. The μ = 0 preset sits outside the hypothesis of equation (22).",
    "next": [
      "2303.08986",
      "Count how many parameters remain if you store the retained directions in two smaller factors."
    ]
  },
  "cantor-families-variation":{
    "rank": 96,
    "kind": "Probability measures",
    "lab": "mixture",
    "title": "Reading the label back",
    "question": "When does mixing preserve every gap in probability?",
    "insight": "Imagine drawing a bag and then a ball. Can the ball tell you which bag it came from? If it can, the two stages of the experiment preserve more information than a bar chart might suggest.",
    "walkLabel": "Compare two bags that share an outcome",
    "next": [
      "least-imbalance-random-digit-series",
      "Now keep each individual law fixed and change how the variables depend on one another."
    ],
    "walk": "walks/cantor-families-variation/",
    "steps": [
      [
        "Find the largest gap",
        "Pick any event and compare its probability under two laws. The largest absolute difference is their total variation distance. For two labels, A and B, the gap for A already gives this distance. The gap for B has the same size and opposite sign.",
        1,
        "Variation convention"
      ],
      [
        "Keep the labels apart",
        "In the paper, a label is an infinite binary string. A continuous map π assigns each point of a Cantor set to a label. The entire support of the law with label t lies in the fiber π⁻¹(t). No two fibers overlap.",
        3,
        "Theorem 2.1, part 2"
      ],
      [
        "Mix the laws",
        "Choose a label using a probability law σ, then draw a point from its component. Call the resulting law Tσ. Given any event, its conditional probability is between zero and one. Averaging this function against two different label laws can change the answer by at most their total variation distance.",
        3,
        "Theorem 2.1, part 4"
      ],
      [
        "Read the label back",
        "The label of the observed point has law σ. Applying π to two mixtures cannot increase their distance, since every label event pulls back to an event of points. This gives the reverse inequality. The distances must agree.",
        4,
        "Section 2.1"
      ],
      [
        "Keep every mixture",
        "An extra difficulty is that the requested class of laws can fail to be convex. The construction controls the defining tests uniformly over all choices of σ. It also reserves spatial cells for finite configurations while satisfying conditions on tuples.",
        4,
        "Figure 1 and the witness argument"
      ]
    ],
    "theorem": [
      "Theorem 2.1 · A family with recoverable labels",
      "Under the hypotheses on page 3, the paper constructs a weakly continuous family of diffuse laws on disjoint Cantor fibers. Mixing embeds the label laws into the prescribed class and weakly open region, preserving total variation.",
      "The construction starts with a diffuse law of full support on a Polish space. The class contains the specified finite mixtures and is defined by tests that are weakly upper semicontinuous and uniformly equicontinuous for variation. Page 3 gives the additional tuple and witness conditions.",
      3
    ],
    "limit": "The two-label experiment illustrates the distance calculation. The paper builds uncountably many diffuse components and arranges additional constraints on their supports. The example with noisy labels deliberately loses recoverability."
  },
  "distinct-windows-prescribed-distances":{
    "rank": 98,
    "kind": "Symbolic dynamics",
    "lab": "words",
    "title": "A loop with no repeated windows",
    "question": "How many letters tell two places apart?",
    "insight": "On a loop of sixteen bits, each four-bit word can appear exactly once. A shift by any number of complete laps defeats this example. The paper chooses a loop after seeing which distances it must handle.",
    "walkLabel": "Compare all starting positions on an eight-symbol loop",
    "next": [
      "invariant-chaos-finite-orders",
      "Apply the distance test to several shifts of one orbit at once."
    ],
    "walk": "walks/distinct-windows-prescribed-distances/",
    "steps": [
      [
        "Read a window",
        "Read L symbols from a starting position. For each prescribed distance d, the word at every position must differ from the word starting d places later. Two windows may overlap and still differ.",
        1,
        "Distance condition (1)"
      ],
      [
        "Count possible words",
        "For the distances 1 through M the first M + 1 windows must all be different. A binary alphabet gives at most 2ᴸ words. For M = 15 the lower bound is four symbols. The loop in the example attains it.",
        2,
        "Counting lower bound"
      ],
      [
        "Locate the obstruction",
        "A single loop of length Q repeats all windows at every multiple of Q. The construction gives two ways to traverse one circuit. A marker changes the traversal time by a bounded amount p, while each long enough window still reveals a position on the circuit.",
        3,
        "Section 2.1 and Figure 1"
      ],
      [
        "Bound the drift",
        "Choose a target average lap length β. Round the planned start jβ of each lap down to a multiple of p. Rounding absolute starts keeps the timing error bounded over many laps. A collision would put d within 4p of some positive multiple of β.",
        3,
        "Timing estimate"
      ],
      [
        "Avoid the list",
        "Each listed distance excludes only a small fraction of the candidate reciprocal lap lengths. Choosing the circuit size proportional to the number of distances leaves an admissible choice. The cost of marking the positions gives the logarithmic window length.",
        3,
        "Parameter exclusion"
      ]
    ],
    "theorem": [
      "Theorem 2.1 · Prescribed distances",
      "For a mixing shift of finite type with positive entropy h, the worst minimum window length over lists of M positive distances is (log M)/h up to an additive constant depending on the shift.",
      "The paper proves a positive entropy estimate for the subshift satisfying the restrictions and obtains periodic solutions. Theorem 2.2 treats the separate question of a prescribed period.",
      2
    ],
    "limit": "This example uses a fixed binary cycle. It can test particular gaps. Handling every finite list requires a construction tailored to that list, and a general shift can forbid many binary patterns."
  },
  "invariant-chaos-finite-orders":{
    "rank": 95,
    "kind": "Dynamical systems",
    "lab": "tuple",
    "title": "When three points pull apart",
    "question": "Can every finite group of points take turns clustering and separating?",
    "insight": "For a pair there is only one distance. For three points a single short gap can spoil separation, while a single long gap can spoil closeness. Watch both extremes change as one point moves.",
    "walkLabel": "See two opposite events approach upper density one",
    "next": [
      "tracking-costs-distributional-chaos",
      "What happens if these alternating behaviors must also respect a prescribed budget for errors?"
    ],
    "walk": "walks/invariant-chaos-finite-orders/",
    "steps": [
      [
        "Include every shift",
        "Forward invariance means that if x belongs to the set, every later point of its orbit belongs too. So a theorem about triples has to handle x, Tᑫx and T²ᑫx whenever they are distinct, with a scale that works for every lag q.",
        1,
        "What invariance costs"
      ],
      [
        "Take both extremes",
        "Follow a tuple in time. Closeness means that its largest pairwise distance is small. Separation means that its smallest distance exceeds one positive scale fixed for the entire order. These tests behave differently as soon as there are three points.",
        2,
        "Definition (1)"
      ],
      [
        "Change the endpoint",
        "Each of the two events must have upper density one. They may use different sequences of endpoints. Alternating blocks illustrate how this works. Adding a block m times as long as the whole past gives its event a share of at least m/(m + 1).",
        2,
        "Upper density"
      ],
      [
        "Separate the lags",
        "The proof needs separation along long intervals. Its construction uses sparse visits to two separated targets and two coprime spacings to handle different residues of the lags. The fixed point also makes it possible to impose common close behavior.",
        4,
        "Figure 1 and the two criteria"
      ],
      [
        "Test the hypothesis",
        "The paper constructs mixing systems that lose the uniform separation property at higher orders. For instance, when r = 2 in Theorem 2.2, an infinite invariant set cannot have the asserted uniform scrambling scale at order three.",
        3,
        "Theorem 2.2"
      ]
    ],
    "theorem": [
      "Theorem 2.1 · One invariant set for all finite orders",
      "Let T be a continuous map on a compact metric space with at least two points and a fixed point. If T is exact, or surjective with specification, the paper constructs a dense forward-invariant set that is distributionally scrambled for every finite order k ≥ 2.",
      "Exactness means that each nonempty open set eventually maps onto the whole space. The separation scale may depend on k. Under a Lipschitz assumption the theorem also gives a polynomial choice of that scale.",
      3
    ],
    "limit": "The three points show what to measure at one instant. They do not realize a chaotic orbit. The second example isolates the count of times and leaves the orbit construction to the paper."
  },
  "least-imbalance-random-digit-series":{
    "rank": 94,
    "kind": "Probability and coupling",
    "lab": "digits",
    "title": "Why a third row changes the average",
    "question": "How far must the average of three Cantor variables wander from one half?",
    "insight": "Pair a number with its reflection about ½. Their sum is exactly 1. Adding a third row changes the problem, because there is no partner left for it. The preprint asks how well all three rows can cooperate.",
    "walkLabel": "Inspect the twenty weighted triples in the certificate",
    "next": [
      "cantor-families-variation",
      "Compare arranging the dependence between rows with recovering the label of a component in a mixture."
    ],
    "walk": "walks/least-imbalance-random-digit-series/",
    "steps": [
      [
        "Keep the row laws",
        "A fair bit in position j contributes either 0 or (b − 1)/bʲ. The bits within each row are independent. Across rows you can choose any dependence that preserves those laws. The objective is the expected absolute distance of their average from ½.",
        1,
        "Equation (1)"
      ],
      [
        "Try one reflected pair",
        "Flipping every bit gives a variable with the same law and value 1 − X. That pair sums to one. A third variable Y leaves a deviation |Y − ½|/3. At base three its expectation is 1/9, because conditioning on the first digit gives means 1/6 and 5/6 on opposite sides of ½.",
        2,
        "Reflection and the target value"
      ],
      [
        "Split by the first bit",
        "The lower bound uses the number of ones in the first column. The next digits can help most when low tail values follow high first columns. Sorting tails by their ranks gives a bound on how much compensation any coupling can achieve.",
        4,
        "Proof of Proposition 2.2"
      ],
      [
        "Coordinate the tails",
        "In the high case, two rows start with 1. The sum is [2(b − 1) + T₁ + T₂ + T₃]/b, with each rescaled tail between 0 and 1. To keep this sum at least 3/2 the tails must total at least (4 − b)/2. Reflect the high case to get the low case.",
        7,
        "Condition (15)"
      ],
      [
        "Check the finite list",
        "The paper lists twenty triples with integer weights totaling 32. Each entry fixes five bits of a rank. These prefixes suffice to bound the tails from below, since later digits contribute nonnegative amounts. At b = 8/3 and above, a polynomial inequality checks the required bound for every triple.",
        10,
        "Proposition 4.2"
      ]
    ],
    "theorem": [
      "Proposition 4.2 · Three fair digit series",
      "For three fair digit series of base b ≥ 8/3, the least expected absolute deviation of their average from ½ is (b − 1)(2b − 5) / [6b(2b − 1)]. The corresponding value for the sum is three times as large.",
      "At b = 3, the claimed minimum is 1/45 for the average, compared with 1/9 for the reflected pair and remaining row. The proposition extends equation (5) on page 2 down to base 8/3.",
      10
    ],
    "limit": "The examples compare three fair rows within the stated range. They show what these couplings achieve. The proof that no other coupling can do better needs a matching lower bound. See the paper for the role of AI in the arguments and writing."
  },
  "tracking-costs-distributional-chaos":{
    "rank": 93,
    "kind": "Symbolic dynamics",
    "lab": "tracking",
    "title": "How many errors does agreement cost?",
    "question": "How accurate can a copy be if every group must keep coming together?",
    "insight": "Each copy may change a symbol with a probability that tends to zero. How can a rule spend that shrinking allowance to create long stretches of agreement, even between copies of unrelated inputs?",
    "walkLabel": "Group terms in the tracking test and find the dividing line",
    "next": [
      "distinct-windows-prescribed-distances",
      "See how to force different windows at a prescribed list of distances."
    ],
    "walk": "walks/tracking-costs-distributional-chaos/",
    "steps": [
      [
        "Fix the observation times",
        "In ordinary time the ith observation reads symbol i − 1. Allow a linear budget b(N) = N. A test passes if there are arbitrarily long prefixes on which the fraction of failures becomes arbitrarily small. Each test may use its own prefixes.",
        2,
        "Schedule and budget (1)"
      ],
      [
        "Double the budget",
        "Start at T₀ = 1 and ask when the budget first reaches twice the last threshold. Here Tⱼ = 2ʲ. At the corresponding symbol position 2ʲ − 1 the allowable probability of a copying error is e at that position.",
        3,
        "Equation (3)"
      ],
      [
        "Count simultaneous errors",
        "Sample k input–output pairs independently. On a long block of almost perfect agreement, the proof shows why each copy usually needs a positive fraction of errors. Independence across copies raises the probability bound to the kth power. Within a single copy the errors can depend on each other.",
        4,
        "Section 3.1, Figure 2"
      ],
      [
        "Spend the allowance",
        "For the converse, the construction assigns long intervals to sets of random bit streams with specified initial digits. Divergence provides enough total volume to cover every choice of the random bits at each stage. Refining the input regions addresses all distinct tuples.",
        4,
        "Construction outline"
      ],
      [
        "Locate the threshold",
        "For the example eₜ = (1 + log₂(t + 1))⁻ᵅ, the sampled terms are (1 + j) raised to the power −αk. The harmonic series lies exactly at αk = 1. The sum diverges at and below that threshold, precisely the regime that permits tracking.",
        3,
        "Apply the criterion"
      ]
    ],
    "theorem": [
      "Theorem 3.1 · Tracking in ordinary time",
      "For a one-sided mixing shift of finite type with positive entropy and a positive nonincreasing error allowance tending to zero, the test here admits the required embedding through order k exactly when the sum of the kth powers of e at positions 2ʲ − 1 diverges.",
      "The image gives agreement at every scale and separation at the paper’s specified window length. The full statement covers a countable list of schedules and budgets. Each resulting series must diverge.",
      3
    ],
    "limit": "The slider uses one family of allowances and ordinary time. Its graph displays fifteen terms. The conclusion uses the convergence criterion for sums of reciprocal powers, independently of the graph."
  },
  '2210.08415':{
    rank:97.5,lab:'slab',title:'Can lower loss mean fewer correct answers?',kind:'Learning theory',
    question:'What can keep a classifier accurate while its loss decreases?',
    insight:'For four binary examples, let every correct-class margin start at 0.2. Change three margins to 2 and one to −0.2. The mean log loss falls from about 0.60 to 0.29, yet accuracy falls from 100% to 75%. The paper looks for conditions that prevent large drops after a strong start.',
    steps:[
      ['Measure the margin','Subtract the largest competing score from the score of the correct class. A positive gap counts as correct. In the binary example above, a gap m gives loss log(1 + exp(−m)). Improving several already positive gaps can compensate for moving another through zero.',5,'Definition 1.1'],
      ['Cut a slab','Pick a unit normal u and a center s. The points with |(x − s) · u| ≤ w/2 form a slab of width w. In the plane this is the strip between two parallel lines. The blue strip in the example has this width. The green extension doubles it.',12,'Definition 3.1'],
      ['Compare masses','A truncation clips the slab to an allowed region. As width grows by a factor κ, the mass must reach at least the smaller of δ and (1 + σ) times its previous value. The condition covers a prescribed family and range of scales. In this example all points have equal weight and the full strip grows by κ = 2. Set the starting width to 40 and then to 80.',13,'Definitions 3.2–3.3'],
      ['Use the starting margin','At the starting time most data must have a sufficiently large positive gap, and the theorem also excludes a far negative tail. The required margin, width scales and network constants are linked by inequalities. A high count of correct labels by itself leaves their distances from zero unknown.',16,'Theorem 3.6, conditions (17)–(18)'],
      ['Group small margins','Under the hypotheses of the proof, the mass near the decision boundary is constrained by how the mass grows across widths. Work backward from the bound on points below the target margin. Each available growth step gives a tighter bound in the thinner interval. Group the remaining gaps in bands whose endpoints grow by κ.',42,'Section 6, interval estimates'],
      ['Pay for each error','For each band, multiply its mass bound by an upper bound on loss there. Add the contributions. Training loss stays below this starting loss. Each error costs at least log 2, so an upper bound on loss gives a lower bound on accuracy. The floor is informative when C₂ is small.',43,'Section 6, loss estimate (53)']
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
    rank:97,record:25408391,walk:'walks/equal-periodic/',walkLabel:'Try three illustrated experiments and compare the page references for both editions',lab:'jumps',title:'What a round trip can hide',kind:'Dynamical systems',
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
    theorem:['Theorem 3.1 · Atanassov’s conjecture','Consider a finite face-to-face triangulation of a convex d-polytope with n vertices. Give the original vertices distinct labels and each new vertex a label of its smallest containing face. At least n − d small d-simplices carry d + 1 distinct labels.','When the polytope is itself a simplex, n = d + 1 and the bound becomes one. That recovers the existence part of Sperner’s lemma. The polygon experiment realizes equality, while another triangulation can have more complete pieces.',4],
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
  },
  'z25015523':{
    rank:92.4,record:25015523,walk:'walks/sandpile-identity/',walkLabel:'Compute the identity from grains, then pull the even square apart into the odd one',lab:'sandpile',title:'One row and one column more',kind:'Sandpiles',
    question:'How is the identity of the sandpile group on a square of odd side related to the one on the even side below it?',
    insight:'Its potential is the even potential with the central row and column repeated, and the heights follow from that.',
    steps:[
      ['Write the identity as a Laplacian','For each n there is a unique integer function u_n vanishing off the square with discrete Laplacian e_n, and −u_n counts the topplings when e_n + e_n is stabilized.',4,'Lemma 2.2'],
      ['Order the even potential','Comparing translates of the potential minus a quadratic orders its values next to the centre lines, and gives 0 ≤ A_x ≤ 2 for the difference A_x = u_{2c}(x, c − 1) − u_{2c}(x, c) along the seam.',5,'Lemma 3.1 and Corollary 3.2'],
      ['Burn the arm word','Every nonempty set of positions on the central row contains one whose proposed height b_x is at least its number of neighbours in the set.',5,'Lemma 4.1'],
      ['Duplicate the cross','Repeating the central row and column of the even potential produces a function whose Laplacian is stable, is 0 at the centre and takes the values b_x on the arms.',6,'Lemma 5.1'],
      ['Check recurrence','The sites outside the cross can be burnt first, in the order in which e_{2c} burns, and the restriction to the cross has no forbidden subconfiguration. So the duplicated configuration is recurrent, and it is therefore the identity.',6,'Lemma 5.2 and proof of Theorem 1.1']
    ],
    theorem:['Theorem 1.1 · The odd identity from the even one','Let c ≥ 1, and let φ(i) = i for i ≤ c, φ(c + 1) = c and φ(i) = i − 1 for i ≥ c + 2. Then u_{2c+1}(i, j) = u_{2c}(φ(i), φ(j)). Off the central cross the heights of e_{2c+1} are those of e_{2c}, the centre has height 0, and the four arm sites at distance c + 1 − x from the centre have height b_x = u_{2c}(x − 1, c) + u_{2c}(x + 1, c) − 2u_{2c}(x, c).','The relation was reported as an observation by Dhar, Ruelle, Sen and Verma, who credit Ruelle.',2],
    limit:'The theorem writes the arm heights through the even potential. It does not describe the arms explicitly, and the rule of Dartois and Magnien, one grain less than the neighbouring height, fails at side 18.',
    next:['z24143547','Look at corners in sandpile aggregates grown on a background of holes.']
  },
  'z25163681':{
    rank:92.3,record:25163681,walk:'walks/tribonacci-boundary/',walkLabel:'Draw the fractal from coin flips and close in on its edge with the boundary automaton',lab:'rauzy',title:'The edge of a random fractal',kind:'Rauzy fractals',
    question:'What is the dimension of the boundary of the Rauzy fractal when the tribonacci substitution may replace 2 by 13 or by 31, chosen afresh at every occurrence?',
    insight:'Compare the cells of the random fractal with the tiling given by the ordinary tribonacci substitution, and count the cells that stay on the edge.',
    steps:[
      ['Read the fractal from a digit graph','Each subtile is the set of sums of αʲdⱼ along infinite paths in a graph with seven edges, so it is made of shrunken copies of subtiles.',3,'Lemma 2.1'],
      ['Cover the plane with one marginal','When every 2 becomes 13, the translates of the fractal by a lattice cover the plane, and two distinct cells of one depth inside one translate have disjoint interiors.',4,'Lemma 4.1'],
      ['Compare fixed cells with random cells','A state records a tribonacci letter and the set of random cells that can still meet its cell. The offsets between cells are integer vectors in a bounded box, so there are finitely many states.',5,'Section 4'],
      ['Recognise the boundary','A state’s cell lies inside the fractal exactly when no empty state can be reached from it. The boundary consists of the limits of paths from the starting states along which every state has a nonempty set and can still reach an empty one.',5,'Lemma 4.2'],
      ['Count paths and spread a measure','The reduced automaton has one cyclic component, with 29 states and Perron root ψ. Counting paths gives the upper bound and a measure on the component gives the lower bound.',6,'Proof of Theorem 1.1']
    ],
    theorem:['Theorem 1.1 · The boundary dimension','For 1 → {12}, 2 → {13, 31}, 3 → {1} the boundary of the Rauzy fractal has Hausdorff dimension 2 log ψ / log λ ≈ 1.2545420790, with λ the tribonacci number and ψ the real root of x³ − x² − 1.','The proof is computer-assisted, in exact integer and rational arithmetic. It answers a question of Gohlke, Mitchell, Rust and Samuel for this substitution.',2],
    limit:'One substitution is treated. The 29 states come from a computation and are not interpreted, and the boundary dimension for the random tribonacci substitution 1 → {12, 21}, 2 → {13}, 3 → {1} is left open.',
    next:['z25164659','See how smooth the Rauzy measure is for the random tribonacci substitution, a relative of this one.']
  },
  'z25157917':{
    rank:92.2,record:25157917,walk:'walks/dyadic-passage/',walkLabel:'Sample a random fractal, trace its best directed path and watch the score grow level by level',lab:'passage',title:'The richest path through a random fractal',kind:'Fractal percolation',
    question:'How many retained sites can a directed path collect in dyadic fractal percolation at level n?',
    insight:'Find one finite depth at which the number of ordered blocks has mean above one, then repeat it through the levels below.',
    steps:[
      ['Round to closed cubes','The maximum over lattice sites agrees, within a constant depending only on the dimension, with a maximum over closed cubes.',3,'Lemma 2.1'],
      ['Join paths across scales','Paths inside coarse cubes that are ordered point by point can be concatenated, so the mean at depth m+n is at least the mean length of the longest such chain of cubes at depth m times the mean at depth n. Adding the scores of all retained cubes gives a bound from above.',3,'Lemma 2.2'],
      ['Find a profitable block','When 2^d p exceeds one, some fixed depth has on average more than one ordered cube that a path can visit in sequence.',4,'Lemma 2.3'],
      ['Control the moments','The normalised maximum has a uniform exponential moment, which gives the exponent as a limit and as an infimum over finite depths.',6,'Proposition 3.4'],
      ['Save a power','Holes near chords give a fixed geometric saving, so the exponent is strictly below one.',7,'Section 4']
    ],
    theorem:['Theorem 1.1 · Growth and continuity','For 2^(-d) < p < 1 there is γ in (0,1), with γ ≤ d + log2 p, such that log2 L_n / n tends to γ almost surely when the set survives. The same holds for the mean of L_n.','It covers orthant paths and space-time paths. The exponent is Lipschitz in log2 p.',1],
    limit:'No closed formula for the exponent is given, and the order 2^(γn) without subexponential factors is proved only in the plane.',
    next:['z25164881','Read the planar power saving that the fourth section extends.']
  },
  'z24338392':{
    rank:92.1,record:24338392,walk:'walks/kemeny-barbell/',walkLabel:'Reshape the barbell, watch a walker cross it and compare it with random graphs',lab:'barbell',title:'The slowest graphs for a random walk',kind:'Random walks on graphs',
    question:'How large can Kemeny\'s constant of a connected graph on n vertices be?',
    insight:'Group the vertices near large degrees into s vertices; each edge of a tree comparison then costs at most about s^2/8.',
    steps:[
      ['Use resistances','Kemeny\'s constant is a sum over pairs of vertices of the product of their degrees times their effective resistance, divided by the total degree.',3,'Lemma 2.1'],
      ['Group the large degrees','The closed neighbourhoods of the vertices of degree at least D form s vertices whose components have small total diameter.',3,'Lemma 3.1'],
      ['Compare with a tree','After the components are contracted, a spanning tree bounds the constant, up to an error term, by a sum over its edges of the degree weight on one side times that on the other, divided by the total degree.',4,'Lemma 3.2'],
      ['Bound each edge','Every tree edge contributes at most s^2/8 plus a term of order nD, and there are at most about n - s edges.',4,'Lemma 3.3'],
      ['Test the barbell','A function equal to -1 on one clique, +1 on the other and linear on the path bounds the relaxation time of the barbell from below.',5,'Proposition 4.1']
    ],
    theorem:['Theorem 1.1 · The largest values','Every connected simple graph on n ≥ 2 vertices has τ2 ≤ τ0 ≤ n^3/54 + (37/8) n^(5/2), and for n ≥ 6 a barbell has τ2 ≥ (n-2)(n-5)(n+3)/54.','So the maxima of both quantities are n^3/54 up to an error of order n^(5/2).',2],
    limit:'The exact maximiser for each n is not determined, and the size of the error term is open.',
    next:['z24201020','Read how Kemeny\'s constant compares with other times of a reversible chain.']
  },
  'z25488296':{
    rank:92,record:25488296,walk:'walks/last-vertex/',walkLabel:'Work a small case and step through the five moves of the walk',lab:'lastvertex',title:'Where does a random walk finish?',kind:'Random walks',
    question:'On a large symmetric graph, is the last vertex visited close to a uniformly random one?',
    insight:'Not necessarily. A walk on a thickened cycle can fill everything outside one arc, cross that arc leaving its middle unfinished, and fill the rest only later.',
    steps:[
      ['Set up the distance','Let V be the last new vertex of a walk from x, and d(G) the total variation distance between the law of V and the uniform law. On the complete graph d(G) = 1/n. Aldous and Fill asked about d(G) on large vertex-transitive graphs.',1,'Equation (1.1)'],
      ['Cut the walk','Start at a fixed vertex, take an almost surely finite stopping time τ before which the walk has not visited a set A, and let W be the last vertex visited from τ on. Then the chance that V is in A and W is not is at most 2d(G).',3,'Lemma 4'],
      ['Thicken a cycle','Replace every vertex of a cycle of length N by m = ⌊N/log N⌋ independent vertices and join neighboring positions completely. The position of the walk is a random walk on the cycle.',2,'Theorem 1(a)'],
      ['Run five stages','Five stages of the walk on the cycle cover every position outside an arc many times, cross the arc with few visits to its midpoint, and only then cover the arc. All five happen with probability bounded below.',4,'Lemma 6'],
      ['Compare the two endings','Take a run with all five stages in which the covering stages visit every vertex over their arcs and the crossing stage misses one over the midpoint. Then V is over the small arc and W is not. Such runs have probability bounded below, so Lemma 4 bounds d(G) from below.',5,'Lemma 7']
    ],
    theorem:['Theorem 1 · The last vertex need not be uniform','There are a constant η > 0 and a sequence of finite connected simple vertex-transitive graphs, with the number of vertices tending to infinity, such that d(G) ≥ η for every graph. They can be chosen as thickened cycles, or all of one degree.','Some set of vertices holds the last vertex with a probability that stays away from its share of the graph, so the starting vertex still matters at the end of the cover.',2],
    limit:'The paper does not compute η. For graphs of fixed degree the last vertex is uniform in the limit when D² = o(n), and there are examples with D² of order n log n where it is not. The range between is open.',
    next:['z23329729','Meet the same kind of thickened cycle, and ask how long it takes to find one particular copy.']
  },
  'z25503849':{
    rank:91.5,record:25503849,walk:'walks/five-cycle/',walkLabel:'Turn the two coordinate planes and test the step length that closes the orbit',lab:'fivecycle',title:'Five steps around a cubic table',kind:'Billiards',
    question:'Is there a smooth cubic table with a regular outer contact billiard orbit of period five?',
    insight:'A rotation of two complex planes preserves both the cubic and the symplectic form. At one step length it carries one end of a reflection to the other, so repeating it gives the orbit.',
    steps:[
      ['Define one step','At a table point q whose symplectic pole q* differs from q, two distinct points of the line through q and q* are related when q, q* and the two points have cross ratio −1.',1,'The correspondence'],
      ['Choose the cubic','With z = x + iy and w = u + iv, take F = Re(z²w − w² z̄) and the form dx ∧ dy + b du ∧ dv with b = √5 − 2. The complex zero set of F in projective space is smooth.',2,'Section 2'],
      ['Turn both planes','The map A(z, w) = (exp(iθ)z, exp(−2iθ)w) with θ = 2π/5 preserves F and the form, and its fifth power is the identity.',3,'Section 3'],
      ['Close the orbit','At the table point (1, 0, 1, 0) the step with t = tan(θ/2) has ends p− and p+ with A p− = p+. The five points obtained by applying A repeatedly are distinct, not on one line, and off the table.',3,'Section 3'],
      ['Check each step is smooth','Varying the table point and the line parameter gives maps to the two ends with nonzero derivative determinant, so every step is a local diffeomorphism.',4,'Section 4']
    ],
    theorem:['Theorem 1 · A regular five-cycle','An explicit real homogeneous cubic in four variables has a smooth zero set in CP³, and its real zero set has an outer contact billiard orbit of least period five. The vertices are pairwise distinct, noncollinear and strictly off the table, and each step lies on the graph of a smooth local diffeomorphism contained in the correspondence.','The orbit is written down explicitly, so it can be checked point by point.',2],
    limit:'The symplectic poles used at the five steps lie on the table. Whether a smooth cubic has a regular five-cycle with every pole off the table, and which other periods occur, is left open.',
    next:['z25408391','Follow a different question about periodic orbits and what their return data determine.']
  },
  'z25545528':{
    rank:91,record:25545528,walk:'walks/edge-colourings/',walkLabel:'Choose a triangle on 64 vertices and recover a vertex from its three colours',lab:'colours',title:'No two disjoint triangles alike',kind:'Graph colouring',
    question:'How few colours can the edges of a complete graph have if no two disjoint triangles carry the same three colours?',
    insight:'Make the colours say enough about one vertex that any triangle with the same three colours must contain it.',
    steps:[
      ['State the rule','An edge-colouring is admissible when no two vertex-disjoint triangles have the same multiset of colours, and g(n) is the least number of colours in such a colouring of the complete graph on n vertices. The colouring need not be proper.',1,'Theorem 1'],
      ['Make groups and labels','For q a power of two, take q² groups of q⁴ labels. Each group carries a line over a field with 8q elements and each label an affine function over a field with q² elements. Edges inside and between groups record different things.',3,'Section 2'],
      ['Read one or three groups','Three inside colours give two points of the line of the group, which names the group, and the smallest label. Three colours between groups name the three groups and two values of the affine function of one vertex.',4,'Proposition 2'],
      ['Read two groups','There is one inside colour and two between. The point at which the line is evaluated was chosen so that a single bit tells which group holds two of the vertices.',4,'Proposition 2'],
      ['Count the colours','At most 68q⁵ colours are used on q⁶ vertices. Taking q the least power of two with q⁶ ≥ n gives g(n) < 2176 n^(5/6).',5,'Upper bound']
    ],
    theorem:['Theorem 1 · Fewer than linearly many colours','For every integer n ≥ 2, ((n − 1)/80)^(3/4) ≤ g(n) < 2176 n^(5/6). In particular g(n)/n tends to 0.','This disproves the conjecture, stated with a question of Conlon, that g(n) grows linearly in n.',1],
    limit:'The bound 2176 n^(5/6) is below n only when n exceeds about 10²⁰, and for small n a simple colouring with n − 4 colours is better. The order of growth of g(n) is open.',
    next:['1708.07175','Follow another argument about what the labels on the corners of small simplices force.']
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
  return {...p,pdf:null,preprint:null,records:[r]};
}
const ref=(p,page,label)=>ext(pdfLink(guideEdition(p))+'#page='+page,icon('file',15)+' '+esc(label)+' · PDF p. '+page,'ref')+
  `<p><a class="text-btn" href="read/${paperHref(p)}?page=${page}${p.preprintEdition===2?'&amp;edition=github-2':''}">${icon('book',15)}Read page ${page} with notes</a></p>`;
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
          <p class="statement"><strong>${esc(statement)}</strong></p>
          <p>${p.id==='2607.07778'?`<strong>${esc(explain)}</strong>`:esc(explain)}</p>
          ${ref(p,n,'Read the source')}
          <p><a class="text-btn" href="workbench/${paperHref(p)}?result=1">Ask about this result</a></p>
        </details>
        <p class="scope"><strong>Scope.</strong> ${esc(g.limit)}</p>
      </div>
      <div class="lab" role="region" aria-label="Adjustable example" tabindex="-1"></div>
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
        <a class="text-btn" href="workbench/${paperHref(p)}?step=${i+1}">Ask about this step</a>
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
