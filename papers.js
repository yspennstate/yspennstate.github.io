// Every paper on the site lives here. Add a new one by copying a block.
// Fields:  id (unique), title, authors, year, theme, venue (optional),
//          pdf (file in papers/), arxiv (id, optional), doi (optional),
//          rg (ResearchGate publication URL, optional),
//          note (one plain-language sentence), abstract.
// Themes:  rmtdl  = random matrices and deep learning
//          rmt    = random matrices and high-dimensional probability
//          dyn    = dynamical systems and chaos
//          top    = topology, K-theory, operator algebras
//          comb   = combinatorics and fixed points
//          data   = measurements on public blockchain records
//          stat   = statistical mechanics and the Ising model
//          quantum = quantum theory and mathematical physics

const RG_PROFILE = "https://www.researchgate.net/profile/Yitzchak-Shmalo-2";

const PAPERS = [
  // ---------- preprints of autumn 2026 ----------
  {
    id: "z25628360", theme: "dyn", year: 2026,
    title: "A minimal proximal action of the lamplighter group",
    authors: "Joshua Paik, Yitzchak Shmalo",
    zenodo: "25628360",
    note: "A concrete minimal proximal action of the lamplighter group, answering a question of Yair Hartman.",
    abstract: "We construct an explicit nontrivial minimal proximal binary subshift of the lamplighter group, answering a question of Yair Hartman. Each step of the construction is a finite rule, so the language of the subshift is decidable. Changes of lamps alone give every point a dense orbit, and for each finite window two positions of the lamplighter suffice to bring any two points into any prescribed cylinder. For finite lamps over a countably infinite group we construct free minimal proximal binary subshifts with nearly as many patterns as the full shift, in which any k points can be brought into a common cylinder from k positions and no fewer. For the lamplighter group we determine the word length this requires up to a lower-order term. Over an amenable base, the invariant measures of these subshifts form a Poulsen simplex in which measures mixing of all orders are dense."
  },
  {
    id: "z25635218", theme: "quantum", year: 2026,
    title: "Bounds on the chaos exponent of the large-N Sachdev-Ye-Kitaev model",
    authors: "Yitzchak Shmalo",
    zenodo: "25635218",
    note: "Proven bounds on how fast chaos grows in the large-N SYK model.",
    abstract: "The chaos exponent λ_L of the large-N Sachdev–Ye–Kitaev model is read from the retarded ladder operator, which is built from the solution of the Schwinger–Dyson equation at inverse temperature β. We prove that for every even q≥ 4 the exponent is at most C_q/β at low temperature and at most 2^(2-q/2)√(q-1) at every temperature. We also prove that the spectral measure of the two-point function gives mass at most Cr^(2/q) to every window of half-width r with c_0/β≤ r≤ 1. Using two results of a recent preprint of Li, Tan and Yao on the zero-temperature solution, we show that the two-point function converges to the conformal solution as β→∞, that liminfβλ_L≥ 2π, and that limsupβλ_L≤ 2.14× 2π for q=4. Whether the last constant can be replaced by 1 is left open."
  },
  {
    id: "z25633888", theme: "quantum", year: 2026,
    title: "Pulse calibration in size-pulse teleportation across a spin glass transition",
    authors: "Yitzchak Shmalo",
    zenodo: "25633888",
    note: "How to set the teleportation pulse when the system passes through a spin glass transition.",
    abstract: "Size-pulse teleportation recovers a message with a pulse that multiplies each Pauli string by a phase proportional to its size. We subtract from the Hamiltonian a random Ising energy on m qubits with coupling strength c/√m, which changes the thermal state but cancels from the evolved message operators. For couplings ±c/√m, c≤1 and a bound on the density of the unperturbed thermal state, the message channel is asymptotically the unperturbed one at the pulse multiplied by exp(-c²/2). For c>1 this rescaling fails, in one model in the mean and in another through sample-to-sample fluctuations. For Gaussian couplings with a generic mixed p-spin covariance, a bounded unperturbed Hamiltonian and o(m) undisturbed qubits, the factor becomes the mean hyperbolic secant of the Parisi local field, and the disordered qubits are weighted by the Gibbs measure of the disorder. The models are qubit systems with Pauli size; no gravity dual is involved."
  },
  {
    id: "z25633161", theme: "quantum", year: 2026,
    title: "A local limit law for chord length in double-scaled SYK",
    authors: "Yitzchak Shmalo",
    zenodo: "25633161",
    note: "How the chord length, a wormhole-length stand-in, fluctuates in double-scaled SYK.",
    abstract: "In the double-scaled Sachdev–Ye–Kitaev (SYK) model at infinite temperature the chord number of the evolved vacuum plays the role of a wormhole length, and to leading order its mean is 2 log cosh t. We determine the law of this number value by value. Let q be the chord parameter, h=1-q and s=t√ h. The centred and scaled chord number converges site by site, with a full asymptotic expansion, to an explicit density given by an exponentially weighted square of the Airy function, uniformly for bounded s, as h → 0 with t/√h → ∞. The limit is Gaussian at s=0 and has zeros for s>0. Next to a zero the probability is at most of order h^(3/2), instead of h^(1/2). We also write the velocity of the chord number in closed form, and we extend the first quantum correction to the mean and the variance, known for bounded t, to all times of order h^(-1/2)."
  },
  {
    id: "z25632195", theme: "quantum", year: 2026,
    title: "Circuit complexity of random all-to-all circuits and of their precursors",
    authors: "Yitzchak Shmalo",
    zenodo: "25632195",
    note: "How many two-qubit gates a random circuit and its precursors really need.",
    abstract: "We study circuits of T Haar random two-qubit gates on uniformly random pairs of n qubits. Write V for such a circuit and C for the least number of two-qubit gates that implement a unitary exactly. When T/n→∞ and T≤ 2^n/n^2 we show that C(V)≥ (1-o(1))T-n/3 with high probability. For the precursor P=V^(†)Z_1V we show that 2|I_T|-4≤ C(P)≤ 2M_T-1, where I_T is the light cone of the first qubit, assumed to have at least four elements, and M_T is the number of gates inside it. It follows that C(P)=(2+o(1))M_T with high probability when T/n→∞ and 2T/n-log n→-∞, that is, before the scrambling time n/2 log n. When T/(n log n)→∞ and T≤ 2^n/n^2 we show that (1-o(1))T-n/3≤ C(P)≤ 2T-n log n+O_(P)(n). The upper bound has the form predicted by the switchback effect, but the lower bounds after the scrambling time do not prove the delay n log n. For programs which call unknown gates forwards and backwards we determine the least number of calls exactly, also with several insertions, and there the delay is a theorem. Finally, for a fixed error smaller than one, with high probability when T/(n log n) → ∞ and T ≤ 4^n, the approximate complexity of the precursor is at least of order T/log T."
  },
  {
    id: "z25632077", theme: "quantum", year: 2026,
    title: "A sharp critical Lieb-Thirring inequality with a winding correction on a magnetic ring",
    authors: "Yitzchak Shmalo",
    zenodo: "25632077",
    note: "A sharp eigenvalue inequality on a ring threaded by a magnetic flux.",
    abstract: "For one-dimensional Schrödinger operators on a magnetic ring of circumference L > 0 at any nonintegral flux a not in Z (theta = 2 pi dist(a, Z) in (0, pi], c = cos(theta)), we prove the sharp critical half-moment Lieb-Thirring constant sum_j kappa_j <= (1/2) k(a) M (k(a) = 1 for c <= 0, k(a) = 1/sin(theta) for c > 0) with complete rigidity for all positive finite real symmetric matrix measures of any size r. Throughout -1 <= c <= 2/3 (and for complex Hermitian matrix measures at half flux c = -1), we prove the exact winding-corrected bound sum_j W_c(kappa_j) <= M, classify all equality cases, establish sharp fixed-mass envelopes and trace concentration for c <= 0, and, when M > N W_c(0), obtain an N-level energy ceiling that is sharp for matrix size r >= N (and for two levels at half flux). For c > 2/3, the full winding bound holds whenever L kappa_1 <= 11/2 and at arbitrary depth on <= 3 sites or any closed semicircle, while the (1 +/- c)/2-averaged Fourier representation loses positivity past c = 2/3 and an ordered-sum increment can turn negative on ten sites. We add numerical checks and a rotating 6Li optical-ring spectroscopy forecast."
  },
  {
    id: "z25631553", theme: "stat", year: 2026,
    title: "An Exponential Tail for the Planar Cauchy Percolation Time",
    authors: "Yitzchak Shmalo",
    zenodo: "25631553",
    note: "Moving random discs with heavy-tailed jumps percolate after a time with an exponential tail.",
    abstract: "In the planar dynamic Boolean model whose centers start as a homogeneous Poisson point process of supercritical intensity λ>λ_c and move according to independent isotropic planar Cauchy processes, let T be the first time at which the origin belongs to an unbounded connected component of the union of open unit disks. Gracar, Jahnel, Lüchtrath, and Vu (2026) established the sub-exponential upper bound P(T>t)≤ exp(-ct/f(t)) for any diverging correction f(t)→∞ and remarked that the factor f may be removable. We prove an exponential tail P(T>t)≤ e^(-ct) for all t≥ 0 at every supercritical intensity λ>λ_c. The proof combines an exponential static reveal-radius tail derived from continuum sharpness with an adaptive Poisson-trajectory thinning schedule driven by the O(k^(-2)) planar Cauchy transition-density decay. The same bound holds for every deterministic moving target, and for isotropic α-stable motion with α≤ 1."
  },
  {
    id: "z25631372", theme: "rmt", year: 2026,
    title: "Local limits of the two-dimensional one-component plasma at every bulk point for β≤2",
    authors: "Yitzchak Shmalo",
    zenodo: "25631372",
    note: "What the charged particles of a two-dimensional plasma look like up close, at every bulk point.",
    abstract: "We study the two-dimensional one-component plasma at inverse temperature β≤2. A stationary point process that satisfies the canonical DLR equations and a variance bound for smooth linear statistics is the state Gin_β of Boursier and Leblé. Consequently, for the gas confined to a disk, the configuration seen from any sequence of bulk points converges to Gin_β. The same holds, after rescaling by the local density, in the inner part of the droplet for smooth radial confining potentials whose Laplacian is bounded below by a positive constant. For β≤2 this answers the question of Boursier and Leblé on other centres, and in part their question on radial potentials. The main estimate bounds the mean interaction between a disk of radius R and its exterior by O(R log R). For the potential (|x|^2+t|x|^4)/2 with 0 ≤ t ≤ 1 we also show that at the centre the Laplace functionals differ from those for t=0 by O(N^(-1/2))."
  },
  {
    id: "z25631351", theme: "quantum", year: 2026,
    title: "Bose-Einstein condensation and neutral equilibrium uniqueness in the simple cubic hard-core Bose gas in a uniform field",
    authors: "Yitzchak Shmalo",
    zenodo: "25631351",
    note: "Bose-Einstein condensation for hard-core bosons on a cubic lattice in a uniform field.",
    abstract: "We prove off-diagonal long-range order (Bose-Einstein condensation) in the nearest-neighbor hard-core Bose gas on the three-dimensional simple cubic torus (Z/LZ)^3 throughout the entire non-saturated uniform chemical-potential interval |mu| < 6t at positive temperature 0 <= k_B T_phys / t <= 0.015 ((6 - |mu|/t)/12)^{4/5}, including both odd and even side lengths L >= 3, together with strict density shift away from half filling for mu ≠ 0 and spontaneous U(1) symmetry breaking in the quasiaverage sense. The proof combines a new two-copy thermal current inequality that retains negative spectral transition frequencies, a free-boson kinetic entropy bound, folded density-covariance control, spatial reflection monotonicity, and a self-contained exact integer-arithmetic upper sum on [0, pi]^3 for minority fillings r > 1/8. Without any numerical certificate, purely analytic proofs establish the same uniform-field condensation for 5.88 <= |mu|/t < 6 and establish asymptotically complete minority condensation m/r -> 1 at prescribed grand canonical minority filling r <= 10^{-6} up to the three-dimensional ideal-gas thermal scale T <= r^{2/3} (with T = o(r^{2/3}) for completeness). Combining these analytic regimes (r <= 1/8) with the exact integer-arithmetic certificate on 1/8 < r <= 1/2 gives condensation at every prescribed minority filling 0 < r <= 1/2 for 0 < T <= 0.004 r^{2/3}. Furthermore, in all dimensions d >= 2, at any finite uniform field and any temperature T >= 0, we prove via a short-time imaginary-time Duhamel sign comparison and extremal spatial averaging that all translation-invariant equilibrium states agree on every local number-conserving observable and that the infinite-volume free energy per site is continuously differentiable in the field. A buffered canonical trial state transfers the positive-temperature off-diagonal long-range order to every fixed canonical filling q in (0, 1) in dimension three. We also record a conditional finite-volume moment certification bound and an experimental detection forecast for three-dimensional metastable-helium optical-lattice time-of-flight measurements."
  },
  {
    id: "z25630461", theme: "quantum", year: 2026,
    title: "Hayden–Preskill recovery with erasures in all-to-all random Clifford circuits",
    authors: "Yitzchak Shmalo",
    zenodo: "25630461",
    note: "Recovering a qubit from a scrambling circuit while qubits keep being erased.",
    abstract: "A qubit entangled with a reference is one of N qubits which evolve by random two-qubit Clifford gates on random pairs, while qubits are erased at total rate κ. A decoder knows the circuit and the erasures. We determine the limit law, as N→∞, of the information which d of the qubits and the early radiation carry about the reference at time 5/3ln N+τ: it is a difference of ranks of random binary matrices built from Poisson variables whose means are products of squared Gaussians, and we express its distribution through Gaussian expectations and one-dimensional integrals. If κ→∞, the probability of recovering anything tends to zero, uniformly in the time. For large κ, the largest probability over τ of recovering anything in the limit law is asymptotic to 0.2965… d/κ."
  },
  {
    id: "z25629202", theme: "quantum", year: 2026,
    title: "Fast scrambling near the quantum Singleton bound",
    authors: "Yitzchak Shmalo",
    zenodo: "25629202",
    note: "Short circuits that hide information nearly as well as any quantum code can.",
    abstract: "We construct quantum circuits of logarithmic depth, with unrestricted connectivity and no auxiliary qubits, which hide information from large sets of outputs. If R+2f<1, there is a circuit on n qubits such that every set of at most fn outputs is independent of a message of Rn qubits and of its reference, up to an exponentially small error, for every product state on the remaining inputs. The range R+2f<1 is optimal up to its boundary. For basis states on the remaining inputs, one layer of identical small rotations between two Clifford circuits gives two-sided completely positive bounds on every such marginal. Clifford circuits alone cannot do this for large f. The gates can be placed on a graph of bounded degree, logarithmic time is necessary at bounded interaction strength, and a conserved observable of sublinear locality rules out exponential accuracy."
  },
  {
    id: "z25628296", theme: "quantum", year: 2026,
    title: "Uniform bounds for Wigner integrals over convex quadric regions and polyhedra",
    authors: "Yitzchak Shmalo",
    zenodo: "25628296",
    note: "Uniform bounds on how much of a Wigner distribution a convex region can hold.",
    abstract: "We study the norm on L^2(R^n) of the operator whose Weyl symbol is the indicator function of a convex set C⊂R^(2n), equivalently the largest absolute value of the integral over C of the Wigner distribution of a unit vector. When C is a connected component of a set {q<0} with q a real polynomial of degree at most two, the norm is at most 140, for every q and every n. This covers solid ellipsoids, paraboloids and convex quadratic cones. When C is a convex polyhedron with at most N facets, the norm is at most a constant depending only on n and N. We also treat the product of a planar set with interval sections and a quadrant of frequencies, where the bilinear Hilbert transform theorem of Lacey and Thiele gives a uniform bound, and we show that no bound holds for general planar sets."
  },
  {
    id: "z25634815", theme: "quantum", year: 2026,
    title: "Global Count of Growing Massive Scalar Modes Above Kerr Synchronization, Sharp Dipole Ceiling, and Validated Near-Extremal Growth Laws",
    authors: "Yitzchak Shmalo",
    zenodo: "25634815",
    note: "How many massive scalar modes grow around a rotating black hole, and how fast near extremality.",
    abstract: "For a free massive scalar field on asymptotically flat subextremal Kerr spacetime, we fix azimuthal number m >= 1 and mass mu above the horizon synchronization frequency k = m Omega_H. A holomorphic contour product over angular eigenvalues proves that the total multiplicity of growing separated frequencies equals the number of real synchronized scalar clouds at strictly higher mass, confirming global persistence without assuming simple angular eigenvalues. Square completion and a trial state enclose the top cloud through two small-spin orders, while all-spin monotonicity determines the sharp uniform ceiling, certified for the dipole within 2e-9 around M mu_sup ~= 0.5255087900. Near extremality we prove a uniform relative dipole growth asymptotic, a convergent three-variable expansion in (d^nu, d log(1/d), d), an explicit <0.9% error bound on 0 < d <= 2e-6, the sharp single-mode uniqueness threshold, and a 768-bit validated one-percent crossing near d ~= 1.312e-4, confronted with GWTC-3 and X-ray binary catalogs."
  },
  {
    id: "z25634772", theme: "stat", year: 2026,
    title: "Monotonicity in the loop weight for the interchange process on a star",
    authors: "Yitzchak Shmalo",
    zenodo: "25634772",
    note: "Changing the weight per cycle in a shuffling model on a star moves the chance that two points meet in one direction.",
    abstract: "Reweight the interchange process on the star K_(1,d), with all edge rates equal, by θ^(#cycles). We show that for every time t>0 and every two distinct vertices, the probability that the two vertices lie on the same cycle is strictly decreasing in θ>0. In particular it is smaller at θ=2, the spin-1/2 Heisenberg ferromagnet, than at θ=1, the interchange process itself. The proof rests on a theorem of Goulden and Jackson on factorisations into star transpositions."
  },
  {
    id: "z25633198", theme: "quantum", year: 2026,
    title: "Near-Horizon Resonance Placement, Flux Exclusion, and Coincident Cutoff Laws for Schwarzschild and Kerr Black Holes",
    authors: "Yitzchak Shmalo",
    zenodo: "25633198",
    note: "The smallest potential change that moves black-hole ringing frequencies to chosen places.",
    abstract: "We determine the exact minimum real-potential cost of placing prescribed quasinormal resonances using a compact near-horizon layer for both Schwarzschild and Kerr black holes. For a real additive Regge-Wheeler potential supported at tortoise depth L, a finite real Gram matrix yields the sharp joint multi-target and higher-multiplicity cost L^(m-1/2) e^(-2bL), an outgoing resolvent gain, and an echo-spacing pair-to-single reduction of order L^(-1) at frequency separation pi/L. For a real local zeroth-order coupling in the spin -2 Kerr Teukolsky equation (0 <= a <= 3/4), radial current conservation establishes an exact flux-exclusion cutoff D_c for damping 0 < b < 2 kappa and sharp rotating pole-confinement discs. Approaching D_c, we prove three distinct blow-up laws: squared-logarithmic concentration at a sign change, a uniform projective transition over [4/3, 12 + 8 sqrt(3)] across current crossings, and unique positive coincident-cutoff optimizers enclosed in exact rational arithmetic by F(0) in (3.5481621585898698, 3.5481621585898702) and C_n in (1.83734591536522527, 1.83734591536522530). We confront all laws with GW250114 ringdown spectroscopy."
  },
  {
    id: "z25632013", theme: "quantum", year: 2026,
    title: "A spin-one test for positivity of repaired AdS_3 Poincare densities",
    authors: "Yitzchak Shmalo",
    zenodo: "25632013",
    note: "When a repaired partition density in three-dimensional gravity stays positive.",
    abstract: "We determine exact all-spin positivity thresholds for regularized Maloney-Witten-Keller AdS3 Poincare densities repaired by one or two unit parity-symmetric spinning Virasoro primary pairs or one scalar primary across reduced central charges X = (c-1)/24 > 1. We prove an effective Kloosterman-zeta continuation |Z_{j,k}(1/2)| <= 4096 sqrt(|jk|) sigma_{-1}(gcd(|j|,|k|)) via a uniform Banach contraction on the fundamental domain. For any single unit spinning pair, positivity of the entire continuous spectrum is equivalent to the spin-one edge test F_1(0) >= 0 across all X > J; without bosons, spin two uniquely maximizes the twist gap for every X > 2, detaching from p_2 = 2 at X_c ~= 7.75577135. For the scalar repair at A = X/4, two is the least integer multiplicity for all X >= 1, with unique minimum n_*(X_min) ~= 1.144390. We optimize the primary dimension gap, classify two-pair spectra and isolated exceptions, map odd-spin switching, skipping, and triple-tie boundaries, and determine exact integrated microcanonical bin-mass cutoffs."
  },
  {
    id: "z25631596", theme: "quantum", year: 2026,
    title: "The critical almost Mathieu spectrum at the golden mean has zero half-dimensional measure",
    authors: "Yitzchak Shmalo",
    zenodo: "25631596",
    note: "The golden-mean critical almost Mathieu spectrum has zero measure in dimension one half.",
    abstract: "We prove that the spectrum of the critical almost Mathieu operator with golden mean frequency has zero Hausdorff measure of dimension 1/2. The proof has two steps. First, for every irrational frequency this measure vanishes if the spectral measure of the singular Jacobi matrix of Jitomirskaya and Krasovsky at its end point is singular with respect to the density of states. Second, at the golden mean these two measures are mutually singular: the characteristic polynomials of Fibonacci size have asymptotically constant square against the density of states, while against the end measure their square has a smaller total mass and does not change the measure in the limit. The second step uses an exact expansion of these polynomials and the asymptotics of Sudler products at the golden mean due to Aistleitner, Technau and Zafeiropoulos."
  },
  {
    id: "z25630098", theme: "quantum", year: 2026,
    title: "Electron scattering and the thickness dependence of free-electron X-ray emission from crystalline films",
    authors: "Yitzchak Shmalo",
    zenodo: "25630098",
    note: "Why X-ray output from fast electrons in thin crystals grows more slowly than the thickness.",
    abstract: "The X-ray yield of free electrons in van der Waals crystals grows more slowly than the thickness, and simulations predict that it saturates. At constant electron energy, without absorption and with nearly grazing flights cut off, we show that the incoherent segment model behind those simulations is a linear transport problem with an explicit emission weight, up to at most one boundary term for each electron. In our tests the estimated mean bound on that term was equivalent to about 1–2 nm of beam path at line centre, for an energy-dispersive detector. In the transport problem the yield starts linearly and, with a finite electron range, saturates, on a length that depends on the detection bandwidth. With no fitted parameter our lengths for graphite and h-BN differ from published simulated values, read from a figure, by at most about 9%. If crystal electrons respond as free, the parametric and coherent bremsstrahlung amplitudes add at every beam energy, although some deposited simulated fluxes are closer to their difference. A relative thick h-BN measurement can decide: the predicted yield within two detector widths of the line, at 300 keV over 30 keV, is 1.3 if the amplitudes add and 2.4 if they subtract."
  },
  {
    id: "z25629367", theme: "quantum", year: 2026,
    title: "Sharp enclosed-mass bounds, finite-band plateau transitions, and pure-wave inversion for self-gravitating dark-matter halos",
    authors: "Yitzchak Shmalo",
    zenodo: "25629367",
    note: "How much mass a self-gravitating halo can enclose, with sharp bounds and an inversion.",
    abstract: "We establish an unconditional enclosed-mass comparison and inverse theory for spherical stationary Vlasov-Poisson halos with bounded measurable energy phase density 0 <= F_* <= F and isolated stationary Schrodinger-Poisson pure-wave ground states. Matching the filled index-3/2 Lane-Emden sphere to a halo's mass yields a nondecreasing central parameter, simultaneously minimizing every exterior mass, sharpening core bounds with quantitative 2/9 filling rigidity, and leaving all infima unchanged at arbitrary outer dispersion sigma_inf > 0. For finite observations, we prove bounded-support finite-band replacement, a cap-independent positive-mixture obstruction, plateau compactness, and an infinitely switching least-cap minimizer. At unrestricted cap, the index-1/2 polytrope gives the sharp minimal vacuum edge, inverse-distance cap divergence, and unique single-band optimality near threshold. On the plateau branch, we characterize the uniqueness transition at energy-band contact and a discontinuous jump in optimal free total mass, testing both theories directly against all 175 SPARC galaxies and three Gaia DR3 curves."
  },
  {
    id: "z25630018", theme: "stat", year: 2026,
    title: "Upper volume fluctuations of the incipient infinite cluster in high dimensions",
    authors: "Yitzchak Shmalo",
    zenodo: "25630018",
    note: "Almost sure upper fluctuations of ball volumes in the high-dimensional incipient infinite cluster.",
    abstract: "Let B(r) be the ball of radius r, in the graph distance, of the incipient infinite cluster of critical bond percolation on Z^d, for nearest-neighbor bonds with d≥11 and spread-out bonds with d>8. Its volume has growth exponent 2. We prove that limsup_(r→∞)|B(r)|/(r^2log log r) is almost surely a positive finite constant, and that the probability of |B(r)|≥ tr^2 decays exponentially in t, with bounds on both sides. Consequently, resistance balls satisfy Assumption B(1) of Fan, Huang and Kumagai, and the random walk has liminf_(t→∞)t^(2/3)(log log t)^(1/3)p_t(0,0)<∞. The lower bounds come from trees of disjoint critical clusters. A marked cluster which preserves the sizes of smaller balls gives independence between scales."
  },
  {
    id: "z25629526", theme: "rmt", year: 2026,
    title: "Large-distance asymptotics of the correlation functions of the Sine_β process",
    authors: "Yitzchak Shmalo",
    zenodo: "25629526",
    note: "How the correlation functions of the Sine-beta process decorrelate when points are far apart.",
    abstract: "Let ρ_n be the n-point correlation function of the Sine_β process of unit intensity and let h(r)=ρ_2(0,r)-1. For every β>0, every n≥2 and every configuration y of n distinct points we prove ρ_n(ry)=1+Σ_(i<j) h(r|y_i-y_j|)+O(r^(-τ)log r), τ=min{3, 1+4/β, κ_n/β}, where κ_3=12 and κ_n=8 for n≥4. The remainder is smaller than the amplitude of the leading term of h, so the asymptotics of the pair function due to Assiotis give the first correction to ρ_n→1 for all n. For β>2 we also find an explicit oscillating term of order r^(-1-4/β). It is the next term when β<8 for n=3, and when β<4 for n≥4. Pointwise decay rates for the truncated three- and four-point functions follow. The main ingredient is a bound, uniform in the distance, on the Fourier coefficients of the joint density of several phases of the stochastic sine equation, proved by Malliavin calculus."
  },
  {
    id: "z25629153", theme: "rmt", year: 2026,
    title: "Spectral edges of random graphs with bounded degrees",
    authors: "Yitzchak Shmalo",
    zenodo: "25629153",
    note: "Where the second eigenvalue of a random graph with bounded degrees goes.",
    abstract: "We study the second eigenvalue of the normalised adjacency matrix of a random multigraph with given bounded degrees. If all degrees are at least δ≥3 and a positive proportion equal δ, it converges to 2√(δ-1)/δ, as conjectured by Dogon and Maor. When few half-edges are at vertices of degree δ the second order term is of order (log log n)^(-2), and we find its constant. With vertices of degree two the spectral gap of the largest component is of order (log n)^(-2), again with an explicit constant. For degrees two and four we bound the error and the tails of the fluctuations. For a family of gadgets which includes the six-cycle we prove their conjecture on zig-zag products."
  },
  {
    id: "z25628488", theme: "dyn", year: 2026,
    title: "Metric entropy of incompressible flows with velocity fields of bounded variation",
    authors: "Yitzchak Shmalo",
    zenodo: "25628488",
    note: "Finite metric entropy for incompressible flows whose velocity has bounded variation.",
    abstract: "The time-one map of an incompressible flow on the torus 𝕋^d, driven by a time periodic velocity field b of bounded variation, has finite metric entropy, at most d∫_0^1|Db_t|(𝕋^d) dt. For velocity fields in the Sobolev space W^(1,1) we also prove the Ruelle inequality for the derivative in measure of the flow, and a bound by the positive eigenvalues of the symmetric part of ∇ b. This answers a question of Brué, Colombo and Johansson, except for the Ruelle inequality for BV fields, which remains open. The proof adds independent noise to the initial and final positions and follows the differential entropy of the pair in time."
  },
  {
    id: "z25628294", theme: "rmt", year: 2026,
    title: "Spread complexity of Gaussian random matrices at times of order the dimension",
    authors: "Yitzchak Shmalo",
    zenodo: "25628294",
    note: "Mean spread complexity of Gaussian random matrices at times of the order of the dimension.",
    abstract: "For a Gaussian β-ensemble of dimension N and a starting vector whose spectral weights are independent of the eigenvalues and either equal or independent gamma variables, we show that the mean Lanczos index at time Ns, divided by N, converges in probability and in mean, locally uniformly in s, to a deterministic curve C(s), which is given by a formula in terms of band-limited projections on the Sine_β process. The curve starts linearly with slope 16/(3π), has a limit L at large times, and attains a maximum strictly above L. For the orthogonal and unitary ensembles with a Haar distributed starting vector the curve is described by birth and death walks, and it has exactly one peak: it increases strictly up to a time s_* and decreases strictly afterwards."
  },
  {
    id: "z25628161", theme: "data", year: 2026,
    title: "How far and how fast value travels on public blockchains",
    authors: "Yitzchak Shmalo",
    zenodo: "25628161",
    note: "How often and how soon large receipts move on seventeen public blockchains.",
    abstract: "We follow randomly drawn large receipts forward through the public ledgers of seventeen chains under two tracing rules, and report totals only: how often the value moves, how soon, and where it is when the window ends. On seven chains read in detail between 70 and 99.8 per cent of the traced value moves at least once, while the share that makes five moves ranges from 4 to 58 per cent. On these seven the proportional rule and first in, first out agree within one point on whether value moved. Two assumptions matter far more: the balances held before the window, and when a busy account is treated as a pool. We show that a large enough opening balance stops all value under first in, first out, and that what one recipient gets is not monotone in it. Joining the records of three bridge protocols raises the share of bridged receipts that make five moves from 8 to 12 per cent."
  },
  {
    id: "z25626877", theme: "top", year: 2026,
    title: "Interface states between mobility-gapped insulators with different strong invariants",
    authors: "Yitzchak Shmalo",
    zenodo: "25626877",
    note: "States forced at an interface between two mobility-gapped insulators with different invariants.",
    abstract: "Take two short-range Hamiltonians on Z^d of the same Altland–Zirnbauer class, each with a mobility gap at an energy E, and an interface Hamiltonian which agrees with each of them on balls of polynomially growing radius. We prove that if the strong topological invariants of the two bulk Hamiltonians differ, then the Fermi projection of the interface Hamiltonian at E cannot obey an off-diagonal decay bound of high polynomial order with a polynomial weight. The statement is deterministic, allows interfaces of general shape in every dimension, and locates the failure of the bound at the region separating the two bulks. For random families on Z^d it recovers Stoiber's theorem that such an interface has no mobility gap. The proof compares index pairings at centres lying deep inside each bulk region. Absolutely continuous spectrum is not addressed."
  },
  {
    id: "z25626589", theme: "quantum", year: 2026,
    title: "Convex Wehrl inequalities for minuscule and Hermitian symmetric representations, and uniform stability of the Wehrl entropy",
    authors: "Yitzchak Shmalo",
    zenodo: "25626589",
    note: "Convex Wehrl inequalities for further families of representations, with stability.",
    abstract: "Let v be a highest weight vector of an irreducible unitary representation of a compact group and F_ψ(g)=|⟨gv, ψ⟩|^2. We prove that E Φ(F_ψ)≤ E Φ(F_v), E the Haar average, for every convex Φ and unit vector ψ in the exterior powers of C^N under SU(N), spin representations, isotropy representations of compact Hermitian symmetric spaces, and external tensor products of these. This covers every minuscule representation except the 56-dimensional one of E_7. For every compact connected semisimple group G we also prove that the Wehrl entropy of a pure state exceeds its minimum by at least c(G)>0 times the infidelity to the nearest coherent state, in all irreducible representations. The constant cannot be chosen independently of G. For tensor products of symmetric powers of defining representations of special unitary and symplectic groups one may take 1/6. For spin 3/2 the best constant is 9/5(3/2-log3)."
  },
  {
    id: "z25625717", theme: "top", year: 2026,
    title: "Quantisation of weak Chern numbers and weak winding numbers in a mobility gap",
    authors: "Yitzchak Shmalo",
    zenodo: "25625717",
    note: "Why weak Chern and winding numbers are integers when there is only a mobility gap.",
    abstract: "A weak Chern number of a d-dimensional topological insulator uses derivations in only n<d directions, and the known index formulas for it are semifinite, so they do not show that it is an integer. We consider finite-range Hamiltonians on Z^d with local independent disorder, in a magnetic field without flux through the transverse planes, and assume that the fractional moments of the resolvent decay exponentially at the Fermi energy. We prove that every even weak Chern number of the Fermi projection is then an integer, and so is every odd weak winding number of a chiral Hamiltonian. Both are constant along paths of Hamiltonians with uniform decay, and the even numbers along intervals of energies. The integer is the Chern number, over a torus of twists, of an almost projection which is built on a large torus from windows of the infinite system. For example, a gapped model with constant hoppings and rare impurities of bounded density keeps the even weak numbers of the clean model, even when the impurities put spectrum at the Fermi level."
  },
  {
    id: "z25624876", theme: "quantum", year: 2026,
    title: "The operator weight law of a single random circuit",
    authors: "Yitzchak Shmalo",
    zenodo: "25624876",
    note: "How an operator's weight is distributed in a single random quantum circuit.",
    abstract: "A Pauli operator evolves under an all-to-all circuit of Haar random two-qubit gates on n qubits. We study the distribution of its squared Pauli coefficients over string weight at the times 5/3(log n+s), when the weight becomes macroscopic. Averaged over circuits it converges to the image of an exponential variable under z↦ H(e^sz), where H(z)=z/(1+4z/3). For a single circuit the limit is random: the exponential law is replaced by a random probability measure ν with that mean, uniformly in s. The measure ν is a dilation by W^(3/5), where W is the amplitude of the light cone, of a random measure independent of W. Almost surely it has a continuous positive density on (0,∞), the mean squared modulus of its Fourier transform decays like |u|^(-10/7), and the variance of a weight drawn from the operator splits into explicit shares."
  },
  {
    id: "z25623913", theme: "quantum", year: 2026,
    title: "Krylov spread of a Haar random unitary at the Heisenberg time",
    authors: "Yitzchak Shmalo",
    zenodo: "25623913",
    note: "The Krylov complexity of a random unitary at very long times.",
    abstract: "Let U be a Haar random unitary of size N and ψ a unit vector. The Krylov, or spread, complexity C(t) is the mean position of U^tψ in the orthonormal basis built from ψ,Uψ,U^2ψ,…. We prove that at times t=τ N, of the order of the Heisenberg time, the average of C(t)/N has a continuous limit c(τ), with τ-τ^2≤ c(τ)≤ τ, and we give its Laplace transform through the sine process and a diffusion in the unit disc. For every N the squared deviation of the average of C(t)/N from its long time value, summed over all integer times, is at most N/4. Hence the limits of large size and long time commute, and c(τ) tends to the long time value of the large system, for which Medina-Guerra, Gornyi and Gefen obtained 0.3762, below the value 1/2 of a uniformly spread state."
  },
  {
    id: "z25623800", theme: "stat", year: 2026,
    title: "Smoothness of the speed on percolation clusters: mirrored graphs and hyperbolic metrics",
    authors: "Yitzchak Shmalo",
    zenodo: "25623800",
    note: "When the speed of a random walk on a percolation cluster depends smoothly on p.",
    abstract: "How does the speed of simple random walk on a supercritical percolation cluster depend on the parameter p? We treat Bernoulli bond percolation on nonamenable transitive unimodular graphs. We give a criterion for the speed to be infinitely differentiable on (p_c,1), of Gevrey class 2. It asks that the increments of the distance, measured from two neighbouring starting points, differ little after a long time. We verify it for the graph distance on graphs in which every edge is crossed by a reflection and a wall through the base point has e^o(r^(1/3)) vertices within distance r, among them surface groups with their standard generators, hyperbolic tilings with faces of even degree and free products of lattices. We also verify it for every strongly hyperbolic distance of exponential growth, such as the Green distance on a hyperbolic group. For surface groups with the standard generators this shows that the speed is smooth on (p_c,1). This answers part of a question of Sakamoto, which concerns all Cayley graphs of non-elementary hyperbolic groups and includes the endpoint p=1."
  },
  {
    id: "z25160414", theme: "stat", year: 2026,
    title: "Density, aggregate shape and relaxation for activated random walk",
    authors: "Yitzchak Shmalo",
    zenodo: "25160414",
    note: "Consequences of density convergence for activated random walk: concentration, aggregate shape and relaxation.",
    abstract: "For symmetric activated random walk, we derive several consequences of convergence of the stationary density on wired cubes to the infinite-volume critical density ρ_c. On finite lattice sets with sufficiently small boundary fraction, stationary density and the driven mass curve have exponentially small probabilities of a fixed error, at volume scale. In dimensions d ≥ 2, the sites visited by m particles released at the origin fill an asymptotic ball of volume m/ρ_c, and the rescaled sleepers have density ρ_c in this ball. We obtain a quadrature inequality for distributed sources. On cubes in d ≥ 4, after any fixed positive number of additions per site from empty, observations at O(log L) sites suffice to distinguish the configuration from stationarity with vanishing error, even after the density has reached its plateau. The distinguishing test is independent of the cube hypothesis. A separate argument on the line gives almost sure activity at the critical density for independent Poisson input."
  },
  {
    id: "z24465361", theme: "stat", year: 2026,
    title: "Constant-time perfect marginal sampling for the hard-core model below the tree threshold",
    authors: "Yitzchak Shmalo",
    zenodo: "24465361",
    note: "Perfect marginal sampling for the hard-core model below the tree threshold in constant expected time.",
    abstract: "For every fixed Δ ≥ 3 and every fixed rational activity λ below the uniqueness threshold λ_c(Δ) of the infinite Δ-regular tree we give an algorithm that, on any finite graph of maximum degree Δ with any feasible pinning, outputs a vertex spin with exactly its conditional hard-core marginal law, using O_{Δ,λ}(1) expected time. The algorithm runs a branching recursion on the self-avoiding-walk tree in which each node is resolved by an exact rejection step between the endpoints of a short interval around an approximate value of its ratio. The Li–Lu–Yin potential makes the expected number of recursive calls of each node less than one. Combined with the reduction of Chen, Chen, Liu and Zhang, this gives a randomized approximation of the hard-core partition function to any fixed relative accuracy in expected time n^(2−x), up to factors polylogarithmic in n, for some x = x(Δ,λ) > 0 and every such λ."
  },
  {
    id: "z25190341", theme: "stat", year: 2026,
    title: "Strict power decay of critical Ising correlations in three dimensions",
    authors: "Yitzchak Shmalo",
    zenodo: "25190341",
    note: "The critical Ising two-point function in three dimensions decays by a power strictly faster than 1/|x|.",
    abstract: "We prove that the zero-field nearest-neighbour Ising two-point function on Z^3 at criticality satisfies G(x) ≤ C(1+|x|)^(-1-ε) for some ε>0. If the bound fails, reflection positivity gives scales with a Coulomb two-point limit and Wick four-point limits. On these scales the normalized capacity of a source trail must vanish in expectation. We obtain a positive lower bound by predicting the location of the trail in flat regions and estimating the capacity remaining at each successive scale. Together with a lower bound of Duminil-Copin and Panis, the result gives c(1+|x|)^(-2+ε) ≤ G(x) ≤ C(1+|x|)^(-1-ε). A separate argument, which predicts spin averages across the boundary of a cube, improves the lower bound to G(x) ≥ c(1+|x|)^(-3/2)."
  },
  {
    id: "z25618591", theme: "stat", year: 2026,
    title: "Differentiability of the first passage percolation time constant at the coordinate directions",
    authors: "Yitzchak Shmalo",
    zenodo: "25618591",
    note: "The time constant of first passage percolation is differentiable in the coordinate directions when the fastest edges do not percolate.",
    abstract: "The time constant of first passage percolation on Z^d, d≥2, is differentiable at the coordinate directions when the passage times are independent with a common law that has a finite exponential moment and gives its essential infimum a mass smaller than the critical probability of Bernoulli bond percolation on Z^d. Equivalently, the limit shape has only one supporting hyperplane at each point where its boundary meets a coordinate axis. For d=2 this is contained in recent work of Armstrong and Bou-Rabee, and in a recent preprint for Gamma passage times. The new cases are d≥3."
  },
  {
    id: "z24937729", theme: "stat", year: 2026,
    title: "Exponential local relaxation of the one-dimensional Fredrickson-Andersen model at every density",
    authors: "Yitzchak Shmalo",
    zenodo: "24937729",
    note: "The one-dimensional Fredrickson-Andersen model relaxes exponentially at every density, proving both conjectures of Martinelli, Shapira and Toninelli.",
    abstract: "In the one-spin facilitated Fredrickson-Andersen model on Z with equilibrium infection density q in (0,1), we show that the process seen in a fixed finite window converges to equilibrium exponentially fast, up to the probability that no infection starts within distance v_0 t of the origin. Hence both conjectures of Martinelli, Shapira and Toninelli hold at every density: the process converges from every initial law that has an infection almost surely, and exponentially fast when the distance from the origin to the nearest infection has an exponential tail. The new ingredient is an entropy production argument for the process seen from the rightmost infection of a front advancing into a healthy half-line: every stationary law of this process has mean speed at least an explicit L_q > 0, of order q^2 as q tends to 0. This gives a drift towards the nearest infection, uniform in the configuration, and the rest follows the block argument of Blondel, Cancrini, Martinelli, Roberto and Toninelli."
  },
  {
    id: "z25483532", theme: "stat", year: 2026,
    title: "Reflection positivity of the inverse two-point function of the Ising model",
    authors: "Yitzchak Shmalo",
    zenodo: "25483532",
    note: "Minus the inverse of the Ising two-point function is reflection positive, at every temperature.",
    abstract: "Let D be the inverse, in infinite volume, of the truncated two-point function of the nearest-neighbour ferromagnetic Ising model on ℤ^d. We prove that -D(x,θ y) is a positive semidefinite kernel on each side of every coordinate or diagonal reflection plane, at every temperature. Consequently -D is nonnegative on the coordinate axes and on the diagonals of the coordinate planes, and along these rays it is the moment sequence of a positive measure on [0,1]. When one spin is predicted linearly from all the others, the coefficients on the 2d coordinate half-axes have sum at most one, and in the plus state the coefficient of a nearest neighbour is strictly less than 1/(2d). At the critical point of the cubic lattice this coefficient lies strictly between 1/8 and 1/6."
  },
  {
    id: "z24947259", theme: "stat", year: 2026,
    title: "Uniqueness of the Gibbs state of the one-dimensional Riesz gas at fixed activity",
    authors: "Yitzchak Shmalo",
    zenodo: "24947259",
    note: "The one-dimensional Riesz gas has a unique Gibbs state for every s > 1; the range 1 < s ≤ 2 was open.",
    abstract: "We prove that for the one-dimensional Riesz gas with pair energy r^{-s}, s > 1, at every inverse temperature beta > 0 and every activity z > 0, the grand-canonical Gibbs state in the class considered by Lewin is unique. Uniqueness was known for s > 2, and Lewin's survey lists the range 1 < s <= 2 as open. The proof works with the gaps between consecutive particles under the Palm measure. In these coordinates the free-energy functional, multiplied by the mean gap, becomes an entropy plus an energy minus a term that is linear in the mean gap, so two states of different densities can be compared. A displacement-convexity interpolation of gap sequences with unequal means, and strict convexity of the nearest-neighbour energy, then exclude two distinct minimizers."
  },
  {
    id: "z24768716", theme: "stat", year: 2026,
    title: "Number non-rigidity in bulk limits of canonical Riesz gases",
    authors: "Yitzchak Shmalo",
    zenodo: "24768716",
    note: "In canonical Riesz gases with d ≥ 2 and d−2 < s ≤ d−1, the number of particles in a cube cannot be read off from the configuration outside it.",
    abstract: "Consider particles in d dimensions with pair potential |x|^(-s) at displacement x, a uniform neutralizing background at unit density, and a fixed positive inverse temperature. In dimension d at least 2, for s greater than d-2 and at most d-1, every predictor of the number of particles in a unit cube from the configuration outside the cube has an error probability bounded below by a positive constant. The bound holds for every local limit of the periodic gas and for every spatially averaged bulk limit of the gas confined by hard walls. This answers, in this range of s, the question left open by Thoma (arXiv:2303.11486). The proof compares all allocations of a bounded number of particles between two distant cubes while keeping the exterior potential level in each cube."
  },
  {
    id: "z25008927", theme: "stat", year: 2026,
    title: "The binary row-addition walk on GL(n,2) mixes in O(n^2) steps",
    authors: "Yitzchak Shmalo",
    zenodo: "25008927",
    note: "The random row-addition walk on invertible binary n×n matrices mixes in O(n²) steps.",
    abstract: "Consider the random walk on GL(n,2) that at each step adds a uniformly chosen row to a different uniformly chosen row. We show that there are absolute constants C, c > 0 such that, for all large n and from every starting matrix, the squared L^2 distance of the density from the uniform density is at most e^(-cn) after ceil(C n^2) steps. Consequently the total variation mixing time is O(n^2), which improves the bound O(n^2 log n) of Ben-Hamou, and the L^2 mixing time is of exact order n^2; for every p in (1, infinity] the L^p distance has a cutoff with window O_p(n), at a location of order n^2 that we do not identify. The total variation mixing time is therefore between order n^2/log n and order n^2. The proof has two parts. The first is an energy estimate for functions of k columns that are orthogonal to all functions of fewer columns, valid for k up to a small multiple of n. The second treats the remaining irreducible representations by induction on n, through restriction to copies of GL(n-1,2)."
  },
  {
    id: "z25051222", theme: "stat", year: 2026,
    title: "The mixing time of the Aldous-Fill particle process on the circle",
    authors: "Yitzchak Shmalo",
    zenodo: "25051222",
    note: "The mixing bound O(m³ log m) conjectured by Aldous and Fill for their particle process on a circle.",
    abstract: "Place m balls in K boxes arranged in a circle, at most one ball to a box. At each step a box and a direction are chosen uniformly at random; if the box is empty, the first ball met from the box in that direction is moved to the box. We prove that two copies of this chain that use the same box and the same direction and differ in the position of one ball meet after at most (3/4)(m+1)^2(3m+2) steps in expectation, for every K. Consequently the variation threshold time satisfies tau_1 <= (3/2)(m+1)^2(3m+2)(log_2 m + 3) uniformly in K, which is the bound tau_1 = O(m^3 log m) conjectured by Aldous and Fill."
  },
  {
    id: "z25617880", theme: "quantum", year: 2026,
    title: "The first finite-size correction to the chord formulas of double-scaled SYK, and the partition function at low temperature",
    authors: "Yitzchak Shmalo",
    zenodo: "25617880",
    note: "The first finite-size correction to the chord formulas of double-scaled SYK.",
    abstract: "In the Sachdev–Ye–Kitaev model with n Majorana fermions and interaction order k of size c√ n, the normalised moments of the Hamiltonian converge to sums over chord diagrams. We compute the first correction to the chord formulas taken at the finite-model parameter q_n, the expected sign from exchanging two interaction terms. It is of order n^(-1/2), it is carried by triples of chords that cross each other, and it is seen in a single sample of the couplings. We also prove that the partition function of the finite model is asymptotic to the chord-diagram partition function at inverse temperatures β=o((n/log n)^(1/5)), and in the range k^2/n→0, k^2/n^(9/10)→∞ we obtain an explicit formula with the Schwarzian prefactor. The proofs use a representation of the moments on a twisted Fock space."
  },
  {
    id: "z25620987", theme: "quantum", year: 2026,
    title: "Equilibrium states of Kitaev's quantum double models: uniqueness and anyon statistics",
    authors: "Yitzchak Shmalo",
    zenodo: "25620987",
    note: "Kitaev's quantum double models have exactly one equilibrium state at every positive temperature, for every finite group.",
    abstract: "Kitaev's quantum double model of a finite group G is a commuting projector Hamiltonian on the square lattice whose excitations are anyons. We prove that it has exactly one Kubo–Martin–Schwinger (KMS) state at every inverse temperature β ∈ [0,∞), with exponential decay of correlations; for abelian G uniqueness is a theorem of Polo Ojito and Prodan. The proof is short and allows arbitrary bounded energies for the charges and fluxes, varying from site to site. For Kitaev's Hamiltonian we give a closed formula for the probability that the total anyon charge in a square is of a given type, with its limit and an error exponentially small in the area. We write out the predictions for the symmetric group on three letters, whose anyons have been prepared on a quantum processor, and construct a C^*-diagonal containing all vertex charges and plaquette fluxes."
  },
  {
    id: "z25608423", theme: "quantum", year: 2026,
    title: "Ground states of Kitaev's quantum double models for every finite group",
    authors: "Yitzchak Shmalo",
    zenodo: "25608423",
    note: "All infinite-volume ground states of Kitaev's quantum double model, for every finite group.",
    abstract: "We determine all infinite-volume ground states of Kitaev's quantum double model on the square lattice for an arbitrary finite group G. They are the mixtures, over the irreducible representations Q = (C,π) of the quantum double D(G), of states in an irreducible representation of the quasi-local algebra whose number of violated constraints takes the smallest value possible there, namely [C≠{1}]+[π≠triv]. This answers for non-abelian G a question left open after the abelian classification of Cha, Naaijkens and Nachtergaele, and recorded recently by Polo Ojito and Prodan. We also determine when two constraints of the same kind can be violated together. In a ground state two vertex constraints are never violated together. Two face constraints are never violated together when G is abelian, while for every non-abelian G there are pure ground states with exactly two violated faces placed arbitrarily far apart. We state what this suggests for experiments on devices that realize non-abelian topological order."
  },
  {
    id: "z25621886", theme: "quantum", year: 2026,
    title: "Hausdorff dimension of the critical almost Mathieu spectrum and the irrationality exponent",
    authors: "Yitzchak Shmalo",
    zenodo: "25621886",
    note: "The spectrum of the critical almost Mathieu operator has Hausdorff dimension at most the reciprocal of the irrationality exponent of the frequency.",
    abstract: "Let Σ_α be the spectrum of the critical almost Mathieu operator with irrational frequency α. We prove that the Hausdorff dimension of Σ_α is at most 1/μ(α), where μ(α) is the irrationality exponent of α, and that its 1/2-dimensional Hausdorff measure vanishes when the partial quotients of α are unbounded, hence for Lebesgue almost every α. Jitomirskaya and Krasovsky had shown that the dimension never exceeds 1/2, and Becker, Jitomirskaya and Krasovsky that the 1/2-measure is finite. Avila, Last, Shamis and Zhou had shown that the dimension is zero when q_(n+1) grows exponentially in q_n along a subsequence, q_n being the denominators of the convergents. The proof starts from the singular Jacobi representation of Jitomirskaya and Krasovsky and a commutator identity of Becker, Jitomirskaya and Krasovsky. It then compares blocks of lengths q_(n+1) and q_n: outside q_n short intervals, long-block eigenvectors are exponentially small at both ends."
  },
  {
    id: "z25608246", theme: "quantum", year: 2026,
    title: "A disproof of Prodan's conjecture on square-lattice disclinations",
    authors: "Yitzchak Shmalo",
    zenodo: "25608246",
    note: "Prodan's conjecture on the disclinations of the square lattice is false: the algebra at infinity is a mapping torus.",
    abstract: "E. Prodan described the disclinations of the square lattice, with one, two or three quarters removed, by extensions of groupoid C^*-algebras, and conjectured that the defect with n quarters removed corresponds to n times the top generator of KK^1(C^*(Z^3),C). We show that this is not so. The algebra at infinity is the algebra of functions on the mapping torus of the rotation of the two-torus by n quarter turns, not C(𝕋^3). Its K_1-group is Z^2. The index map vanishes on one generator and takes on the other the same value ±1 as for the flat lattice. For the chiral model of that paper the net number of zero modes is therefore the same for one, two and three quarters removed. We describe what an experiment would measure."
  },
  {
    id: "z25608177", theme: "quantum", year: 2026,
    title: "Absolutely continuous entanglement spectrum of two-dimensional topological insulators in a mobility gap",
    authors: "Yitzchak Shmalo",
    zenodo: "25608177",
    note: "In a mobility gap with a nonzero Chern number or Z₂ index, the half-plane entanglement spectrum has absolutely continuous spectrum filling [0,1].",
    abstract: "Let P be a weakly local projection on ℓ^2(Z^2;C^N) in the sense of Bols, Schenker and Shapiro, for instance the Fermi projection at an energy in a mobility gap. If P has nonzero Chern number, or is odd time reversal invariant with nontrivial Z_2 index, then the compression of P to a half-plane has absolutely continuous spectrum equal to [0,1]. This is a corollary of results of Bols–Schenker–Shapiro, Asch–Bourget–Joye and Bols–Cedzich, with one interpolation step of the first paper replaced. As an example we treat a disordered Kane–Mele model with Rashba coupling which has no spectral gap. We also describe what an experiment could look for and what the result does not predict."
  },
  {
    id: "z25595897", theme: "quantum", year: 2026,
    title: "Finite-Box Chern Markers and the Separation of Chern Plateaux in Disordered Lattice Models",
    authors: "Yitzchak Shmalo",
    zenodo: "25595897",
    note: "When fractional moments of the Green function decay, a Chern marker computed in one finite box equals the bulk Chern number with high probability.",
    abstract: "We consider Hamiltonians on the square lattice with finite-range magnetic hopping and a random potential with finite Fisher information. We assume that fractional moments of the Green function in the plane decay over a length ξ with a fixed prefactor. We show that under this assumption the integer nearest to a local Chern marker computed in a single open box of side proportional to ξ log ξ equals the bulk Chern number with high probability. It follows that two energies with different bulk Chern numbers are separated by at least a constant times 1/(ξ log ξ), so that, if such a length diverges like a power of the distance to a single transition energy, the larger of the two exponents is at least one. This is the value of the Harris criterion in two dimensions; the statements are conditional and concern the length in the assumed bound, not the asymptotic localization length."
  },
  {
    id: "z25595402", theme: "quantum", year: 2026,
    title: "Infinite Stabilizer States, Clifford Automorphisms and the C*-Diagonal of the Toric Code",
    authors: "Yitzchak Shmalo",
    zenodo: "25595402",
    note: "Every stabilizer state on countably many qubits is a graph state up to local Clifford operations, answering two questions from Cleve's lecture notes.",
    abstract: "We prove that every stabilizer state on countably many qubits is the graph state of a locally finite graph, up to a Clifford operation on each qubit, and that every Clifford automorphism of the CAR algebra is a composition of at most ten layers of commuting controlled-Z gates, of possibly unbounded range, and eleven layers of one-qubit Clifford operations. This answers the first two open questions in Cleve's lecture notes on infinite stabilizer states. The toric code on the plane is an explicit example. Polo Ojito and Prodan proved that its star and face operators generate a C^*-diagonal equivalent to the canonical one, and wrote that finding the explicit equivalence remains an open problem. We write one down for every spanning tree of the square lattice in which the removal of any edge leaves a finite component. The construction works on every infinite, connected, locally finite graph with one end, and only on those. On the lattice no automorphism that implements the equivalence has bounded range, even approximately, or commutes with the translations."
  },
  {
    id: "z25619366", theme: "quantum", year: 2026,
    title: "The Haagerup norm and communication through a unitary gate",
    authors: "Yitzchak Shmalo",
    zenodo: "25619366",
    note: "With unlimited shared entanglement, the best chance of sending one of many messages through a unitary gate is given exactly by its Haagerup norm.",
    abstract: "Alice and Bob share any amount of entanglement and can act on each other only through a unitary gate U. After k uses of the gate, the state of Bob and of Alice's message reference is at most h(U)^(2k) times a product state, where h(U) is the Haagerup norm of U. The bound is attained: with parallel uses the best probability of sending one of N messages is exactly h(U)^(2k)/N for large N, and h(U)^2 is the exponential of the one-way max-relative entropy of communication of Zhu, Zhao and Wang. For the two-sided coupling of a traversable wormhole model with strength g, the entanglement fidelity of a D-dimensional message is at most e^(2|g|)/D^2 for every scrambler. For Clifford scramblers, in the protocol where Alice applies the inverse scrambler, acts on her message and a register of the same size, and applies the scrambler again, the largest fidelity over her encoder and Bob's decoder is computed exactly."
  },
  {
    id: "z25610502", theme: "quantum", year: 2026,
    title: "Two-sided bounds and the first quantum correction for the chord number in double-scaled SYK",
    authors: "Yitzchak Shmalo",
    zenodo: "25610502",
    note: "Two-sided bounds and the first quantum correction for the chord number, or wormhole length, in double-scaled SYK.",
    abstract: "In the chord description of the double-scaled Sachdev–Ye–Kitaev model at infinite temperature, the chord number, which is the bulk wormhole length and the spread complexity of the initial state, is the position of a quantum walk on a q-oscillator chain. With λ=-log q, we prove for all times t and all 0<q<1 that its mean lies between (2/λ) log cosh(J√λ t) and (2/(1-q)) log cosh(J√(1-q) t). As q→1 with τ=J√λ t bounded, the mean is (2/λ) log cosh τ+(τ tanh τ-tanh^2τ)/4+O(λ) and the variance is tanh^2τ/λ+O(1). The correction to the mean agrees with the one-loop formula of the physics literature. We also give an exact integral for ⟨q^(-n(t))⟩, the limit law of n(t)/t at late times with the constant term in the linear growth of the mean, and the limit law for the chain cut off after L sites."
  },
  {
    id: "z25622588", theme: "quantum", year: 2026,
    title: "Operator weight in mirror circuits with random pairing, and data from a 56-qubit processor",
    authors: "Yitzchak Shmalo",
    zenodo: "25622588",
    note: "Exact formulas for noisy mirror circuits with random pairing, compared with published counts from the Quantinuum H2 processor.",
    abstract: "A mirror circuit applies a random circuit and then its inverse. We treat layers of random one-qubit gates and ZZ rotations by π/2 on randomly paired qubits, with depolarising gate noise, memory noise and readout errors. The mean parities and return probability are then given exactly by a Markov chain on the weight of an operator. For the single-qubit echo we find the limit at fixed depth and, for noise rates of order one over the number of qubits, a limit profile at logarithmic depth. We compare the formulas with published counts from the Quantinuum H2 processor, taking the noise rates from separate calibration runs. The circuits which were run do not pair the qubits independently from layer to layer, so we give predictions both for the average over random pairings and, under the same noise model, for the pairings of the circuits. The return probability and a 16-qubit parity agree with both within the errors. The single-qubit echo fits only weakly with the pairings of the circuits and does not fit the average over random pairings. The comparison does not separate these formulas from earlier descriptions of noisy echoes through operator size."
  },
  {
    id: "z25546128", theme: "dyn", year: 2026,
    title: "Exponential Mixing at Zero Topological Entropy",
    authors: "Joshua Paik, Yitzchak Shmalo",
    zenodo: "25546128",
    note: "A smooth diffeomorphism with zero topological entropy can mix exponentially; the possible Lyapunov spectra are classified.",
    abstract: "A smooth diffeomorphism of the three-sphere can have zero topological entropy, no periodic points and exactly two ergodic probabilities, one exponentially mixing at every order. We classify the possible Lyapunov spectra and obtain matching bounds on word counts and the largest word probability in the symbolic construction. For a smooth flow, exponential mixing of a nonatomic flow-invariant probability forces positive entropy. For each admissible spectrum the supremum of rates is the Hölder exponent times the smaller magnitude of the two extreme exponents. One diffeomorphism realizes every strictly smaller rate. We compare the mass of an orbit ball at any exponential precision with the mass of an ordinary ball at the same scale, including in the presence of zero exponents."
  },
  {
    id: "z25160115", theme: "dyn", year: 2026,
    title: "Totally integrable outer length billiards are ellipses",
    authors: "Yitzchak Shmalo",
    zenodo: "25160115",
    note: "A strictly convex table whose outer length billiard is totally integrable is an ellipse, answering a question of Bialy and Mironov.",
    abstract: "We prove that a smooth strictly convex plane oval of positive curvature is an ellipse if the phase cylinder of its outer length billiard is foliated by continuous invariant curves winding once around the table. This answers a question of Bialy and Mironov. The proof follows Bialy's integral-geometric method. In an angular coordinate adapted to the directional width, total integrability makes an integrated second variation nonnegative. The parts of the support function that are even and odd under the half-turn contribute two nonpositive terms, computed by a Fourier sum and by a sum of squares. Their equality cases force an elliptic width and a translation."
  },
  {
    id: "z25343582", theme: "dyn", year: 2026,
    title: "Endpoint estimates for cohomology-free dynamics and Katok's conjecture in dimension four",
    authors: "Joshua Paik, Yitzchak Shmalo",
    zenodo: "25343582",
    note: "Cohomology-free systems have zero entropy and zero exponents; in dimension four Katok's conjecture is reduced to flows with first Betti number one.",
    abstract: "A smooth diffeomorphism or flow of a closed connected manifold is cohomology free if every smooth function is a constant plus a smooth coboundary. We show that two orbit segments of such a system whose endpoints are close stay close, with a loss polynomial in their length, and that the derivative has polynomially growing L^p norms for small p. Hence the topological entropy and all Lyapunov exponents of the invariant volume vanish. The system is smoothly conjugate to a Diophantine translation or linear flow if and only if a determinant formed from the derivative stays bounded along one sequence of orbit segments for each of the tangent and cotangent cocycles. On a closed connected oriented four-manifold a cohomology-free flow forces the first Betti number to be one or four. For first Betti number two, the return map to a global section would preserve a smooth field transverse to a surface fibration. This would give two commuting surface diffeomorphisms whose joint minimality contradicts their action on cohomology. If the first Betti number is four, the flow is smoothly conjugate to a Diophantine linear flow. The case of first Betti number one remains open."
  },
  {
    id: "z25542087", theme: "dyn", year: 2026,
    title: "Pointwise polynomial ergodic averages in nilpotent groups of arbitrary class",
    authors: "Joshua Paik, Yitzchak Shmalo",
    zenodo: "25542087",
    note: "One-parameter polynomial ergodic averages converge almost everywhere for actions of nilpotent groups of any class.",
    abstract: "For every probability-preserving action of a nilpotent group of finite class, we prove almost everywhere convergence and a strong maximal inequality for one-parameter polynomial averages of a single function in L^p, 1<p≤∞. The group may have torsion. On a free model of class c, the exponential averages of sufficiently long words are bounded by an arbitrary negative power of a simultaneous rational approximation height. After j-1 applications of Cauchy–Schwarz, a single inverse estimate detects all length-j iterated brackets. An integral reduction by the lower central series transfers the result to polynomial sequences."
  },
  {
    id: "z25617491", theme: "dyn", year: 2026,
    title: "Minimal diffeomorphisms with bounded derivatives and translations of the torus",
    authors: "Yitzchak Shmalo",
    zenodo: "25617491",
    note: "A minimal diffeomorphism with bounded derivatives lives on a torus and is a limit of conjugates of translations.",
    abstract: "Let f be a minimal C^∞ diffeomorphism of a closed connected manifold M whose iterates have bounded first derivatives. We show that M is diffeomorphic to the torus T^d, and that f is a C^∞ limit of diffeomorphisms C^∞ conjugate to translations. If the translation vector α is Diophantine, f is C^∞ conjugate to the translation R_α; hence a bi-Lipschitz conjugacy between a smooth diffeomorphism of T^d and a Diophantine translation is smooth. Let f be a smooth diffeomorphism of T^d homotopic to the identity with Diophantine mean rotation vector α. If f is not smoothly conjugate to R_α, the first derivatives of f^k, |k|≤ n, grow at least like a power of log n. If they grow slower than a small power of n, f is Hölder conjugate to R_α. The arithmetic conditions on α for smooth and C^1 conjugacy are exact."
  },
  {
    id: "z25544309", theme: "dyn", year: 2026,
    title: "Unique ergodicity and positive entropy in dimension four",
    authors: "Joshua Paik, Yitzchak Shmalo",
    zenodo: "25544309",
    note: "A smooth flow on a four-manifold whose nonzero time maps are uniquely ergodic with positive entropy; four is the least possible dimension.",
    abstract: "We construct a smooth flow on a closed connected four-manifold for which every nonzero time map is uniquely ergodic with positive entropy. Four is the least possible dimension for such a flow. On this same manifold we realize every nonempty compact metrizable Choquet simplex as the invariant probabilities of a smooth flow, with any prescribed bounded nonnegative affine upper semicontinuous entropy function. Smooth observables can simultaneously realize any finite list of continuous affine averages. We answer a question of Kucherenko and Quas in the negative when the prescribed sets are understood as sets of probability measures. We characterize the pressures and equilibrium sets that a continuous potential can realize simultaneously when the reciprocals of the positive inverse temperatures form a compact set. We approximate these flows by nonsingular Morse–Smale flows and prescribe limits of the measures on their closed orbits."
  },
  {
    id: "z25107982", theme: "dyn", year: 2026,
    title: "Exponential complexity of a polygonal symplectic billiard and positive entropy in the stadium",
    authors: "Yitzchak Shmalo",
    zenodo: "25107982",
    note: "Two explicit planar symplectic billiards with positive entropy: a convex hexagon and a stadium.",
    abstract: "We give two explicit examples of chaotic behaviour in planar symplectic billiards. The first is a strictly convex hexagon with integer vertices whose number of edge words of length n, taken over the regular orbits, is at least 2^⌊(n−2)/22⌋. Two affine return maps on one rectangle of phase space form a horseshoe, and an exact rational computation verifies the inclusions. The second is the stadium formed by two unit half-discs joined by straight sides of length 20. It has a compact invariant set of collision states on which the billiard map has topological entropy at least (log 2)/5. The orbits in this set move between the two circular caps and never touch the straight sides. The construction uses only two arcs of the caps, so it also works in a convex table with smooth boundary of positive curvature that contains these arcs."
  },
  {
    id: "z25478571", theme: "dyn", year: 2026,
    title: "Invariant chaos at every finite order",
    authors: "Yitzchak Shmalo",
    zenodo: "25478571",
    note: "Compact exact maps with a fixed point have dense invariant sets that are distributionally scrambled at every finite order.",
    abstract: "For a compact exact map with a fixed point, we construct a dense forward-invariant set that is distributionally scrambled at every finite order and uniformly mean chaotic. The same conclusion holds for a surjective map with specification. The separation constant can be chosen polynomially small in the order for Lipschitz maps. The main estimate separates an arbitrary finite list of time lags. Its observation window grows logarithmically in the number of lags and is independent of their size."
  },
  {
    id: "z25157681", theme: "dyn", year: 2026,
    title: "A rigorous upper bound for the topological entropy of the Hénon attractor",
    authors: "Yitzchak Shmalo",
    zenodo: "25157681",
    note: "A rigorous upper bound below log 2 for the topological entropy of the Hénon attractor at the classical parameters.",
    abstract: "For the Hénon map with the classical parameters a = 1.4 and b = 0.3, let Λ be the maximal invariant set of Hénon's trapping quadrilateral, the set that contains the Hénon attractor. We prove that the topological entropy of the map on Λ is less than 0.66, below the general bound log 2 ≈ 0.693. A recent list of open problems on Hénon maps asks for rigorous non-trivial upper bounds for the entropy on the whole plane; the bound here is for the attractor. The proof bounds the growth of the derivative in a varying metric and checks the resulting inequalities on a finite graph of boxes in integer arithmetic; two certificates with different norm bounds are given. The method cannot go below 0.6542, the largest Lyapunov exponent of the fixed point in Λ, while the entropy is known to exceed 0.4646."
  },
  {
    id: "z24990603", theme: "rmt", year: 2026,
    title: "Strong convergence with matrix coefficients fails at every positive quadratic exponent",
    authors: "Yitzchak Shmalo",
    zenodo: "24990603",
    note: "Strong convergence with matrix coefficients fails once the coefficient dimension is exponential in N squared.",
    abstract: "Let X^N = (X^N_1, X^N_2) be two independent N x N GUE matrices or two independent Haar unitary matrices, and let x = (x_1, x_2) be the corresponding free semicircular or free Haar unitary pair. For every c > 0 we construct deterministic noncommutative *-polynomials P_N in two variables, of degree bounded in terms of c alone, with matrix coefficients of dimension D_N <= exp(cN^2), such that almost surely liminf ||P_N(X^N)|| / ||P_N(x)|| > 2. Consequently, strong convergence for all bounded-degree polynomials with coefficients of dimension D_N forces log D_N = o(N^2). Previously failure was known for D_N >= exp(CN^2) with a large constant C, by a net argument of Pisier. We run Pisier's argument on a corner of size delta N and use the conjugates X_1^j X_2 X_1^(-j) (or a unitary function of X_1 in the Gaussian case) as r ~ 100/delta asymptotically free inputs; all constants are explicit. We also record that coefficients which are block diagonal with blocks of size o(N^(1/2)) (of size o(N^(1/2)/log N) for Haar unitaries) give strong convergence at arbitrary total dimension. Whether strong convergence holds for some D_N with N << log D_N << N^2 remains open."
  },
  {
    id: "z24364114", theme: "rmt", year: 2026,
    title: "The least singular value of polynomials in Ginibre matrices at the constant term",
    authors: "Yitzchak Shmalo",
    zenodo: "24364114",
    note: "A polynomial tail bound for the least singular value of a polynomial in Ginibre matrices, at its constant term.",
    abstract: "Let P be a nonconstant polynomial in k noncommuting variables and let X_1, …, X_k be independent N × N complex Ginibre matrices. We prove that the least singular value of P(X)-P(0)I_N satisfies P(s_min ≤ t) ≤ C(N^κ t^b + e^(−cN)) for all t>0 and all large N, with constants depending only on P. Han proved this bound at every z≠ P(0) and asked whether it holds at z = P(0); Collins, Kitagawa, Miyagawa, Yuan and Zhong answered this when P is not constant on ℂ^k. The polynomials left open are those that are constant on ℂ^k; in degree two they are covered by a theorem of Cook, Guionnet and Husson, and an example of degree three is x_1²x_2-x_2 x_1². For these polynomials we use a tuple of d × d matrices, d=deg P, at which P-P(0) is invertible. Sizes N = M+s with d dividing M and d ≤ s ≤ 2d-1 are treated by bounding the determinant of a Schur complement of bounded size with the Carbery–Wright inequality."
  },
  {
    id: "z25482619", theme: "rmt", year: 2026,
    title: "A moment obstruction to rates of convergence in the circular law",
    authors: "Yitzchak Shmalo",
    zenodo: "25482619",
    note: "With only 2+epsilon moments the circular law cannot converge faster than the rate n to the minus epsilon over 2.",
    abstract: "Tao and Vu proved that if the entries of an i.i.d. matrix have a finite moment of order 2 + ε, the eigenvalue distribution of the matrix divided by √n approaches the circular law at a rate n−δ for some δ = δ(ε) > 0, and remarked that the dependence of δ on ε is not clear. We show that δ(ε) ≤ ε/2 for 0 < ε < 2. There are an entry law with finite moment of order 2 + ε and a smooth radial test function g supported in the unit disk such that nδ|∫ g dμn − ∫ g dμcirc| is almost surely unbounded for every δ > ε/2. The same holds for the expected distribution, the rectangle distance and the discrepancy on centred disks. Under a second moment alone no rate holds for all entry laws. The entries are a Gaussian variable plus rare spikes of modulus about √n log n. Whether ε/2 is optimal remains open."
  },
  {
    id: "z25596516", theme: "rmt", year: 2026,
    title: "The circular law for random band matrices with discrete entries and diverging bandwidth",
    authors: "Yitzchak Shmalo",
    zenodo: "25596516",
    note: "The circular law for random band matrices with sign entries, with no condition on how fast the band width grows.",
    abstract: "Let X be an n× n periodic band matrix of half-width W whose entries on the band are independent signs divided by √2W+1. We prove that the empirical eigenvalue distribution of X converges to the uniform law on the unit disk, weakly in probability, whenever W→∞ and 2W<n. No rate of growth of W relative to n is needed. The theorem holds for every centered atom of variance one whose modulus is bounded above and away from zero, in particular for all centered two-point laws, and for unequal weights on the band which are O(W^(-1/2)) and at least a fixed inverse power of W. This settles the scalar band case of a question of Han on band matrices with Bernoulli entries. For every complex z we also obtain the limit of n^(-1)log|det(X-z)|. The proof compares determinants on long and short rings through exterior powers of transfer matrices. Its main estimate bounds from below the determinant of a short interval of the band with arbitrary orthonormal boundary conditions. The short rings are treated directly, so no circular law for wide bands is assumed."
  },
  {
    id: "z25622156", theme: "rmt", year: 2026,
    title: "Independence of local eigenvalue statistics at distinct energies for quadratic polynomials in Gaussian matrices",
    authors: "Yitzchak Shmalo",
    zenodo: "25622156",
    note: "For quadratic polynomials in Gaussian matrices, local eigenvalue statistics at distinct energies are asymptotically independent.",
    abstract: "Let p be a self-adjoint polynomial of degree at most two, with real coefficients, in independent GUE or GOE matrices, and suppose that p is not a polynomial of degree at least two in another polynomial. We prove that a microscopic window at an energy with sine process statistics is asymptotically independent of all eigenvalues at a fixed distance from it. With the universality theorem of Guionnet, Huang and Wang this gives independent sine processes at distinct bulk energies outside a finite set and, for the anticommutator XY+YX, at all distinct energies inside its limiting support. For F(q), with q of the above kind, we obtain at regular energies superpositions of independent sine processes, one for each preimage under F of the energy that lies in the bulk of q. The proof moves only the eigenvalues near one energy, using a lower bound for the adjoint of the differential of p."
  },
  {
    id: "z25619995", theme: "rmt", year: 2026,
    title: "Tracy-Widom fluctuations for the cubic polynomial XYZ+ZYX",
    authors: "Yitzchak Shmalo",
    zenodo: "25619995",
    note: "Tracy-Widom fluctuations at both edges for the cubic matrix polynomial XYZ+ZYX.",
    abstract: "We prove that the largest eigenvalue of M_n=XYZ+ZYX, where X, Y, Z are independent n× n GUE matrices, has Tracy–Widom fluctuations of order n^(-2/3): the variable (β n)^(2/3)(λ_(max)(M_n)/E-1) converges to the Tracy–Widom law of the unitary ensemble, where E≈3.7445 is the right edge of the limiting spectrum and β≈1.0681 is explicit. More precisely, the rescaled extreme eigenvalues at the two ends of the spectrum converge jointly to two independent Airy point processes, so that the rescaled operator norm converges to the maximum of two independent Tracy–Widom variables. The proof compares the genus expansion of the joint moments of M_n with that of a single GUE matrix. Plane trees are summed by a 5×5 matrix resolvent, each edge of the remaining finite graph becomes a chain operator with a rank-one singularity at the spectral edge, and an identity at the trivalent vertices makes every constant of the model cancel."
  },
  {
    id: "z25527738", theme: "rmt", year: 2026,
    title: "Mean Off-Diagonal Eigenvector Overlap at Two Distinct Real Eigenvalues of a Real Ginibre Matrix",
    authors: "Yitzchak Shmalo",
    zenodo: "25527738",
    note: "An exact finite-size formula for the eigenvector overlap of real Ginibre matrices at two real eigenvalues.",
    abstract: "We compute the exact finite-n mean off-diagonal eigenvector overlap density K_n(x,y) at two distinct real eigenvalues x≠ y of an n× n real Ginibre matrix (n≥ 2), solving the real–real case of the off-diagonal overlap problem posed by Würfel, Crumpton, and Fyodorov. A real Schur decomposition with (x,y) placed first, paired with an alternating exterior-algebra Pfaffian identity, yields a closed Pfaffian formula for the unique continuous representative of K_n(x,y) on {x≠ y} for all parities of n≥ 2, using quadratures of dimension at most two. A companion partial-Schur resolvent derivation confirms the formula, gives closed expressions for n=2 and n=3, proves a negative |x-y|^(-1) collision singularity in every dimension with explicit adjugate-plus-determinant boundary expectation (value 6, giving collision residue -3/(2√2π), at n=4,x=0), and exhibits strictly positive conditional overlap means."
  },
  {
    id: "z24286396", theme: "rmt", year: 2026,
    title: "Tracy–Widom fluctuations for the row-centered conjugate kernel of a random network with polynomial activation",
    authors: "Yitzchak Shmalo",
    zenodo: "24286396",
    note: "Tracy-Widom fluctuations for the largest eigenvalue of the centred kernel of a random network with polynomial activation.",
    abstract: "Let Y = σ(WX/√d), where W is an m×d matrix with independent standard Gaussian entries, the N columns of X are independent and uniform on the sphere of radius √d, and σ is a fixed polynomial with E σ(Z) = E[Z σ(Z)] = 0 for a standard Gaussian Z. Let m, d, N → ∞ proportionally with m/N → b ≠ 1, and let K = Y P Y^T/N, where P removes the mean of each row of Y over the N data points. We prove that the largest eigenvalue of K has Tracy–Widom fluctuations of order N^(−2/3) around v(1+√(m/N))^2, where v = E σ(Z)^2. The same holds for the largest eigenvalue of Y Y^T/N when the limit of a_2^2 N/d is smaller than the limit of v√(N/m), where a_2 is the second Hermite coefficient of σ. The proof applies, conditionally on the data, the edge universality theorem of Chen and Lyu for sample covariance matrices whose sample vectors satisfy a bound on quadratic forms, a bound that Fan, Ma, Paquette and Wang proved for polynomial random features. The new steps are an estimate of the covariance of a row after the row means are removed, with its trace and Hilbert–Schmidt norm controlled, and a bound of order N^(−1) on the resulting displacement of the right edge."
  },
  // ---------- random matrices and deep learning ----------
  {
    id: "2310.03165", theme: "rmtdl", year: 2024,
    title: "Enhancing accuracy in deep learning using random matrix theory",
    authors: "Leonid Berlyand, Etienne Sandier, Yitzchak Shmalo, Lei Zhang",
    venue: "Journal of Machine Learning 3 (2024), no. 4, 347-412",
    pdf: "2310.03165.pdf", arxiv: "2310.03165", doi: "10.4208/jml.231220",
    rg: "https://www.researchgate.net/publication/374475045",
    note: "Prune the singular values that look like noise under the Marchenko-Pastur law and the network gets smaller and, often, more accurate.",
    abstract: "We explore the applications of random matrix theory (RMT) in the training of deep neural networks (DNNs), focusing on layer pruning that reduces the number of DNN parameters (weights). Our numerical results show that this pruning leads to a drastic reduction of parameters while not reducing the accuracy of DNNs and convolutional neural networks (CNNs). Moreover, pruning the fully connected DNNs actually increases the accuracy and decreases the variance for random initializations. Our numerics indicate that this enhancement in accuracy is due to the simplification of the loss landscape. We next provide rigorous mathematical underpinning of these numerical results by proving the RMT-based Pruning Theorem. Our results offer valuable insights into the practical application of RMT for the creation of more efficient and accurate deep-learning models."
  },
  {
    id: "2210.08415", theme: "rmtdl", year: 2024,
    title: "Stability of accuracy for the training of DNNs via the uniform doubling condition",
    authors: "Yitzchak Shmalo",
    venue: "Annals of Mathematics and Artificial Intelligence 92 (2024), 439-483",
    pdf: "2210.08415.pdf", arxiv: "2210.08415", doi: "10.1007/s10472-023-09919-1",
    note: "A geometric condition on the training data under which accuracy cannot collapse while the loss keeps decreasing.",
    abstract: "We study the stability of accuracy during the training of deep neural networks (DNNs). In this context, the training of a DNN is performed via the minimization of a cross-entropy loss function, and the performance metric is accuracy (the proportion of objects that are classified correctly). While training results in a decrease of loss, the accuracy does not necessarily increase during the process and may sometimes even decrease. The goal of achieving stability of accuracy is to ensure that if accuracy is high at some initial time, it remains high throughout training. A recent result by Berlyand, Jabin, and Safsten introduces a doubling condition on the training data, which ensures the stability of accuracy during training for DNNs using the absolute value activation function. For training data in R^n, this doubling condition is formulated using slabs in R^n and depends on the choice of the slabs. The goal of this paper is twofold. First, to make the doubling condition uniform, that is, independent of the choice of slabs. This leads to sufficient conditions for stability in terms of training data only. In other words, for a training set T that satisfies the uniform doubling condition, there exists a family of DNNs such that a DNN from this family with high accuracy on the training set at some training time t_0 will have high accuracy for all time t > t_0. Moreover, establishing uniformity is necessary for the numerical implementation of the doubling condition. We demonstrate how to numerically implement a simplified version of this uniform doubling condition on a dataset and apply it to achieve stability of accuracy using a few model examples. The second goal is to extend the original stability results from the absolute value activation function to a broader class of piecewise linear activation functions with finitely many critical points, such as the popular Leaky ReLU."
  },
  {
    id: "2303.08986", theme: "rmtdl", year: 2023,
    title: "Deep learning weight pruning with RMT-SVD: increasing accuracy and reducing overfitting",
    authors: "Yitzchak Shmalo, Jonathan Jenkins, Oleksii Krupchytskyi",
    pdf: "2303.08986.pdf", arxiv: "2303.08986",
    rg: "https://www.researchgate.net/publication/369301922",
    note: "The first pruning experiments: remove the singular values inside the Marchenko-Pastur bulk during training and overfitting drops.",
    abstract: "In this work, we present some applications of random matrix theory for the training of deep neural networks. Recently, random matrix theory (RMT) has been applied to the overfitting problem in deep learning. Specifically, it has been shown that the spectrum of the weight layers of a deep neural network (DNN) can be studied and understood using techniques from RMT. In this work, these RMT techniques will be used to determine which and how many singular values should be removed from the weight layers of a DNN during training, via singular value decomposition (SVD), so as to reduce overfitting and increase accuracy. We show the results on a simple DNN model trained on MNIST. In general, these techniques may be applied to any fully connected layer of a pretrained DNN to reduce the number of parameters in the layer while preserving and sometimes increasing the accuracy of the DNN."
  },
  {
    id: "dissertation", theme: "rmtdl", year: 2025,
    title: "Applications of random matrix theory to deep learning",
    authors: "Yitzchak Shmalo",
    venue: "Ph.D. dissertation, Pennsylvania State University, August 2025. Advisor: Leonid Berlyand",
    pdf: "shmalo_dissertation_2025.pdf",
    note: "The whole random-matrix story in one place: pruning, stability of accuracy, and what the spectrum of a weight matrix says about training.",
    abstract: "In this thesis we explore the application of random matrix theory to deep learning, in particular to the pruning of deep neural networks and to the stability of their accuracy during training."
  },
  {
    id: "2503.01922", theme: "rmtdl", year: 2025,
    title: "Pruning deep neural networks via a combination of the Marchenko-Pastur distribution and regularization",
    authors: "Leonid Berlyand, Theo Bourdais, Houman Owhadi, Yitzchak Shmalo",
    pdf: "2503.01922.pdf", arxiv: "2503.01922",
    rg: "https://www.researchgate.net/publication/389484743",
    note: "Marchenko-Pastur pruning combined with a regularizer that keeps the retained spectrum informative, applied to Vision Transformers.",
    abstract: "Deep neural networks (DNNs) have brought significant advancements in various applications in recent years, such as image recognition, speech recognition, and natural language processing. In particular, Vision Transformers (ViTs) have emerged as a powerful class of models in the field of deep learning for image classification. In this work, we propose a novel Random Matrix Theory (RMT)-based method for pruning pre-trained DNNs, based on the sparsification of weights and singular vectors, and apply it to ViTs. RMT provides a robust framework to analyze the statistical properties of large matrices, which has been shown to be crucial for understanding and optimizing the performance of DNNs. We demonstrate that our RMT-based pruning can be used to reduce the number of parameters of ViT models (trained on ImageNet) by 30-50% with less than 1% loss in accuracy. To our knowledge, this represents the state-of-the-art in pruning for these ViT models. Furthermore, we provide a rigorous mathematical underpinning of the above numerical studies, namely we proved a theorem for fully connected DNNs, and other more general DNN structures, describing how the randomness in the weight matrices of a DNN decreases as the weights approach a local or global minimum (during training). We verify this theorem through numerical experiments on fully connected DNNs, providing empirical support for our theoretical findings. Moreover, we prove a theorem that describes how DNN loss decreases as we remove randomness in the weight layers, and show a monotone dependence of the decrease in loss with the amount of randomness that we remove. Our results also provide significant RMT-based insights into the role of regularization during training and pruning."
  },
  {
    id: "2606.02608", theme: "rmtdl", year: 2026,
    title: "Pruning deep neural networks via the Marchenko-Pastur distribution",
    authors: "Leonid Berlyand, Theo Bourdais, Houman Owhadi, Yitzchak Shmalo",
    pdf: "2606.02608.pdf", arxiv: "2606.02608",
    note: "The clean version of the pruning story: an accuracy-retention argument under short calibration and fine-tuning schedules.",
    abstract: "We study pruning of deep neural networks through the lens of random matrix theory. Treating each weight matrix as signal plus noise, the Marchenko-Pastur law gives a data-driven threshold below which singular values are removed. The main practical contribution is accuracy retention under short calibration and fine-tuning schedules rather than a long post-pruning reoptimization pipeline, demonstrated on Vision Transformers trained on ImageNet, together with theory relating the removed randomness to the loss."
  },
  {
    id: "2608.14638", theme: "rmtdl", year: 2026,
    title: "Randomly initialized autoencoders: fixed points and edge-of-chaos",
    authors: "Leonid Berlyand, Roman Sarapin, Yitzchak Shmalo, Victor Slavin, Sasha Sodin",
    pdf: "2608.14638.pdf", arxiv: "2608.14638",
    note: "What a random autoencoder does when you iterate it: fixed points, and the line where the dynamics turns chaotic.",
    abstract: "We study randomly initialized autoencoders as dynamical systems: the map obtained by composing encoder and decoder is iterated, and the question is what the iterates do. We describe the fixed points of the iterated map and the transition between an ordered regime, in which iterates contract, and a chaotic one, in terms of the variance of the initialization. The edge-of-chaos line is located analytically for the simplest architectures and confirmed numerically for deeper ones."
  },
  {
    id: "2607.07778", theme: "rmtdl", year: 2026,
    title: "A law of robustness for two-layer neural networks with arbitrary weights",
    authors: "Yitzchak Shmalo",
    pdf: "2607.07778.pdf", arxiv: "2607.07778",
    note: "How smooth a two-layer network can be while still fitting noisy data, with no assumption on the weights.",
    abstract: "We prove a law of robustness for two-layer neural networks with arbitrary weights: a network that interpolates noisy labels on n data points must have a Lipschitz constant that grows with n unless the number of parameters is large. Unlike previous versions, no assumption is placed on the distribution of the weights, so the bound applies to trained networks and not only to random ones."
  },
  {
    id: "2609.00389", theme: "rmtdl", year: 2026,
    title: "Neural means and kernel corrections for operator learning",
    authors: "Yitzchak Shmalo",
    pdf: "2609.00389.pdf", arxiv: "2609.00389",
    note: "Learn the operator's mean with a network, then correct the residual with a kernel; the split is where the accuracy comes from.",
    abstract: "We study operator learning through a decomposition into a neural mean and a kernel correction. The neural network captures the bulk of the operator, and a kernel method fitted to the residual supplies the correction and an error estimate. We give conditions under which the corrected estimator improves on either component alone and illustrate the method on parametric partial differential equations."
  },
  {
    id: "relu-stability", theme: "rmtdl", year: 2026,
    title: "Global stability of deep Gaussian ReLU networks",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "global_stability_deep_gaussian_relu_networks.pdf",
    note: "The global Lipschitz constant of a random ReLU network, at every width and depth, and the variance threshold where it stops being non-expansive.",
    abstract: "The global Euclidean Lipschitz constant of a square ReLU network with independent Gaussian weights of variance sigma^2/n admits an explicit probability bound at every width and depth. The bound follows from a sign-symmetry identity that expresses weighted activation-pattern realizability through the number of orthants met by a formal preactivation subspace, combined with Gaussian radial moments. For each sigma^2 below 2, sufficiently large fixed depth gives global non-expansiveness with exponentially high probability as the width tends to infinity; above 2, every fixed depth is expansive with exponentially high probability. The fixed-depth variance thresholds therefore converge to 2, with a certified lower bound. Biases with independent symmetric coordinates satisfy the same stability bound, and the symmetry identity gives exact finite matrix formulas for expected activation-region counts."
  },
  {
    id: "adv-fragility", theme: "rmtdl", year: 2026,
    title: "Constructive adversarial fragility of deep neural networks, ResNets, and Vision Transformers",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "constructive_adversarial_fragility_dnns_resnets_vits.pdf", rg: RG_PROFILE,
    note: "Adversarial examples built by hand from the geometry, for the architectures people actually use.",
    abstract: "We connect the geometric balance-based view of adversarial vulnerability with constructive single-gradient attacks, and show that fragility of deep networks, residual networks and Vision Transformers can be produced explicitly rather than merely proved to exist. The constructions quantify how the balance parameter of a classifier controls the distance to the nearest adversarial point."
  },
  {
    id: "adv-balance", theme: "rmtdl", year: 2026,
    title: "Balance, threshold calibration, and adversarial neighbors on the sphere, with applications to random deep networks",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate, posted as \"Adversarial properties of random deep neural networks via balance and spherical concentration\")",
    pdf: "balance_threshold_calibration_adversarial_neighbors_sphere.pdf", rg: RG_PROFILE,
    note: "One number, how balanced a classifier's decision is on the sphere, decides whether nearby adversarial points must exist.",
    abstract: "We isolate a single geometric parameter governing the existence of nearby adversarial points on a high-dimensional sphere. A balance-based reformulation of spherical concentration shows that any measurable classifier whose decision regions are not extremely unbalanced has adversarial neighbors at a distance of order one over the square root of the dimension, and we apply this to random deep networks at initialization."
  },

  // ---------- random matrices and high-dimensional probability ----------
  {
    id: "2607.06249", theme: "rmt", year: 2026,
    title: "Extreme least singular values of Gaussian row submatrices and a phase retrieval stability problem",
    authors: "Yitzchak Shmalo",
    pdf: "2607.06249.pdf", arxiv: "2607.06249",
    note: "Among all ways to choose rows of a Gaussian matrix, how small can the smallest singular value be made? Sharp exponent, and what it says about phase retrieval.",
    abstract: "We determine the exponential rate at which the least singular value of an N by m Gaussian matrix can be driven to zero by an adversarial choice of a fraction of its rows, and relate this coordinate-optimized least singular value to the stability constant of phase retrieval. The rate is expressed through the binary entropy of the retained fraction and the dimension of the field."
  },
  {
    id: "2608.07410", theme: "rmt", year: 2026,
    title: "Extreme least singular values of random row submatrices with bounded-density subgaussian entries",
    authors: "Xiufan Yang, Shu Wen, Yitzchak Shmalo",
    pdf: "2608.07410.pdf", arxiv: "2608.07410",
    note: "The Gaussian result survives when the entries are merely subgaussian with a bounded density.",
    abstract: "We extend the sharp exponent for the coordinate-optimized least singular value from Gaussian matrices to matrices with independent subgaussian entries having a bounded density. The proof replaces the rotational invariance used in the Gaussian case with small-ball estimates and a net argument at the mesoscopic scale."
  },
  {
    id: "lsv-redundancy", theme: "rmt", year: 2026,
    title: "Extreme least singular values with redundancy, radial ensembles, and quantitative stability of phase retrieval",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "extreme_least_singular_values_redundancy_radial_ensembles.pdf", rg: RG_PROFILE,
    note: "The same question with redundant measurements and non-Gaussian radial laws, turned into explicit stability constants for phase retrieval.",
    abstract: "For real and complex fields we study the least singular value of the worst row submatrix in the redundant regime, for Gaussian and for radial ensembles, and derive quantitative stability constants for phase retrieval from the resulting large deviation rates."
  },
  {
    id: "2608.19594", theme: "rmt", year: 2026,
    title: "Mesoscopic rectangular spikes under subspace local laws: outlier values and singular subspaces",
    authors: "Yitzchak Shmalo",
    pdf: "2608.19594.pdf", arxiv: "2608.19594",
    note: "Signal-plus-noise matrices when the rank of the signal grows with the dimension: where the outliers go and what the singular vectors remember.",
    abstract: "We study additive deformations W = X + P of rectangular random matrices when the rank of the signal may grow with the dimension. The probabilistic input is a subspace local law; from it we derive the locations of the outlier singular values and the overlaps of the outlier singular subspaces with the signal, in the mesoscopic-rank regime where the rank is unbounded but sublinear in the dimension."
  },
  {
    id: "meso-spikes", theme: "rmt", year: 2026,
    title: "Mesoscopic additive spikes for rectangular random matrices",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate); earlier form of the subspace-local-law paper",
    pdf: "mesoscopic_additive_spikes_rectangular_random_matrices.pdf", rg: RG_PROFILE,
    note: "The first pass at the growing-rank spiked model, organized around an abstract ordered-matching principle.",
    abstract: "Let W = X + P with X rectangular noise and P of rank r growing sublinearly with the dimension. We study the singular values of W in this mesoscopic-rank regime through an abstract ordered matching theorem and Haar singular-vector models."
  },
  {
    id: "matrix-spencer", theme: "rmt", year: 2026,
    title: "Matrix Spencer for Toeplitz, Hankel, and finite-entropy lift classes",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "matrix_spencer_toeplitz_hankel_finite_entropy_lifts.pdf", rg: RG_PROFILE,
    note: "The Matrix Spencer conjecture proved for matrix families that lift to a finite-entropy structure, Toeplitz and Hankel among them.",
    abstract: "The Matrix Spencer conjecture asks whether for every collection of n self-adjoint n by n matrices of operator norm at most one there is a sign vector whose signed sum has norm of order the square root of n. We prove the conjectured bound for Toeplitz and Hankel families and, more generally, for classes admitting a finite-entropy lift."
  },
  {
    id: "toeplitz-moments", theme: "rmt", year: 2026,
    title: "Exact higher moments of the limiting spectral distributions of random Toeplitz and Hankel matrices",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "exact_higher_moments_toeplitz_hankel_limit_laws.pdf",
    note: "The moments of the Toeplitz and Hankel limit laws, computed exactly through order fourteen, and a theorem on which pairings carry volume one.",
    abstract: "The limiting spectral distributions of random symmetric Toeplitz and Hankel matrices have been known to exist for two decades but remain unidentified; their published moments stop at order eight. We compute the moments exactly through order fourteen for both ensembles in exact rational arithmetic, each as a sum of volumes of rational polytopes indexed by pair partitions, and prove that a pairing has volume one if and only if it is non-crossing."
  },
  {
    id: "toeplitz-avg", theme: "rmt", year: 2026,
    title: "An improved spectral averaging bound for the random Toeplitz limit law",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "improved_spectral_averaging_bound_random_toeplitz.pdf", rg: RG_PROFILE,
    note: "A sharper bound on how the limiting spectral law of random symmetric Toeplitz matrices averages.",
    abstract: "For the random symmetric Toeplitz matrix with independent centered entries, we improve the known spectral averaging bound for the limiting spectral distribution, whose closed form remains unknown."
  },
  {
    id: "2607.11010", theme: "rmt", year: 2026,
    title: "The storage capacity of the Ising perceptron: verification of the outstanding numerical conditions",
    authors: "Yitzchak Shmalo",
    pdf: "2607.11010.pdf", arxiv: "2607.11010",
    note: "The Krauth-Mezard capacity of the binary perceptron rested on two unverified numerical conditions; this paper verifies them with replayable certificates.",
    abstract: "The storage capacity of the Ising (binary-weight) perceptron predicted by Krauth and Mezard was established rigorously up to two numerical conditions. We verify these outstanding conditions with rigorous computer-assisted estimates and release the complete verification programs and machine-checkable certificates, so that the proof can be replayed without trusting the author's hardware."
  },

  // ---------- dynamical systems ----------
  {
    id: "four-type-averaging", theme: "top", year: 2026,
    title: "Averaging and error bounds for four-type strictly non-Volterra quadratic stochastic operators",
    authors: "Yitzchak Shmalo", venue: "Preprint · December 2026",
    preprint: "https://github.com/yspennstate/four-type-quadratic-fixed-point-iteration/blob/main/Averaging.pdf",
    reading: "four-type-iteration/",
    abstract: "Direct iteration of a four-type rule can cycle even when the fixed point is unique. Averaging two fifths of the update with three fifths of the current distribution gives convergence from every starting point. A residual estimate bounds the error of any candidate and yields an algorithm with exact integer checks."
  },
  {
    id: "omega-norm", theme: "top", year: 2026,
    title: "Norm convergence of multiple ergodic averages for nilpotent multiplicative actions",
    authors: "Yitzchak Shmalo", venue: "Preprint · December 2026",
    zenodo: "25167876", reading: "prime-factor-averages/",
    abstract: "Consider a product of bounded functions, each sampled by its own finitely generated multiplicative action. If the invertible measure-preserving maps together generate a nilpotent group, the averages converge in L². The proof groups primes by how they act and uses approximate translation invariance of their counts."
  },
  {
    id: "omega-double", theme: "top", year: 2026,
    title: "Divergence of double ergodic averages along the number of prime factors",
    authors: "Yitzchak Shmalo", venue: "Preprint · December 2026",
    zenodo: "25167903", reading: "prime-factor-averages/",
    abstract: "Sample a system after Ω(n) and 2Ω(n) steps, where Ω counts prime factors with multiplicity. Even when every positive power of the map is uniquely ergodic, a double average can have the whole interval [−1, 1] as its limit set at a single point."
  },
  {
    id: "1706.08960", theme: "top", year: 2018,
    title: "Combinatorial approach to detection of fixed points, periodic orbits, and symbolic dynamics",
    authors: "Marian Gidea, Yitzchak Shmalo",
    venue: "Discrete and Continuous Dynamical Systems 38 (2018), 6123-6148",
    pdf: "1706.08960.pdf", arxiv: "1706.08960",
    rg: "https://www.researchgate.net/publication/317955140",
    note: "Find fixed points and horseshoes in a chaotic map by drawing pictures: a Sperner-type argument replaces index theory.",
    abstract: "We present a combinatorial approach to rigorously show the existence of fixed points, periodic orbits, and symbolic dynamics in discrete-time dynamical systems, as well as to find numerical approximations of such objects. Our approach relies on the method of correctly aligned windows. We subdivide the correctly aligned windows into cubical complexes, and we assign to the vertices of the cubes labels determined by the dynamics. In this way we encode the information on the dynamics into combinatorial structure. We use a version of the Sperner Lemma saying that if the labeling satisfies certain conditions, then there exist fixed points/periodic orbits/orbits with prescribed itineraries. The method developed here does not require the computation of algebraic topology-type invariants, as only combinatorial information is needed; our arguments are elementary."
  },
  {
    id: "dense-chaos", theme: "top", year: 2026,
    title: "Dense simultaneous distributional chaos and infinite entropy in the full space of non-autonomous interval systems",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "dense_simultaneous_distributional_chaos_infinite_entropy.pdf", rg: RG_PROFILE,
    note: "In the space of all sequences of interval maps, the ones with every kind of chaos at once are dense. Answers a question of Balibrea and Rucki.",
    abstract: "Let F(I) be the full space of non-autonomous interval systems with the uniform metric. A recent problem of Balibrea and Rucki asks whether distributional chaos of all types can occur simultaneously and generically. We show that systems exhibiting simultaneous distributional chaos together with infinite topological entropy form a dense subset."
  },
  {
    id: "moving-horseshoes", theme: "top", year: 2026,
    title: "Strict moving horseshoes and generic full complexity in non-autonomous interval systems",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "strict_moving_horseshoes_generic_full_complexity.pdf", rg: RG_PROFILE,
    note: "The chaos is not just dense but generic: a residual set of interval sequences carries moving horseshoes and full complexity.",
    abstract: "We construct strict moving horseshoes for non-autonomous interval systems and show that full complexity, in the sense of distributional chaos and infinite entropy on every tail, holds on a residual subset of the full space."
  },
  {
    id: "cubical-horseshoes", theme: "top", year: 2026,
    title: "Strict cubical horseshoes and all-tail full complexity in non-autonomous dynamics",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "strict_cubical_horseshoes_all_tail_full_complexity.pdf", rg: RG_PROFILE,
    note: "The same picture in every dimension: cubes and compact manifolds, with windows that are allowed to move.",
    abstract: "For every cube and every compact smooth manifold, and for every sequence of dense open windows, we build strict cubical horseshoes and prove that all-tail full complexity is generic in the corresponding space of non-autonomous systems."
  },
  {
    id: "universal-windows", theme: "top", year: 2026,
    title: "Universal dense-open windows for generic conservative surface semigroups and graph-directed local systems",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (Research Square)",
    pdf: "universal_dense_open_windows_conservative_surface_semigroups.pdf", rg: RG_PROFILE,
    note: "A Baire-category theorem for pairs of area-preserving surface maps: generically, their semigroup is transitive through any dense open window.",
    abstract: "We prove a universal dense-open window theorem for generic conservative pairs on a closed orientable surface: there is a residual set of pairs whose generated semigroup is transitive relative to every sequence of dense open windows, and we extend the statement to graph-directed local systems."
  },
  {
    id: "residual-windows", theme: "top", year: 2026,
    title: "Residual windows for partial semigroups and graph-directed conservative dynamics",
    authors: "Yitzchak Shmalo",
    venue: "Preprint",
    pdf: "residual_windows_partial_semigroups_graph_directed.pdf", rg: RG_PROFILE,
    note: "The window theorem when the maps are only partially defined and their admissible domains are merely comeagre.",
    abstract: "We prove a residual-window transitivity theorem for countable families of partial homeomorphisms whose structural domains are open but whose admissible domains are only comeagre in them, with applications to graph-directed conservative dynamics."
  },

  // ---------- topology, K-theory, operator algebras ----------
  {
    id: "1805.10629", theme: "top", year: 2019,
    title: "The K-theoretic bulk-boundary principle for dynamically patterned resonators",
    authors: "Emil Prodan, Yitzchak Shmalo",
    venue: "Journal of Geometry and Physics 135 (2019), 135-171",
    pdf: "1805.10629.pdf", arxiv: "1805.10629", doi: "10.1016/j.geomphys.2018.10.005",
    rg: "https://www.researchgate.net/publication/325413749",
    note: "Why topological edge modes appear in resonator arrays patterned by a dynamical system, proved with K-theory of crossed products.",
    abstract: "We formulate and prove a bulk-boundary correspondence for resonator arrays whose couplings are patterned by a dynamical system, using the K-theory of the associated crossed-product C*-algebras. The framework covers aperiodic patterns and predicts robust boundary spectrum from bulk invariants, with numerical illustrations."
  },
  {
    id: "doubling-jamming", theme: "top", year: 2026,
    title: "Doubling and jamming: universal Chern Hamiltonians on triangulated surfaces with boundary",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "doubling_and_jamming_universal_chern_hamiltonians.pdf", rg: RG_PROFILE,
    note: "Higson and Prodan's universal Chern insulator lives on closed surfaces; doubling the surface and jamming the seam extends it to surfaces with boundary.",
    abstract: "Higson and Prodan introduced a universal tight-binding Chern-insulator model on triangulated closed oriented surfaces, defined from the simplicial boundary operator and Poincare duality. We extend the construction to surfaces with boundary by a doubling-and-jamming procedure and show that the resulting Hamiltonians carry the expected boundary spectrum."
  },
  {
    id: "boundary-interface", theme: "top", year: 2026,
    title: "Boundary and interface classes for universal Chern Hamiltonians via doubling and jamming",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "boundary_and_interface_classes_universal_chern.pdf", rg: RG_PROFILE,
    note: "The K-theory classes of the boundary and interface modes produced by doubling and jamming, computed and matched to the bulk.",
    abstract: "We compute the boundary and interface K-theory classes of doubled-and-jammed universal Chern Hamiltonians and establish a bulk-interface correspondence for triangulated surfaces with boundary."
  },
  {
    id: "roe-reduction", theme: "top", year: 2026,
    title: "A Roe-algebraic reduction for doubled-and-jammed universal Chern Hamiltonians",
    authors: "Yitzchak Shmalo",
    venue: "Preprint (ResearchGate)",
    pdf: "roe_algebraic_reduction_doubled_jammed_chern.pdf", rg: RG_PROFILE,
    note: "The coarse-geometric part of the story on its own: the doubled-and-jammed construction as a statement about Roe algebras.",
    abstract: "This paper isolates the coarse-geometric and K-theoretic part of the doubled-and-jammed construction for universal Chern Hamiltonians on triangulated surfaces, reducing the boundary correspondence to a computation in Roe algebras."
  },
  {
    id: "2109.03306", theme: "top", year: 2021,
    title: "Algorithm for computing representations of the braid group and Temperley-Lieb algebra",
    authors: "Yitzchak Shmalo",
    pdf: "2109.03306.pdf", arxiv: "2109.03306",
    note: "An explicit algorithm that writes down the matrices of braid-group and Temperley-Lieb representations.",
    abstract: "We present an algorithm for computing the matrices of representations of the braid group and of the Temperley-Lieb algebra, and describe its implementation and the representations it produces."
  },

  // ---------- combinatorics and fixed points ----------
  {
    id: "1811.08454", theme: "top", year: 2018,
    title: "Combinatorial proof of Kakutani's fixed point theorem",
    authors: "Yitzchak Shmalo",
    pdf: "1811.08454.pdf", arxiv: "1811.08454",
    note: "Kakutani's theorem for set-valued maps, proved from a Sperner-type lemma instead of Brouwer plus approximation.",
    abstract: "We give a combinatorial proof of Kakutani's fixed point theorem for upper semicontinuous set-valued maps with nonempty compact convex values, based on a generalization of Sperner's lemma, avoiding the usual passage through Brouwer's theorem and approximation by single-valued maps."
  },
  {
    id: "1708.07175", theme: "top", year: 2017,
    title: "A proof of Atanassov's conjecture and other generalizations of Sperner's lemma",
    authors: "Yitzchak Shmalo",
    pdf: "1708.07175.pdf", arxiv: "1708.07175",
    note: "A five-page proof of a conjectured generalization of Sperner's lemma, plus a few more generalizations for free.",
    abstract: "We prove a conjecture of Atanassov generalizing Sperner's lemma to labelings with more labels than the dimension, and derive several further generalizations of Sperner's lemma by the same method."
  },

  // ---------- ledger data ----------
  {
    id: "bitcoin-value-flow", theme: "data", year: 2026,
    title: "How value moves through the Bitcoin ledger: fragmentation, large outputs and reach",
    authors: "Yitzchak Shmalo",
    zenodo: "25617782",
    note: "Follow every satoshi first in, first out, and measure how finely coins are cut up and how far a payment can reach.",
    abstract: "We trace every satoshi of the Bitcoin ledger first in, first out, from the coinbase output that created it. At block 973,528 the unspent outputs consist of 1.97×10^9 runs of common origin, about 12 per output. Of the value spent from outputs of 10 BTC or more in blocks 541,250 to 624,999, 97.6% passed directly into outputs of that size. Of the value in such outputs created between blocks 541,250 and 976,249 by transactions spending at least one of them, at least 73.6% had passed through more than 60 of them in succession. Finally, at thirteen heights from 269,486 to 590,000, we estimate from samples that 76.1% to 83.4% of the pairs made of an earlier and a later transaction are joined by a chain of at most 60 spends."
  },
  {
    id: "utxo-tracing-rules", theme: "data", year: 2026,
    title: "Tracing value through a UTXO ledger: integer pro rata and first-in-first-out",
    authors: "Yitzchak Shmalo",
    zenodo: "25617711",
    note: "Two tracing rules in exact integer arithmetic, and how far rounding can move the pro rata answer.",
    abstract: "A tracing rule says how much of the value of a chosen set of coins sits in each output of a transaction ledger. For ledgers of unspent transaction outputs, as in Bitcoin, we treat two known rules in exact integer arithmetic, pro rata division with largest remainder rounding and first-in-first-out. We show that at each output the integer pro rata rule differs from its rational form by at most a quarter of the number of outputs and fees in the history of that output, and that the constant is best possible. Under first-in-first-out a path through the ledger certifies the origin of particular units. Under pro rata the records along a path need not determine the traced amount, but iterated floors and ceilings over any set of transactions give certified bounds. In a single pass over the ledger, first-in-first-out stores linearly many runs, while the lists kept for pro rata can hold quadratically many entries."
  }
];

// group "main" is the focus of the site; group "other" is listed separately.
const THEMES = {
  stat:    { group: "main", name: "Statistical mechanics and the Ising model", blurb: "Critical Ising correlations, first passage percolation, kinetically constrained models, Riesz gases and the mixing of Markov chains." },
  quantum: { group: "main", name: "Quantum theory and mathematical physics", blurb: "Kitaev quantum double models, the almost Mathieu operator, topological insulators and Chern numbers, stabilizer states and quantum circuits." },
  rmtdl: { group: "main", name: "Random matrices and deep learning", blurb: "A weight matrix is signal plus noise, and the Marchenko-Pastur law says which part is which. That observation gives pruning methods for networks up to Vision Transformers, theorems on the stability of accuracy and on adversarial examples, and a way to read what training does to a network." },
  rmt:   { group: "main", name: "Random matrices and high-dimensional probability", blurb: "Least singular values of row submatrices and phase retrieval, spikes of growing rank, the Matrix Spencer conjecture for Toeplitz and Hankel families, the moments of their limit laws, and the capacity of the binary perceptron." },
  dyn:     { group: "main", name: "Dynamical systems", blurb: "Mixing and entropy of smooth systems, billiard rigidity, cohomology-free dynamics and ergodic averages along polynomials." },
  top:   { group: "main", name: "Operator algebras, K-theory and combinatorics", blurb: "Bulk-boundary correspondence for resonator arrays patterned by a dynamical system, and universal Chern Hamiltonians extended to surfaces with boundary, through the K-theory of C*-algebras and Roe algebras. Alongside: horseshoes and Baire category in non-autonomous dynamics, and Sperner-type proofs of fixed-point theorems." },
  data:  { group: "main", name: "Ledger data", blurb: "Measurements on public blockchain records: where value comes from and how far a payment can reach." },
};

const THESES = [
  { degree: "Ph.D. in Mathematics", where: "Pennsylvania State University, 2025", advisor: "Leonid Berlyand", title: "Applications of Random Matrix Theory to Deep Learning" },
  { degree: "M.A. in Mathematics", where: "Yeshiva University, 2017", advisor: "Marian Gidea", title: "Combinatorial Approach to Detection of Fixed Points, Periodic Orbits, and Symbolic Dynamics" },
  { degree: "B.A. in Philosophy and Mathematics, magna cum laude", where: "Yeshiva University, 2016", advisor: "Antonella Marini", title: "Proofs of the Cantor-Bernstein Theorem" }
];

// Code and data.
const CODE = [
  { name: "Four-type fixed point solver", url: "https://github.com/yspennstate/four-type-quadratic-fixed-point-iteration/tree/main/code", what: "Exact rational iteration with a residual certificate, examples and tests." },
  { name: "RMT_pruning_ViT", url: "https://github.com/yspennstate/RMT_pruning_ViT", what: "Marchenko-Pastur pruning of Vision Transformers, the code behind the pruning papers and the dissertation." },
  { name: "RMT_pruning_2", url: "https://github.com/yspennstate/RMT_pruning_2", what: "The fully connected and convolutional pruning experiments, as a notebook." },
  { name: "DNNaic canonical simulation dataset", url: "https://doi.org/10.5281/zenodo.21233067", what: "Simulated data for ADZE-based introgression prediction with deep networks (Zenodo)." },
  { name: "Tracing value on a transaction ledger", url: "https://github.com/yspennstate/bitcoin-value-tracing", what: "Code and data for tracing value through Bitcoin transactions, with checks of the tracing rules." }
];
