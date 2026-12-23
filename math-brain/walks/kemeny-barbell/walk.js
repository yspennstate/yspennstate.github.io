'use strict'
;(() => {
  const $ = typeof document === 'undefined' ? null : id => document.getElementById(id)

  function generator(seed) {
    let s = seed >>> 0
    return () => {
      s = (s + 0x6D2B79F5) >>> 0
      let t = Math.imul(s ^ (s >>> 15), s | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  // The barbell B(a, l): two copies of K_a whose chosen vertices are joined by a path with l edges.
  // Vertices: 0..a-2 clique A, a-1..a-1+l the path, then clique B. n = 2a + l - 1.
  function barbell(a, l) {
    const n = 2 * a + l - 1
    const adj = Array.from({length: n}, () => [])
    const join = (u, v) => { adj[u].push(v); adj[v].push(u) }
    const left = [], right = []
    for (let i = 0; i < a; i++) left.push(i)
    for (let i = a - 1 + l; i < n; i++) right.push(i)
    for (const c of [left, right]) for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) join(c[i], c[j])
    for (let i = 0; i < l; i++) join(a - 1 + i, a + i)
    return adj
  }

  // Kemeny's constant of B(a, l) from effective resistances, which add along the path.
  function kemenyBarbell(a, l) {
    const groups = [[a - 1, a - 1, 2 / a, 0], [a - 1, a - 1, 2 / a, l]]
    for (let i = 0; i <= l; i++) groups.push([1, i === 0 || i === l ? a : 2, 0, i])
    let sum = 0
    for (let i = 0; i < groups.length; i++) {
      const [c, d, r, x] = groups[i]
      sum += c * (c - 1) / 2 * d * d * (2 / a)
      for (let j = i + 1; j < groups.length; j++) {
        const [cc, dd, rr, y] = groups[j]
        sum += c * cc * d * dd * (r + rr + Math.abs(x - y))
      }
    }
    return sum / (2 * (a * (a - 1) + l))
  }

  // The same barbell with each clique replaced by a complete r-partite graph with parts of size m,
  // which has no clique on r + 1 vertices. The path leaves each copy from one chosen vertex.
  function turanBarbell(r, m, l) {
    const a = r * m
    const adj = Array.from({length: 2 * a + l - 1}, () => [])
    const join = (u, v) => { adj[u].push(v); adj[v].push(u) }
    const left = [a - 1], right = [a - 1 + l]
    for (let i = 0; i < a - 1; i++) { left.push(i); right.push(a + l + i) }
    for (const c of [left, right]) for (let i = 0; i < a; i++) for (let j = 0; j < i; j++) if (i % r !== j % r) join(c[i], c[j])
    for (let i = 0; i < l; i++) join(a - 1 + i, a + i)
    return adj
  }

  function kemenyTuran(r, m, l) {
    const a = r * m, d = a - m
    const near = 2 * (a - 1) / (a * d), far = 2 / d // resistance for adjacent and for same-part vertices
    const pairs = k => k * (k - 1) / 2
    // Vertices of one copy other than the attachment vertex o: [count, resistance to o].
    const inner = [[m - 1, far], [a - m, near]]
    const within = pairs(m - 1) * far + (m - 1) * (a - m) * near + (r - 1) * pairs(m) * far + pairs(r - 1) * m * m * near
    const groups = [[0, inner], [l, inner]]
    const count = a - 1
    const spread = inner.reduce((s, [c, x]) => s + c * x, 0)
    let sum = 2 * within * d * d
    // across the two copies: R = R(u, o) + l + R(o, v)
    sum += d * d * (2 * count * spread + count * count * l)
    const path = []
    for (let i = 0; i <= l; i++) path.push([i, i === 0 || i === l ? d + 1 : 2])
    for (let i = 0; i < path.length; i++) {
      const [x, dx] = path[i]
      for (const [at] of groups) sum += dx * d * (spread + count * Math.abs(x - at))
      for (let j = i + 1; j < path.length; j++) sum += dx * path[j][1] * (path[j][0] - x)
    }
    return sum / (2 * (a * d + l))
  }

  // Relaxation time of B(a, l). The slowest mode changes sign under the reflection of the barbell,
  // so it lives on a chain: clique vertices, attachment vertex, half of the path.
  function relaxBarbell(a, l) {
    const half = Math.floor((l - 1) / 2)
    const mass = [(a - 1) * (a - 1), a], link = [a - 1]
    for (let i = 1; i <= half; i++) { mass.push(2); link.push(1) }
    const ground = l % 2 ? 2 : 1
    const size = mass.length
    const diag = [], off = []
    for (let i = 0; i < size; i++) {
      const k = (i > 0 ? link[i - 1] : 0) + (i < size - 1 ? link[i] : ground)
      diag.push(k / mass[i])
      if (i < size - 1) off.push(link[i] / Math.sqrt(mass[i] * mass[i + 1]))
    }
    const below = x => {
      let count = 0, q = 1
      for (let i = 0; i < size; i++) {
        q = diag[i] - x - (i ? off[i - 1] * off[i - 1] / q : 0)
        if (q === 0) q = 1e-300
        if (q < 0) count++
      }
      return count
    }
    let lo = 0, hi = 2
    for (let it = 0; it < 100; it++) {
      const mid = (lo + hi) / 2
      if (below(mid) === 0) lo = mid
      else hi = mid
    }
    return 2 / (lo + hi)
  }

  const testBound = (a, l) => (3 * a * (a - 1) * l + l * l + 2) / 6

  // Kemeny's constant of any connected graph: invert the grounded Laplacian.
  function kemenyGraph(adj) {
    const n = adj.length, m = n - 1
    const A = Array.from({length: m}, (_, i) => {
      const row = new Float64Array(2 * m)
      row[i] = adj[i].length
      for (const j of adj[i]) if (j < m) row[j] = -1
      row[m + i] = 1
      return row
    })
    for (let c = 0; c < m; c++) {
      const p = A[c], inv = 1 / p[c]
      for (let k = c; k < 2 * m; k++) p[k] *= inv
      for (let r = 0; r < m; r++) {
        if (r === c || !A[r][c]) continue
        const f = A[r][c]
        for (let k = c; k < 2 * m; k++) A[r][k] -= f * p[k]
      }
    }
    const M = (i, j) => (i === m || j === m ? 0 : A[i][m + j])
    let sum = 0, W = 0
    for (let u = 0; u < n; u++) {
      W += adj[u].length
      for (let v = u + 1; v < n; v++) sum += adj[u].length * adj[v].length * (M(u, u) + M(v, v) - 2 * M(u, v))
    }
    return sum / W
  }

  // Monte Carlo: draw a target v from the stationary law and count jumps from the start to v.
  function hitting(adj, start, runs, rand) {
    const ends = []
    adj.forEach((row, v) => { for (let i = 0; i < row.length; i++) ends.push(v) })
    const times = []
    for (let r = 0; r < runs; r++) {
      const target = ends[Math.floor(rand() * ends.length)]
      let at = start, t = 0
      while (at !== target) {
        const row = adj[at]
        at = row[Math.floor(rand() * row.length)]
        t++
      }
      times.push(t)
    }
    const mean = times.reduce((x, y) => x + y, 0) / runs
    const se = Math.sqrt(times.reduce((x, y) => x + (y - mean) * (y - mean), 0) / (runs - 1) / runs)
    return {mean, se, times}
  }

  // A random connected graph of one of four kinds, on n vertices.
  function randomGraph(n, rand) {
    const set = Array.from({length: n}, () => new Set())
    const join = (u, v) => { if (u !== v) { set[u].add(v); set[v].add(u) } }
    const kind = Math.floor(rand() * 4)
    if (kind === 0) {
      const p = 0.05 + 0.4 * rand()
      for (let v = 1; v < n; v++) join(v, Math.floor(rand() * v))
      for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rand() < p) join(u, v)
    } else if (kind === 1) {
      const reach = 1 + Math.floor(rand() * 4)
      for (let v = 1; v < n; v++) join(v, v - 1 - Math.floor(rand() * Math.min(reach, v)))
    } else {
      // kind 2: one clique and a tail. kind 3: cliques at both ends of a path, with extra edges.
      const a = 2 + Math.floor(rand() * (n / 2 - 2))
      const b = kind === 3 ? 2 + Math.floor(rand() * (n / 2 - 2)) : 1
      for (let i = 0; i < a; i++) for (let j = 0; j < i; j++) join(i, j)
      for (let i = n - b; i < n; i++) for (let j = n - b; j < i; j++) join(i, j)
      for (let v = a; v <= n - b; v++) join(v, v - 1)
      const extra = Math.floor(rand() * 3)
      for (let e = 0; e < extra; e++) join(Math.floor(rand() * n), Math.floor(rand() * n))
    }
    return set.map(s => [...s])
  }

  if (!$) {
    module.exports = {generator, barbell, turanBarbell, kemenyTuran, kemenyBarbell, relaxBarbell, testBound, kemenyGraph, hitting, randomGraph}
    return
  }

  const TEAL = '#006e61', RUST = '#99421e', ORANGE = '#d9772e', BLUE = '#4b63b8', INK = '#162f31', GREY = '#456564'

  function fit(id, ratio, least) {
    const canvas = $(id)
    const W = Math.max(300, Math.min(720, canvas.parentElement.clientWidth))
    canvas.width = W
    canvas.height = Math.round(Math.max(least, W * ratio))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fbfaf6'
    ctx.fillRect(0, 0, W, canvas.height)
    return [ctx, W, canvas.height]
  }
  function label(ctx, text, x, y, colour = INK, align = 'center', size = 13) {
    ctx.fillStyle = colour
    ctx.font = size + 'px DM Sans, sans-serif'
    ctx.textAlign = align
    ctx.fillText(text, x, y)
  }
  function line(ctx, points, colour, width = 2, dash = []) {
    ctx.strokeStyle = colour
    ctx.lineWidth = width
    ctx.setLineDash(dash)
    ctx.beginPath()
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
    ctx.stroke()
    ctx.setLineDash([])
  }
  function dot(ctx, x, y, r, colour) {
    ctx.fillStyle = colour
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
  }

  const N = () => Number($('vertices').value)
  const A = () => Number($('clique').value)

  function positions(a, l, W, H) {
    const r = Math.min(W * 0.14, H * 0.36), left = r + 14, right = W - r - 14, mid = H / 2
    const at = []
    const ring = (cx, towards, count) => {
      for (let i = 1; i < count; i++) {
        const angle = towards + 2 * Math.PI * i / count
        at.push([cx + r * Math.cos(angle), mid + r * Math.sin(angle)])
      }
    }
    ring(left, 0, a)
    for (let i = 0; i <= l; i++) at.push([left + r + (right - left - 2 * r) * i / l, mid])
    ring(right, Math.PI, a)
    return at
  }

  function drawGraph(id, a, l, mark) {
    const [ctx, W, H] = fit(id, 0.36, 170)
    const adj = barbell(a, l), at = positions(a, l, W, H)
    ctx.globalAlpha = Math.max(0.12, Math.min(0.55, 6 / a))
    adj.forEach((row, u) => row.forEach(v => { if (v > u) line(ctx, [at[u], at[v]], TEAL, 1) }))
    ctx.globalAlpha = 1
    const radius = Math.max(2, Math.min(5, W / (8 * (l + 6))))
    // Colour by the test function of Proposition 4.1: -1 on one clique, +1 on the other.
    at.forEach(([x, y], v) => {
      const t = v < a ? 0 : v > a - 1 + l ? 1 : (v - a + 1) / l
      dot(ctx, x, y, radius, `rgb(${Math.round(75 + 78 * t)},${Math.round(99 - 33 * t)},${Math.round(184 - 154 * t)})`)
    })
    if (mark !== undefined) {
      const [x, y] = at[mark]
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(x, y, radius + 5, 0, 2 * Math.PI)
      ctx.stroke()
    }
    return ctx
  }

  function showShape() {
    const n = N()
    $('clique').max = Math.floor(n / 2)
    const a = A(), l = n - 2 * a + 1
    $('verticesText').textContent = n
    $('cliqueText').textContent = a + ' (path of ' + l + ' edges)'
    drawGraph('graph', a, l)
    const k = kemenyBarbell(a, l), t = relaxBarbell(a, l)
    $('shapeStatus').textContent = 'Kemeny constant ' + k.toFixed(1) + ', relaxation time ' + t.toFixed(1) +
      '. Divided by n cubed: ' + (k / n ** 3).toFixed(5) + ' and ' + (t / n ** 3).toFixed(5) + '; 1/54 = 0.01852.'
    showProfile()
  }

  function showProfile() {
    const n = N(), [ctx, W, H] = fit('profile', 0.6, 300)
    const ks = [], ts = []
    let top = 0.022
    for (let a = 2; 2 * a <= n; a++) {
      const l = n - 2 * a + 1
      const k = kemenyBarbell(a, l) / n ** 3
      ks.push([a / n, k])
      ts.push([a / n, relaxBarbell(a, l) / n ** 3])
      top = Math.max(top, k)
    }
    top *= 1.12
    const X = x => 52 + x * 2 * (W - 70), Y = v => H - 44 - v / top * (H - 80)
    for (let v = 0; v <= top; v += 0.005) {
      line(ctx, [[X(0), Y(v)], [X(0.5), Y(v)]], '#d5e0da', 1)
      label(ctx, v.toFixed(3), X(0) - 6, Y(v) + 4, GREY, 'right', 12)
    }
    for (let x = 0; x <= 0.5; x += 0.1) label(ctx, x.toFixed(1), X(x), H - 24, GREY, 'center', 12)
    label(ctx, 'clique size divided by n', X(0.25), H - 6, GREY)
    line(ctx, [[X(0), Y(1 / 54)], [X(0.5), Y(1 / 54)]], RUST, 1.5, [6, 5])
    label(ctx, '1/54', X(0.5), Y(1 / 54) - 6, RUST, 'right')
    const limit = []
    for (let x = 0; x <= 0.5001; x += 0.005) limit.push([X(x), Y(x * x * (1 - 2 * x) / 2)])
    line(ctx, limit, GREY, 1.5, [3, 4])
    const onScreen = points => points.map(([x, v]) => [X(x), Y(v)])
    line(ctx, onScreen(ks), TEAL, 2.5)
    line(ctx, onScreen(ts), ORANGE, 2.5)
    const a = A()
    dot(ctx, X(ks[a - 2][0]), Y(ks[a - 2][1]), 5, TEAL)
    dot(ctx, X(ts[a - 2][0]), Y(ts[a - 2][1]), 5, ORANGE)
    label(ctx, 'Kemeny constant / n³', 56, 16, TEAL, 'left')
    label(ctx, 'relaxation time / n³', 56, 32, ORANGE, 'left')
    label(ctx, 'dotted: x²(1−2x)/2', W - 14, 16, GREY, 'right')
  }

  function showLimit() {
    const [ctx, W, H] = fit('limit', 0.55, 280)
    const lo = 0.0182, hi = 0.0222
    const X = n => 56 + Math.log(n / 30) / Math.log(100) * (W - 74), Y = v => H - 44 - (v - lo) / (hi - lo) * (H - 70)
    for (let v = 0.019; v <= 0.022; v += 0.001) {
      line(ctx, [[X(30), Y(v)], [X(3000), Y(v)]], '#d5e0da', 1)
      label(ctx, v.toFixed(3), X(30) - 6, Y(v) + 4, GREY, 'right', 12)
    }
    for (const n of [30, 90, 300, 900, 3000]) label(ctx, String(n), X(n), H - 24, GREY, 'center', 12)
    label(ctx, 'number of vertices', (X(30) + X(3000)) / 2, H - 6, GREY)
    line(ctx, [[X(30), Y(1 / 54)], [X(3000), Y(1 / 54)]], RUST, 1.5, [6, 5])
    label(ctx, '1/54', X(3000), Y(1 / 54) + 16, RUST, 'right')
    const ns = []
    for (let i = 0; i <= 40; i++) ns.push(Math.round(30 * 100 ** (i / 40) / 3) * 3)
    const series = [[TEAL, (a, l) => kemenyBarbell(a, l)], [ORANGE, relaxBarbell], [BLUE, testBound]]
    series.forEach(([colour, f]) => line(ctx, ns.map(n => [X(n), Y(f(n / 3, n / 3 + 1) / n ** 3)]), colour, 2.5))
    label(ctx, 'Kemeny constant / n³', W - 14, 16, TEAL, 'right')
    label(ctx, 'relaxation time / n³', W - 14, 32, ORANGE, 'right')
    label(ctx, 'test function bound / n³', W - 14, 48, BLUE, 'right')
  }

  function showTuran() {
    const [ctx, W, H] = fit('turan', 0.55, 280)
    const lo = 0.006, hi = 0.022
    const X = n => 56 + Math.log(n / 30) / Math.log(100) * (W - 74), Y = v => H - 44 - (v - lo) / (hi - lo) * (H - 70)
    for (const n of [30, 90, 300, 900, 3000]) label(ctx, String(n), X(n), H - 24, GREY, 'center', 12)
    label(ctx, 'number of vertices', (X(30) + X(3000)) / 2, H - 6, GREY)
    for (let v = 0.008; v <= 0.0201; v += 0.004) label(ctx, v.toFixed(3), X(30) - 6, Y(v) + 4, GREY, 'right', 12)
    const kinds = [[2, BLUE, 'bipartite'], [3, ORANGE, 'no 4-clique'], [4, RUST, 'no 5-clique'], [0, TEAL, 'all graphs']]
    for (const [r, colour, name] of kinds) {
      const limit = r ? (1 - 1 / r) / 54 : 1 / 54
      line(ctx, [[X(30), Y(limit)], [X(3000), Y(limit)]], colour, 1.2, [6, 5])
      const points = []
      for (let i = 0; i <= 40; i++) {
        const n = Math.round(30 * 100 ** (i / 40))
        const m = r ? Math.floor(n / (3 * r)) : 0, a = Math.floor(n / 3)
        const k = r ? kemenyTuran(r, m, n - 2 * r * m + 1) : kemenyBarbell(a, n - 2 * a + 1)
        points.push([X(n), Y(k / n ** 3)])
      }
      line(ctx, points, colour, 2.5)
      label(ctx, name, X(3000), Y(limit) - 6, colour, 'right', 12)
    }
  }

  function showRows() {
    const rows = $('rows')
    rows.textContent = ''
    for (const n of [30, 90, 300, 600, 3000]) {
      const a = n / 3, l = n / 3 + 1
      const tr = document.createElement('tr')
      const cells = [String(n), String(a), String(l)].concat([testBound(a, l), relaxBarbell(a, l), kemenyBarbell(a, l)].map(v => (v / n ** 3).toFixed(6)))
      cells.forEach((text, i) => {
        const cell = document.createElement(i ? 'td' : 'th')
        if (!i) cell.scope = 'row'
        cell.textContent = text
        tr.appendChild(cell)
      })
      rows.appendChild(tr)
    }
  }

  // The walk on the barbell with 30 vertices.
  const WA = 10, WL = 11
  let seed = 1

  function showTrace() {
    const adj = barbell(WA, WL)
    const rand = generator(seed)
    const [ctx, W, H] = fit('trace', 0.42, 220)
    const steps = 20000
    const X = t => 66 + t / steps * (W - 78), Y = z => H - 36 - z / (WL + 2) * (H - 56)
    const height = v => (v < WA - 1 ? 0 : v > WA - 1 + WL ? WL + 2 : v - WA + 2)
    let at = 0, crossings = 0, side = 0
    const points = [[X(0), Y(0)]]
    for (let t = 1; t <= steps; t++) {
      const row = adj[at]
      at = row[Math.floor(rand() * row.length)]
      const z = height(at)
      points.push([X(t), Y(z)])
      if (z === 0 && side === 1) { side = 0; crossings++ }
      if (z === WL + 2 && side === 0) { side = 1; crossings++ }
    }
    ctx.fillStyle = '#e9f1ec'
    for (const z of [0, WL + 2]) ctx.fillRect(X(0), Y(z) - 6, X(steps) - X(0), 12)
    line(ctx, points, TEAL, 1)
    label(ctx, 'clique B', 60, Y(WL + 2) + 4, GREY, 'right', 12)
    label(ctx, 'path', 60, Y((WL + 2) / 2) + 4, GREY, 'right', 12)
    label(ctx, 'clique A', 60, Y(0) + 4, GREY, 'right', 12)
    label(ctx, '0', X(0), H - 14, GREY, 'center', 12)
    label(ctx, '20,000 jumps', X(steps), H - 14, GREY, 'right', 12)
    $('traceStatus').textContent = 'Seed ' + seed + ': the walk went from one clique to the other ' + crossings + (crossings === 1 ? ' time' : ' times') + ' in 20,000 jumps.'
  }

  const STARTS = {a: [0, 'a clique vertex'], m: [WA - 1 + 5, 'the path'], b: [2 * WA + WL - 2, 'the far clique']}
  const estimates = {}
  function showHitting(key) {
    const [start, name] = STARTS[key]
    drawGraph('start', WA, WL, start)
    if (!estimates[key]) estimates[key] = hitting(barbell(WA, WL), start, 10000, generator(41 + start))
    const {mean, se, times} = estimates[key]
    const [ctx, W, H] = fit('times', 0.42, 220)
    const bins = 40, hi = 3000, h = new Array(bins).fill(0)
    for (const t of times) h[Math.min(bins - 1, Math.floor(t / hi * bins))]++
    const top = Math.max(...h)
    const X = t => 14 + t / hi * (W - 28), Y = c => H - 36 - c / top * (H - 66)
    h.forEach((c, i) => {
      ctx.fillStyle = TEAL
      ctx.fillRect(X(i * hi / bins), Y(c), (W - 28) / bins - 1, H - 36 - Y(c))
    })
    for (let t = 0; t <= hi; t += 1000) label(ctx, t === hi ? '3000+' : String(t), X(t), H - 18, GREY, t === hi ? 'right' : t ? 'center' : 'left', 12)
    line(ctx, [[X(mean), 20], [X(mean), H - 36]], RUST, 2)
    label(ctx, 'mean', X(mean) + 5, 24, RUST, 'left')
    $('timesStatus').textContent = 'Start on ' + name + ': the mean of 10,000 hitting times is ' + mean.toFixed(1) + ' ± ' + se.toFixed(1) +
      ' jumps. The exact Kemeny constant is ' + kemenyBarbell(WA, WL).toFixed(2) + '.'
  }

  function showRandom() {
    const rand = generator(2024)
    const n = 30, values = []
    for (let i = 0; i < 2000; i++) values.push(kemenyGraph(randomGraph(n, rand)))
    const best = kemenyBarbell(10, 11)
    const [ctx, W, H] = fit('random', 0.45, 240)
    const bins = 48, hi = 720, h = new Array(bins).fill(0)
    for (const v of values) h[Math.min(bins - 1, Math.floor(v / hi * bins))]++
    const top = Math.max(...h)
    const X = t => 14 + t / hi * (W - 28)
    // Square root height, so that the few large values stay visible.
    const Y = c => H - 36 - Math.sqrt(c / top) * (H - 66)
    h.forEach((c, i) => {
      ctx.fillStyle = TEAL
      ctx.fillRect(X(i * hi / bins), Y(c), (W - 28) / bins - 1, H - 36 - Y(c))
    })
    for (let t = 0; t <= hi; t += 120) label(ctx, String(t), X(t), H - 18, GREY, t === hi ? 'right' : t ? 'center' : 'left', 12)
    line(ctx, [[X(best), 24], [X(best), H - 36]], RUST, 2)
    label(ctx, 'barbell 10, 11, 10', X(best) - 5, 20, RUST, 'right')
    label(ctx, 'Kemeny constant, 30 vertices', W / 2, H - 3, GREY, 'center', 12)
    const largest = Math.max(...values)
    const others = Math.max(...values.filter(v => v < best - 1e-6))
    $('randomStatus').textContent = largest > best + 1e-6
      ? 'Largest among the 2,000 sampled graphs: ' + largest.toFixed(1) + ', above the balanced barbell at ' + best.toFixed(1) + '.'
      : 'None of the 2,000 sampled graphs beats the balanced barbell at ' + best.toFixed(1) + '. The largest sampled value different from it is ' + others.toFixed(1) + '.'
  }

  $('vertices').addEventListener('input', () => {
    $('clique').max = Math.floor(N() / 2)
    $('clique').value = Math.floor(N() / 3)
    showShape()
  })
  $('clique').addEventListener('input', showShape)
  $('again').addEventListener('click', () => { seed++; showTrace() })
  for (const key of Object.keys(STARTS)) {
    $('start-' + key).addEventListener('click', () => {
      for (const other of Object.keys(STARTS)) $('start-' + other).setAttribute('aria-pressed', String(other === key))
      showHitting(key)
    })
  }
  showShape()
  showRows()
  showLimit()
  showTuran()
  showTrace()
  setTimeout(() => { showHitting('a'); showRandom() }, 40)
})()
