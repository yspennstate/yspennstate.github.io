'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const make = (tag, attrs, text) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v))
    if (text !== undefined) el.textContent = text
    return el
  }

  function complete() {
    const n = Number($('kn').value)
    const each = 1 / (n - 1), uniform = 1 / n
    const base = 170, full = 140, step = 390 / n
    const bars = $('knBars')
    bars.replaceChildren()
    bars.append(make('path', {d: 'M15 ' + base + 'H405', stroke: '#90aba3'}))
    for (let i = 0; i < n; i++) {
      const x = 15 + i * step
      if (i) bars.append(make('rect', {x: x + step * .18, y: base - full, width: step * .64, height: full, fill: '#006e61'}))
      else bars.append(make('circle', {cx: x + step / 2, cy: base - 7, r: 5, fill: '#fff', stroke: '#99421e', 'stroke-width': 3}))
      bars.append(make('text', {x: x + step / 2, y: base + 20, 'text-anchor': 'middle', 'font-size': 13}, i))
    }
    const y = base - full * uniform / each
    bars.append(make('path', {d: 'M15 ' + y + 'H405', stroke: '#99421e', 'stroke-width': 2.5, 'stroke-dasharray': '7 5'}))
    $('knText').textContent = n
    $('knStatus').textContent = 'The start is never last. Each of the other ' + (n - 1) + ' vertices is last with probability 1/' + (n - 1) +
      '. The uniform value is 1/' + n + ', and the total variation distance is 1/' + n + '.'
  }

  // Positions are in units of ℓ on a cycle of length 100ℓ, clockwise from the top.
  const point = (p, r) => {
    const t = p / 100 * 2 * Math.PI
    return [(210 + r * Math.sin(t)).toFixed(2), (190 - r * Math.cos(t)).toFixed(2)]
  }
  const arc = ([a, b], r = 120) => 'M' + point(a, r) + 'A' + r + ' ' + r + ' 0 ' + (b - a > 50 ? 1 : 0) + ' 1 ' + point(b, r)
  const stages = [
    {inside: [-20, 20], covered: [-10, 10], from: 0, to: 20,
      text: 'Stage 1. From 0, without leaving (−20ℓ, 20ℓ), the walk visits every site of [−10ℓ, 10ℓ] at least hN times and returns to 0. It then leaves at 20ℓ. This is the time τ.'},
    {inside: [5, 49], covered: [10, 45], from: 20, to: 45,
      text: 'Stage 2. From 20ℓ, without leaving (5ℓ, 49ℓ), it visits every site of [10ℓ, 45ℓ] at least hN times and then reaches 45ℓ.'},
    {inside: [40, 56], covered: null, from: 45, to: 56,
      text: 'Stage 3. From 45ℓ it leaves (40ℓ, 56ℓ) at 56ℓ, having visited the midpoint a = 50ℓ at most κN times. For a suitable κ, the position a then stays unfilled with probability bounded below.'},
    {inside: [51, 95], covered: [55, 90], from: 56, to: 60,
      text: 'Stage 4. From 56ℓ, without leaving (51ℓ, 95ℓ), it visits every site of [55ℓ, 90ℓ] at least hN times and then reaches 60ℓ. Everything outside the arc A₀ is now covered.'},
    {inside: [35, 70], covered: [45, 55], from: 60, to: null,
      text: 'Stage 5. From 60ℓ, without leaving (35ℓ, 70ℓ), it visits every site of A₀ at least hN times. The rest of the arc is filled only now.'}
  ]
  function show(k) {
    const s = stages[k]
    $('inside').setAttribute('d', arc(s.inside))
    $('covered').setAttribute('d', s.covered ? arc(s.covered) : '')
    $('done').setAttribute('d', stages.slice(0, k).map(x => x.covered ? arc(x.covered) : '').join(''))
    const [x, y] = point(s.from, 120)
    $('from').setAttribute('cx', x)
    $('from').setAttribute('cy', y)
    $('to').setAttribute('visibility', s.to === null ? 'hidden' : 'visible')
    if (s.to !== null) {
      const [u, v] = point(s.to, 120)
      $('to').setAttribute('cx', u)
      $('to').setAttribute('cy', v)
    }
    $('stageName').textContent = 'Stage ' + (k + 1) + ' of 5'
    $('stageText').textContent = s.text
    document.querySelectorAll('[data-stage]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.stage) === k)))
  }
  $('arcA').setAttribute('d', arc([45, 55], 141))
  for (const [p, label] of [[0, '0'], [20, '20'], [45, '45'], [50, 'a = 50'], [55, '55'], [80, '−20']]) {
    $('ticks').append(make('path', {d: 'M' + point(p, 135) + 'L' + point(p, 147), stroke: '#162f31'}))
    const [x, y] = point(p, 163)
    $('ticks').append(make('text', {x, y: Number(y) + 5, 'text-anchor': 'middle', 'font-size': 14}, label))
  }
  $('kn').addEventListener('input', complete)
  document.querySelectorAll('[data-stage]').forEach(b => b.addEventListener('click', () => show(Number(b.dataset.stage))))
  complete()
  show(0)
})()
