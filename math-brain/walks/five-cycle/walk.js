'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const make = (tag, attrs, text) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v))
    if (text !== undefined) el.textContent = text
    return el
  }
  const theta = 2 * Math.PI / 5
  const b = Math.sqrt(5) - 2
  const D = 16 + 8 * Math.sqrt(5)
  const closing = Math.tan(theta / 2)
  const neat = (x, k = 3) => (Math.abs(x) < 5 * 10 ** -(k + 1) ? 0 : x).toFixed(k).replace('-', '−')
  const F = ([x, y, u, v]) => x * x * u - x * u * u - u * y * y + x * v * v - 2 * (x + u) * y * v
  // A turns (x, y) by theta and (u, v) by -2 theta.
  const turn = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
  const A = ([x, y, u, v], k = 1) => [...turn(x, y, k * theta), ...turn(u, v, -2 * k * theta)]

  let exact = false
  function line() {
    const t = exact ? closing : Number($('tee').value) / 100
    const lo = [1, -t, 1, t / b], hi = [1, t, 1, -t / b]
    const image = A(lo)
    const gap = Math.hypot(...image.map((x, i) => x - hi[i]))
    const closes = gap < 1e-9
    $('teeText').textContent = exact ? 'tan 36° ≈ 0.7265' : neat(t, 2)
    $('left').setAttribute('cx', 210 - 110 * t)
    $('right').setAttribute('cx', 210 + 110 * t)
    $('leftText').setAttribute('x', Math.max(34, 210 - 110 * t))
    $('rightText').setAttribute('x', Math.min(386, 210 + 110 * t))
    $('value').textContent = neat(t * t * D)
    $('gap').textContent = neat(gap)
    $('lineStatus').textContent = closes ?
      'The symmetry carries m − t r to m + t r. Applying it again and again gives the orbit.' :
      'A(m − t r) misses m + t r. This pair is related at m, but the symmetry does not link its two points.'
  }

  const start = [1, -closing, 1, closing / b]
  const orbit = [0, 1, 2, 3, 4].map(k => A(start, k))
  const radius = [Math.hypot(1, closing), Math.hypot(1, closing / b)]
  const place = (z, half) => {
    const s = 74 / radius[half], i = 2 * half
    return [105 + 210 * half + s * z[i], 120 - s * z[i + 1]]
  }
  function arrow(p, q, colour, width) {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    const u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]
    const tip = [q[0] - 9 * u[0], q[1] - 9 * u[1]]
    const wing = side => [tip[0] - 10 * u[0] - side * 5 * u[1], tip[1] - 10 * u[1] + side * 5 * u[0]]
    return [
      make('path', {d: 'M' + p + 'L' + q, stroke: colour, 'stroke-width': width, fill: 'none'}),
      make('path', {d: 'M' + wing(1) + 'L' + tip + 'L' + wing(-1), stroke: colour, 'stroke-width': width, fill: 'none'})
    ]
  }
  function steps() {
    const k = Number($('step').value), j = (k + 1) % 5
    const art = $('orbitArt')
    art.replaceChildren()
    for (const half of [0, 1]) {
      const pts = orbit.map(z => place(z, half))
      pts.forEach((p, i) => art.append(...arrow(p, pts[(i + 1) % 5], '#8fb3a9', 1.4)))
      art.append(...arrow(pts[k], pts[j], '#99421e', 3.2))
      pts.forEach((p, i) => {
        art.append(make('circle', {cx: p[0], cy: p[1], r: 5.5, fill: i === k || i === j ? '#99421e' : '#006e61'}))
        const c = [105 + 210 * half, 120]
        art.append(make('text', {x: c[0] + 1.2 * (p[0] - c[0]), y: c[1] + 1.2 * (p[1] - c[1]) + 5, 'text-anchor': 'middle', 'font-size': 14}, i))
      })
    }
    $('rows').replaceChildren()
    for (const [name, i] of [['Z' + k, k], ['Z' + (k + 1), j]]) {
      const row = document.createElement('tr')
      const head = document.createElement('th')
      head.scope = 'row'
      head.textContent = name
      row.append(head)
      for (const value of [...orbit[i], F(orbit[i])]) {
        const cell = document.createElement('td')
        cell.textContent = neat(value)
        row.append(cell)
      }
      $('rows').append(row)
    }
    $('stepText').textContent = 'k = ' + k
    $('orbitStatus').textContent = k === 4 ? 'Z5 is Z0. The orbit has closed after five steps.' :
      'F has the same positive value at all five points, so none of them lies on the table.'
    $('prev').disabled = k === 0
    $('next').disabled = k === 4
  }
  $('tee').addEventListener('input', () => { exact = false; line() })
  $('closing').addEventListener('click', () => { exact = true; $('tee').value = '73'; line() })
  $('step').addEventListener('input', steps)
  for (const [id, sign] of [['prev', -1], ['next', 1]]) $(id).addEventListener('click', () => {
    $('step').value = String(Math.max(0, Math.min(4, Number($('step').value) + sign)))
    steps()
  })
  line()
  steps()
})()
