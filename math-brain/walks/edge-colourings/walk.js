'use strict'
;(() => {
  // The colouring of Section 2 with q = 2. A vertex is [group i, label x].
  // Field elements are bit strings and addition is XOR.
  const power = [1, 2, 3]
  const times = (u, v) => u && v ? power[(power.indexOf(u) + power.indexOf(v)) % 3] : 0
  const P = (x, theta) => times(x >> 2, theta) ^ (x & 3)
  const slope = i => i & 1
  const offset = i => i >> 1
  const H = (i, t) => offset(i) ^ (slope(i) ? t : 0)
  const bit = (b, c, value) => b === c ? 0 : value & 1
  const digit = (x, r) => (x >> (3 - r)) & 1
  const point = (x, r, e) => 2 * (2 * r + digit(x, r)) + e
  const before = (u, v) => u[0] - v[0] || u[1] - v[1]

  function colour(one, two) {
    const [[i, x], [j, y]] = [one, two].sort(before)
    if (i !== j) return [1, i + j, slope(i), bit(slope(i), slope(j), offset(j)), P(x, j)]
    let r = 0
    while (digit(x, r) === digit(y, r)) r++
    let e = 0
    for (let k = i + 1; k < 4; k++) {
      if (P(x, k) !== P(y, k) || slope(k) === slope(i)) continue
      const value = c => {
        const t = point(x, r, c)
        return bit(slope(i), slope(k), H(i, t) ^ (slope(k) ? t : 0))
      }
      e = value(0) === bit(slope(i), slope(k), offset(k)) ? 1 : 0
    }
    return [0, x, r, e, H(i, point(x, r, e))]
  }

  // Recovers a vertex of the triangle from its three colours alone.
  function decode(colours) {
    const inside = colours.filter(c => c[0] === 0)
    const across = colours.filter(c => c[0] === 1)
    if (inside.length === 3) {
      const x = Math.min(...inside.map(c => c[1]))
      const values = inside.map(([, label, r, e, h]) => [point(label, r, e), h])
      const [t, h] = values[0]
      const [u, k] = values.find(v => v[0] !== t)
      const b = h === k ? 0 : 1
      const a = h ^ (b ? t : 0)
      return {vertex: [2 * a + b, x], steps: [
        'Three colours of the inside kind, so the triangle lies in one group.',
        'The smallest stored label is x = ' + x + '.',
        'H takes the value ' + h + ' at t = ' + t + ' and ' + k + ' at t = ' + u + ', so H(t) = ' + (b ? (a ? '1 + t' : 't') : a) + '. The group is i = ' + (2 * a + b) + '.'
      ]}
    }
    if (inside.length === 1) {
      const [, x, r, e, h] = inside[0]
      const [, sum, b, eta] = across[0]
      const c = (sum - b) % 2
      const t = point(x, r, e)
      const steps = [
        'One inside colour and two between colours, so the triangle meets two groups.',
        'The between colours give the slopes b = ' + b + ' (lower group) and b′ = ' + c + ' (upper group), and the bit η = ' + eta + '.',
        'The inside colour gives the label x = ' + x + ', the point t = ' + t + ' and the value H(t) = ' + h + ' in the group holding two vertices.'
      ]
      let s = b
      if (b === c) steps.push('The slopes agree, so the repeated group has slope ' + b + '.')
      else if (String(across[0]) !== String(across[1])) steps.push('The two between colours differ, so the repeated group is the lower one, of slope ' + b + '.')
      else {
        const test = bit(b, c, h ^ (c ? t : 0))
        s = test === eta ? c : b
        steps.push('The between colours are equal. The bit of H(t) − tb′ is ' + test + ', which ' +
          (test === eta ? 'equals η: the upper group is repeated.' : 'differs from η: the lower group is repeated.'))
      }
      const i = 2 * (h ^ (s ? t : 0)) + s
      steps.push('The repeated group has index 2(H(t) − t·' + s + ') + ' + s + ' = ' + i + '.')
      return {vertex: [i, x], steps}
    }
    const [one, two, three] = [...across].sort((u, v) => u[1] - v[1])
    const i = (one[1] + two[1] - three[1]) / 2
    const j = one[1] - i, k = two[1] - i
    const x = Array.from({length: 16}, (_, n) => n).find(n => P(n, j) === one[4] && P(n, k) === two[4])
    return {vertex: [i, x], steps: [
      'Three between colours, so the triangle meets three groups.',
      'The sums are ' + [one[1], two[1], three[1]].join(' < ') + '. The two smaller minus the largest is twice the lowest group, so i = ' + i + ', then j = ' + j + ' and k = ' + k + '.',
      'The values ' + one[4] + ' at θ' + j + ' and ' + two[4] + ' at θ' + k + ' fix the affine function, so x = ' + x + '.'
    ]}
  }

  // The page
  const $ = id => document.getElementById(id)
  const make = (tag, attrs, text) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v))
    if (text !== undefined) el.textContent = text
    return el
  }
  const examples = [
    [[1, 2], [1, 5], [1, 11]],
    [[0, 0], [0, 5], [1, 3]],
    [[0, 3], [1, 0], [1, 5]],
    [[0, 6], [2, 9], [3, 12]]
  ]
  const name = ([i, x]) => '(' + i + ', ' + x + ')'
  const boxes = [[105, 75], [315, 75], [105, 225], [315, 225]]
  const spots = [[], [[0, 8]], [[-48, 8], [48, 8]], [[-52, 30], [52, 30], [0, -16]]]

  function draw() {
    const chosen = [0, 1, 2].map(n => [Number($('g' + n).value), Number($('x' + n).value)])
    const art = $('art')
    art.replaceChildren()
    boxes.forEach(([cx, cy], i) => {
      art.append(make('rect', {x: cx - 95, y: cy - 65, width: 190, height: 130, rx: 12, fill: '#e9f2ed', stroke: '#9fb9b0'}))
      art.append(make('text', {x: cx - 84, y: cy - 45, 'font-size': 13}, 'group ' + i + ', slope ' + slope(i)))
    })
    $('colours').replaceChildren()
    if (new Set(chosen.map(String)).size < 3) {
      $('decode').textContent = 'Choose three different vertices.'
      return
    }
    const at = chosen.map(([i, x], n) => {
      const same = chosen.map((v, m) => [v, m]).filter(([v]) => v[0] === i).map(([, m]) => m)
      const [dx, dy] = spots[same.length][same.indexOf(n)]
      return [boxes[i][0] + dx, boxes[i][1] + dy]
    })
    const edges = [[0, 1], [0, 2], [1, 2]].map(([m, n]) => ({ends: [chosen[m], chosen[n]].sort(before), m, n, colour: colour(chosen[m], chosen[n])}))
    for (const {m, n, colour: c} of edges) {
      const attrs = {d: 'M' + at[m] + 'L' + at[n], stroke: '#162f31', 'stroke-width': c[0] ? 2 : 4, fill: 'none'}
      if (c[0]) attrs['stroke-dasharray'] = '7 5'
      art.append(make('path', attrs))
    }
    const found = decode(edges.map(e => e.colour).sort((u, v) => String(u) < String(v) ? -1 : 1))
    chosen.forEach((v, n) => {
      const [cx, cy] = at[n]
      const hit = String(v) === String(found.vertex)
      if (hit) art.append(make('circle', {cx, cy, r: 17, fill: 'none', stroke: '#99421e', 'stroke-width': 4}))
      art.append(make('circle', {cx, cy, r: 10, fill: hit ? '#99421e' : '#006e61'}))
      art.append(make('text', {x: cx, y: cy + 33, 'text-anchor': 'middle', 'font-size': 13}, 'x = ' + v[1]))
    })
    for (const {ends, colour: c} of edges) {
      const item = document.createElement('li')
      item.textContent = 'Edge ' + name(ends[0]) + ' to ' + name(ends[1]) + ': colour (' + c.join(', ') + ')'
      $('colours').append(item)
    }
    $('decode').textContent = found.steps.join(' ') + ' The recovered vertex is ' + name(found.vertex) + ', which is in the triangle.'
  }

  for (const n of [0, 1, 2]) {
    for (let i = 0; i < 4; i++) $('g' + n).add(new Option(String(i), String(i)))
    for (let x = 0; x < 16; x++) $('x' + n).add(new Option(String(x), String(x)))
    $('g' + n).addEventListener('change', draw)
    $('x' + n).addEventListener('change', draw)
  }
  function load(k) {
    examples[k].forEach(([i, x], n) => {
      $('g' + n).value = String(i)
      $('x' + n).value = String(x)
    })
    draw()
  }
  document.querySelectorAll('[data-example]').forEach(b => b.addEventListener('click', () => load(Number(b.dataset.example))))
  load(1)
})()
