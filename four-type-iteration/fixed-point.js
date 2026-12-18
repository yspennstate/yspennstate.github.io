/* Exact arithmetic for the four-type iteration example.
   Each row has four nonnegative integer weights, normalized by its sum.
   The pair order is 11, 12, 13, 14, 22, 23, 24, 33, 34, 44. */
const FixedPoint = (() => {
  "use strict";
  const types = [0, 1, 2, 3];
  const pairs = types.flatMap(i => types.slice(i).map(j => [i, j]));
  const sum = a => a.reduce((x, y) => x + y, 0n);
  const abs = a => a < 0n ? -a : a;
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const ceil = (a, b) => (a + b - 1n) / b;
  function fraction(a, b) {
    const g = gcd(a, b);
    return b === g ? String(a / g) : (a / g) + "/" + (b / g);
  }
  function preset(name) {
    if (!["paired", "cap", "boundary", "asymmetric"].includes(name))
      throw new RangeError("Choose a rule.");
    return pairs.map(([i, j]) => types.map(k => {
      if (k === i || k === j) return 0;
      if (name === "paired" && i === j) return Number(k === (i ^ 1));
      if (name === "cap" && i !== 0 && j !== 0) return Number(k === 0);
      if (name === "boundary") return Number(k < 3);
      if (name === "asymmetric") return k + 1;
      return 1;
    }));
  }
  function prepare(rows) {
    if (!Array.isArray(rows) || rows.length !== 10)
      throw new RangeError("The rule must contain ten rows.");
    const weights = rows.map((row, r) => {
      const [i, j] = pairs[r];
      const label = "Pair " + (i + 1) + (j + 1);
      if (!Array.isArray(row) || row.length !== 4 ||
          row.some(v => !/^[0-9]{1,3}$/.test(String(v))))
        throw new RangeError(label + " needs whole numbers from 0 to 999.");
      const w = row.map(v => BigInt(v));
      if (w[i] || w[j]) throw new RangeError(label + " cannot produce a parent type.");
      if (!sum(w)) throw new RangeError(label + " needs at least one positive weight.");
      return w;
    });
    const totals = weights.map(sum);
    const D = totals.reduce(lcm, 1n);
    const C = weights.map((w,r) => w.map(v => D * v / totals[r]));
    return { D, C };
  }
  function solve(rows, tolerance) {
    if (!/^[1-9][0-9]{0,12}\/[1-9][0-9]{0,12}$/.test(tolerance))
      throw new RangeError("Use a positive fraction for the tolerance.");
    const [a, b] = tolerance.split("/").map(v => BigInt(v));
    const {D, C} = prepare(rows);
    const N = 20n * ceil(30n*b, a);
    const goal = ceil(48n*b, a);
    let k = 0;
    for (let m=1n; m<goal; m*=2n) k++;
    const horizon = 9*k;
    let n = types.map(() => N/4n);
    const denominator = D*N*N;
    for (let step=0; step<=horizon; step++) {
      const S = [0n, 0n, 0n, 0n];
      pairs.forEach(([i,j],r) => {
        const count = n[i] * n[j] * (i===j ? 1n : 2n);
        for (const t of types) S[t] += count*C[r][t];
      });
      const residual = sum(types.map(i => abs(S[i] - D*N*n[i])));
      if (4n*residual*b <= a*denominator) {
        return {
          counts: n.map(String),
          denominator: String(N),
          point: n.map(v => fraction(v,N)),
          residual: fraction(residual,denominator),
          error: fraction(4n*residual,denominator),
          steps: step, horizon, tolerance: fraction(a,b)
        };
      }
      if (step === horizon) break;
      const next = types.map(i => 3n*D*N*n[i] + 2n*S[i]);
      const modulus = 5n*D*N;
      n = next.map(x => x/modulus);
      const order = types.slice().sort((i,j) => {
        const diff = next[j]%modulus - next[i]%modulus;
        return diff > 0n ? 1 : diff < 0n ? -1 : i-j;
      });
      const remainder = N-sum(n);
      if (remainder < 0n || remainder > 3n)
        throw new Error("Unexpected remainder in the grid update.");
      for (const i of order.slice(0, Number(remainder))) n[i]++;
      if (sum(n) !== N || n.some(v => v<0n || 5n*v>2n*N))
        throw new Error("The rounding check failed.");
    }
    throw new Error("The bound was not reached. Check the implementation.");
  }
  return {pairs, preset, solve};
})();
