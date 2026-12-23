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

  // One percolation sample to depth n. Entry k is the 2^k by 2^k board of retained cubes.
  // A uniform number is drawn for every cube, so that raising p only adds cubes.
  function sample(n, p, rand) {
    const levels = [Uint8Array.of(1)]
    for (let k = 1; k <= n; k++) {
      const N = 1 << k, parent = levels[k - 1], board = new Uint8Array(N * N)
      for (let i = 0; i < N; i++) {
        const row = (i >> 1) * (N >> 1)
        for (let j = 0; j < N; j++) {
          const u = rand()
          if (parent[row + (j >> 1)] && u < p) board[i * N + j] = 1
        }
      }
      levels.push(board)
    }
    return levels
  }

  // Largest number of retained sites on a directed path, with the table used to trace one path.
  // orthant: steps (1,0) and (0,1) from corner to corner.
  // spacetime: rows are times, steps (x-1 or x+1, t+1), both ends free.
  function passage(board, N, family) {
    const best = new Int32Array(N * N)
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const k = i * N + j
        let from = 0
        if (family === 'orthant') {
          if (i > 0) from = best[k - N]
          if (j > 0 && best[k - 1] > from) from = best[k - 1]
        } else if (i > 0) {
          if (j > 0) from = best[k - N - 1]
          if (j < N - 1 && best[k - N + 1] > from) from = best[k - N + 1]
        }
        best[k] = from + board[k]
      }
    }
    return best
  }
  function score(best, N, family) {
    if (family === 'orthant') return best[N * N - 1]
    let top = 0
    for (let j = 0; j < N; j++) top = Math.max(top, best[N * (N - 1) + j])
    return top
  }
  function path(best, N, family) {
    let i = N - 1, j = N - 1
    if (family !== 'orthant') for (let x = 0; x < N; x++) if (best[N * i + x] > best[N * i + j]) j = x
    const sites = [[i, j]]
    while (i > 0 || (family === 'orthant' && j > 0)) {
      if (family === 'orthant') {
        if (i === 0) j--
        else if (j === 0) i--
        else if (best[(i - 1) * N + j] >= best[i * N + j - 1]) i--
        else j--
      } else {
        i--
        const left = j > 0 ? best[i * N + j - 1] : -1, right = j < N - 1 ? best[i * N + j + 1] : -1
        j += left >= right ? -1 : 1
      }
      sites.push([i, j])
    }
    return sites
  }

  // L_n for n = 1..depth over independent samples.
  function ensemble(depth, p, family, count, seed) {
    const rand = generator(seed)
    const values = Array.from({length: depth + 1}, () => [])
    for (let t = 0; t < count; t++) {
      const levels = sample(depth, p, rand)
      for (let n = 1; n <= depth; n++) values[n].push(score(passage(levels[n], 1 << n, family), 1 << n, family))
    }
    return values
  }
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length

  if (!$) {
    module.exports = {generator, sample, passage, score, path, ensemble, mean}
    return
  }

  const PS = [[0.5, '#4b63b8'], [0.6, '#99421e'], [0.75, '#d9772e'], [0.9, '#006e61']]
  const DEPTH = 8, COUNT = 80
  let family = 'orthant', seed = 1

  function clear(id) {
    const c = $(id).getContext('2d')
    c.fillStyle = '#fbfaf6'
    c.fillRect(0, 0, $(id).width, $(id).height)
    return c
  }

  function showBoard() {
    const n = Number($('level').value), p = Number($('retain').value), N = 1 << n
    $('levelText').textContent = n + ' (' + N + ' by ' + N + ' sites)'
    $('retainText').textContent = p.toFixed(2)
    const board = sample(n, p, generator(seed))[n]
    const best = passage(board, N, family)
    const L = score(best, N, family)
    const ctx = clear('board')
    const s = $('board').width / N
    ctx.fillStyle = '#1f6f63'
    let retained = 0
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (board[i * N + j]) {
      retained++
      ctx.fillRect(j * s, (N - 1 - i) * s, s + 0.4, s + 0.4)
    }
    if (L > 0) {
      const w = Math.max(s, 3)
      for (const [i, j] of path(best, N, family)) {
        ctx.fillStyle = board[i * N + j] ? '#e8641e' : '#f4c6a5'
        ctx.fillRect(j * s + (s - w) / 2, (N - 1 - i) * s + (s - w) / 2, w, w)
      }
    }
    $('boardStatus').textContent = L > 0
      ? 'Best path: L = ' + L + ' retained sites, out of ' + retained.toLocaleString('en') + ' on the board. A path here visits ' + (family === 'orthant' ? 2 * N - 1 : N).toLocaleString('en') + ' sites.'
      : 'No retained site is left: the sample has died out.'
  }

  const cache = {}
  function statistics() {
    if (!cache[family]) {
      cache[family] = PS.map(([p], k) => {
        const values = ensemble(DEPTH, p, family, COUNT, 1000 + k)
        return values.map(v => {
          if (!v.length) return {m: 1, se: 0}
          const m = mean(v)
          return {m, se: Math.sqrt(mean(v.map(x => (x - m) ** 2)) / (v.length - 1))}
        })
      })
    }
    return cache[family]
  }

  // Draw at the size the canvas is shown, so that the lettering stays readable on a phone.
  function fit(id, ratio) {
    const canvas = $(id)
    const W = Math.max(300, Math.min(720, canvas.parentElement.clientWidth))
    canvas.width = W
    canvas.height = Math.round(Math.max(300, W * ratio))
    return [W, canvas.height]
  }

  function label(ctx, text, x, y, colour = '#162f31', align = 'center', size = 17) {
    ctx.fillStyle = colour
    ctx.font = size + 'px DM Sans, sans-serif'
    ctx.textAlign = align
    ctx.fillText(text, x, y)
  }
  function line(ctx, points, colour, width = 3, dash = []) {
    ctx.strokeStyle = colour
    ctx.lineWidth = width
    ctx.setLineDash(dash)
    ctx.beginPath()
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
    ctx.stroke()
    ctx.setLineDash([])
  }

  function showGrowth() {
    const means = statistics()
    const [W, H] = fit('growth', 0.62)
    const ctx = clear('growth')
    const X = n => 38 + (n - 1) * (W - 108) / (DEPTH - 1), Y = v => H - 52 - v * (H - 112) / 9
    for (let v = 0; v <= 8; v += 2) {
      line(ctx, [[X(1), Y(v)], [X(DEPTH), Y(v)]], '#d5e0da', 1)
      label(ctx, String(v), X(1) - 10, Y(v) + 4, '#456564', 'right', 13)
    }
    for (let n = 1; n <= DEPTH; n++) label(ctx, String(n), X(n), H - 30, '#456564', 'center', 13)
    label(ctx, 'level n', X(4.5), H - 10, '#456564', 'center', 14)
    label(ctx, 'log2 of the mean of L', 10, 20, '#456564', 'left', 14)
    line(ctx, [[X(1), Y(1)], [X(DEPTH), Y(DEPTH)]], '#888', 2, [7, 6])
    label(ctx, 'dashed line: slope 1', 10, 40, '#666', 'left', 13)
    PS.forEach(([p, colour], k) => {
      const points = []
      for (let n = 1; n <= DEPTH; n++) points.push([X(n), Y(Math.log2(Math.max(means[k][n].m, 1e-9)))])
      line(ctx, points, colour)
      for (const [x, y] of points) {
        ctx.fillStyle = colour
        ctx.beginPath()
        ctx.arc(x, y, 4.5, 0, 2 * Math.PI)
        ctx.fill()
      }
      label(ctx, 'p = ' + p, X(DEPTH) + 8, points[points.length - 1][1] + 4, colour, 'left', 13)
    })
    const rows = $('rows')
    rows.textContent = ''
    const row = (name, cells) => {
      const tr = document.createElement('tr')
      const th = document.createElement('th')
      th.scope = 'row'
      th.textContent = name
      tr.appendChild(th)
      for (const text of cells) {
        const td = document.createElement('td')
        td.textContent = text
        tr.appendChild(td)
      }
      rows.appendChild(tr)
    }
    for (let n = 4; n <= DEPTH; n++) row('mean L, n = ' + n, means.map(m => m[n].m.toFixed(1) + ' ± ' + m[n].se.toFixed(1)))
    row('log2 of the last ratio', means.map(m => Math.log2(m[DEPTH].m / m[DEPTH - 1].m).toFixed(3)))
    $('familyName').textContent = family === 'orthant' ? 'orthant' : 'space-time'
  }

  function showSpread() {
    const p = Number($('spreadRetain').value)
    $('spreadText').textContent = p.toFixed(2)
    const values = ensemble(8, p, family, 400, 77)
    const [W, H] = fit('spread', 0.62)
    const ctx = clear('spread')
    const X = v => 18 + v * (W - 36) / 2, bins = 40, hi = 2
    const series = [[5, '#d9772e'], [8, '#006e61']].map(([n, colour]) => {
      const alive = values[n].filter(v => v > 0)
      const m = mean(alive), h = new Array(bins).fill(0)
      for (const v of alive) h[Math.min(bins - 1, Math.floor(v / m / hi * bins))]++
      const logs = alive.map(Math.log), ml = mean(logs)
      return {n, colour, h: h.map(c => c / alive.length), alive: alive.length, sd: Math.sqrt(mean(logs.map(x => (x - ml) ** 2)))}
    })
    const top = Math.max(...series.flatMap(s => s.h))
    for (let v = 0; v <= 2; v += 0.5) {
      line(ctx, [[X(v), 24], [X(v), H - 52]], '#d5e0da', 1)
      label(ctx, String(v), X(v), H - 32, '#456564', 'center', 13)
    }
    for (const s of series) {
      const points = [[X(0), H - 52]]
      s.h.forEach((f, i) => {
        const y = H - 52 - f / top * (H - 100)
        points.push([X(i * hi / bins), y], [X((i + 1) * hi / bins), y])
      })
      points.push([X(hi), H - 52])
      line(ctx, points, s.colour, 2.5)
    }
    label(ctx, 'n = 5', W - 22, 40, '#d9772e', 'right', 14)
    label(ctx, 'n = 8', W - 22, 60, '#006e61', 'right', 14)
    label(ctx, 'L divided by its mean', X(1), H - 10, '#456564', 'center', 14)
    $('spreadStatus').textContent = 'Standard deviation of log L over the samples that have not died out: ' +
      series.map(s => s.sd.toFixed(3) + ' at n = ' + s.n + ' (' + s.alive + ' of 400)').join(', ') + '.'
  }

  for (const [id, value] of [['orthant', 'orthant'], ['spacetime', 'spacetime']]) {
    $(id).addEventListener('click', () => {
      family = value
      $('orthant').setAttribute('aria-pressed', String(value === 'orthant'))
      $('spacetime').setAttribute('aria-pressed', String(value === 'spacetime'))
      showBoard()
      $('growthStatus').textContent = 'Computing.'
      setTimeout(() => { showGrowth(); showSpread(); $('growthStatus').textContent = '' }, 30)
    })
  }
  $('level').addEventListener('input', showBoard)
  $('retain').addEventListener('input', showBoard)
  $('again').addEventListener('click', () => { seed++; $('seedText').textContent = seed; showBoard() })
  $('spreadRetain').addEventListener('change', showSpread)
  showBoard()
  setTimeout(() => {
    showSpread()
    showGrowth()
    $('growthStatus').textContent = ''
  }, 60)
})()
