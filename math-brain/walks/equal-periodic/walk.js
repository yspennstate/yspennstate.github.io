'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const value = (id, v) => { $(id).textContent = v }
  const attr = (id, k, v) => $(id).setAttribute(k, String(v))
  const close = (a, b) => Math.abs(a-b) < 1e-10
  const neat = (x, k=4) => String(Number(x.toFixed(k))).replace('-', '−')
  const arrow = ([x,y]) => '('+neat(x,3)+', '+neat(y,3)+')'
  const scaled = n => {
    const [d,e] = n.toExponential(3).split('e')
    return String(Number(d))+' × 10'+Array.from(e, ch=>'⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹'['-+0123456789'.indexOf(ch)]).join('')
  }
  function follow(z) {
    const stretch = [4,0.25,4], tilt = [1,0.5,0,1], scale = [1,z,1,1]
    const legs = [], coords = [[2,1]]
    let total = 1
    stretch.forEach((l,i) => {
      const a = l * scale[i+1] / scale[i]
      const b = tilt[i+1]/a - a*tilt[i]
      const [x,y] = coords[i]
      legs.push(a)
      coords.push([a*x+b*y,y/a])
      total *= a
    })
    return {legs,coords,total}
  }
  function run() {
    const z = 2 ** ((Number($('dial').value)-8)/8)
    const fixed = follow(1), active = follow(z)
    value('dialText',neat(z)+'×')
    active.legs.forEach((a,i)=>value('leg'+i,neat(a,3)+'×'))
    value('net',neat(active.total)+'×')
    $('coords').replaceChildren()
    ;['A · start','B','C','A · return'].forEach((name,k)=>{
      const row = document.createElement('tr')
      const label = document.createElement('th')
      label.scope='row'
      label.textContent = name
      row.append(label)
      for(const model of [fixed,active]){
        const cell = document.createElement('td')
        cell.textContent = arrow(model.coords[k])
        row.append(cell)
      }
      $('coords').append(row)
    })
    const end=active.coords[3]
    value('same',end.every((v,i)=>close(v,fixed.coords[3][i]))?
      'Both return with '+arrow(end)+'. '+(close(z,1)?'Try changing the scale at B.':'The two arrows already agree again at C.'):'Check the step products.')
  }
  function zoom() {
    const n = Number($('depth').value), D=3+2*Math.sqrt(2), unit=D**-n
    const scale=D**(n-1), radius=72/scale
    const fmt = x => x>=0.001?neat(x,7):scaled(x)
    value('nText',n+' of 9')
    value('radiusA',fmt(0.5*unit))
    value('radiusB',fmt(unit))
    value('zoom',scale>10000?scaled(scale)+'×':neat(scale,2)+'×')
    attr('scope','r',radius)
    attr('cone','d','M86 '+(132-radius)+'L250 53M86 '+(132+radius)+'L250 211')
    attr('cone','stroke-dasharray','4 4')
    attr('cone','stroke-opacity','0.6')
    value('magnify','Left, the first ring. Right, ring '+n+' enlarged to fill the same fraction of its disk.'+(radius<1?' The selected radius on the left is already smaller than a pixel at the diagram’s natural size.':''))
    value('ringStatus','Ring '+n+' still has tilt 1 at A and 0 at B.')
    $('back').disabled=n===1
    $('toward').disabled=n===9
  }
  function gaps(R,rho) {
    const signed=[rho-1,rho/R-R]
    const worst=Math.max(...signed.map(Math.abs))
    return {signed,worst,optimum:Math.abs(R-1)}
  }
  const parameter=()=>Number($('ratio').value)/100
  function read() {
    const R=parameter(), rho=Number($('choice').value)/400
    const {signed,worst,optimum}=gaps(R,rho)
    const limit=Math.max(.05,Math.ceil((worst-1e-10)*10)/10)
    value('rText',neat(R))
    value('rhoText',neat(rho))
    value('need',neat(R*R))
    value('axisL',neat(-limit,2))
    value('axisR',neat(limit,2))
    signed.forEach((j,i)=>{
      const px=204*j/limit
      value('j'+i+'Text', (j>1e-10?'+':'')+neat(j,5))
      value('abs'+i,neat(Math.abs(j),5))
      attr('bar'+i,'x',220+Math.min(0,px))
      attr('bar'+i,'width',Math.abs(px))
      attr('dot'+i,'cx',220+px)
    })
    value('largest',neat(worst,5))
    value('best',neat(optimum,5))
    const result = close(worst,0)?'Both jumps vanish. The two parameters now agree.':
      close(R,1)?'Both centers agree on a choice. Set ρ to 1.':
      close(worst,optimum)?'The two jumps are equal in size and opposite in sign. This is the smallest possible worst jump.':
      close(signed[0],0)?'Center 0 fits. Center 1 still jumps by '+neat(worst,5)+'.':
      close(signed[1],0)?'Center 1 fits. Center 0 still jumps by '+neat(worst,5)+'.':
      'Both centers still jump. Balance them to see the smallest possible worst jump.'
    value('verdict',result)
  }
  const bind=(id,evt,f)=>$(id).addEventListener(evt,f)
  bind('dial','input',run)
  bind('neutral','click',()=>{$('dial').value='8';run()})
  bind('depth','input',zoom)
  for(const [name,sign] of [['back',-1],['toward',1]]) bind(name,'click',()=>{
    $('depth').value=String(Math.max(1,Math.min(9,Number($('depth').value)+sign)))
    zoom()
  })
  bind('ratio','input',read)
  bind('choice','input',read)
  const fit=rho=>{$('choice').value=String(Math.round(400*rho));read()}
  bind('zero','click',()=>fit(1))
  bind('one','click',()=>fit(parameter()**2))
  bind('balance','click',()=>fit(parameter()))
  bind('equal','click',()=>{$('ratio').value='100';fit(1)})
  run()
  zoom()
  read()
})()
