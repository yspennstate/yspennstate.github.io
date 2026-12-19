"use strict";
(()=>{
const goal = 2+4/Math.LN2;
const groups = [
  {name:"All functions",short:"All",first:2,step:1,limit:41,upper:"7.731784",lower:"7.783666",a:Math.LN2-.5,why:"All positive levels may carry weight. The constant Fourier coefficient may also be nonzero."},
  {name:"Odd functions",short:"Odd",first:3,step:2,limit:53,upper:"7.714173",lower:"7.802434",a:Math.LN2,why:"Changing every sign reverses the output. Even levels vanish, including the constant term."},
  {name:"Even functions",short:"Even",first:2,step:2,limit:50,upper:"7.752504",lower:"7.844396",a:Math.LN2-.5,why:"Changing every sign preserves the output. Only even levels remain. The constant term can still carry weight."},
  {name:"Balanced even",short:"Balanced even",first:2,step:2,limit:54,upper:"7.712496",lower:"7.800255",a:Math.LN2,why:"Evenness removes odd levels. Balance removes the constant term as well, which improves the estimate."}
];
function choose(n,k){
  if(k<0||k>n)return 0;
  k=Math.min(k,n-k);
  let x=1;
  for(let i=1;i<=k;i++)x=x*(n+1-i)/i;
  return x;
}
function levels(g,d){
  const J=[];
  for(let j=g.step===1?1:g.first%2||2;j<=d;j+=g.step)J.push(j);
  return J;
}
function profile(g,d){
  const J=levels(g,d);
  if(J[J.length-1]!==d)throw new RangeError("Degree unavailable for this class");
  function terms(lam){
    const ts=[],sums=[];
    for(let b=0;b<J.length;b++){
      const j=J[b];
      let s=0;
      for(let r=0;r<b;r++)s+=choose(j,J[r])*ts[r];
      const budget=j*lam+g.a;
      sums.push(s);
      if(s>budget)return null;
      if(j===d)return {ts,sums};
      const v=1+budget-s;
      let u=v;
      for(let i=0;i<54;i++){
        const t=Math.exp(-u),slope=1-t;
        if(slope<2e-14)break;
        const next=u-(u+t-v)/slope;
        if(!(next>=0))break;
        if(Math.abs(next-u)<2e-14){u=next;break;}
        u=next;
      }
      ts.push(Math.exp(-u));
    }
  }
  let lo=-g.a/d,hi=6;
  for(let i=0;i<58;i++){
    const m=(lo+hi)/2;
    if(m===lo||m===hi)break;
    if(terms(m))hi=m;else lo=m;
  }
  const {ts,sums}=terms(hi);
  return {value:2+2*hi/Math.LN2,J,ts,sums};
}
const byId = id=>document.getElementById(id);
const classes = Array.from(document.querySelectorAll("[data-class]"));
const slider = byId("degree"), chart=byId("chart");
const tables=groups.map(g=>{
  const rows=[];
  for(let d=g.first;d<=60;d+=g.step)rows.push({d,v:profile(g,d).value});
  return rows;
});
let mode=0, degree=groups[0].limit, full=false;
function setText(id,s){byId(id).textContent=s}
function plotSeries(){
  const g=groups[mode], rows=tables[mode];
  const all=rows.length, idx=(degree-g.first)/g.step, centre=(g.limit-g.first)/g.step;
  const width=Math.max(200,chart.clientWidth),height=Math.max(155,chart.clientHeight);
  const left=40,right=width-16,top=16,bottom=height-31;
  const length=full?all:(width<365?8:12);
  const focus=Math.abs(centre+.5-idx)>length/2-1?idx:centre+.5;
  const start=Math.min(all-length,Math.max(0,Math.round(focus-(length-1)/2)));
  const data=rows.slice(start,start+length);
  const min=Math.min(goal,data[0].v),max=Math.max(goal,data[length-1].v);
  const step=[.1,.2,.25,.5,1,2].find(h=>(max-min)/h<5.5)||2;
  const low=Math.floor((min-.06*step)/step)*step,high=Math.ceil((max+.06*step)/step)*step;
  const x=i=>left+(right-left)*i/(length-1),y=v=>bottom-(bottom-top)*(v-low)/(high-low);
  const frag=document.createDocumentFragment();
  function node(tag,props,txt){
    const e=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(props))e.setAttribute(k,v);
    if(txt!==undefined)e.textContent=txt;
    frag.appendChild(e);
    return e;
  }
  function label(xx,yy,val,cls="",side="middle"){
    return node("text",{x:xx,y:yy,"text-anchor":side,class:cls},val);
  }
  const fixed=step===.25?2:step<1?1:0;
  for(let t=low;t<=high+.00001;t+=step){
    const yy=y(t);
    node("line",{x1:left,x2:right,y1:yy,y2:yy,class:"grid"});
    if(Math.abs(yy-y(goal))>15)label(left-8,yy+4,t.toFixed(fixed),"","end");
  }
  const ty=y(goal),sel=idx-start,active=data[sel],sx=x(sel),sy=y(active.v);
  node("line",{x1:left,x2:right,y1:ty,y2:ty,stroke:"#9e411c","stroke-width":1.7,"stroke-dasharray":"6 5"});
  label(left-8,ty+4,goal.toFixed(2),"tlabel","end");
  node("line",{x1:sx,x2:sx,y1:sy,y2:bottom,stroke:"#006e63","stroke-opacity":.65,"stroke-width":1.4,"stroke-dasharray":"2 3"});
  node("polyline",{points:data.map((p,i)=>[x(i),y(p.v)].join(",")).join(" "),fill:"none",stroke:"#006e63","stroke-width":2.4,"stroke-linejoin":"round","stroke-linecap":"round"});
  const spacing=Math.max(1,Math.ceil(31/(x(1)-x(0))));
  const positions=[sel];
  for(const pos of [0,length-1,...data.map((_,i)=>i).filter(i=>i%spacing===0)]){
    if(positions.every(q=>Math.abs(x(q)-x(pos))>28))positions.push(pos);
  }
  for(const i of positions)label(x(i),bottom+21,data[i].d,i===sel?"alabel":"");
  for(const [i,p] of data.entries()){
    if(i===sel||full&&x(1)-x(0)<8)continue;
    node("circle",{cx:x(i),cy:y(p.v),r:full?2:3.8,fill:"white",stroke:"#006e63","stroke-width":1.9});
  }
  node("circle",{cx:sx,cy:sy,r:12,fill:"#006e63","fill-opacity":.13});
  node("circle",{cx:sx,cy:sy,r:7,fill:"#006e63",stroke:"#fff","stroke-width":2});
  for(const [i,p] of data.entries()){
    const l=i===0?left-8:x(i-.5), r=i===length-1?right+8:x(i+.5);
    const area=node("rect",{x:l,y:0,width:r-l,height,fill:"transparent",class:"hot","data-d":p.d});
    const title=document.createElementNS("http://www.w3.org/2000/svg","title");
    title.textContent="Degree "+p.d+" · R ≈ "+p.v.toFixed(6);
    area.appendChild(title);
  }
  chart.setAttribute("viewBox","0 0 "+width+" "+height);
  chart.setAttribute("aria-label",g.name+". The profile bound increases over degrees "+data[0].d+" to "+data[length-1].d+". At degree "+degree+" it is about "+active.v.toFixed(6)+". Target "+goal.toFixed(5)+". Use the degree slider to compare.");
  chart.replaceChildren(frag);
}
function redraw(){
  const g=groups[mode],rows=tables[mode],next=g.limit+g.step;
  const value=rows[(degree-g.first)/g.step].v;
  classes.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===mode)));
  slider.min=g.first;slider.max=rows[rows.length-1].d;slider.step=g.step;slider.value=degree;
  byId("minus").disabled=degree===g.first;
  byId("plus").disabled=degree===Number(slider.max);
  setText("degreeLabel",degree);
  setText("value",value.toFixed(6));
  setText("verdict",value<goal?"Below target":"Above target");
  byId("verdict").classList.toggle("above",value>goal);
  setText("caption",degree===g.limit?"At degree "+degree+" the published upper bound is "+g.upper+".":
    degree===next?"At degree "+degree+" the published lower bound on R is "+g.lower+".":
    "For this class the crossing falls between degrees "+g.limit+" and "+next+".");
  setText("whyTitle",g.name);setText("whyText",g.why);
  const other=degree===g.limit?next:g.limit;
  byId("jump").firstChild.nodeValue="Try degree "+other+" ";
  setText("zoom",full?"Zoom in":"Full range");
  byId("zoom").setAttribute("aria-pressed",String(full));
  plotSeries();
}
function setDegree(d){degree=d;redraw()}
classes.forEach((b,i)=>b.addEventListener("click",()=>{mode=i;setDegree(groups[mode].limit)}));
slider.addEventListener("input",()=>setDegree(Number(slider.value)));
byId("minus").addEventListener("click",()=>setDegree(degree-groups[mode].step));
byId("plus").addEventListener("click",()=>setDegree(degree+groups[mode].step));
byId("reset").addEventListener("click",()=>{mode=0;full=false;setDegree(groups[0].limit)});
byId("zoom").addEventListener("click",()=>{full=!full;redraw()});
byId("jump").addEventListener("click",()=>{const g=groups[mode];setDegree(degree===g.limit?g.limit+g.step:g.limit)});
chart.addEventListener("click",e=>{
  const point=e.target.closest("[data-d]");
  if(point)setDegree(Number(point.dataset.d));
});
const c=2-1/Math.LN2, balanced=Math.exp(-1-c*Math.LN2/4);
const param=byId("parameter");
function compare(t){
  const a=2-c+2*(t-1-Math.log(t))/Math.LN2,b=2-c/2+2*t/Math.LN2;
  const tie=Math.abs(a-b)<1e-9;
  param.setAttribute("aria-valuetext",t.toFixed(6));
  setText("tShow",t.toFixed(6));
  setText("l1",a.toFixed(6));setText("l2",b.toFixed(6));
  byId("b1").setAttribute("width",50*a);byId("b2").setAttribute("width",50*b);
  setText("winner",tie?"The terms agree. The minimum is about "+a.toFixed(6)+".":(a>b?"Level 1":"Level 2")+" sets the bound at about "+Math.max(a,b).toFixed(6)+".");
}
param.addEventListener("input",()=>compare(Number(param.value)/1e6));
byId("equalise").addEventListener("click",()=>{param.value=Math.round(1e6*balanced);compare(balanced)});
const answers=document.querySelectorAll("[data-answer]");
answers.forEach(choice=>{
  choice.setAttribute("aria-pressed","false");
  choice.addEventListener("click",()=>{
    answers.forEach(b=>b.setAttribute("aria-pressed",String(b===choice)));
    setText("feedback",choice.dataset.answer==="no"?
      "Correct. A lower bound on R tells us how well this estimate can do. It leaves open what ratios functions can attain.":
      "Try again. The crossing is a statement about R. To give a counterexample you would have to exhibit a function whose actual ratio exceeds the target.");
  });
});
redraw();compare(Number(param.value)/1e6);
if(typeof ResizeObserver==="function")new ResizeObserver(plotSeries).observe(chart);
else window.addEventListener("resize",plotSeries);

})();

"use strict";
(()=>{
const $ = id=>document.getElementById(id);
const nodes = selector=>Array.from(document.querySelectorAll(selector));
const write = (id,text)=>{$(id).textContent=text;};
const make = (tag,cls,text)=>{
  const v=document.createElement(tag);
  if(cls)v.className=cls;
  if(text!==undefined)v.textContent=text;
  return v;
};
const button = (label,cls)=>{
  const v=make("button",cls,label);
  v.type="button";
  return v;
};
const NS="http://www.w3.org/2000/svg";
function part(elem,width,height,fill){
  const r=document.createElementNS(NS,"rect");
  r.setAttribute("x","0"); r.setAttribute("y","0");
  r.setAttribute("width",width); r.setAttribute("height",height);
  r.setAttribute("rx","3");r.setAttribute("fill",fill);elem.append(r);
  return r;
}
const range=Array.from({length:8},(_,i)=>i);
const sizes=range.map(i=>[1,2,4].filter(j=>!!(j&i)).length);
const fmt=x=>Math.abs(x)<1e-10?"0":Number(x.toFixed(5)).toString();
const gcd=(a,b)=>b===0?a:gcd(b,a%b);
const fract=(v,d=1)=>{
  const k=gcd(Math.abs(v),d);
  return (v<0?"−":"")+(Math.abs(v)/k)+(d===k?"":"/"+(d/k));
};
const sign=x=>x>0?"+1":"−1";
const xyz=x=>[1,2,4].map(k=>x&k?1:-1);
const setname=s=>s?"{"+[1,2,4].map((b,i)=>s&b?i+1:null).filter(Boolean).join(", ")+"}":"∅";
const characters=range.map(s=>range.map(x=>(sizes[s&(~x)]%2)?-1:1));
const order=[0,1,2,4,3,5,6,7];
const examples={
  majority:{label:"Majority",hint:"The sign chosen by at least two inputs.",value:x=>sizes[x]>=2?1:-1},
  all:{label:"All positive",hint:"Only the row with three positive inputs returns +1.",value:x=>x===7?1:-1},
  first:{label:"First input",hint:"The output always follows x₁.",value:x=>xyz(x)[0]},
  pair:{label:"Pair product",hint:"The output is x₁x₂. Flipping every input leaves it unchanged.",value:x=>characters[3][x]},
  parity:{label:"Triple product",hint:"Flipping every input reverses the sign.",value:x=>characters[7][x]}
};
let preset="majority",values=range.map(examples.majority.value),selected=1;
const buttons=[],bars=[],choices=[];
for(const x of range){
  const row=make("div","truth-row");
  const coordinates=xyz(x);
  for(const t of coordinates)row.append(make("span","",sign(t)));
  const control=button("","bit-choice");
  control.addEventListener("click",()=>{
    values[x]*=-1;
    preset=Object.keys(examples).find(k=>values.every((v,i)=>v===examples[k].value(i)))||"custom";
    render();
  });
  row.append(control);$("truthbox").append(row);buttons[x]=control;
}
for(const s of order){
  const row=make("div","weight-row");
  const graphic=document.createElementNS(NS,"svg");
  graphic.setAttribute("viewBox","0 0 160 9");
  graphic.setAttribute("preserveAspectRatio","none");
  graphic.setAttribute("aria-hidden","true");
  part(graphic,160,9,"#e4eeec");
  const rect=part(graphic,0,9,s?"#007466":"#a84b21");
  const label=make("span","mass");
  row.append(make("span","",setname(s)),graphic,label);
  $("barbox").append(row);
  bars[s]={label,rect};
  if(s){
    const control=button(setname(s),"");
    control.addEventListener("click",()=>{selected=s;render();});
    $("sets").append(control);
    choices[s]=control;
  }
}
for(const b of nodes("#presets button")){
  b.addEventListener("click",()=>{preset=b.dataset.preset;values=range.map(examples[preset].value);render();});
}
function render(){
  const f=characters.map(row=>row.reduce((t,a,i)=>t+a*values[i],0));
  const p=f.map(v=>v*v);
  const U=range.map(s=>p.reduce((v,b,t)=>v+((s&t)===s?b:0),0));
  let entropy=0,influence=0,degree=0;
  for(const x of range){
    const label=sign(values[x]);
    buttons[x].textContent=label;
    buttons[x].setAttribute("aria-label","Inputs "+xyz(x).map(sign).join(", ")+". Output "+label+". Activate to reverse the output.");
    buttons[x].setAttribute("aria-pressed",String(values[x]>0));
    bars[x].rect.setAttribute("width",String(p[x]*2.5));
    bars[x].label.textContent=fract(p[x],64);
    if(p[x]){
      entropy+=p[x]*Math.log2(64/p[x])/64;
      influence+=p[x]*sizes[x]/64;
      degree=Math.max(degree,sizes[x]);
    }
  }
  nodes("#presets button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===preset)));
  const title=examples[preset]||{label:"Your function",hint:"Choose a preset to restore its eight outputs."};
  nodes("[data-current]").forEach(v=>{v.textContent=title.label;});
  write("function-note",title.hint);
  write("h-value",fmt(entropy));write("i-value",fmt(influence));write("d-value",degree);
  write("r-value",influence?fmt(entropy/influence):"Undefined");
  for(const s of order.slice(1))choices[s].setAttribute("aria-pressed",String(s===selected));
  const count=1<<sizes[selected];
  const derivative=$("derivatives");derivative.replaceChildren();
  let second=0;
  for(const base of range){
    if(base&selected)continue;
    const a=range.filter(t=>(t&selected)===t).reduce((v,t)=>v+characters[selected][base|t]*values[base|t],0);
    second+=a*a;
    const box=make("div","der-cell");
    const desc=xyz(base).map((t,i)=>(selected&(1<<i))?"":"x"+"₁₂₃"[i]+"="+sign(t)).filter(Boolean).join(", ");
    box.append(make("span","",desc||"No fixed inputs"),make("strong","",fract(a,count)));
    derivative.append(box);
  }
  if(second*8!==U[selected]*count)throw Error("Derivative and Fourier weights disagree");
  write("coef",fract(f[selected],8));write("umean",fract(U[selected],64));write("delta",fract(2,count));
  const lhs=U[selected]*count,rhs=16*Math.abs(f[selected]);
  write("inequality","For S = "+setname(selected)+", the mean square is "+fract(U[selected],64)+
    ". Grid spacing times the absolute coefficient is "+fract(2*Math.abs(f[selected]),8*count)+
    (lhs===rhs?". Here the bound is exact.":". Here the inequality is strict."));
  const group=$("level-rows");group.replaceChildren();
  let actual=0,upper=0;
  for(let k=1;k<=3;k++){
    let W=0,X=0,a=0;
    for(const s of range){
      if(sizes[s]!==k)continue;
      W+=p[s];X+=U[s];
      if(p[s]>0)a+=p[s]*Math.log2(U[s]/p[s])/64;
    }
    const b=W?W*Math.log2(X/W)/64:0;
    actual+=a;upper+=b;
    const row=make("div","level-line");
    row.append(make("strong","","Level "+k));
    for(const [name,num] of [["Weight W",fract(W,64)],["Sum X",fract(X,64)],["Exact",fmt(a)],["Bound",fmt(b)]]){
      const pair=make("div","");
      pair.append(make("small","",name),make("span","",num));row.append(pair);
    }
    group.append(row);
  }
  write("actual-total",fmt(actual));write("bound-total",fmt(upper));write("gap-total",fmt(upper-actual));
  write("level-text",Math.abs(upper-actual)<1e-10?
    "The grouping is exact for this function. Try changing one output in the first example.":
    "The estimate increased by "+fmt(upper-actual)+" bits. Compare the exact and bound columns to locate the increase.");
}
render();
const list=$("contents");
const mobile=window.matchMedia("(max-width: 1020px)");
function setLayout(){list.open=!mobile.matches;}
setLayout();mobile.addEventListener("change",setLayout);
const anchors=nodes("#contents nav a");
const targets=anchors.map(b=>$(b.hash.slice(1)));
anchors.forEach(b=>b.addEventListener("click",()=>{if(mobile.matches)list.open=false;}));
let ticking=false;
function update(){
  const limit=document.documentElement.scrollHeight-window.innerHeight;
  $("progressmeter").setAttribute("width",String(Math.max(0,Math.min(1000,1000*window.scrollY/Math.max(1,limit)))));
  let idx=0;
  targets.forEach((t,i)=>{if(t.getBoundingClientRect().top<=145)idx=i;});
  anchors.forEach((b,i)=>{
    if(i===idx)b.setAttribute("aria-current","location");
    else b.removeAttribute("aria-current");
  });
  ticking=false;
}
const mathNodes=Array.from($("paper").querySelectorAll("math"));
const originalRows=mathNodes.map(node=>node.firstElementChild.firstElementChild);
const breaks={
  3:[11],13:[13],22:[16],24:[19],25:[11],26:[4,23],48:[14],50:[11,25],
  60:[7],62:[3],74:[12],76:[6],77:[16],80:[7],84:[26],93:[9],94:[13],
  106:[7],117:[8],124:[21],130:[12],131:[5],139:[4,19,29],149:[5],
  160:[17],161:[10],164:[8,19],170:[6],187:[10],194:[8],208:[9,19],
  209:[1],218:[19],309:[2]
};
function divided(row,cuts){
  const mk=type=>document.createElementNS("http://www.w3.org/1998/Math/MathML",type);
  const table=mk("mtable");
  const original=Array.from(row.children);
  const limits=[0,...cuts,original.length];
  for(let i=1;i<limits.length;i++){
    const tr=mk("mtr"),cell=mk("mtd"),group=mk("mrow");
    const chunk=original.slice(limits[i-1],limits[i]);
    if(!chunk.length)return row;
    for(const child of chunk){
      if(!group.children.length&&child.localName==="mspace")continue;
      group.append(child.cloneNode(true));
    }
    cell.append(group);tr.append(cell);table.append(tr);
  }
  return table;
}
function fitMath(){
  document.documentElement.classList.add("math-ready");
  const views=Object.keys(breaks).map(Number);
  function restore(i){
    const m=mathNodes[i],g=originalRows[i];
    if(!m||g.localName!=="mrow")return;
    if(m.firstElementChild.firstElementChild!==g)m.firstElementChild.firstElementChild.replaceWith(g);
    m.parentElement.classList.remove("reflow","reduced","longmath");
  }
  views.forEach(restore);
  const adjusted=views.filter(i=>{
    const m=mathNodes[i],g=originalRows[i];
    if(!m||g.localName!=="mrow")return false;
    const box=m.parentElement;
    const isDisplay=box.classList.contains("mathwrap");
    const host=isDisplay?box:(box.parentElement.clientWidth?box.parentElement:box.parentElement.parentElement);
    const available=host.clientWidth+(isDisplay?7:0);
    return m.getBoundingClientRect().width>available-6||m.scrollWidth>available-6;
  });
  for(const i of adjusted){
    const m=mathNodes[i],g=originalRows[i];
    const node=divided(g,breaks[i]);
    if(g!==node&&node.textContent===g.textContent){
      g.replaceWith(node);
      m.parentElement.classList.add("reflow");
    }
  }
  const tight=adjusted.filter(i=>{
    const box=mathNodes[i].parentElement;
    return box.scrollWidth>box.clientWidth;
  });
  for(const i of tight)mathNodes[i].parentElement.classList.add("reduced");
  for(const m of mathNodes){
    const v=m.parentElement;
    if(!v.classList.contains("imath")||v.closest("table")||v.classList.contains("reflow"))continue;
    v.classList.remove("longmath");
    const avail=(v.parentElement.clientWidth||v.parentElement.parentElement.clientWidth)-2;
    if(m.getBoundingClientRect().width>avail||m.scrollWidth>avail)v.classList.add("longmath");
  }
}

fitMath();
if(document.fonts)document.fonts.ready.then(()=>fitMath());
window.addEventListener("resize",fitMath);
function track(){if(!ticking){ticking=true;window.requestAnimationFrame(update);}}
window.addEventListener("scroll",track,{passive:true});
window.addEventListener("resize",track);
update();
})();
