'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const HEIGHTS = ['#1d2b3a', '#d9772e', '#efe6cf', '#12796a']
  const RGB = HEIGHTS.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))
  const cache = new Map()

  // Topple until stable. Returns the number of topplings at every site.
  function stabilise(h, n) {
    const v = new Int32Array(n * n)
    let again = true
    while (again) {
      again = false
      for (let i = 0, k = 0; i < n; i++) {
        for (let j = 0; j < n; j++, k++) {
          const t = h[k] >> 2
          if (t <= 0) continue
          again = true
          v[k] += t
          h[k] -= 4 * t
          if (i > 0) h[k - n] += t
          if (i < n - 1) h[k + n] += t
          if (j > 0) h[k - 1] += t
          if (j < n - 1) h[k + 1] += t
        }
      }
    }
    return v
  }

  // e = stab(6 - stab(6)); u is the integer potential with Laplacian e and u = 0 off the board.
  function identity(n) {
    if (cache.has(n)) return cache.get(n)
    const a = new Int32Array(n * n).fill(6)
    const first = stabilise(a, n)
    const e = a.map(x => 6 - x)
    const second = stabilise(e, n)
    const u = second.map((x, k) => x - first[k])
    const out = {n, e, u}
    cache.set(n, out)
    return out
  }

  // Theorem 1.1: phi(i) for i = 1..2c+1.
  const phi = (i, c) => i <= c ? i : i === c + 1 ? c : i - 1

  function arms(c) {
    const {n, e, u} = identity(2 * c)
    const at = (x, y) => x >= 1 && x <= n && y >= 1 && y <= n ? u[(x - 1) * n + y - 1] : 0
    const A = [], b = []
    for (let x = 1; x <= c; x++) {
      A.push(at(x, c - 1) - at(x, c))
      b.push(at(x - 1, c) + at(x + 1, c) - 2 * at(x, c))
    }
    return {A, b, e, u, n}
  }

  function paint(canvas, m, colour) {
    const small = document.createElement('canvas')
    small.width = small.height = m
    const g = small.getContext('2d')
    const image = g.createImageData(m, m)
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) {
        const rgb = colour(i, j)
        const p = 4 * (i * m + j)
        if (!rgb) continue
        image.data[p] = rgb[0]
        image.data[p + 1] = rgb[1]
        image.data[p + 2] = rgb[2]
        image.data[p + 3] = 255
      }
    }
    g.putImageData(image, 0, 0)
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(small, 0, 0, canvas.width, canvas.height)
    return ctx
  }

  const count = arr => arr.reduce((c, h) => (c[h]++, c), [0, 0, 0, 0])

  function showIdentity() {
    const n = Number($('side').value)
    const {e, u} = identity(n)
    paint($('identityCanvas'), n, (i, j) => RGB[e[i * n + j]])
    const c = count(e)
    let low = 0
    for (const x of u) low = Math.min(low, x)
    $('sideText').textContent = n
    $('identityCaption').textContent = 'Computed here by toppling on the ' + n + ' by ' + n + ' square, ' + n * n + ' sites.'
    $('identityStatus').textContent = 'Sites with 0, 1, 2, 3 grains: ' + c.join(', ') + '. The potential reaches ' + low + '.'
  }

  function showCross() {
    const c = Number($('half').value)
    $('halfText').textContent = c + ' (sides ' + 2 * c + ' and ' + (2 * c + 1) + ')'
    const {A, b, e, u, n} = arms(c)
    const m = 2 * c + 1
    const oddId = identity(m)
    // The configuration of Theorem 1.1, built from the even square only.
    const built = new Int32Array(m * m)
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= m; j++) {
        let h
        if (i !== c + 1 && j !== c + 1) h = e[(phi(i, c) - 1) * n + phi(j, c) - 1]
        else if (i === c + 1 && j === c + 1) h = 0
        else {
          const along = i === c + 1 ? j : i
          h = b[Math.min(along, m + 1 - along) - 1]
        }
        built[(i - 1) * m + j - 1] = h
      }
    }
    let same = 0, potential = 0
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= m; j++) {
        const k = (i - 1) * m + j - 1
        if (built[k] === oddId.e[k]) same++
        if (oddId.u[k] === u[(phi(i, c) - 1) * n + phi(j, c) - 1]) potential++
      }
    }
    const outline = $('outline').getAttribute('aria-pressed') === 'true'
    for (const [id, data] of [['pieces', built], ['odd', oddId.e]]) {
      const ctx = paint($(id), m, (i, j) => RGB[data[i * m + j]])
      if (outline) {
        const s = $(id).width / m
        ctx.strokeStyle = '#c0392b'
        ctx.lineWidth = Math.max(1.5, s / 7)
        ctx.strokeRect(c * s, 0, s, $(id).height)
        ctx.strokeRect(0, c * s, $(id).width, s)
      }
    }
    $('crossStatus').textContent = 'Heights agree at ' + same + ' of ' + m * m + ' sites, and the computed potential of side ' + m +
      ' equals the duplicated potential of side ' + n + ' at ' + potential + ' of ' + m * m + ' sites.'
    let low = 0
    for (const x of u) low = Math.min(low, x)
    const ctx = paint($('potential'), n, (i, j) => {
      const t = low ? u[i * n + j] / low : 0
      return [Math.round(248 - 226 * t), Math.round(241 - 190 * t), Math.round(226 - 160 * t)]
    })
    const s = $('potential').width / n
    ctx.strokeStyle = '#c0392b'
    ctx.lineWidth = Math.max(1.5, s / 8)
    ctx.strokeRect(0, (c - 1) * s, $('potential').width, s)
    $('wordA').textContent = A.join('')
    $('wordB').textContent = b.join('')
  }

  function showFailure() {
    const p = Number($('bad').value)
    const {e, n} = arms(p)
    const m = 2 * p + 1
    const truth = identity(m)
    const rule = Int32Array.from(truth.e)
    for (let x = 1; x <= p; x++) {
      const h = e[(x - 1) * n + p - 1] - 1
      for (const [i, j] of [[x, p + 1], [m + 1 - x, p + 1], [p + 1, x], [p + 1, m + 1 - x]]) rule[(i - 1) * m + j - 1] = h
    }
    const ctx = paint($('failure'), m, (i, j) => RGB[truth.e[i * m + j]])
    const s = $('failure').width / m
    let wrong = 0
    ctx.lineWidth = 3
    ctx.strokeStyle = '#c0392b'
    for (let k = 0; k < m * m; k++) {
      if (rule[k] === truth.e[k]) continue
      wrong++
      ctx.beginPath()
      ctx.arc((k % m + .5) * s, (Math.floor(k / m) + .5) * s, s * .7, 0, 2 * Math.PI)
      ctx.stroke()
    }
    $('failStatus').textContent = 'Side ' + 2 * p + ': the rule differs from the identity of side ' + m + ' at ' + wrong + ' sites.'
  }

  let pending = 0
  const later = f => {
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(f)
  }
  // Large squares take seconds, so they are computed when the slider is released.
  $('side').addEventListener('input', () => {
    if ($('side').value <= 64) later(showIdentity)
    else $('sideText').textContent = $('side').value
  })
  $('side').addEventListener('change', () => later(showIdentity))
  $('half').addEventListener('input', () => {
    if ($('half').value <= 28) later(showCross)
    else $('halfText').textContent = $('half').value
  })
  $('half').addEventListener('change', () => later(showCross))
  $('bad').addEventListener('change', showFailure)
  $('outline').addEventListener('click', () => {
    $('outline').setAttribute('aria-pressed', String($('outline').getAttribute('aria-pressed') !== 'true'))
    showCross()
  })
  showIdentity()
  setTimeout(() => { showCross(); showFailure() }, 30)
})()
