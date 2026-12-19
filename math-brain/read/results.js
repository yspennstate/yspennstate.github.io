// Reading notes for the indicated files and pages. Formulas are typeset at build time.
export const resultExamples = [
 {
  "key": "closed",
  "paper": "z25408391",
  "edition": "25408391",
  "page": 1,
  "item": "note-closed",
  "label": "Theorem · equation (1)",
  "title": "Can a closed path detect a change of coordinates?",
  "statement": "For each finite integer r ≥ 1 the paper constructs an entire family of triangular 2 × 2 matrix maps with determinant one and r continuous derivatives. They live over a mixing Anosov map of the two-torus. Every closed orbit gives exactly the same product for every parameter. For distinct parameters a bounded measurable transfer with bounded inverse exists, yet every transfer fails to be continuous.",
  "example": "Suppose the first leg of a two-stop loop doubles a length and the second triples it. Use units five times smaller at the middle stop. An initial length of 1 then reads 10 halfway around. On the way home the factor is 3/5. The final reading is still 6.",
  "why": "In the displayed equation C is the change of frame. Along a loop, each intermediate C cancels with its inverse. Only the initial frame and its inverse remain. The next calculation shows why the matrix products here agree exactly.",
  "note": "The unit change illustrates cancellation. The paper uses two points at which the changes of frame must jump. The family may depend on r.",
  "slider": [
   "Middle scale",
   1,
   10,
   1,
   5
  ],
  "related": [
   [
    "return",
    "Trace a return product"
   ],
   [
    "jump",
    "See where continuity fails"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi>C</mi><mo stretchy=\"false\">(</mo><mi>f</mi><mi>x</mi><mo stretchy=\"false\">)</mo><mtext> </mtext><msub><mi>A</mi><mi>u</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mo>=</mo><msub><mi>A</mi><mi>t</mi></msub><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo><mtext> </mtext><mi>C</mi><mo stretchy=\"false\">(</mo><mi>x</mi><mo stretchy=\"false\">)</mo></mrow><annotation encoding=\"application/x-tex\">C(fx)\\,A_u(x)=A_t(x)\\,C(x)</annotation></semantics></math></span>"
 },
 {
  "key": "return",
  "paper": "z25408391",
  "edition": "25408391",
  "page": 3,
  "item": "note-return",
  "label": "Periodic data · §4",
  "title": "Why does the scale disappear?",
  "statement": "On a closed orbit the initial and final frames agree. The diagonal scales that contain the parameter commute with the diagonal stretch and cancel. Only a common shear and its inverse surround the stretch.",
  "example": "Take the shear U(1) sending (x, y) to (x + y, y). Start at (0, 6). Undo it to get (−6, 6). The stretch L(36) multiplies the first coordinate by 6 and the second by 1/6, giving (−36, 1). Restore the shear to get (−35, 1).",
  "why": "The shear affects the result. A diagonal scale inside the frame leaves it unchanged. This is why a return product can miss the parameter.",
  "note": "The numbers illustrate the matrix identity. The paper defines U and L on page 2. We chose 36 for the calculation. No particular orbit length is assumed.",
  "slider": [
   "Shear",
   -3,
   3,
   0.25,
   1
  ],
  "related": [
   [
    "jump",
    "Locate the two jumps"
   ],
   [
    "closed",
    "Return to the theorem"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi>U</mi><mo stretchy=\"false\">(</mo><mn>1</mn><mo stretchy=\"false\">)</mo><mi>L</mi><mo stretchy=\"false\">(</mo><mn>36</mn><mo stretchy=\"false\">)</mo><mi>U</mi><mo stretchy=\"false\">(</mo><mo>−</mo><mn>1</mn><mo stretchy=\"false\">)</mo><mrow><mo fence=\"true\">(</mo><mfrac linethickness=\"0px\"><mn>0</mn><mn>6</mn></mfrac><mo fence=\"true\">)</mo></mrow><mo>=</mo><mrow><mo fence=\"true\">(</mo><mfrac linethickness=\"0px\"><mrow><mo>−</mo><mn>35</mn></mrow><mn>1</mn></mfrac><mo fence=\"true\">)</mo></mrow></mrow><annotation encoding=\"application/x-tex\">U(1)L(36)U(-1)\\binom{0}{6}=\\binom{-35}{1}</annotation></semantics></math></span>"
 },
 {
  "key": "jump",
  "paper": "z25408391",
  "edition": "25408391",
  "page": 3,
  "item": "note-jump",
  "label": "Continuity · §4",
  "title": "Can the same ratio remove both jumps?",
  "statement": "In moving coordinates a continuous invertible transfer would have to be a constant diagonal matrix almost everywhere. Write ρ for its second diagonal entry divided by the first, and Δ for the parameter difference t − u. The two centers require ρ = 1 and ρ = exp(Δ).",
  "example": "Take Δ = log 4. The normalized jumps are ρ − 1 and ρ/2 − 2. At ρ = 1 they equal 0 and −1.5. At ρ = 2 they equal 1 and −1. Increasing ρ makes the first larger. Decreasing ρ makes the second more negative.",
  "why": "Even the best compromise leaves an absolute jump of at least 1 in this example. The proof needs only the simpler fact that the two required values disagree whenever Δ is nonzero.",
  "note": "The signs use the direction of the change of coordinates in equation (1). Ergodicity and full support are used to turn the almost everywhere statement into a restriction on continuity.",
  "slider": [
   "Ratio ρ",
   -1,
   5,
   0.1,
   2
  ],
  "related": [
   [
    "return",
    "Why the returns still agree"
   ],
   [
    "closed",
    "Return to the theorem"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi>ρ</mi><mo>−</mo><mn>1</mn><mo>=</mo><mn>0</mn><mo separator=\"true\">,</mo><mspace width=\"2em\"/><mi>ρ</mi><msup><mi>e</mi><mrow><mo>−</mo><mi mathvariant=\"normal\">Δ</mi><mi mathvariant=\"normal\">/</mi><mn>2</mn></mrow></msup><mo>−</mo><msup><mi>e</mi><mrow><mi mathvariant=\"normal\">Δ</mi><mi mathvariant=\"normal\">/</mi><mn>2</mn></mrow></msup><mo>=</mo><mn>0</mn></mrow><annotation encoding=\"application/x-tex\">\\rho-1=0,\\qquad \\rho e^{-\\Delta/2}-e^{\\Delta/2}=0</annotation></semantics></math></span>"
 },
 {
  "key": "edges",
  "paper": "2503.01922",
  "edition": "site",
  "page": 6,
  "item": "theorem-2.2",
  "label": "Theorem 2.2",
  "title": "Where does the bulk of the spectrum lie?",
  "statement": "Let W have N rows and M columns with M ≤ N. Assume independent, identically distributed entries of mean zero and finite positive variance σ². As N grows with M/N tending to c > 0, the empirical eigenvalue distribution of WᵀW/N approaches the Marchenko–Pastur law. Its edges are given below.",
  "example": "Start with 200 rows and 100 columns and double both dimensions together. With variance one and c = 1/2 the limiting edges are about 0.0858 and 2.9142.",
  "why": "In the first matrix each eigenvalue weighs 1/100. In the next each weighs 1/200. A fixed number of exceptional eigenvalues can lie outside the interval while their total weight goes to zero.",
  "note": "These edges describe a limiting distribution. Finite matrices can have eigenvalues outside them.",
  "slider": [
   "Aspect ratio c",
   0.01,
   1,
   0.01,
   0.5
  ],
  "related": [
   [
    "rank",
    "Check the signal threshold"
   ],
   [
    "split",
    "Apply the bulk estimate"
   ],
   [
    "buffer",
    "See a finite-size margin"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><msub><mi>λ</mi><mo>±</mo></msub><mo>=</mo><msup><mi>σ</mi><mn>2</mn></msup><mo stretchy=\"false\">(</mo><mn>1</mn><mo>±</mo><msqrt><mi>c</mi></msqrt><msup><mo stretchy=\"false\">)</mo><mn>2</mn></msup></mrow><annotation encoding=\"application/x-tex\">\\lambda_\\pm=\\sigma^2(1\\pm\\sqrt{c})^2</annotation></semantics></math></span>"
 },
 {
  "key": "rank",
  "paper": "2503.01922",
  "edition": "site",
  "page": 13,
  "item": "assumption-3",
  "label": "Assumption 3",
  "title": "Which singular values meet the hypothesis?",
  "statement": "The middle matrix is W₂ = R₂ + S₂. The signal S₂ has fixed rank r as width increases. Each nonzero singular value must exceed half the square root of the limiting upper edge λ₊ for R₂ᵀR₂.",
  "example": "For square noise of entry variance 0.64/N, the limiting edge is 4 × 0.64 = 2.56. Its square root is 1.6. A rank-two signal with singular values 1.5 and 0.9 satisfies the threshold. Replacing 0.9 by 0.8 fails it.",
  "why": "The eigenvalues of R₂ᵀR₂ are on a squared scale. Take a square root before comparing them with a singular value.",
  "note": "This checks only the signal hypothesis in equation (21). A finite observation of W₂ needs separate analysis.",
  "slider": [
   "Smaller signal",
   0.1,
   1.5,
   0.05,
   0.9
  ],
  "related": [
   [
    "edges",
    "Find the noise edge"
   ],
   [
    "limits",
    "Take the training limit"
   ],
   [
    "pruned",
    "Keep training time fixed"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><msub><mi>σ</mi><mi>i</mi></msub><mo stretchy=\"false\">(</mo><msub><mi>S</mi><mn>2</mn></msub><mo stretchy=\"false\">)</mo><mo>&gt;</mo><mstyle scriptlevel=\"0\" displaystyle=\"false\"><mfrac><mn>1</mn><mn>2</mn></mfrac></mstyle><msqrt><msub><mi>λ</mi><mo>+</mo></msub></msqrt><mo separator=\"true\">,</mo><mspace width=\"1em\"/><mn>1</mn><mo>≤</mo><mi>i</mi><mo>≤</mo><mi>r</mi></mrow><annotation encoding=\"application/x-tex\">\\sigma_i(S_2)&gt;\\tfrac{1}{2}\\sqrt{\\lambda_+},\\quad 1\\leq i\\leq r</annotation></semantics></math></span>"
 },
 {
  "key": "limits",
  "paper": "2503.01922",
  "edition": "site",
  "page": 13,
  "item": "theorem-4.1",
  "label": "Theorem 4.1",
  "title": "Which limit comes first?",
  "statement": "Under Assumptions 1–3, suppose training converges to a local minimum of the regularized loss in (22). For any positive tolerance, the probability that the Frobenius norm of R₂ is within it tends to one. The training limit comes first and the width limit follows.",
  "example": "Consider a snapshot with 1,000 rows and columns and centered entries of variance 0.64/1,000. The expected sum of squared entries is 1,000,000 × 0.00064 = 640. Multiplying that sum by 0.0001 gives 0.064 in expectation.",
  "why": "Many small entries can have a large total square. Holding the variance multiplier at 0.64 illustrates the scale of the norm before taking the training limit.",
  "note": "The calculation isolates the squared norm of R₂. The squared norm of R₂ + S₂ also has a cross term. The paper assumes three weight layers, the activations and outer-layer growth in Assumption 1, the Gaussian noise model of Assumption 2 and the fixed-rank signal of Assumption 3.",
  "slider": [
   "Matrix width N",
   100,
   2000,
   100,
   1000
  ],
  "related": [
   [
    "rank",
    "Read the rank hypothesis"
   ],
   [
    "pruned",
    "Compare the fixed-time result"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><munder><mrow><mi>lim</mi><mo>⁡</mo></mrow><mrow><mi>N</mi><mo>→</mo><mi mathvariant=\"normal\">∞</mi></mrow></munder><munder><mrow><mi>lim</mi><mo>⁡</mo></mrow><mrow><mi>t</mi><mo>→</mo><mi mathvariant=\"normal\">∞</mi></mrow></munder><mi>Pr</mi><mo>⁡</mo><mo stretchy=\"false\">{</mo><mi mathvariant=\"normal\">∥</mi><msub><mi>R</mi><mn>2</mn></msub><msub><mi mathvariant=\"normal\">∥</mi><mi>F</mi></msub><mo>≤</mo><mi>ε</mi><mo stretchy=\"false\">}</mo><mo>=</mo><mn>1</mn></mrow><annotation encoding=\"application/x-tex\">\\lim_{N\\to\\infty}\\lim_{t\\to\\infty}\\Pr\\{\\|R_2\\|_F\\leq\\varepsilon\\}=1</annotation></semantics></math></span>"
 },
 {
  "key": "pruned",
  "paper": "2503.01922",
  "edition": "site",
  "page": 14,
  "item": "theorem-4.2",
  "label": "Theorem 4.2",
  "title": "What is inside the correction to the loss?",
  "statement": "Under Assumptions 1–3, fix the training time and ε > 0. Drop R₂ from W₂ = R₂ + S₂. As width grows the probability of the inequality below tends to one. The absolute accuracy change is also at most some G(N) tending to zero with probability tending to one.",
  "example": "Suppose the loss is 0.50, μ times the squared Frobenius norm of R₂ is 0.10 and ε = 0.05. Subtract 0.10 first. Multiply the resulting 0.40 by 1.05 to obtain 0.42. The inequality is strict.",
  "why": "The multiplier acts on the entire difference. Loss includes a weight penalty, so a change in loss can coexist with a small change in the number of correct predictions.",
  "note": "The shorthand L(S₂) changes only the middle layer. The term subtracted in (26) is a squared noise norm times μ. The total penalty can include a cross term. The theorem requires the layer growth, Gaussian noise and fixed-rank hypotheses on pages 12 and 13. Equation (27) continues on page 15.",
  "slider": [
   "Subtracted term",
   0,
   0.45,
   0.01,
   0.1
  ],
  "related": [
   [
    "rank",
    "Check the hypotheses"
   ],
   [
    "limits",
    "Reverse the order of questions"
   ],
   [
    "one-object",
    "Compare a one-object guarantee"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi>L</mi><mo stretchy=\"false\">(</mo><msub><mi>S</mi><mn>2</mn></msub><mo stretchy=\"false\">)</mo><mo>&lt;</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>+</mo><mi>ε</mi><mo stretchy=\"false\">)</mo><mo fence=\"true\" stretchy=\"true\" minsize=\"1.2em\" maxsize=\"1.2em\">(</mo><mi>L</mi><mo stretchy=\"false\">(</mo><msub><mi>W</mi><mn>2</mn></msub><mo stretchy=\"false\">)</mo><mo>−</mo><mi>μ</mi><mi mathvariant=\"normal\">∥</mi><msub><mi>R</mi><mn>2</mn></msub><msubsup><mi mathvariant=\"normal\">∥</mi><mi>F</mi><mn>2</mn></msubsup><mo fence=\"true\" stretchy=\"true\" minsize=\"1.2em\" maxsize=\"1.2em\">)</mo></mrow><annotation encoding=\"application/x-tex\">L(S_2)&lt;(1+\\varepsilon)\\bigl(L(W_2)-\\mu\\|R_2\\|_F^2\\bigr)</annotation></semantics></math></span>"
 },
 {
  "key": "width",
  "paper": "2607.07778",
  "edition": "site",
  "page": 3,
  "item": "theorem-1.2",
  "label": "Theorem 1.2",
  "title": "Why does width matter when fitting noise?",
  "statement": "For one hidden layer of fixed width m, let the activation be continuous with K linear pieces. Set m̄ = (K − 1)m + 1. With probability at least 1 − δ, every such network whose training mean squared error is at most σ² − ε has at least the displayed Lipschitz constant.",
  "example": "For ReLU, K = 2. With n = 10,000 examples and width 100, m̄ = 101 and √(n/m̄) is about 9.95. At width 10,000 the same factor is just below 1.",
  "why": "Fitting below the average conditional noise variance σ² forces a sufficiently narrow network to vary rapidly somewhere. The calculation isolates the width factor. The logarithm and constants also affect the bound.",
  "note": "The samples are independent and identically distributed with labels in [−1, 1]. Take uniform sphere inputs in dimension d ≥ 3 or centered Gaussian inputs with covariance I/d and d ≥ 2 log(8n/δ). The domain D is the sphere or the closed ball of radius 2 respectively. Here 0 < ε ≤ σ², 0 < δ < 1 and n ≥ C₀ ε⁻² log(8/δ). The constants are absolute.",
  "slider": [
   "Width m",
   100,
   10000,
   100,
   100
  ],
  "related": [
   [
    "random",
    "Apply it to random signs"
   ],
   [
    "hinges",
    "Count the activation hinges"
   ],
   [
    "tail",
    "Start with a single function"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><msub><mrow><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">p</mi></mrow><mi>D</mi></msub><mo stretchy=\"false\">(</mo><mi>f</mi><mo stretchy=\"false\">)</mo><mo>≥</mo><msub><mi>c</mi><mn>0</mn></msub><mi>ε</mi><msqrt><mfrac><mi>n</mi><mrow><mover accent=\"true\"><mi>m</mi><mo>ˉ</mo></mover><mi>log</mi><mo>⁡</mo><mo stretchy=\"false\">(</mo><msub><mi>C</mi><mn>0</mn></msub><mover accent=\"true\"><mi>m</mi><mo>ˉ</mo></mover><mi>n</mi><mi>d</mi><mi mathvariant=\"normal\">/</mi><mi>ε</mi><mo stretchy=\"false\">)</mo></mrow></mfrac></msqrt></mrow><annotation encoding=\"application/x-tex\">\\mathrm{Lip}_D(f)\\ge c_0\\varepsilon\\sqrt{\\frac{n}{\\bar m\\log(C_0\\bar m n d/\\varepsilon)}}</annotation></semantics></math></span>"
 },
 {
  "key": "random",
  "paper": "2607.07778",
  "edition": "site",
  "page": 3,
  "item": "corollary-1.3",
  "label": "Corollary 1.3",
  "title": "Do the labels need to be fitted exactly?",
  "statement": "On the unit sphere in dimension d ≥ 3, give independent uniform points independent fair ±1 labels. For a continuous activation with a fixed number of linear pieces, the result applies to every one-hidden-layer network of a fixed width m that achieves mean squared error at most 1/2.",
  "example": "On an even-sized sample, predict half the labels exactly and predict zero on the rest. The average squared error is 1/2. Predicting zero everywhere would give 1.",
  "why": "Here the noise variance is 1. A gain of 1/2 in Theorem 1.2 suffices to obtain a lower bound, even when many predictions differ from the labels.",
  "note": "For 0 < δ < 1 and n ≥ C₁ log(8/δ) the bound holds with probability at least 1 − δ. Both constants depend only on the number of pieces. Whether any network at that width achieves those predictions is a separate question.",
  "slider": [
   "Exact fits out of 20",
   0,
   20,
   1,
   10
  ],
  "related": [
   [
    "width",
    "See the width bound"
   ],
   [
    "confidence",
    "Compare classification margins"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><msub><mrow><mi mathvariant=\"normal\">L</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">p</mi></mrow><msup><mi>S</mi><mrow><mi>d</mi><mo>−</mo><mn>1</mn></mrow></msup></msub><mo stretchy=\"false\">(</mo><mi>f</mi><mo stretchy=\"false\">)</mo><mo>≥</mo><msub><mi>c</mi><mn>1</mn></msub><msqrt><mfrac><mi>n</mi><mrow><mi>m</mi><mi>log</mi><mo>⁡</mo><mo stretchy=\"false\">(</mo><msub><mi>C</mi><mn>1</mn></msub><mi>m</mi><mi>n</mi><mi>d</mi><mo stretchy=\"false\">)</mo></mrow></mfrac></msqrt></mrow><annotation encoding=\"application/x-tex\">\\mathrm{Lip}_{S^{d-1}}(f)\\ge c_1\\sqrt{\\frac{n}{m\\log(C_1mnd)}}</annotation></semantics></math></span>"
 },
 {
  "key": "hinges",
  "paper": "2607.07778",
  "edition": "site",
  "page": 6,
  "item": "lemma-2.1",
  "label": "Lemma 2.1",
  "title": "How do two hinges build a clipped line?",
  "statement": "Each slope change of a continuous piecewise linear activation gives one shifted ReLU term, with coefficient equal to the change in slope. A width m network with K pieces therefore needs at most (K − 1)m such terms plus an affine function. For K = 1 it is affine.",
  "example": "Write x₊ for max(0, x). At t = −2 both positive parts vanish and the answer is −1. At t = 0.25 the first contributes 1.25 and the second 0, leaving 0.25. At t = 3 the result is 4 − 2 − 1 = 1.",
  "why": "The slope starts at 0, rises to 1, then falls back to 0. The coefficients are exactly +1 and −1.",
  "note": "Clipping is an example of formula (2). It uses the two breakpoints −1 and 1.",
  "slider": [
   "Input t",
   -3,
   3,
   0.05,
   0.25
  ],
  "related": [
   [
    "width",
    "See where the hinge count enters"
   ],
   [
    "slab",
    "Compare the geometry of a slab"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mrow><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">i</mi><mi mathvariant=\"normal\">p</mi></mrow><mo stretchy=\"false\">(</mo><mi>t</mi><mo stretchy=\"false\">)</mo><mo>=</mo><mo stretchy=\"false\">(</mo><mi>t</mi><mo>+</mo><mn>1</mn><msub><mo stretchy=\"false\">)</mo><mo>+</mo></msub><mo>−</mo><mo stretchy=\"false\">(</mo><mi>t</mi><mo>−</mo><mn>1</mn><msub><mo stretchy=\"false\">)</mo><mo>+</mo></msub><mo>−</mo><mn>1</mn></mrow><annotation encoding=\"application/x-tex\">\\mathrm{clip}(t)=(t+1)_+-(t-1)_+-1</annotation></semantics></math></span>"
 },
 {
  "key": "tail",
  "paper": "2607.07778",
  "edition": "site",
  "page": 8,
  "item": "lemma-5.4",
  "label": "Lemma 5.4",
  "title": "Why start with a single fixed function?",
  "statement": "Write z = y − E[y ∣ x]. Fix a single L-Lipschitz function f taking values in [−1, 1]. Under the concentration assumptions of §5 the probability that the sample average of z times (f(x) − E f) reaches ε/8 is bounded above by the expression below.",
  "example": "With dimension 100 and κ = 1, the multiplier of c₂ n ε² is 100 at L = 1. At L = 20 the ratio is 100/400 = 1/4 and the maximum selects 1.",
  "why": "Concentration makes it hard for a fixed function with small slope to track random label fluctuations. To handle a predictor chosen using the data, the proof also needs a uniform argument.",
  "note": "Assume independent, identically distributed samples, bounded labels in [−1, 1], κ-Lipschitz concentration as in Definition 5.1, L > 0 and 0 < ε ≤ σ². The constant c₂ is absolute.",
  "slider": [
   "Slope bound L",
   1,
   20,
   1,
   1
  ],
  "related": [
   [
    "width",
    "See the uniform conclusion"
   ],
   [
    "random",
    "Specialize to random signs"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi>exp</mi><mo>⁡</mo><mtext> ⁣</mtext><mrow><mo fence=\"true\">(</mo><mo>−</mo><msub><mi>c</mi><mn>2</mn></msub><mi>n</mi><msup><mi>ε</mi><mn>2</mn></msup><mi>max</mi><mo>⁡</mo><mrow><mo fence=\"true\">{</mo><mn>1</mn><mo separator=\"true\">,</mo><mfrac><mi>d</mi><mrow><msup><mi>κ</mi><mn>2</mn></msup><msup><mi>L</mi><mn>2</mn></msup></mrow></mfrac><mo fence=\"true\">}</mo></mrow><mo fence=\"true\">)</mo></mrow></mrow><annotation encoding=\"application/x-tex\">\\exp\\!\\left(-c_2 n\\varepsilon^2\\max\\left\\{1,\\frac{d}{\\kappa^2 L^2}\\right\\}\\right)</annotation></semantics></math></span>"
 },
 {
  "key": "confidence",
  "paper": "2210.08415",
  "edition": "site",
  "page": 5,
  "item": "definition-1.1",
  "label": "Definition 1.1",
  "title": "Did the correct class win?",
  "statement": "For an object s, let i(s) be its true class. Subtract the largest rival score from the correct score before softmax. A positive difference means the correct class wins. The paper measures accuracy by the mass of examples with strictly positive confidence.",
  "example": "The correct class is the second. With scores (1, 2.5, 1.7) the margin is 2.5 − 1.7 = 0.8. Raising the third score to 2.9 changes that margin to −0.4.",
  "why": "Softmax preserves the order of the scores. The sign tells us which class wins and the size tells us how far it is ahead.",
  "note": "A zero margin is a tie. It contributes nothing to accuracy under the strict convention in equation (7).",
  "slider": [
   "Third score",
   0,
   4,
   0.1,
   1.7
  ],
  "related": [
   [
    "good",
    "Classify a whole sample"
   ],
   [
    "stable",
    "Follow the training guarantee"
   ],
   [
    "one-object",
    "Check a pruning margin"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi>δ</mi><mi>X</mi><mo>=</mo><msub><mi>X</mi><mrow><mi>i</mi><mo stretchy=\"false\">(</mo><mi>s</mi><mo stretchy=\"false\">)</mo></mrow></msub><mo>−</mo><munder><mrow><mi>max</mi><mo>⁡</mo></mrow><mrow><mi>j</mi><mo mathvariant=\"normal\">≠</mo><mi>i</mi><mo stretchy=\"false\">(</mo><mi>s</mi><mo stretchy=\"false\">)</mo></mrow></munder><msub><mi>X</mi><mi>j</mi></msub></mrow><annotation encoding=\"application/x-tex\">\\delta X=X_{i(s)}-\\max_{j\\ne i(s)}X_j</annotation></semantics></math></span>"
 },
 {
  "key": "slab",
  "paper": "2210.08415",
  "edition": "site",
  "page": 13,
  "item": "definition-3.2",
  "label": "Definition 3.2",
  "title": "What stays fixed when a slab widens?",
  "statement": "A slab of width w consists of points within distance w/2 of a hyperplane with unit normal u through a center s. Intersect it with k half-spaces. The k cutting hyperplanes form its truncation set.",
  "example": "Center a vertical strip at the origin. At width 0.4 it extends from −0.2 to 0.2 horizontally. Keep the part below or on the line y = 1. Doubling the width to 0.8 extends the strip to ±0.4 and leaves the top cut where it was.",
  "why": "The doubling condition compares the same family of shapes with a larger width. Moving the cut at the same time would change the part of the data being compared.",
  "note": "Here w denotes the width and k = 1. The paper puts the width in the subscript of S.",
  "slider": [
   "Slab width",
   0.1,
   1,
   0.1,
   0.4
  ],
  "related": [
   [
    "doubling",
    "Test the mass condition"
   ],
   [
    "stable",
    "See what stability requires"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi mathvariant=\"normal\">∣</mi><mo stretchy=\"false\">(</mo><mi>x</mi><mo>−</mo><mi>s</mi><mo stretchy=\"false\">)</mo><mo>⋅</mo><mi>u</mi><mi mathvariant=\"normal\">∣</mi><mo>≤</mo><mi>w</mi><mi mathvariant=\"normal\">/</mi><mn>2</mn><mo separator=\"true\">,</mo><mspace width=\"1em\"/><msub><mi>v</mi><mi>i</mi></msub><mo>⋅</mo><mi>x</mi><mo>≤</mo><msub><mi>t</mi><mi>i</mi></msub></mrow><annotation encoding=\"application/x-tex\">| (x-s)\\cdot u |\\leq w/2,\\quad v_i\\cdot x\\leq t_i</annotation></semantics></math></span>"
 },
 {
  "key": "doubling",
  "paper": "2210.08415",
  "edition": "site",
  "page": 13,
  "item": "definition-3.3",
  "label": "Definition 3.3",
  "title": "Can doubling the width fail to add enough mass?",
  "statement": "At each required scale w = ℓκⁱ below β, increase the slab width by κ > 1. The mass of the wider slab must reach the smaller of the cap δ and (1 + σ) times the old mass. This applies to all the truncated slabs in the specified family.",
  "example": "At one scale take κ = 2, σ = 1/2 and δ = 0.9. If the original mass is 0.4, the target is 0.6. Widening to include mass 0.55 misses it. For mass 0.8 the target is capped at 0.9, so mass 0.92 passes.",
  "why": "This condition asks for a minimum increase in mass until a cap is reached. A tight cluster separated by a gap can defeat the increase for the chosen constants.",
  "note": "The calculation tests a single scale and slab with fixed constants. The full definition quantifies over a family and multiple scales.",
  "slider": [
   "Wider mass",
   0.4,
   1,
   0.01,
   0.55
  ],
  "related": [
   [
    "slab",
    "Draw a truncated slab"
   ],
   [
    "stable",
    "Apply the stability result"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mover accent=\"true\"><mi>μ</mi><mo>ˉ</mo></mover><mo stretchy=\"false\">(</mo><msub><mi>S</mi><mrow><mi>κ</mi><mi>w</mi></mrow></msub><mo stretchy=\"false\">)</mo><mo>≥</mo><mi>min</mi><mo>⁡</mo><mo stretchy=\"false\">{</mo><mi>δ</mi><mo separator=\"true\">,</mo><mo stretchy=\"false\">(</mo><mn>1</mn><mo>+</mo><mi>σ</mi><mo stretchy=\"false\">)</mo><mover accent=\"true\"><mi>μ</mi><mo>ˉ</mo></mover><mo stretchy=\"false\">(</mo><msub><mi>S</mi><mi>w</mi></msub><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">}</mo></mrow><annotation encoding=\"application/x-tex\">\\bar\\mu(S_{\\kappa w})\\geq\\min\\{\\delta,(1+\\sigma)\\bar\\mu(S_w)\\}</annotation></semantics></math></span>"
 },
 {
  "key": "stable",
  "paper": "2210.08415",
  "edition": "site",
  "page": 16,
  "item": "theorem-3.6",
  "label": "Theorem 3.6",
  "title": "What does the accuracy bound protect?",
  "statement": "For the class of networks and training sets in Theorem 3.6, sufficient margin at time t₀ gives the bounds below at every later training time. The constant C₂ is given by equation (20). The guarantee concerns training accuracy.",
  "example": "For illustration, suppose evaluating all of (20) gave C₂ = 0.12. Equation (19) would give accuracy at least 0.88 and loss at most 0.12 log 2, about 0.0832.",
  "why": "The starting test needs a large mass above the positive margin and no example below the negative cutoff. Once the conditions hold, the conclusion covers all later training times.",
  "note": "The paper assumes uniform doubling for a family of size-k truncation sets, with 0 < ℓ < 1. It applies to almost every network whose truncation set belongs to the family at t₀. Require dₘᵢₙβ/2 ≥ η, ξ′ in [dₘᵢₙℓ, dₘₐₓℓ] below η and δ₀ < δ. The good set must have mass greater than 1 − δ₀ and the bad set at −ξ′ must be empty. The chosen C₂ is hypothetical.",
  "slider": [
   "Illustrative C₂",
   0.01,
   0.5,
   0.01,
   0.12
  ],
  "related": [
   [
    "good",
    "Check the margin sets"
   ],
   [
    "doubling",
    "Check uniform doubling"
   ],
   [
    "confidence",
    "Compute a confidence"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">c</mi></mrow><mo stretchy=\"false\">(</mo><mi>t</mi><mo stretchy=\"false\">)</mo><mo>≥</mo><mn>1</mn><mo>−</mo><msub><mi>C</mi><mn>2</mn></msub><mo separator=\"true\">,</mo><mspace width=\"1em\"/><mrow><mi mathvariant=\"normal\">l</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">s</mi><mi mathvariant=\"normal\">s</mi></mrow><mo stretchy=\"false\">(</mo><mi>t</mi><mo stretchy=\"false\">)</mo><mo>≤</mo><msub><mi>C</mi><mn>2</mn></msub><mi>log</mi><mo>⁡</mo><mn>2</mn></mrow><annotation encoding=\"application/x-tex\">\\mathrm{acc}(t)\\geq 1-C_2,\\quad\\mathrm{loss}(t)\\leq C_2\\log 2</annotation></semantics></math></span>"
 },
 {
  "key": "good",
  "paper": "2210.08415",
  "edition": "site",
  "page": 15,
  "item": "definition-3.5",
  "label": "Definition 3.5 · equations (15) and (16)",
  "title": "Who is safely above the margin?",
  "statement": "Definition 3.5 uses the squares of the smallest and largest nonzero singular values of the product of the linear weight matrices, ignoring biases. Just below it, (15) and (16) split examples into good, bad and intermediate groups using a margin η ≥ 0.",
  "example": "Nonzero singular values 0.5, 1 and 2 give dₘᵢₙ = 0.25 and dₘₐₓ = 4. For four equally weighted objects with confidences 0.8, 0.3, −0.1 and −0.6 and margin 0.5, the first is good and the last is bad.",
  "why": "Both tests use a strict inequality. An example exactly on either threshold is outside both sets. An example can be correct with low confidence and still be outside the good set.",
  "note": "The stability theorem can use a different threshold for the bad set. The illustration uses the same margin in both directions.",
  "slider": [
   "Margin η",
   0,
   1,
   0.05,
   0.5
  ],
  "related": [
   [
    "confidence",
    "Compute individual confidence"
   ],
   [
    "stable",
    "Follow the stability argument"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><msub><mi>G</mi><mi>η</mi></msub><mo>=</mo><mo stretchy=\"false\">{</mo><mi>δ</mi><mi>X</mi><mo>&gt;</mo><mi>η</mi><mo stretchy=\"false\">}</mo><mo separator=\"true\">,</mo><mspace width=\"1em\"/><msub><mi>B</mi><mrow><mo>−</mo><mi>η</mi></mrow></msub><mo>=</mo><mo stretchy=\"false\">{</mo><mi>δ</mi><mi>X</mi><mo>&lt;</mo><mo>−</mo><mi>η</mi><mo stretchy=\"false\">}</mo></mrow><annotation encoding=\"application/x-tex\">G_\\eta=\\{\\delta X&gt;\\eta\\},\\quad B_{-\\eta}=\\{\\delta X&lt;-\\eta\\}</annotation></semantics></math></span>"
 },
 {
  "key": "split",
  "paper": "2303.08986",
  "edition": "site",
  "page": 12,
  "item": "note-split",
  "label": "Splitting a layer",
  "title": "At what rank does the split save parameters?",
  "statement": "The method estimates a noise bulk by fitting the Marchenko–Pastur law to the spectrum of WᵀW/N with BEMA. Retain k singular directions, distribute the square roots of the retained singular values across two factors, and place no activation between them.",
  "example": "A 784 by 1,000 matrix has 784,000 weights. A rank-k product stores 784k + 1,000k = 1,784k weights. At k = 439 it needs 783,176. At k = 440 it needs 784,960.",
  "why": "Removing singular directions creates a narrower intermediate dimension. A rank below the break-even point saves parameters. The factorization itself exactly represents the truncated matrix.",
  "note": "Only weight entries are counted. The example fixes k by hand. The proposed algorithm estimates which directions to retain from the fitted spectrum.",
  "slider": [
   "Retained rank k",
   1,
   784,
   1,
   439
  ],
  "related": [
   [
    "mnist",
    "See the MNIST result"
   ],
   [
    "edges",
    "Estimate a spectral edge"
   ],
   [
    "one-object",
    "Compare a one-object guarantee"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><msub><mi>W</mi><mi>k</mi></msub><mo>=</mo><mo stretchy=\"false\">(</mo><msub><mi>U</mi><mi>k</mi></msub><msqrt><msub><mi mathvariant=\"normal\">Σ</mi><mi>k</mi></msub></msqrt><mo stretchy=\"false\">)</mo><mo stretchy=\"false\">(</mo><msqrt><msub><mi mathvariant=\"normal\">Σ</mi><mi>k</mi></msub></msqrt><msubsup><mi>V</mi><mi>k</mi><mi mathvariant=\"normal\">⊤</mi></msubsup><mo stretchy=\"false\">)</mo></mrow><annotation encoding=\"application/x-tex\">W_k=(U_k\\sqrt{\\Sigma_k})(\\sqrt{\\Sigma_k}V_k^\\top)</annotation></semantics></math></span>"
 },
 {
  "key": "mnist",
  "paper": "2303.08986",
  "edition": "site",
  "page": 12,
  "item": "example-4.1",
  "label": "Example 4.1",
  "title": "What did twenty directions buy?",
  "statement": "In the paper’s two-layer ReLU example on MNIST, training for ten epochs gave 98% test accuracy. Keeping the top twenty singular values of the first layer and splitting it into two factors left 92% test accuracy.",
  "example": "The original first layer stored 784,000 weights. The two factors store 15,680 and 20,000 weights, or 35,680 in total. This is about 4.55% of the starting count. The test accuracy fell by six percentage points.",
  "why": "Weight storage and test accuracy measure different things. A large reduction in one came with a smaller change in the other in this run.",
  "note": "These are reported measurements for one network with 20 directions retained. The reported pair does not determine the accuracy at other ranks. The counts omit biases and the second layer.",
  "slider": [
   "Retained rank k",
   1,
   200,
   1,
   20
  ],
  "related": [
   [
    "split",
    "Compute storage at any rank"
   ],
   [
    "pruned",
    "Compare the loss estimate"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mn>20</mn><mo stretchy=\"false\">(</mo><mn>784</mn><mo>+</mo><mn>1000</mn><mo stretchy=\"false\">)</mo><mo>=</mo><mn>35,680</mn></mrow><annotation encoding=\"application/x-tex\">20(784+1000)=35{,}680</annotation></semantics></math></span>"
 },
 {
  "key": "one-object",
  "paper": "2310.03165",
  "edition": "site",
  "page": 24,
  "item": "theorem-5.4",
  "label": "Theorem 5.4",
  "title": "Which object keeps its classification?",
  "statement": "Fix one test object and a layer Wᵦ = Rᵦ + Sᵦ. The paper truncates singular values of Wᵦ below √λ₊ + ε. Conditional on the original classification confidence reaching E′, the new confidence is nonnegative with probability at least 1 − Cε(N), where Cε(N) tends to zero.",
  "example": "Suppose the original correct score is 2.3 and the largest rival score is 1.5. Their difference is 0.8. If the threshold from (31) were 0.7, the object would pass the initial margin test. If it were 0.9, that implication would give no guarantee.",
  "why": "The condition is on the score gap before pruning. A large gap gives room for the scores to move. An aggregate accuracy alone cannot tell us which objects pass the test.",
  "note": "Use the absolute value activation, Assumptions 1–3 of §5.3 and the signal threshold in (19). E′ depends on the object and the network. The example uses hypothetical thresholds. Equation (32) allows a tie in the conclusion.",
  "slider": [
   "Threshold E′",
   0,
   1.5,
   0.05,
   0.7
  ],
  "related": [
   [
    "buffer",
    "Set the singular value cutoff"
   ],
   [
    "confidence",
    "Compute the original confidence"
   ],
   [
    "pruned",
    "Compare the loss estimate"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><mi>Pr</mi><mo>⁡</mo><mo stretchy=\"false\">(</mo><mi>δ</mi><msub><mi>X</mi><mrow><mi mathvariant=\"normal\">a</mi><mi mathvariant=\"normal\">f</mi><mi mathvariant=\"normal\">t</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">r</mi></mrow></msub><mo>≥</mo><mn>0</mn><mo>∣</mo><mi>δ</mi><msub><mi>X</mi><mrow><mi mathvariant=\"normal\">b</mi><mi mathvariant=\"normal\">e</mi><mi mathvariant=\"normal\">f</mi><mi mathvariant=\"normal\">o</mi><mi mathvariant=\"normal\">r</mi><mi mathvariant=\"normal\">e</mi></mrow></msub><mo>≥</mo><msup><mi>E</mi><mo mathvariant=\"normal\" lspace=\"0em\" rspace=\"0em\">′</mo></msup><mo stretchy=\"false\">)</mo><mo>≥</mo><mn>1</mn><mo>−</mo><msub><mi>C</mi><mi>ε</mi></msub><mo stretchy=\"false\">(</mo><mi>N</mi><mo stretchy=\"false\">)</mo></mrow><annotation encoding=\"application/x-tex\">\\Pr(\\delta X_{\\rm after}\\geq 0\\mid \\delta X_{\\rm before}\\geq E&#x27;)\\geq 1-C_\\varepsilon(N)</annotation></semantics></math></span>"
 },
 {
  "key": "buffer",
  "paper": "2310.03165",
  "edition": "site",
  "page": 24,
  "item": "remark-5.7",
  "label": "Remark 5.7",
  "title": "What happens just above the noise edge?",
  "statement": "The largest noise singular value approaches √λ₊, with finite-size fluctuations around the edge. The pruning rule places its cutoff ε above that edge.",
  "example": "For illustration take an edge of 1.70. A singular value of 1.73 lies above the edge. With ε = 0.05 the cutoff is 1.75 and the value is removed. A value of 1.78 remains.",
  "why": "The extra margin changes how the rule treats values very close to the edge. It makes the cutoff less sensitive to an upward fluctuation.",
  "note": "These values illustrate the strict threshold. A singular value alone does not identify the origin of a direction.",
  "slider": [
   "Buffer ε",
   0,
   0.1,
   0.01,
   0.05
  ],
  "related": [
   [
    "one-object",
    "See the pruning condition"
   ],
   [
    "edges",
    "Compute the limiting edge"
   ],
   [
    "split",
    "Compare a split into factors"
   ]
  ],
  "math": "<span class=\"katex\"><math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><semantics><mrow><msub><mi>σ</mi><mrow><mi mathvariant=\"normal\">c</mi><mi mathvariant=\"normal\">u</mi><mi mathvariant=\"normal\">t</mi></mrow></msub><mo>=</mo><msqrt><msub><mi>λ</mi><mo>+</mo></msub></msqrt><mo>+</mo><mi>ε</mi></mrow><annotation encoding=\"application/x-tex\">\\sigma_{\\rm cut}=\\sqrt{\\lambda_+}+\\varepsilon</annotation></semantics></math></span>"
 }
];
