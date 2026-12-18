(() => {
"use strict";
const el = id => document.getElementById(id);
const indices = Array.from({length:13},(_,n)=>n);
const raw = n => n%2 ? 0 : 1;
function share(n) {
  const z = 5n ** BigInt(n);
  const numerator = 7n*z*z + 12n*3n**BigInt(n)*z - 5n + 14n*z;
  return Number(numerator) / Number(28n*z*z);
}
function svg(layer, name, attrs, text) {
  const e = document.createElementNS("http://www.w3.org/2000/svg",name);
  for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
  if (text != null) e.textContent = text;
  layer.appendChild(e);
  return e;
}
const chart = el("chart"), slider = el("step");
let x, y;
function draw() {
  const w = Math.round(chart.getBoundingClientRect().width);
  const h = Math.round(chart.getBoundingClientRect().height);
  if (w < 80 || h < 80) return;
  chart.setAttribute("viewBox","0 0 "+w+" "+h);
  const axes=el("axes"), paths=el("paths");
  axes.replaceChildren();
  paths.replaceChildren();
  x = n => 45 + (w - 60)*n/12;
  y = p => 14 + (h - 45)*(1-p);
  for (let i=0; i<=4; i++) {
    const level = y(i/4);
    svg(axes,"line",{x1:x(0),x2:x(12),y1:level,y2:level,class:i===1?"fixed":"grid"});
    svg(axes,"text",{x:x(0)-9,y:level+4,"text-anchor":"end"},25*i+"%");
  }
  for (const i of indices) if (w>=450 || i%2===0) {
    svg(axes,"text",{x:x(i),y:h-7,"text-anchor":"middle"},String(i));
  }
  for (const [f,cls] of [[raw,"raw"],[share,"mix"]]) {
    const points = indices.map(i=>x(i)+","+y(f(i))).join(" ");
    svg(paths,"polyline",{points,class:cls+" connected"});
    for (const i of indices) {
      if (cls==="raw")
        svg(paths,"rect",{x:x(i)-3,y:y(f(i))-3,width:6,height:6,class:cls});
      else svg(paths,"circle",{cx:x(i),cy:y(f(i)),r:3.4,class:cls});
    }
  }
  mark();
}
function mark() {
  const n=Number(slider.value), layer=el("current");
  el("number").value=String(n);
  el("less").disabled=n===0;
  el("more").disabled=n===12;
  el("direct").textContent=100*raw(n)+"%";
  el("average").textContent=(100*share(n)).toFixed(2)+"%";
  const gap=(100*(share(n)-.25)).toFixed(2);
  el("selected").textContent="At step "+n+", the averaged share is "+gap+" percentage points above the fixed point.";
  slider.setAttribute("aria-valuetext","Step "+n+", direct "+100*raw(n)+" percent, averaged "+(100*share(n)).toFixed(2)+" percent");
  if (!x) return;
  layer.replaceChildren();
  svg(layer,"line",{x1:x(n),x2:x(n),y1:y(1)-4,y2:y(0)+4,class:"guide-line"});
  svg(layer,"rect",{x:x(n)-6,y:y(raw(n))-6,width:12,height:12,class:"raw focus"});
  svg(layer,"circle",{cx:x(n),cy:y(share(n)),r:n?6:3.5,class:"mix focus"});
}
el("chart-live").hidden=false;
slider.addEventListener("input",mark);
el("less").addEventListener("click",()=>{slider.stepDown();mark();});
el("more").addEventListener("click",()=>{slider.stepUp();mark();});
if ("ResizeObserver" in window) new ResizeObserver(draw).observe(chart);
else window.addEventListener("resize",draw);
draw();
if (typeof FixedPoint === "undefined") return;
const rule = el("preset"), epsilon=el("tolerance"), body=el("weights");
const inputs=FixedPoint.pairs.map(([i,j])=>{
  const row=document.createElement("tr");
  const title=document.createElement("th");
  title.scope="row";
  title.textContent=(i+1)+" + "+(j+1);
  row.append(title);
  body.append(row);
  return [0,1,2,3].map(r=>{
    const cell=document.createElement("td");
    row.append(cell);
    if (r===i || r===j) {
      cell.textContent="—";
      return null;
    }
    const box=document.createElement("input");
    box.type="text";
    box.inputMode="numeric";
    box.autocomplete="off";
    box.pattern="[0-9]{1,3}";
    box.setAttribute("aria-label","Parents "+(i+1)+" and "+(j+1)+", weight for type "+(r+1));
    cell.append(box);
    return box;
  });
});
let resultJSON;
function setWeights() {
  const weights=FixedPoint.preset(rule.value);
  inputs.forEach((row,r)=>row.forEach((box,k)=>{
    if (box) box.value=String(weights[r][k]);
  }));
  update();
}
function update() {
  const rows=inputs.map(row=>row.map(box=>box?box.value:"0"));
  const pattern=/^[0-9]{1,3}$/;
  rows.forEach((row,r)=>{
    const allZero=row.every(v=>pattern.test(v) && Number(v)===0);
    body.rows[r].classList.toggle("invalid",allZero);
    inputs[r].forEach((box,k)=>{
      if (box) box.setAttribute("aria-invalid",String(allZero || !pattern.test(row[k])));
    });
  });
  resultJSON=null;
  try {
    const solution=FixedPoint.solve(rows, epsilon.value);
    const custom=JSON.stringify(rows.map(v=>v.map(Number)))!==JSON.stringify(FixedPoint.preset(rule.value));
    el("example-tag").textContent=custom?"Edited rule":"Example rule";
    el("shares").replaceChildren();
    solution.counts.forEach((v,i)=>{
      const percent=100*Number(v)/Number(solution.denominator);
      const li=document.createElement("li");
      const label=document.createElement("span");
      label.textContent="Type "+(i+1);
      const track=document.createElement("span");
      track.className="track";
      track.setAttribute("aria-hidden","true");
      const fill=document.createElement("span");
      fill.style.width=percent+"%";
      track.append(fill);
      const num=document.createElement("b");
      num.textContent=percent.toFixed(6)+"%";
      li.append(label,track,num);
      el("shares").append(li);
    });
    const steps=solution.steps;
    const report=solution.error==="0"?"The grid point is exact.":"The grid point has total absolute error ≤ "+epsilon.selectedOptions[0].text+".";
    el("stats").textContent=report+" Shares above are rounded. Used "+steps+" update"+(steps===1?"":"s")+" out of a guaranteed maximum of "+solution.horizon+".";
    const list=el("exact-list");
    list.replaceChildren();
    function entry(title,text) {
      const field=document.createElement("dt");
      const val=document.createElement("dd");
      field.textContent=title;
      val.textContent=text;
      list.append(field,val);
    }
    solution.point.forEach((v,i)=>entry("Type "+(i+1),v));
    entry("Residual",solution.residual);
    entry("Error bound",solution.error);
    entry("Grid size N",solution.denominator);
    el("problem").hidden=true;
    el("result").hidden=false;
    resultJSON={
      pair_order:FixedPoint.pairs.map(([i,j])=>[i+1,j+1]),
      output_types:[1,2,3,4],
      weights:rows.map(row=>row.map(Number)),
      normalization:"Divide each row by its sum. Parent order is symmetric.",
      method:"Use the uniform start and average with weight 2/5. Round on the fixed grid by largest remainders, breaking ties by increasing type number.",
      bound:"The l1 error at the rational point is at most four times the l1 residual.",
      solution
    };
  } catch (err) {
    el("result").hidden=true;
    el("problem").textContent=err.message;
    el("problem").hidden=false;
  }
}
el("download").addEventListener("click",()=>{
  if (!resultJSON) return;
  const data=new Blob([JSON.stringify(resultJSON,null,2)+"\n"],{type:"application/json"});
  const url=URL.createObjectURL(data);
  const link=document.createElement("a");
  link.href=url;
  link.download="four-type-fixed-point.json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
});
body.addEventListener("input",update);
epsilon.addEventListener("change",update);
rule.addEventListener("change",setWeights);
el("reset").addEventListener("click",setWeights);
setWeights();
el("lab").hidden=false;
el("fallback").hidden=true;
})();
