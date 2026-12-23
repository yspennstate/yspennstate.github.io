'use strict'
;(() => {
  const $ = typeof document === 'undefined' ? null : id => document.getElementById(id)

  // lambda: the tribonacci number; alpha: the complex root of x^3 = x^2 + x + 1 with Im > 0.
  let lambda = 1.8
  for (let i = 0; i < 40; i++) lambda -= (lambda ** 3 - lambda ** 2 - lambda - 1) / (3 * lambda ** 2 - 2 * lambda - 1)
  const ax = (1 - lambda) / 2, ay = Math.sqrt(1 / lambda - ax * ax)
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]
  const invAlpha = [ax * lambda, -ay * lambda]
  // L = (1, alpha - 1, 1/alpha)
  const basis = [[1, 0], [ax - 1, ay], invAlpha]
  const L = v => [v[0] * basis[0][0] + v[1] * basis[1][0] + v[2] * basis[2][0], v[0] * basis[0][1] + v[1] * basis[1][1] + v[2] * basis[2][1]]
  const powers = [[1, 0]]
  for (let j = 1; j < 48; j++) powers.push(mul(powers[j - 1], [ax, ay]))

  // Digit graph: child letter, parent letter, digit vector. Letters are 0, 1, 2 for 1, 2, 3.
  const O = [0, 0, 0], E1 = [1, 0, 0], E3 = [0, 0, 1]
  const edges = {
    theta: [[0, 0, O], [1, 0, E1], [0, 1, O], [2, 1, E1], [2, 1, O], [0, 1, E3], [0, 2, O]],
    eta13: [[0, 0, O], [1, 0, E1], [0, 1, O], [2, 1, E1], [0, 2, O]],
    eta31: [[0, 0, O], [1, 0, E1], [2, 1, O], [0, 1, E3], [0, 2, O]]
  }

  // Maximum of 2(u Re z + w Im z / Im alpha) over each subtile, from digit sums of length 28.
  const F = (z, u, w) => 2 * (u * z[0] + w * z[1] / ay)
  function extremes(E, u, w) {
    let hi = [0, 0, 0], lo = [0, 0, 0]
    for (let j = 27; j >= 0; j--) {
      const h = [-1e9, -1e9, -1e9], l = [1e9, 1e9, 1e9]
      for (const [a, b, p] of E) {
        const f = F(mul(powers[j], L(p)), u, w)
        h[a] = Math.max(h[a], f + hi[b])
        l[a] = Math.min(l[a], f + lo[b])
      }
      hi = h; lo = l
    }
    return {hi, lo}
  }

  function automaton() {
    const directions = [[1, 0], [0, 1], [1, 1], [1, -1], [1, 2], [1, -2], [2, 1], [2, -1]]
    const tests = directions.map(([u, w]) => {
      const T = extremes(edges.eta13, u, w), K = extremes(edges.theta, u, w)
      const tail = 12 * (Math.abs(u) + 2 * Math.abs(w)) * 0.75 ** 28
      const min = [], max = []
      for (let a = 0; a < 3; a++) {
        min.push([0, 1, 2].map(b => T.lo[a] - K.hi[b] - 2 * tail))
        max.push([0, 1, 2].map(b => T.hi[a] - K.lo[b] + 2 * tail))
      }
      return {g: basis.map(z => F(z, u, w)), min, max}
    })
    const admissible = (a, b, x, y, z) => {
      if (Math.abs(x) > 2000 || Math.abs(y) > 2000 || Math.abs(z) > 2000) return false
      for (const t of tests) {
        const f = t.g[0] * x + t.g[1] * y + t.g[2] * z
        if (f < t.min[a][b] || f > t.max[a][b]) return false
      }
      return true
    }
    const states = [], index = new Map()
    function intern(a, pairs) {
      pairs.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3])
      const key = a + ':' + pairs.join(';')
      let i = index.get(key)
      if (i === undefined) {
        i = states.length
        index.set(key, i)
        states.push({a, pairs, next: []})
      }
      return i
    }
    const roots = new Map()
    let candidates = 0
    for (let m = -100; m <= 100; m++) {
      for (let n = -100; n <= 100; n++) {
        for (let a = 0; a < 3; a++) {
          candidates++
          let pairs = null
          for (let b = 0; b < 3; b++) if (admissible(a, b, m, n, -m - n)) (pairs || (pairs = [])).push([b, m, n, -m - n])
          if (pairs) roots.set(intern(a, pairs), [m, n, -m - n])
        }
      }
    }
    // Successors: one for each edge of the deterministic graph; v' = M^-1 (v + p' - p).
    for (let i = 0; i < states.length; i++) {
      const {a, pairs} = states[i]
      for (const [from, to, p] of edges.eta13) {
        if (from !== a) continue
        const seen = new Set(), out = []
        for (const [b, x, y, z] of pairs) {
          for (const [bf, bt, q] of edges.theta) {
            if (bf !== b) continue
            const r = x + q[0] - p[0], s = y + q[1] - p[1], u = z + q[2] - p[2]
            const v = [s, u, r - s - u]
            const key = bt + ',' + v
            if (seen.has(key) || !admissible(to, bt, v[0], v[1], v[2])) continue
            seen.add(key)
            out.push([bt, v[0], v[1], v[2]])
          }
        }
        states[i].next.push([intern(to, out), p])
      }
    }
    const n = states.length
    // States from which an empty state can be reached.
    const escapes = states.map(s => s.pairs.length === 0)
    for (let changed = true; changed;) {
      changed = false
      for (let i = 0; i < n; i++) if (!escapes[i] && states[i].next.some(([j]) => escapes[j])) { escapes[i] = true; changed = true }
    }
    const keep = states.map((s, i) => s.pairs.length > 0 && escapes[i])
    const kept = new Set()
    const stack = [...roots.keys()].filter(i => keep[i])
    const keptRoots = stack.slice()
    while (stack.length) {
      const i = stack.pop()
      if (kept.has(i)) continue
      kept.add(i)
      for (const [j] of states[i].next) if (keep[j]) stack.push(j)
    }
    // Strongly connected components of the restricted graph.
    const reach = new Map()
    for (const i of kept) {
      const seen = new Set(), todo = states[i].next.map(e => e[0]).filter(j => kept.has(j))
      while (todo.length) {
        const j = todo.pop()
        if (seen.has(j)) continue
        seen.add(j)
        for (const [k] of states[j].next) if (kept.has(k)) todo.push(k)
      }
      reach.set(i, seen)
    }
    const cyclic = [...kept].filter(i => reach.get(i).has(i))
    const component = new Set(cyclic.filter(i => reach.get(cyclic[0]).has(i) && reach.get(i).has(cyclic[0])))
    let internal = 0
    for (const i of component) for (const [j] of states[i].next) if (component.has(j)) internal++
    // Perron root of the component by power iteration on I + B.
    let vector = new Map([...component].map(i => [i, 1])), root = 0
    for (let t = 0; t < 600; t++) {
      const next = new Map()
      let top = 0
      for (const i of component) {
        let x = vector.get(i)
        for (const [j] of states[i].next) if (component.has(j)) x += vector.get(j)
        next.set(i, x)
        top = Math.max(top, x)
      }
      for (const i of component) next.set(i, next.get(i) / top)
      vector = next
      root = top - 1
    }
    // Number of paths of each length from the roots in the restricted graph.
    let at = new Map(keptRoots.map(i => [i, 1]))
    const paths = []
    for (let d = 0; d <= 40; d++) {
      let total = 0
      const next = new Map()
      for (const [i, m] of at) {
        total += m
        for (const [j] of states[i].next) if (kept.has(j)) next.set(j, (next.get(j) || 0) + m)
      }
      paths.push(total)
      at = next
    }
    const nonempty = states.filter((s, i) => s.pairs.length && !escapes[i]).length
    return {states, roots, keptRoots, kept, component, internal, root, paths,
      counts: {candidates, roots: roots.size, states: n, interior: nonempty, restricted: kept.size, component: component.size, internal, cyclic: cyclic.length}}
  }

  // Points of a subtile: digit sums of the given length along the graph E, starting at letter a.
  function cloud(E, a, depth) {
    const out = []
    const walk = (s, j, x, y) => {
      if (j === depth) { out.push(x, y); return }
      for (const [from, to, p] of E) {
        if (from !== s) continue
        const z = mul(powers[j], L(p))
        walk(to, j + 1, x + z[0], y + z[1])
      }
    }
    walk(a, 0, 0, 0)
    return out
  }

  // Distinct cells of the whole fractal at one depth (digit sums kept as exact integer vectors).
  function cells(E, depth) {
    let level = new Map()
    for (let a = 0; a < 3; a++) level.set(a + ':0,0,0', [a, 0, 0, 0])
    const roots = [0, 1, 2]
    // M^j p, the integer vector of the digit alpha^j L(p)
    const image = p => [p[0] + p[1] + p[2], p[0], p[1]]
    let digits = [E1, E3]
    for (let j = 0; j < depth; j++) {
      const next = new Map()
      for (const [a, x, y, z] of level.values()) {
        for (const [from, to, p] of E) {
          if (from !== a) continue
          const d = p === O ? O : p === E1 ? digits[0] : digits[1]
          const v = [to, x + d[0], y + d[1], z + d[2]]
          next.set(v.join(), v)
        }
      }
      level = next
      digits = digits.map(image)
    }
    return [...level.values()].map(([a, x, y, z]) => [a, L([x, y, z])])
  }

  // One realisation of theta^k(1): each 2 is replaced by 13 or 31 by a seeded coin.
  function randomWord(seed, length, mode) {
    let s = seed >>> 0
    const coin = () => {
      s = (s + 0x6D2B79F5) >>> 0
      let t = s
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) < 2147483648
    }
    let word = [0]
    let swapped = 0, twos = 0
    while (word.length < length) {
      const next = []
      for (const a of word) {
        if (a === 0) next.push(0, 1)
        else if (a === 2) next.push(0)
        else {
          const first = mode === 'eta13' || (mode === 'theta' && coin())
          twos++
          if (first) next.push(0, 2)
          else { next.push(2, 0); swapped++ }
        }
      }
      word = next
    }
    return {word, twos, swapped}
  }

  if (!$) {
    module.exports = {automaton, cells, randomWord, L, lambda, alpha: [ax, ay], extremes, edges, mul}
    return
  }

  const COLOURS = ['#006e61', '#d9772e', '#4b63b8']
  const SCALE = 145, X0 = -2.0, Y0 = 1.9
  const px = z => (z[0] - X0) * SCALE
  const py = z => (Y0 - z[1]) * SCALE

  function clear(id) {
    const c = $(id).getContext('2d')
    c.fillStyle = '#fbfaf6'
    c.fillRect(0, 0, $(id).width, $(id).height)
    return c
  }

  let mode = 'theta', seed = 1
  function showWord() {
    const length = Number($('length').value) * 1000
    const {word, twos, swapped} = randomWord(seed, length, mode)
    const ctx = clear('wordCanvas')
    const count = [0, 0, 0]
    for (let n = 0; n < length; n++) {
      const z = L(count)
      ctx.fillStyle = COLOURS[word[n]]
      ctx.fillRect(px(z) - 1, py(z) - 1, 2, 2)
      count[word[n]]++
    }
    $('lengthText').textContent = length.toLocaleString('en')
    $('wordStart').textContent = word.slice(0, 48).map(a => a + 1).join('')
    $('wordStatus').textContent = (mode === 'theta' ? 'Seed ' + seed + ': ' + Math.round(100 * swapped / twos) + ' per cent of the 2s were expanded as 31.' :
      mode === 'eta13' ? 'Every 2 expanded as 13: the tribonacci substitution.' : 'Every 2 expanded as 31.')
  }

  let machine = null, backdrop = null
  function showBoundary() {
    const depth = Number($('depth').value)
    $('depthText').textContent = depth
    const ctx = clear('boundaryCanvas')
    ctx.fillStyle = '#cfe0d8'
    for (const [, z] of backdrop) ctx.fillRect(px(z) - 1.5, py(z) - 1.5, 3, 3)
    const {states, roots, keptRoots, kept, paths} = machine
    const sample = Math.max(2, Math.min(10, 18 - depth))
    const clouds = [0, 1, 2].map(a => cloud(edges.eta13, a, sample))
    const scale = powers[depth]
    const size = depth < 9 ? 2 : 1.6
    ctx.fillStyle = '#7a2a0e'
    const draw = (i, d, x, y) => {
      if (d === depth) {
        const pts = clouds[states[i].a]
        for (let k = 0; k < pts.length; k += 2) {
          const z = mul(scale, [pts[k], pts[k + 1]])
          ctx.fillRect(px([x + z[0], 0]) - size / 2, py([0, y + z[1]]) - size / 2, size, size)
        }
        return
      }
      for (const [j, p] of states[i].next) {
        if (!kept.has(j)) continue
        const z = mul(powers[d], L(p))
        draw(j, d + 1, x + z[0], y + z[1])
      }
    }
    for (const r of keptRoots) {
      const t = L(roots.get(r))
      draw(r, 0, -t[0], -t[1])
    }
    if ($('points').checked) {
      const alpha = [ax, ay]
      const a2 = mul(alpha, alpha), a3 = mul(a2, alpha)
      const den = [1 - a3[0], -a3[1]], norm = den[0] ** 2 + den[1] ** 2
      const p13 = mul(a2, [den[0] / norm, -den[1] / norm])
      const p31 = [invAlpha[0] - 1, invAlpha[1]]
      ctx.strokeStyle = '#111'
      ctx.fillStyle = '#111'
      ctx.lineWidth = 2
      ctx.font = '18px DM Sans, sans-serif'
      for (const [name, z] of [['p13', p13], ['p31', p31]]) {
        ctx.beginPath()
        ctx.arc(px(z), py(z), 8, 0, 2 * Math.PI)
        ctx.stroke()
        ctx.fillStyle = '#fbfaf6'
        ctx.fillRect(px(z) + 9, py(z) - 34, 38, 22)
        ctx.fillStyle = '#111'
        ctx.fillText(name, px(z) + 13, py(z) - 17)
      }
    }
    $('boundaryStatus').textContent = 'Depth ' + depth + ': ' + paths[depth].toLocaleString('en') + ' cells of size |α| to the power ' + depth + ' cover the boundary. Next depth: ' + (paths[depth + 1] / paths[depth]).toFixed(4) + ' times as many.'
  }

  function showCounts() {
    const c = machine.counts
    $('counts').textContent = c.candidates.toLocaleString('en') + ' root candidates, ' + c.roots + ' distinct nonempty roots, ' + c.states + ' reachable states, ' +
      c.interior + ' states that never reach the empty set, ' + c.restricted + ' states in the restricted graph, and one cyclic component with ' + c.component +
      ' states and ' + c.internal + ' internal edges.'
    const psi = machine.root
    $('root').textContent = 'Its Perron root, by power iteration, is ' + psi.toFixed(10) + ', so 2 log ψ / log λ = ' + (2 * Math.log(psi) / Math.log(lambda)).toFixed(10) + '.'
    const rows = $('rows')
    rows.textContent = ''
    for (const d of [4, 8, 12, 16, 20, 30, 40]) {
      const tr = document.createElement('tr')
      const n = machine.paths[d], prev = machine.paths[d - 1]
      for (const [tag, text] of [['th', String(d)], ['td', n.toLocaleString('en')], ['td', (n / prev).toFixed(5)],
        ['td', (2 * Math.log(n / prev) / Math.log(lambda)).toFixed(4)]]) {
        const cell = document.createElement(tag)
        if (tag === 'th') cell.scope = 'row'
        cell.textContent = text
        tr.appendChild(cell)
      }
      rows.appendChild(tr)
    }
  }

  for (const [id, value] of [['random', 'theta'], ['always13', 'eta13'], ['always31', 'eta31']]) {
    $(id).addEventListener('click', () => {
      mode = value
      for (const other of ['random', 'always13', 'always31']) $(other).setAttribute('aria-pressed', String(other === id))
      showWord()
    })
  }
  $('again').addEventListener('click', () => {
    seed++
    mode = 'theta'
    for (const other of ['random', 'always13', 'always31']) $(other).setAttribute('aria-pressed', String(other === 'random'))
    showWord()
  })
  $('length').addEventListener('input', showWord)
  showWord()
  setTimeout(() => {
    machine = automaton()
    backdrop = cells(edges.theta, 15)
    $('depth').addEventListener('input', showBoundary)
    $('points').addEventListener('change', showBoundary)
    showBoundary()
    showCounts()
  }, 30)
})()
