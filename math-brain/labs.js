// Browser-only illustrations. Inputs are bounded by the sliders below.
import { $, $$, icon, esc } from './core.js';
import { diagrams, product, same } from './planar.js';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const round=(n,p=2)=>Number(n.toFixed(p));
const line=(x,y,u,v,c='#74839d',w=1,d='')=>`<line x1="${x}" x2="${u}" y1="${y}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
const txt=(x,y,t,c='#304462',s=14,anchor='middle')=>`<text font-family="DM Sans,sans-serif" x="${x}" y="${y}" fill="${c}" font-size="${s}" text-anchor="${anchor}">${esc(t)}</text>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="1.8"/>`;
const svg=(inner,label,h=250)=>`<svg viewBox="0 0 400 ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const path=(d,c,w=2,fill='none')=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${w}" stroke-linejoin="round"/>`;
const shade=(d,c,o)=>`<path fill="${c}" opacity="${o}" d="${d}"/>`;
const blue='#2456e3', teal='#038f80', purple='#7645ce', rose='#ce3b6f';
function polygon(n,k,thumb=false){
  const cx=200,cy=thumb?86:124,R=thumb?72:94;
  const angle=i=>i*2*Math.PI/n-Math.PI/2+(n%2?0:Math.PI/n);
  const xy=(i,r=R)=>[round(cx+r*Math.cos(angle(i))),round(cy+r*Math.sin(angle(i)))];
  let out='';
  const chosen=k-1,outer=xy(chosen);
  for(let i=0;i<n;i++){
    const miss=i===chosen||(i+1)%n===chosen;
    const tri=`M${cx},${cy} L${xy(i).join(',')} L${xy(i+1).join(',')} Z`;
    out+=path(tri,miss?'#b1bed0':blue,1.4,miss?'#edf1f6':i%2?'#bed4ff':'#dae7ff');
  }
  if(thumb){
    const anchors=[xy(0),xy(3),xy(6)];
    for(const [j,origin] of anchors.entries())for(let i=0;i<n;i++){
      if(i!==chosen&&i!==j*3)out+=line(...origin,...xy(i),'#4074e799',.9);
    }
  }
  for(let i=0;i<n;i++) {
    const [x,y]=xy(i);
    out+=dot(x,y,thumb?4.6:5.7,i===chosen?rose:blue);
    if(!thumb)out+=txt(...xy(i,R+18).map((a,j)=>a+(j?5:0)),i+1,i===chosen?rose:'#213b69',15);
  }
  if(!thumb)out+=line(cx,cy,...outer,rose,2,'4 4');
  out+=dot(cx,cy,thumb?6:13,rose);
  if(!thumb)out+=txt(cx,cy+5,k,'#fff',15);
  return svg(out,`Polygon with ${n} sides. The center and vertex ${k} have the same label. ${n-2} complete triangles.`,thumb?174:250);
}
export function edges(c,variance) {
  return [variance*(1-Math.sqrt(c))**2,variance*(1+Math.sqrt(c))**2];
}
function spectrum(c,v,thumb=false){
  const [a,b]=edges(c,v), base=thumb?144:204,L=thumb?48:33,R=thumb?365:381;
  const top=thumb?18:23;
  const series=thumb?[[.14,1.05,'#008979'],[.31,1,'#069f8a'],[.49,1.14,'#379ed1'],[.63,1.32,'#8bafcc']]:[[c,v,teal]];
  const xmax=thumb?4.6:Math.max(2,Math.ceil(b*1.16*2)/2);
  const X=x=>L+x*(R-L)/xmax;
  const curves=series.map(([c,v,col])=>{
    const [l,r]=edges(c,v);
    const values=seq(241,i=>{
      const x=l+(r-l)*(.5-.5*Math.cos(i*Math.PI/240));
      return [x,Math.sqrt(Math.max(0,(r-x)*(x-l)))/(2*Math.PI*c*v*x)];
    });
    return {l,r,values,col};
  });
  const ymax=Math.max(...curves.flatMap(g=>g.values.map(([x,y])=>y)))*1.075;
  const Y=y=>base-(base-top)*y/ymax;
  let out=seq(5,i=>line(L,Y(i*ymax/4),R,Y(i*ymax/4),'#d5e1e7')).join('');
  out+=line(L,base,R,base)+line(L,base,L,top);
  if(!thumb)out+=txt(L,14,'Density','#4c6171',13,'start')+txt(L,base+18,'0','#536981',12)+txt(R,base+18,xmax,'#536981',12)+txt(200,245,'Normalized eigenvalue λ');
  for(const {l,r,values,col} of curves.reverse()){
    const d='M'+values.map(([x,y])=>round(X(x))+','+round(Y(y))).join('L');
    out+=shade(d+' Z',col,thumb ? .08 : .14)+path(d,col,thumb?2:2.6);
    if(thumb)out+=line(X(r),base,X(r),base-24,col,1,'2 2')+dot(X(r),base,3.5,col);
  }
  if(!thumb){
    out+=line(X(b),base,X(b),top,rose,1.6,'4 4')+dot(X(b),base,5,rose)+txt(X(b),top-8,'λ+','#ac265c');
    out+=dot(X(a),base,4.5,teal)+txt(X(a)+7,base-14,'λ−','#096d63',14,'end');
  }
  return svg(out,`Marchenko–Pastur reference density. Bulk from ${round(a,4)} to ${round(b,4)}.`,thumb?174:250);
}
function fixed(x,r,thumb=false){
  const top=thumb?14:20,base=thumb?156:214,side=base-top,L=(400-side)/2,R=L+side;
  const X=x=>L+x*side,Y=y=>base-y*side, xy=(x,y)=>[X(x),Y(y)].join(',');
  let out=seq(5,i=>line(X(i/4),top,X(i/4),base,'#dedbef')+line(L,Y(i/4),R,Y(i/4),'#dedbef')).join('');
  const band=`M${xy(0,1)} L${xy(r,1)} L${xy(1,r)} L${xy(1,0)} L${xy(1-r,0)} L${xy(0,1-r)} Z`;
  out+=path(band,purple,1.4,'#d5c6ff')+line(L,base,R,top,purple,2.2)+line(L,base,L,top)+line(L,base,R,base);
  const lo=(1-r)/2,hi=(1+r)/2;
  out+=line(X(lo),Y(lo),X(hi),Y(hi),rose,4);
  if(thumb)out+=seq(8,i=>line(X((i+1)/9),Y(Math.min(1,1-(i+1)/9+r)),X((i+1)/9),Y(Math.max(0,1-(i+1)/9-r)),'#8c64d7',1.15)).join('');
  if(!thumb) {
    const low=Math.max(0,1-x-r), high=Math.min(1,1-x+r);
    out+=line(X(x),base,X(x),top,'#706887',1,'4 4')+line(X(x),Y(low),X(x),Y(high),purple,5);
    out+=dot(X(x),Y(x),6,x>=lo&&x<=hi?teal:rose)+txt(R+12,top+3,'y = x',purple,15,'start')+
      txt(L-12,top+4,'1')+txt(L-12,base+5,'0')+txt(R,base+18,'1')+txt(X(x),base+32,'x');
  }
  for(const t of [lo,hi])out+=dot(X(t),Y(t),4.5,rose);
  return svg(out,`The band of possible outputs intersects the diagonal from ${round(lo,3)} to ${round(hi,3)}.`,thumb?174:250);
}
function blocks(m,n,r,thumb=false){
  const mid=thumb?86:112,scale=92/Math.max(m,n);
  function matrix(cx,rows,cols,name,color){
    const w=cols*scale,h=rows*scale,x=cx-w/2,y=mid-h/2;
    const rr=Math.max(1,Math.round(h/8)),cc=Math.max(1,Math.round(w/8));
    const rect=seq(rr,i=>seq(cc,j=>`<rect x="${round(x+j*w/cc)}" y="${round(y+i*h/rr)}" width="${round(w/cc-.8)}" height="${round(h/rr-.8)}" fill="${color}" opacity="${round(.2+.75*(Math.cos(i*3.5+j*5)+1)/2)}"/>`).join('')).join('');
    return rect+(thumb?'':txt(cx,mid+73,rows+' × '+cols)+txt(cx,mid-65,name,color,16));
  }
  return svg(matrix(65,m,n,'W',blue)+matrix(215,m,r,'A',purple)+matrix(337,r,n,'B',teal)+txt(139,mid+7,'≈','#455875',22)+txt(272,mid+7,'×','#455875',20),`Matrix of shape ${m} by ${n} compared with two factors of inner dimension ${r}.`,thumb?174:225);
}
function jumps(delta,q,thumb=false){
  const color=[purple,teal], required=[1,Math.exp(delta)];
  const axis=r=>44+(r+1)*69, y=thumb?[56,123]:[70,168];
  let art='';
  for(let i=0;i<2;i++){
    const target=axis(required[i]), test=axis(q), height=y[i];
    art+=line(axis(-1),height,axis(3.5),height,'#adbad0',1.6);
    art+=line(target,height,test,height,color[i],4.8);
    art+=`<circle cx="${target}" cy="${height}" r="10" fill="white" stroke="${color[i]}" stroke-width="3.8"/>`;
    art+=dot(test,height,6.7,'#1e2e50');
    art+=txt(20,height+5,'z'+(i?'₁':'₀'),color[i],16);
    art+=txt(target,height-21,i?'exp(δ) ≈ '+round(required[i],3):'1',color[i],14);
    if(!thumb)art+=txt(200,height+28,i?'Required at the second point':'Required at the first point','#495f7f',13);
  }
  if(!thumb){
    art=line(axis(q),y[0]+10,axis(q),y[1]-10,'#acbcd4',1.5,'4 4')+art;
    art+=txt(200,232,'Chosen ratio d / c = '+q,'#1e2e50',16);
  }
  return svg(art,'A common ratio must meet both targets, 1 and exp of delta. The dark dots move together.',thumb?170:250);
}
// Signs of the displacement under seven Hénon iterates. These are
// sampled vertex labels. They do not certify an index or an exact orbit.
const directions=['#294fe0','#00826d','#bc2461','#ae6503'];
const fmt=(x,p=6)=>Number(x.toFixed(p)).toString().replace('-','−');
function henon(a,x,y){
  for(let s=0;s<7;s++)[x,y]=[a-x*x+.3*y,x];
  return [x,y];
}
export function henonSamples(a,w,n){
  const cx=-.124198,cy=-1.362789,h=2*w/n;
  const cells=[],labels=[];
  for(let row=0;row<=n;row++){
    const values=[];
    for(let col=0;col<=n;col++){
      const x=cx-w+h*col,y=cy-w+h*row;
      const [u,v]=henon(a,x,y);
      values.push(!Number.isFinite(u)||!Number.isFinite(v)?-1:u>=x?(v>=y?0:3):(v>=y?1:2));
    }
    labels.push(values);
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const signs=new Set([labels[i][j],labels[i][j+1],labels[i+1][j],labels[i+1][j+1]]);
    if(signs.has(-1)||signs.size<3)continue;
    const x=cx-w+(j+.5)*h,y=cy-w+(i+.5)*h;
    const [u,v]=henon(a,x,y);
    cells.push({i,j,x,y,error:Math.max(Math.abs(u-x),Math.abs(v-y))});
  }
  cells.sort((u,v)=>u.error-v.error);
  return {cx,cy,labels,cells};
}
function henonPaint({a,w,n},thumb=false){
  const {cx,cy,labels,cells}=henonSamples(a,w,n);
  const size=thumb?148:222,step=size/n,left=thumb?126:36,top=thumb?14:27;
  const X=j=>round(left+j*step),Y=i=>round(top+size-i*step);
  let art=`<rect x="${left}" y="${top}" width="${size}" height="${size}" fill="#fafcff"/>`;
  const grid=[];
  for(let j=0;j<=n;j++)grid.push(`M${X(0)} ${Y(j)}h${size}M${X(j)} ${Y(0)}v-${size}`);
  art+=`<path d="${grid.join(' ')}" fill="none" stroke="#d2dced" stroke-width=".82"/>`;
  for(const {i,j} of cells){
    art+=`<rect x="${X(j)}" y="${Y(i+1)}" width="${round(step)}" height="${round(step)}" fill="#f8dc88" stroke="#16203b" stroke-width="${n>24?1.2:2}"/>`;
  }
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const q=labels[i][j];
    art+=`<circle cx="${X(j)}" cy="${Y(i)}" r="${round(Math.min(4.8,step*.28))}" fill="${directions[q]||'#a1aebf'}" stroke="#fff" stroke-width="${n>24 ? .45 : 1}"/>`;
  }
  if(!thumb){
    art+=txt(left,14,'y = '+fmt(cy+w,4),'#546983',12,'start');
    art+=txt(left,270,fmt(cx-w,4),'#546983',12,'start')+txt(left+size,270,fmt(cx+w,4),'#546983',12,'end')+txt(left+size/2,270,'x');
    art+=txt(280,44,'f⁷(z) − z','#172640',16,'start');
    ['(+,+)','(−,+)','(−,−)','(+,−)'].forEach((word,q)=>{
      const y=69+q*27;
      art+=dot(287,y-4,5.5,directions[q])+txt(304,y,['↗','↖','↙','↘'][q],directions[q],18)+txt(319,y,word,'#394760',14,'start');
    });
    art+=`<rect x="281" y="188" width="12" height="12" fill="#f8dc88" stroke="#16203b" stroke-width="2"/>`;
    art+=txt(301,199,'3 or more','#273856',12,'start')+txt(301,215,'labels','#273856',12,'start');
  }
  const count=cells.length;
  const label=`For f(x, y) = (a − x² + 0.3y, x), ${n} by ${n} cells are centered near (−0.1242, −1.3628). Each dot records the quadrant of f⁷(z) − z. ${count} outlined cells have three or more labels.`;
  const summary=count+' candidate '+(count===1?'cell':'cells')+' at a = '+a;
  const closest=cells[0];
  const detail=closest?`Among outlined cells, the center with the smallest displacement is (${fmt(closest.x)}, ${fmt(closest.y)}). After seven steps its largest coordinate change is ${closest.error.toExponential(2)}.`:
    'None of the sampled cells has three different quadrant labels. Try a wider window, more cells or a value of a closer to 1.25. A missed point can lie between samples.';
  return [svg(art,label,thumb?176:283),summary,detail+' The dots show the direction at each vertex. A proof needs the index argument even when the grid suggests a candidate.'];
}

// Each cap stays in the outer third of its rectangle. Through strands
// travel vertically until clear of the caps and join in their cyclic order.
function strandPanel(mate,n,x,y,w,h,color,hidden=[],upper=false){
  const X=k=>round(x+(k%n+.5)*w/n),B=y+h,T=y;
  const ink=[],loops=[];
  mate.forEach((q,p)=>{
    if(q<p)return;
    const low=q<n,high=p>=n;
    const onJoin=upper?low:high;
    const target=onJoin&&hidden[p%n]?loops:ink;
    if(low||high){
      const yy=low?B:T,rx=round((q-p)*w/n/2),ry=round((q-p)*h/(3*n));
      target.push(`M${X(p)} ${yy}A${rx} ${ry} 0 0 ${low?1:0} ${X(q)} ${yy}`);
    }else{
      target.push(`M${X(p)} ${B}V${round(B-h/3)}C${X(p)} ${B-h/2} ${X(q)} ${T+h/2} ${X(q)} ${round(T+h/3)}V${T}`);
    }
  });
  const dots=seq(n,k=>[T,B].map(v=>`<circle cx="${X(k)}" cy="${v}" r="3.1" fill="#26354e"/>`).join('')).join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#bfccde"/>`+
    path(ink.join(' '),color,2.4)+(loops.length?path(loops.join(' '),'#ba6312',3.5):'')+dots;
}
function planarPaint({n,i,j},thumb=false){
  const list=diagrams(n),a=list[i-1],b=list[j-1], [result,count,inner]=product(a,b,n);
  const k=list.findIndex(x=>same(x,result))+1;
  const exponent=count?['','d','d²','d³'][count]:'';
  const top=thumb?18:42,h=thumb?66:84;
  const labels=thumb?'':txt(98,26,`D${j} above`,teal)+txt(98,232,`D${i} below`,purple)+txt(329,192,'D'+k,rose);
  const middle=top+h;
  const combined=strandPanel(b,n,20,top,156,h,teal,inner,true)+strandPanel(a,n,20,middle,156,h,purple,inner);
  const art=labels+combined+txt(203,middle+6,'=','#41536b',22)+
    (count?txt(239,middle+6,exponent,'#9e5107',19):'')+
    strandPanel(result,n,268,middle-h/2,120,h,rose);
  const summary=`D${i} · D${j} = ${count?exponent+' · ':''}D${k}`;
  const sentence=`With D${i} below D${j}, the outside ends give D${k}. ${count?count===1?'One closed loop in ochre contributes a factor of d.':'Each of the '+count+' ochre loops contributes a factor of d.':'Every strand reaches the outside, so there is no loop factor.'}`;
  const detail=`${sentence} These ${list.length} diagrams for ${n} strands are numbered with the identity first. Move either diagram to 1 to see the other diagram survive.`;
  return [svg(art,sentence,thumb?169:254),summary,detail];
}

// Twenty equal masses. Closed, concentric bands are measured in the same coordinates.
const samples=[
  [-85,72],[-81,-2],[-70,-24],[-61,31],[-60,-66],[-52,-7],[-49,61],
  [-43,5],[-31,-57],[-7,46],[-5,-25],[0,7],[4,-58],[9,67],
  [37,-28],[47,-16],[58,59],[66,29],[70,-54],[85,13]
];
export function slabSample({angle,offset,width}){
  const a=angle*Math.PI/180,u=Math.cos(a),v=Math.sin(a);
  const dist=([x,y])=>x*u+y*v-offset;
  const eps=1e-9;
  const region=samples.map(p=>Math.abs(dist(p))<=width/2+eps?2:Math.abs(dist(p))<=width+eps?1:0);
  const small=region.filter(q=>q===2).length,big=region.filter(q=>q>0).length;
  const threshold=Math.min(.6*samples.length,1.5*small);
  // Clip the drawing to a fixed frame so a rotated slab remains visible.
  const band=h=>{
    let poly=[[-99,-88],[99,-88],[99,88],[-99,88]];
    for(const sign of [-1,1]){
      const dst=p=>sign*dist(p)-h;
      const result=[];
      for(const [j,p] of poly.entries()){
        const q=poly[(j+1)%poly.length],dp=dst(p),dq=dst(q);
        if(dp<=0)result.push(p);
        if((dp<=0)!==(dq<=0)){
          const t=dp/(dp-dq);
          result.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
        }
      }
      poly=result;
    }
    return poly;
  };
  return {small,big,threshold,region,inner:band(width/2),outer:band(width)};
}
function slabPaint(opts,thumb=false){
  const {small,big,threshold,region,inner,outer}=slabSample(opts);
  const x0=thumb?200:122,y0=105;
  const screen=([x,y])=>[round(x+x0),round(y0-y)];
  const drawSlabPolygon=(poly,fill,stroke)=>`<polygon points="${poly.map(p=>screen(p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
  const base=`<rect x="${x0-99}" y="${y0-88}" width="198" height="176" fill="#fff" stroke="#bacbe3"/>`;
  const ink=['#8797b2',teal,blue];
  let art=base+drawSlabPolygon(outer,'#d6f4ec','#42a492')+drawSlabPolygon(inner,'#dbe6ff','#6187eb');
  samples.forEach((p,k)=>{art+=dot(...screen(p),5.6,ink[region[k]]);});
  if(!thumb){
    art+=txt(245,40,'Original strip',blue,14,'start')+txt(244,65,small+' of 20',blue,20,'start');
    art+=txt(245,97,'Twice as wide','#007769',14,'start')+txt(244,122,big+' of 20','#007769',20,'start');
    art+=txt(245,154,'Minimum needed','#47556c',14,'start')+txt(244,179,Math.ceil(threshold)+' of 20','#263751',20,'start');
  }
  const fits=big>=threshold,summary=`${big} ${fits?'≥':'<'} ${threshold}   ·   ${small===0?'Empty inner strip':fits?'Condition met here':'Condition fails here'}`;
  const detail=`The wider strip keeps the ${small} blue points and gains ${big-small} in green. For δ = 0.6 and σ = 0.5 we need at least min(12, 1.5 × ${small}) = ${threshold} points. ${small===0?'With no points inside, the lower bound is zero. Move the strip over a cluster.':fits?'Try a different position or angle. A single successful comparison cannot establish uniformity.':'This position and scale fail the inequality for the chosen constants. Another choice of constants or scales can change the conclusion.'}`;
  return [svg(art,`Among twenty equally weighted points, ${small} lie in the inner strip and ${big} in the wider strip, including the first ${small}.`,210),summary,detail];
}

export function figure(k){
  if(k==='slab')return slabPaint({angle:28,offset:-4,width:42},true)[0];
  if(k==='henon')return henonPaint({a:1.25,w:.04,n:12},true)[0];
  if(k==='planar')return planarPaint({n:4,i:9,j:3},true)[0];
  if(k==='jumps')return jumps(.9,1.5,true);
  if(k==='polygon')return polygon(11,3,true);
  if(k==='spectra')return spectrum(.25,1,true);
  if(k==='fixed')return fixed(.65,.32,true);
  return blocks(96,72,25,true);
}
const models={
  slab:{title:'Double the width of a strip',controls:[['angle','Normal angle (°)',0,180,1,0],['offset','Offset',-90,90,1,0],['width','Starting width',2,100,2,40]],paint:slabPaint},
  henon:{title:'Where does the seventh iterate return?',controls:[['a','Parameter a',1.2,1.3,.005,1.25],['w','Half-width',.002,.2,.002,.04],['n','Cells per side',4,40,1,16]],paint:henonPaint},
  planar:{title:'Multiply two planar diagrams',controls:[['n','Strands',2,6,1,4],['i','Lower diagram',1,14,1,9],['j','Upper diagram',1,14,1,3]],paint:planarPaint,
    limits:f=>{const count=diagrams(+f.n.value).length;
      for(const x of [f.i,f.j]){x.max=count;if(+x.value>count)x.value=count;}
    }
  },
  jumps:{title:'Try one ratio at two points',controls:[['delta','Difference δ',-1,1,.05,.7],['q','Ratio d / c',-1,3.5,.05,1]],paint:({delta,q})=>{
    const r=Math.exp(delta);
    return [jumps(delta,q),`Required ratios · 1 and ${round(r,4)}`,
      q===0?'A zero ratio would make the transfer singular. Choose a nonzero value.':delta===0?(q===1?'Both targets agree. This is the case of equal parameters.':'The two targets agree at 1 when the parameters are equal.'):'The hollow circles mark the required values. The two dark dots share a single horizontal position. No choice of ratio reaches both targets. Set δ to zero to see the exceptional case.'];
  }},
  polygon:{title:'A fan of triangles',controls:[['n','Polygon sides',3,12,1,7],['k','Center label',1,7,1,3]],paint:({n,k})=>[
    polygon(n,k),`${n-2} of ${n} triangles complete`,
    `The two gray triangles share vertex ${k} with the center’s label. Changing the label moves the pair. The remaining ${n} − 2 = ${n-2} triangles have three distinct labels.`]},
  spectra:{title:'Move the spectral edge',controls:[['c','Aspect ratio M / N',.05,.95,.05,.25],['v','Variance σ²',.2,2,.1,1]],paint:({c,v})=>{
    const [a,b]=edges(c,v);
    return [spectrum(c,v),`λ− ≈ ${round(a,4)}    ·    λ+ ≈ ${round(b,4)}`,`The colored band runs from σ²(1 − √c)² to σ²(1 + √c)². The matching upper edge for singular values of W / √N is about ${round(Math.sqrt(b),3)}. The vertical scale adjusts to the peak.`];
  }},
  fixed:{title:'Find the fixed points',controls:[['r','Half-width r',0,.85,.05,.3],['x','Input x',0,1,.01,.55]],paint:({r,x})=>{
    const lo=Math.max(0,1-x-r),hi=Math.min(1,1-x+r),L=(1-r)/2,H=(1+r)/2;
    return [fixed(x,r),`${x} ${x>=L-1e-9&&x<=H+1e-9?'∈':'∉'} [${round(lo,3)}, ${round(hi,3)}]`,
      `The band lies within r of 1 − x, clipped to [0, 1]. The red diagonal segment marks all fixed inputs, from ${round(L,3)} to ${round(H,3)}. Set r to zero to recover a single output.`];
  }},
  svd:{title:'Count the parameters',controls:[['m','Output dimension m',20,200,10,100],['n','Input dimension n',20,200,10,100],['r','Retained rank r',1,100,1,30]],paint:({m,n,r})=>{
    const old=m*n,now=(m+n)*r,ratio=round(100*Math.abs(now-old)/old,1);
    return [blocks(m,n,r),`${old.toLocaleString('en')} vs ${now.toLocaleString('en')} entries`,
      `${now===old?'Equal storage.':`The split uses ${ratio}% ${now<old?'fewer':'more'} entries.`} The largest integer rank giving a strict saving is ${Math.ceil(old/(m+n))-1}. The block colors are illustrative.`];
  }}
};
const sampleSets={
  slab:[["Just short",[0,0,40]],["Wider strip",[0,0,80]],["Tilt the strip",[20,18,22]]],
  henon:[["Coarse grid",[1.25,0.04,8]],["Zoom in",[1.25,0.012,28]],["Change a",[1.225,0.072,21]]],
  planar:[["Square U₁",[2,2,2]],["Three loops",[6,111,111]],["Identity",[4,1,5]]],
  jumps:[["Equal parameters",[0,1]],["Unequal targets",[-0.55,1]],["Singular ratio",[0.35,0]]],
  polygon:[["Triangle",[3,2]],["Hexagon",[6,3]],["Twelve sides",[12,12]]],
  spectra:[["Narrow band",[0.05,1]],["Near square",[0.95,1]],["Twice the variance",[0.95,2]]],
  fixed:[["One fixed point",[0,0.5]],["Inside the band",[0.5,0.35]],["Outside the band",[0.5,0.15]]],
  svd:[["Fewer entries",[100,100,20]],["Break even",[100,100,50]],["More entries",[100,100,75]]]
};
export function experiment(k,el,{preset='',updated=()=>{}}={}){
  const m=models[k];
  el.innerHTML=`<div class="heading-row"><h3>${m.title}</h3>
    <button type="button" class="quiet" data-reset>${icon('reset',16)}Reset</button></div>
    <div class="sample-sets" aria-label="Worked examples" role="group">${(sampleSets[k]||[]).map(([name],i)=>`<button type="button" data-preset="${i}" aria-pressed="false">${esc(name)}</button>`).join('')}</div>
    <div class="plot"></div>
    <div class="controls">${m.controls.map(([key,label,min,max,step,val])=>`<label><span>${label}</span>
      <output id="value-${key}" for="control-${key}">${val}</output><input id="control-${key}" type="range" data-control="${key}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label}"></label>`).join('')}</div>
    <div class="readout" role="status"></div>
    <button type="button" class="text-btn sample-link" data-act="copy">${icon('link',16)}Copy example link</button>`;
  const fields=Object.fromEntries($$('[data-control]',el).map(x=>[x.dataset.control,x]));
  function constrain(){
    if(k==='polygon')fields.k.max=fields.n.value;
    if(k==='svd')fields.r.max=Math.min(+fields.m.value,+fields.n.value);
    m.limits?.(fields);
  }
  function update(commit=true){
    constrain();
    const vals={};
    for(const [key,input] of Object.entries(fields)){
      vals[key]=Number(input.value);
      $('#value-'+key,el).textContent=String(vals[key]);
    }
    const [art,value,desc]=m.paint(vals);
    const state=m.controls.map(([key])=>vals[key]);
    $('.plot',el).innerHTML=art;
    $('.readout',el).innerHTML=`<strong>${esc(value)}</strong><p>${esc(desc)}</p>`;
    for(const b of shortcuts)b.setAttribute('aria-pressed',String(sampleSets[k][+b.dataset.preset][1].every((v,i)=>v===state[i])));
    if(commit)updated(state.every((v,i)=>v===m.controls[i][5])?'':state.join(','));
  }
  const shortcuts=$$('[data-preset]',el);
  for(const b of shortcuts)b.onclick=()=>{
    const next=sampleSets[k][+b.dataset.preset][1];
    for(const [i,[key]] of m.controls.entries()){
      constrain();
      fields[key].value=String(next[i]);
    }
    update();
  };
  el.oninput=()=>update(false);
  el.onchange=()=>update(true);
  $('[data-reset]',el).onclick=()=>{
    for(const [key,,,max,,val] of m.controls){fields[key].max=max;fields[key].value=val;}
    update();
  };
  // Restore parent sliders first. A later bound can depend on an earlier value.
  const initial=preset.split(',');
  if(initial.length===m.controls.length&&initial.every(t=>/^-?\d{1,4}(?:\.\d{1,8})?$/.test(t))){
    for(const [i,[key,,min,,step]] of m.controls.entries()){
      constrain();
      const field=fields[key],num=Number(initial[i]);
      if(num>=min&&num<=Number(field.max)&&Math.abs(Math.round((num-min)/step)-(num-min)/step)<1e-7)field.value=String(num);
    }
  }
  update();
}
