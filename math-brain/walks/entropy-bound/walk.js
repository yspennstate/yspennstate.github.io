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
