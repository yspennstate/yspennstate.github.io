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

// A two-label channel. At zero noise the output labels are recoverable.
function mixturePaint({first,second,noise},thumb=false){
  const change=x=>noise+(100-2*noise)*x/100;
  const u=change(first),v=change(second);
  const before=Math.abs(first-second),after=round(Math.abs(u-v),3);
  const pct=x=>round(x,2)+'%';
  const bar=(y,x,label)=>{
    const w=2.55*x;
    return txt(11,y+16,label,'#324967',13,'start')+
      `<rect x="69" y="${y}" width="255" height="22" fill="#e0d3fa"/><rect x="69" y="${y}" width="${w}" height="22" fill="${blue}"/>`+
      txt(392,y+16,pct(x),'#1b3e77',14,'end');
  };
  let art=bar(30,first,'First')+bar(60,second,'Second')+bar(145,u,'First')+bar(175,v,'Second');
  art+=txt(69,17,'Chance of choosing A','#253c62',15,'start')+
    txt(69,132,'Chance of observing A','#253c62',15,'start');
  for(const [y,a,b] of [[89,first,second],[204,u,v]]){
    const x=69+2.55*a,z=69+2.55*b;
    art+=path(`M${x},${y}v7H${z}v-7`,rose,2.5);
  }
  const details=noise===0?'The output reports the bag without error. Observing A recovers exactly the weight placed on A.':noise===50?'At a fair coin flip the output is independent of the original bag. The two observed laws agree.':`Each label flips with probability ${pct(noise)}. The gap is multiplied by 1 − 2 × ${round(noise/100)} = ${round(1-2*noise/100)}. No event on the output can restore the lost gap.`;
  const label=`Bag A has probabilities ${pct(first)} and ${pct(second)}. After symmetric noise these become ${pct(u)} and ${pct(v)}. The brackets mark their differences.`;
  return [svg(art,label,222),`Total variation   ${round(before/100,4)} → ${round(after/100,4)}`,details];
}

// A de Bruijn cycle of order four. The same loop can handle many distances
// but every fixed loop has an obstruction at a whole period.
export function wordSample({length,gap,start}){
  const w='0000100110101111';
  const read=i=>seq(length,j=>w[(i+j)%16]).join('');
  const windows=seq(16,i=>read(i));
  const matches=windows.reduce((a,b,i)=>a+(b===read(i+gap)),0);
  return {w,here:read(start),there:read(start+gap),matches,kinds:new Set(windows).size};
}
function wordPaint(options,thumb=false){
  const {w,here,there,matches,kinds}=wordSample(options);
  const {start,gap,length}=options;
  const end=(start+gap)%16,cx=thumb?199:121,cy=thumb?83:117,R=thumb?67:91;
  const loc=i=>[round(cx+R*Math.sin(i*Math.PI/8)),round(cy-R*Math.cos(i*Math.PI/8))];
  let art=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" fill-opacity=".65" stroke="#adbfd8" stroke-width="2"/>`;
  if(start!==end)art+=line(...loc(start),...loc(end),rose,1.8,'4 4');
  for(let i=0;i<16;i++){
    const [x,y]=loc(i);
    const left=(i-start+16)%16<length,right=(i-end+16)%16<length;
    if(i===start||i===end)art+=`<circle cx="${x}" cy="${y}" r="${thumb?12:16}" fill="none" stroke="#222b47" stroke-width="1.7"/>`;
    art+=dot(x,y,thumb?10:13,left&&right?purple:left?blue:right?teal:'#e2eaf8')+
      txt(x,y+5,w[i],left||right?'white':'#273952',thumb?12:15);
  }
  if(!thumb){
    art+=txt(250,42,'At '+start,blue,15,'start')+txt(250,68,here,'#172849',23,'start')+
      txt(250,108,'At '+end,'#006657',15,'start')+txt(250,134,there,'#172849',23,'start')+
      txt(250,174,here===there?'Equal':'Different',here===there?'#af2855':'#006657',17,'start')+
      txt(250,204,'Violet = shared','#6941bc',13,'start');
  }
  const desc=`Read clockwise. Starting at ${start} gives ${here}. Advancing by ${gap} lands at ${end}, giving ${there}.`;
  return [svg(art,desc,thumb?166:237),`${matches} of 16 starting positions match`,
    `There are ${kinds} distinct windows of length ${length}. ${gap%16===0?'A whole lap returns every position to itself. A longer window cannot help on this loop.':matches===0?'Every pair of windows at this distance differs. Now try one complete lap.':'One matching pair is enough to rule this loop out for the requested distance. Try four symbols.'}`];
}

function tuplePaint({outer,middle,cut},thumb=false){
  const b=outer*middle/100,c=outer,lo=Math.min(b,c-b);
  const allClose=c<cut,allFar=lo>cut;
  const s=x=>round(x/100,4),x=a=>30+3.4*a;
  const ink='#20355f',labels=['A–B','B–C','A–C'];
  let art=line(x(0),29,x(100),29,'#899bb5',1.4);
  const colors=[blue,purple,teal];
  [0,b,c].forEach((v,i)=>{
    art+=dot(x(v),29,9,colors[i]);
  });
  art+=txt(30,57,'A = 0',ink,13,'start')+txt(200,57,'B = '+s(b),ink,13)+txt(370,57,'C = '+s(c),ink,13,'end');
  const y=thumb?80:92,spacing=thumb?32:39;
  for(const [i,d] of [b,c-b,c].entries()){
    art+=txt(8,y+i*spacing+5,labels[i],ink,14,'start')+line(56,y+i*spacing,315,y+i*spacing,'#d9e2ef',11)+
      line(56,y+i*spacing,56+2.59*d,y+i*spacing,colors[i],11)+txt(392,y+i*spacing+5,s(d),ink,14,'end');
  }
  const q=56+cut*2.59;
  art+=line(q,y-15,q,y+spacing*2+15,rose,2.3,'5 3');
  if(!thumb)art+=txt(Math.max(q,65),y+spacing*2+35,'Scale '+s(cut),'#af2855',14);
  const desc=`Three points on a line have pairwise distances ${s(b)}, ${s(c-b)} and ${s(c)}. All three must be compared to ${s(cut)}.`;
  return [svg(art,desc,thumb?166:220),`Min ${s(lo)}   ·   Max ${s(c)}`,
    (allClose?'All three distances fall below the scale. The tuple is close.':allFar?'Even the smallest distance exceeds the scale. The tuple is separated.':'The three points meet neither strict test at this scale. A single short gap can spoil separation.')+' The paper allows different scales for closeness and separation. Here we compare both at one instant.'];
}

const fraction=(u,v)=>{
  let a=Math.abs(u),b=v;
  while(b)[a,b]=[b,a%b];
  return v===a?String(u/a):u/a+'/'+v/a;
};
const baseLabel=v=>fraction(v,30);
const alphaLabel=v=>fraction(v,60);
export function digitCosts(t){
  const b=t/30;
  const unpaired=(b-1)/(2*b),paired=unpaired/3,opt=(b-1)*(2*b-5)/(6*b*(2*b-1));
  const exact=fraction((t-30)*(2*t-150),6*t*(2*t-30));
  return {unpaired,paired,opt,exact};
}
function digitsPaint({base},thumb=false){
  const {unpaired,paired,opt,exact}=digitCosts(base);
  const colors=[purple,blue,teal];
  const names=['All identical','Flip one row','Least deviation'];
  const h=thumb?164:228,bottom=h-37,top=25;
  const y=v=>bottom-(bottom-top)*v/.5;
  let art='';
  for(const x of [0,.25,.5]){
    art+=line(46,y(x),386,y(x),'#c6d3e5')+txt(36,y(x)+4,x,'#536885',13,'end');
  }
  for(const [i,v] of [unpaired,paired,opt].entries()){
    const x=99+i*113;
    art+=`<rect x="${x-35}" y="${y(v)}" rx="2" width="70" height="${bottom-y(v)}" fill="${colors[i]}"/>`+
      txt(x,y(v)-8,round(v,5),'#20355f',14)+txt(x,bottom+23,names[i],'#20355f',13);
  }
  const desc=`Expected deviation at base ${baseLabel(base)}. Three identical rows give ${round(unpaired,5)}. Pairing by reflection gives ${round(paired,5)}. The paper gives ${exact} as the minimum.`;
  return [svg(art,desc,h),`Least mean deviation   ${exact} ≈ ${round(opt,5)}`,
    `Three identical rows leave the deviation of one row. Flip every bit of the second row and the first two sum to 1. That divides the deviation by 3. The paper’s construction coordinates all three for a further reduction of about ${round(100*(1-opt/paired),1)}%. All three bars use the average, with target ½.`];
}

export function trackValues(order,exponent){
  const p=order*exponent;
  return {p,exact:fraction(p,60),terms:seq(15,j=>(1+j)**(-p/60))};
}
function trackPaint({order,exponent},thumb=false){
  const {p,exact,terms}=trackValues(order,exponent),h=thumb?167:238;
  const X=j=>41+j*23.8,Y=v=>h-44-(h-71)*v;
  const curveFor=a=>seq(15,j=>(j?'L':'M')+X(j)+','+Y(a[j])).join('');
  let art='';
  for(const y of [0,.5,1])art+=line(38,Y(y),385,Y(y),'#c6d3e5')+txt(30,Y(y)+4,y,'#485f80',13,'end');
  for(const j of [0,3,6,9,12,14])art+=txt(X(j),Y(0)+19,j,'#485f80',13);
  const harmonic=seq(15,j=>1/(j+1));
  art+=path(curveFor(harmonic),rose,2.5)+path(curveFor(terms),blue,2);
  terms.forEach((v,i)=>{art+=dot(X(i),Y(v),4.4,blue)});
  art+=txt(105,15,'Harmonic','#aa2751',14,'start')+txt(225,15,'Test terms',blue,14,'start')+txt(205,h-4,'Index j','#485f80',13);
  const desc=`The first fifteen test terms have exponent ${exact}. At j = 14 the term is ${terms[14].toPrecision(3)} against 1/15 for the harmonic series.`;
  return [svg(art,desc,h),`αk = ${exact}  ·  ${p<=60?'Diverges':'Converges'}`,
    `${p===60?'The curves coincide. At equality the harmonic sum diverges.':p<60?'Each term after the first exceeds the corresponding harmonic term. The sum diverges.':'A power greater than one gives a convergent series by the integral test. The red curve is a visual reference.'} The tracking criterion uses the whole infinite series. With ${order} copies the critical exponent α is 1/${order}.`];
}

// Two diagonal coordinates form a Euclidean plane for the Frobenius norm.
export function penaltyExample({size,angle,weight}){
  const theta=angle*Math.PI/180,x=size*Math.cos(theta),y=size*Math.sin(theta);
  const signal=weight,full=weight*((1+x)**2+y*y);
  return {x,y,signal,full,difference:full-signal,cross:2*x};
}
function penaltyPaint(options,thumb=false){
  const {size,angle,weight}=options,{x,y,signal,full,difference,cross}=penaltyExample(options);
  const h=thumb?164:244,scale=thumb?61:75,cy=thumb?125:157,cx=200;
  const X=v=>round(cx+v*scale,3),Y=v=>round(cy-v*scale,3),x0=X(-1);
  let art='';
  for(let i=0;i<=4;i++)art+=line(X(-2),Y(i*.5),X(2),Y(i*.5),'#d2dceb',.8);
  for(let i=-4;i<=4;i++)art+=line(X(i*.5),Y(0),X(i*.5),Y(2),'#d2dceb',.8);
  art+=path(`M ${X(-2)} ${cy} A ${scale} ${scale} 0 0 1 ${cx} ${cy}`,'#7c98ab',1.4,'#d8e8f0');
  // |W| < |S| on the inside of the semicircle. Keep S legible for collinear vectors.
  const offset=y<.08?6:0,wx=X(x),wy=Y(y);
  art+=line(x0,cy,cx,cy,blue,4)+line(x0,cy-offset,wx,wy-offset,teal,3);
  art+=line(cx,cy+offset,wx,wy+offset,rose,3,'5 3')+dot(x0,cy,4.4,'#48556c')+dot(cx,cy,5.3,blue)+dot(wx,wy,6,teal);
  art+=txt(x0,cy+20,'Origin','#415371',13)+txt(cx,cy+20,'S',blue,14)+txt(X(1.53),cy+20,'S + R = W',teal,14);
  if(!thumb){
    const bar=(top,title,val,c)=>txt(10,top+4,title,c,14,'start')+line(104,top,321,top,'#dbe4f0',8)+
        line(104,top,104+217*val/Math.max(1,full,signal),top,c,8)+txt(391,top+4,fmt(val,3),c,14,'end');
    art+=bar(202,'Before',full,'#007568')+bar(228,'After',signal,blue);
  }
  const diff=Math.abs(difference)<1e-10?0:difference;
  const label=`The signal ends at (1, 0). The residual points to (${fmt(1+x,3)}, ${fmt(y,3)}). The penalty changes from ${fmt(full,3)} to ${fmt(signal,3)}.`;
  const change=diff===0?'Penalty unchanged':`Penalty ${diff>0?'falls':'rises'} by ${fmt(Math.abs(diff),4)}`;
  const detail=weight===0?'With μ = 0 the penalty vanishes for every matrix.':size===0?'With zero residual, S and W coincide.':angle===90?'At a right angle the cross term vanishes. Removing R saves μ times its squared length.':diff<0?'The green point lies inside the shaded half disk. The residual partly cancels the signal. Removing it increases the penalty.':diff===0?'The green point lies on the arc. S and W have equal length.':'The green point lies outside the shaded half disk. Removing R shortens the vector.';
  return [svg(art,label,h),change,`${detail} Blue is S = diag(1, 0). Add the dashed red residual R to reach W in green. The saving is μ(‖R‖² + 2⟨S,R⟩) = ${weight} × (${fmt(size*size,4)} ${cross < -1e-10?'−':'+'} ${fmt(Math.abs(cross),4)}). This measures the penalty alone.`];
}
function entropyTerms(t){
  const c=2-1/Math.LN2;
  return [2-c+2*(t-1-Math.log(t))/Math.LN2,2-c/2+2*t/Math.LN2];
}
function entropy(t,thumb=false){
  const height=thumb?176:246, top=thumb?15:33, bottom=height-(thumb?28:42);
  const x=v=>40+340*(v-.15)/.6, y=v=>bottom-(bottom-top)*(v-1.4)/3.3;
  const [a,b]=entropyTerms(t);
  const grid=[2,3,4].map(v=>line(40,y(v),380,y(v),'#d5dfeb')+txt(25,y(v)+5,v)).join('');
  const curves=[teal,purple].map((color,i)=>path(seq(91,j=>{
    const u=.15+j*.6/90;
    return (j?'L':'M')+round(x(u))+','+round(y(entropyTerms(u)[i]));
  }).join(' '),color,3)).join('');
  const marker=line(x(t),top,x(t),bottom,'#304462',1.5,'4 3')+dot(x(t),y(a),5,teal)+dot(x(t),y(b),5,purple);
  const ticks=[.15,.35,.55,.75].map(v=>txt(x(v),bottom+19,v)).join('');
  const labels=thumb?'':txt(44,18,'Level 1','#00675c',14,'start')+txt(376,18,'Level 2','#6535b4',14,'end')+txt(206,height-2,'Multiplier t','#304462',13);
  return svg(grid+curves+marker+ticks+labels,'At t = '+round(t,4)+', level 1 gives '+round(a,5)+' and level 2 gives '+round(b,5)+'. The larger sets the bound.',height);
}
// A position is a class of r distinct copies. Offset zero selects another copy.
export function ringMeans({positions:m,copies:r,offset:j}){
  if(![m,r,j].every(Number.isInteger)||m<5||r<2||j<0||j>Math.floor(m/2))throw RangeError('Choose an existing group and a distinct target');
  const hit=j===0?m*r:j*(m-j)+(r-1)*m;
  const average=(m*m-1)/6+(r-1)*m;
  const worst=Math.floor(m*m/4)+(r-1)*m;
  return {hit,average,worst,ratio:worst/average,relaxation:1/(1-Math.cos(2*Math.PI/m))};
}
function ringLab(state,thumb=false){
  const {positions:m,copies:r,offset:j}=state;
  const {hit,average,worst,ratio,relaxation}=ringMeans(state);
  const height=thumb?176:282,cy=thumb?88:124,R=thumb?62:90,space=thumb?10:14;
  const group=seq(m,i=>seq(r,k=>{
    const rad=R+(k-(r-1)/2)*space,ang=i*Math.PI*2/m;
    return [round(200+rad*Math.sin(ang)),round(cy-rad*Math.cos(ang))];
  }));
  let art='';
  const start=group[0][r-1],target=group[j][0];
  for(const [i,a] of group.entries()){
    for(const u of a)for(const v of group[(i+1)%m]){
      const route=u===start||v===start;
      art+=line(...u,...v,route?'#597ada':'#c1cce5',route?1.9:1.18);
    }
  }
  const marker=(x,y,b)=>`<rect x="${x-b}" y="${y-b}" width="${b*2}" height="${b*2}" fill="#ab3919" stroke="#fff" stroke-width="1.7" rx="1.6"/>`;
  const size=thumb?4.5:6.3;
  for(const pt of group.flat()){
    if(pt===start||pt===target)continue;
    art+=dot(...pt,size*.72,'#4c6485');
  }
  art+=dot(...start,size,blue)+marker(...target,size*.91);
  art+=txt(200,cy+(thumb?5:-2),m+' × '+r,'#1a335c',thumb?16:19);
  if(!thumb){
    art+=txt(200,cy+17,'vertices','#4c6485',14);
    art+=dot(57,258,7,blue)+txt(71,263,'Start',blue,15,'start');
    art+=marker(145,258,6)+txt(158,263,'Target','#ab3919',15,'start');
    art+=txt(302,263,'Offset '+j,'#4c6485',15);
  }
  const where=j===0?'a different copy at the starting position':j+' position'+(j===1?'':'s')+' away';
  const label=`A cycle of ${m} groups, each with ${r} vertices and all possible edges to the two neighboring groups. The target is ${where}.`;
  const calc=j===0?`The first return takes ${m} steps on average. It takes ${r} visits on average to select the target copy.`:`Reaching the group takes ${j} × (${m} − ${j}) = ${j*(m-j)} steps on average. Choosing the right copy adds ${(r-1)*m} more on average.`;
  return [svg(art,label,height),hit+' steps on average',`${calc} The worst mean one-way time is ${worst}. The mean over all pairs, including equal pairs, is ${fmt(average,3)}. Their ratio is ${fmt(ratio,3)}. Relaxation time is ${fmt(relaxation,3)}.`];
}
function capLab({offset:t,coefficient:a},thumb=false){
  const r=thumb?70:84,cx=thumb?116:106,cy=thumb?90:119;
  const rho=Math.sqrt(1-t*t),h=a*(1-t),jump=a*rho;
  const x=round(r*rho),y=round(cy-r*t),fmt=v=>String(round(v,3));
  const rim=`M${cx-x} ${y} A${r} ${r} 0 0 1 ${cx+x} ${y}Z`;
  let body=dot(cx,cy,r,'#edf3ff')+path(rim,blue,1.4,'#acc9ff')
    +line(cx,cy,cx,cy-r,'#60718f',1.25,'3 3')+line(cx,cy,cx+x,y,'#5875ab',1.6)
    +line(cx-x,y,cx+x,y,blue,2.7)+dot(cx,cy,4,'#324b6b')+dot(cx+x,y,4.2,teal);
  const px=218,w=153;
  if(!thumb){
    body+=txt(cx,23,'Sphere cross section','#243f65',14)+txt(cx,226,'t = '+t,'#243f65',15);
    body+=txt(px,23,'As a fraction of α','#243f65',14,'start');
  }
  for(const [i,[text,value,c]] of [['Peak',h,blue],['Jump',jump,'#007267']].entries()){
    const b=(thumb?58:86)+i*(thumb?68:78);
    body+=txt(px,b-16,text,c,15,'start')+txt(px+w,b-16,fmt(value),c,15,'end')
      +line(px,b,px+w,b,'#dde7f5',9)+line(px,b,px+w*value/a,b,c,9);
  }
  if(!thumb)body+=txt(px,226,'α = '+a,'#243f65',15,'start');
  const label='The plane at distance '+t+' cuts a cap of radius '+fmt(rho)+'. Peak '+fmt(h)+', tangential jump '+fmt(jump)+'.';
  const note=t===0?'A plane through the center gives the largest possible cap in this example. Both quantities equal the coefficient.':t>=.94?'Near the pole the peak falls faster than the jump. The blue patch can be thinner than one pixel.':'Raise the cut toward the top. The peak shrinks in proportion to the cap height, and the jump in proportion to its radius.';
  return [svg(body,label,thumb?182:250),'Peak '+fmt(h)+' · Jump '+fmt(jump),note+' Peak = α(1 − t). Jump = α√(1 − t²).'];
}
function colourCount({d},thumb=false){
  const q=2**d,vertices=6*d,bound=5*d+Math.log2(68),top=6*12;
  const big=x=>{if(d<=4)return Math.round(2**x).toLocaleString('en');const [m,e]=(2**x).toExponential(1).split('e+');return 'about '+m+' × 10'+[...e].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');};
  const wins=bound<vertices,w=300;
  let art='';
  [['Vertices q⁶',vertices,blue],['Colour bound 68q⁵',bound,wins?teal:rose]].forEach(([name,value,c],i)=>{
    const y=(thumb?64:78)+i*(thumb?62:82);
    art+=txt(50,y-20,name,c,15,'start')+line(50,y,350,y,'#dde7f5',14)+line(50,y,50+w*value/top,y,c,14);
  });
  if(!thumb)art+=txt(200,232,'Bar length is proportional to the number of binary digits.','#243f65',12);
  const label='With q = '+q+' there are 2 to the power '+vertices+' vertices and the colour bound is '+(wins?'smaller':'larger')+'.';
  return [svg(art,label,thumb?182:250),'q = '+q+' · '+big(vertices)+' vertices',
    'The construction uses at most 68q⁵ colours, here '+big(bound)+'. '+(wins?'That is fewer than the number of vertices.':'That is more than the number of vertices, so this size saves nothing. The first q that does is 128.')];
}
function fiveStep({k},thumb=false){
  const th=2*Math.PI/5,r=thumb?58:74,cy=thumb?92:122,next=(k+1)%5;
  const at=(half,i)=>{
    const a=half?th-2*i*th:i*th-th/2;
    return [round(105+190*half+r*Math.cos(a),2),round(cy-r*Math.sin(a),2)];
  };
  let art='';
  for(const half of [0,1]){
    for(const i of [0,1,2,3,4])art+=line(...at(half,i),...at(half,(i+1)%5),'#a9bfd8',1.4);
    art+=line(...at(half,k),...at(half,next),rose,3.4);
    for(const i of [0,1,2,3,4])art+=dot(...at(half,i),5,i===k?rose:i===next?purple:blue);
    if(!thumb){
      art+=txt(105+190*half,26,half?'w plane':'z plane','#243f65',15);
      for(const i of [0,1,2,3,4]){const [x,y]=at(half,i);art+=txt(105+190*half+1.22*(x-105-190*half),cy+1.22*(y-cy)+5,String(i),'#243f65',13);}
    }
  }
  const label='The orbit goes from point '+k+' to point '+next+' in both planes.';
  return [svg(art,label,thumb?182:250),'Z'+k+' → Z'+next,
    'In the z plane each step turns by 72°, and in the w plane by 144° the other way. The red point is the start of the step and the purple point its end. F has the same positive value at all five points, so none lies on the table.'];
}
function fiveStages({s},thumb=false){
  const cx=200,cy=thumb?92:127,r=thumb?66:88;
  const at=(p,rad=r)=>{const a=p/100*2*Math.PI;return [round(cx+rad*Math.sin(a),2),round(cy-rad*Math.cos(a),2)];};
  const arc=([a,b],rad=r)=>'M'+at(a,rad)+'A'+rad+' '+rad+' 0 '+(b-a>50?1:0)+' 1 '+at(b,rad);
  const stages=[
    [[-20,20],[-10,10],0,20,'From 0 the walk covers [−10ℓ, 10ℓ] many times, returns to 0 and leaves at 20ℓ.'],
    [[5,49],[10,45],20,45,'From 20ℓ it covers [10ℓ, 45ℓ] many times and then reaches 45ℓ.'],
    [[40,56],null,45,56,'From 45ℓ it goes on to 56ℓ, with few enough visits to the midpoint 50ℓ that it can be left unfilled.'],
    [[51,95],[55,90],56,60,'From 56ℓ it covers [55ℓ, 90ℓ] many times and then reaches 60ℓ.'],
    [[35,70],[45,55],60,null,'From 60ℓ it covers the arc [45ℓ, 55ℓ] many times.']
  ];
  const [inside,covered,from,to,text]=stages[s-1];
  let art=path(arc([0,50])+arc([50,100]),'#c4d3e6',2)+path(arc(inside),'#f1dbe4',18);
  for(const [,c] of stages.slice(0,s-1))if(c)art+=path(arc(c),'#a9d8cf',7);
  if(covered)art+=path(arc(covered),teal,8);
  art+=path(arc([45,55],r+15),'#243f65',3)+dot(...at(from),6,'#243f65');
  if(to!==null)art+=dot(...at(to),6,rose);
  if(!thumb)art+=txt(cx,cy+6,'Stage '+s+' of 5','#243f65',18)+txt(cx,21,'0','#243f65',13)+txt(cx,246,'50ℓ','#243f65',13);
  const label='Stage '+s+'. '+text;
  return [svg(art,label,thumb?182:250),'Stage '+s+' of 5',text+' The pale band is the arc the walk stays inside until the stage ends. Positions are on a cycle of length 100ℓ. The dark outer arc is [45ℓ, 55ℓ].'];
}
function sandpileIdentity(n){
  const stab=h=>{const v=new Int32Array(n*n);for(let again=true;again;){again=false;for(let k=0;k<n*n;k++){const t=h[k]>>2;if(t<=0)continue;again=true;v[k]+=t;h[k]-=4*t;if(k>=n)h[k-n]+=t;if(k<n*n-n)h[k+n]+=t;if(k%n>0)h[k-1]+=t;if(k%n<n-1)h[k+1]+=t;}}return v;};
  const a=new Int32Array(n*n).fill(6);stab(a);const e=a.map(x=>6-x);stab(e);return e;
}
function sandpileLab({c},thumb=false){
  const colours=['#1d2b3a','#d9772e','#efe6cf','#12796a'];
  const side=thumb?150:184,y0=thumb?16:20;
  let art='';
  const counts=[];
  for(const [half,n] of [[0,2*c],[1,2*c+1]]){
    const e=sandpileIdentity(n),s=side/n,x0=(thumb?40:8)+half*(thumb?170:200);
    for(let k=0;k<n*n;k++)art+=`<rect x="${round(x0+(k%n)*s,2)}" y="${round(y0+Math.floor(k/n)*s,2)}" width="${round(s+.3,2)}" height="${round(s+.3,2)}" fill="${colours[e[k]]}"/>`;
    if(!thumb)art+=txt(x0+side/2,y0+side+22,'side '+n,'#243f65',14);
    counts.push([0,1,2,3].map(j=>e.filter(h=>h===j).length).join(', '));
  }
  const label='The sandpile identity on squares of side '+2*c+' and '+(2*c+1)+'.';
  return [svg(art,label,thumb?182:240),'Sides '+2*c+' and '+(2*c+1),
    'Both squares are computed by toppling. Sites with 0, 1, 2, 3 grains: '+counts[0]+' for side '+2*c+', and '+counts[1]+' for side '+(2*c+1)+'. The right square is the left one with a cross inserted.'];
}
function rauzyLab({k,seed},thumb=false){
  let lambda=1.8;for(let i=0;i<30;i++)lambda-=(lambda**3-lambda**2-lambda-1)/(3*lambda**2-2*lambda-1);
  const ax=(1-lambda)/2,ay=Math.sqrt(1/lambda-ax*ax);
  let state=seed>>>0;
  const coin=()=>{state=(state+0x6D2B79F5)>>>0;let t=Math.imul(state^(state>>>15),state|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)<2147483648;};
  const letters=thumb?1400:k*100;
  let word=[0];
  while(word.length<letters){const next=[];for(const a of word){if(a===0)next.push(0,1);else if(a===2)next.push(0);else if(coin())next.push(0,2);else next.push(2,0);}word=next;}
  const colours=['#006e61','#d9772e','#4b63b8'],s=thumb?58:74,h=thumb?182:245;
  const count=[0,0,0];let art='';
  for(let n=0;n<letters;n++){
    const re=count[0]+(ax-1)*count[1]+ax*lambda*count[2],im=ay*count[1]-ay*lambda*count[2];
    art+=`<rect x="${round((re+2.3)*s+(thumb?45:30),1)}" y="${round((2.05-im)*s+(thumb?0:4),1)}" width="1.8" height="1.8" fill="${colours[word[n]]}"/>`;
    count[word[n]]++;
  }
  const label='Projected letter counts of one random word, coloured by the next letter.';
  return [svg(art,label,h),letters.toLocaleString('en')+' letters, seed '+seed,
    'One word, with each 2 rewritten as 13 or 31 by a seeded coin. A point is the projected letter counts of a prefix, coloured by the letter that follows.'];
}
function passageLab({q,seed},thumb=false){
  const n=thumb?5:6,N=1<<n,p=q/100;
  let state=seed>>>0;
  const rand=()=>{state=(state+0x6D2B79F5)>>>0;let t=Math.imul(state^(state>>>15),state|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  let board=[1];
  for(let k=1;k<=n;k++){const M=1<<k,next=[];for(let i=0;i<M;i++)for(let j=0;j<M;j++){const u=rand();next.push(board[(i>>1)*(M>>1)+(j>>1)]&&u<p?1:0);}board=next;}
  const best=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k=i*N+j;best[k]=board[k]+Math.max(i?best[k-N]:0,j?best[k-1]:0);}
  const L=best[N*N-1],c=thumb?5:3.4,x0=thumb?120:91,y0=thumb?11:6,h=thumb?182:230;
  let art='<rect x="'+x0+'" y="'+y0+'" width="'+round(N*c,1)+'" height="'+round(N*c,1)+'" fill="#f3f1ea"/>';
  const cell=(i,j,w,colour)=>'<rect x="'+round(x0+j*c,2)+'" y="'+round(y0+(N-1-i)*c,2)+'" width="'+round(w*c+0.3,2)+'" height="'+round(c+0.3,2)+'" fill="'+colour+'"/>';
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(board[i*N+j]){let e=j;while(e+1<N&&board[i*N+e+1])e++;art+=cell(i,j,e-j+1,'#1f6f63');j=e;}
  if(L>0){let i=N-1,j=N-1;for(;;){art+=cell(i,j,1,board[i*N+j]?'#e8641e':'#f4c6a5');if(!i&&!j)break;if(!i)j--;else if(!j)i--;else if(best[(i-1)*N+j]>=best[i*N+j-1])i--;else j--;}}
  const label='A percolation sample and a directed path with the most retained sites.';
  return [svg(art,label,h),'L = '+L+' at level '+n+', seed '+seed,
    'Each square is kept with probability '+p.toFixed(2)+' at every one of '+n+' levels. The orange path goes up or right and meets the most retained sites.'];
}
function barbellLab({a},thumb=false){
  const n=30,h=thumb?182:250,cy=thumb?36:46,R=thumb?28:36;
  const kemeny=a=>{
    const l=n-2*a+1,g=[[a-1,a-1,2/a,0],[a-1,a-1,2/a,l]];
    for(let i=0;i<=l;i++)g.push([1,i===0||i===l?a:2,0,i]);
    let sum=0;
    for(let i=0;i<g.length;i++){const [c,d,r,x]=g[i];sum+=c*(c-1)/2*d*d*(2/a);for(let j=i+1;j<g.length;j++){const [cc,dd,rr,y]=g[j];sum+=c*cc*d*dd*(r+rr+Math.abs(x-y));}}
    return sum/(2*(a*(a-1)+l));
  };
  const l=n-2*a+1;
  let art='';
  for(const [cx,turn,colour] of [[70,0,'#1f6f63'],[330,Math.PI,'#99421e']]){
    const p=Array.from({length:a},(_,i)=>[cx+R*Math.cos(turn+2*Math.PI*i/a),cy+R*Math.sin(turn+2*Math.PI*i/a)]);
    for(let i=0;i<a;i++)for(let j=0;j<i;j++)art+=line(round(p[i][0],1),round(p[i][1],1),round(p[j][0],1),round(p[j][1],1),'#b9c9c4',.6);
    for(const q of p)art+='<circle cx="'+round(q[0],1)+'" cy="'+round(q[1],1)+'" r="2.6" fill="'+colour+'"/>';
  }
  const from=70+R,to=330-R;
  art+=line(from,cy,to,cy,'#99421e',1.6);
  for(let i=1;i<l;i++)art+='<circle cx="'+round(from+(to-from)*i/l,1)+'" cy="'+cy+'" r="2.2" fill="#162f31"/>';
  const base=h-(thumb?10:30),top=thumb?78:100,X=b=>50+(b-2)/13*300,Y=v=>base-v/.024*(base-top);
  art+=line(50,base,350,base,'#162f31',1)+line(50,round(Y(1/54),1),350,round(Y(1/54),1),'#99421e',1,'5 4');
  const points=Array.from({length:14},(_,i)=>[X(i+2),Y(kemeny(i+2)/27000)]);
  art+=path(points.map((q,i)=>(i?'L':'M')+round(q[0],1)+' '+round(q[1],1)).join(''),'#1f6f63',2.5);
  art+=dot(round(X(a),1),round(Y(kemeny(a)/27000),1),5,'#e8641e')+txt(354,round(Y(1/54)+4,1),'1/54','#99421e',11,'start');
  if(!thumb)art+=txt(50,h-12,'clique 2','#59625e',11,'start')+txt(350,h-12,'clique 15','#59625e',11,'end');
  return [svg(art,'A barbell graph on 30 vertices and its Kemeny constant for every clique size.',h),'Kemeny constant '+kemeny(a).toFixed(1),
    'Two cliques of '+a+' vertices and a path of '+l+' edges. The curve is Kemeny\'s constant divided by 27000, computed exactly for each clique size.'];
}
export function figure(k){
  if(k==='barbell')return barbellLab({a:10},true)[0];
  if(k==='passage')return passageLab({q:75,seed:1},true)[0];
  if(k==='rauzy')return rauzyLab({k:14,seed:1},true)[0];
  if(k==='sandpile')return sandpileLab({c:8},true)[0];
  if(k==='colours')return colourCount({d:7},true)[0];
  if(k==='fivecycle')return fiveStep({k:0},true)[0];
  if(k==='lastvertex')return fiveStages({s:3},true)[0];
  if(k==='capjump')return capLab({offset:.6,coefficient:5},true)[0];
  if(k==='ringwalk')return ringLab({positions:8,copies:3,offset:3},true)[0];
  if(k==='entropy')return entropy(.334,true);
  if(k==='penalty')return penaltyPaint({size:1.45,angle:54,weight:.25},true)[0];
  if(k==='mixture')return mixturePaint({first:85,second:20,noise:30},true)[0];
  if(k==='words')return wordPaint({length:4,gap:7,start:14},true)[0];
  if(k==='tuple')return tuplePaint({outer:96,middle:46,cut:35},true)[0];
  if(k==='digits')return digitsPaint({base:90},true)[0];
  if(k==='tracking')return trackPaint({order:2,exponent:12},true)[0];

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
  barbell:{title:'Kemeny constant of a barbell',controls:[['a','Clique size on 30 vertices',2,15,1,10]],paint:barbellLab},
  passage:{title:'Best directed path in a random fractal',controls:[['q','Retention, in percent',40,100,5,75],['seed','Seed of the sample',1,12,1,1]],paint:passageLab},
  rauzy:{title:'Points of a random Rauzy fractal',controls:[['k','Letters, in hundreds',2,60,2,30],['seed','Seed of the coin',1,12,1,1]],paint:rauzyLab},
  sandpile:{title:'Insert a cross into the identity',controls:[['c','Half side c',1,10,1,5]],paint:sandpileLab},
  lastvertex:{title:'Step through the walk',controls:[['s','Stage',1,5,1,1]],paint:fiveStages},
  fivecycle:{title:'Follow the five steps',controls:[['k','Step from point k',0,4,1,0]],paint:fiveStep},
  colours:{title:'When are the colours fewer than the vertices?',controls:[['d','Exponent d, with q = 2 to the power d',1,12,1,3]],paint:colourCount},
  capjump:{title:'Measure a single crease',controls:[['offset','Distance from the center · t',0,.99,.01,.6],['coefficient','Hinge coefficient · α',1,50,1,5]],paint:capLab},
  ringwalk:{title:'Find one particular copy',controls:[['positions','Positions around the ring',5,16,1,8],['copies','Copies at each position',2,4,1,2],['offset','Target offset · 0 selects a twin',0,8,1,4]],limits:f=>{const far=Math.floor(Number(f.positions.value)/2);f.offset.max=String(far);if(Number(f.offset.value)>far)f.offset.value=String(far);},paint:ringLab},
  entropy:{title:'Find the best degree-two estimate',controls:[['t','Multiplier t',.15,.75,.0001,.22]],paint:({t})=>{
    const [a,b]=entropyTerms(t);
    const suggestion=Math.abs(a-b)<.0004?'You are close to the intersection at t ≈ 0.334014. Its common value is about 2.685107.':a>b?'Level 1 is larger. Increase t to lower it.':'Level 2 is larger. Decrease t to lower it.';
    return [entropy(t),'Current bound ≈ '+Math.max(a,b).toFixed(5),'Level 1 gives '+a.toFixed(5)+'. Level 2 gives '+b.toFixed(5)+'. '+suggestion];
  }},
  penalty:{title:'What does the penalty save?',controls:[['size','Length of R',0,2,.05,1],['angle','Angle to S (°)',0,180,1,90],['weight','Penalty weight μ',0,1,.05,.25]],paint:penaltyPaint},
  mixture:{title:'Can you recover the label?',controls:[['first','First chance of A (%)',0,100,1,75],['second','Second chance of A (%)',0,100,1,25],['noise','Label flip rate (%)',0,50,1,0]],paint:mixturePaint},
  words:{title:'Read a sixteen-symbol loop',controls:[['length','Window length',1,6,1,4],['gap','Distance',1,32,1,7],['start','Starting position',0,15,1,14]],paint:wordPaint},
  tuple:{title:'Check all three distances',controls:[['outer','Span AC (%)',5,100,1,90],['middle','B along AC (%)',5,95,1,10],['cut','Comparison scale (%)',1,100,1,25]],paint:tuplePaint},
  digits:{title:'Three ways to coordinate the rows',controls:[['base','Base b',80,180,1,90,baseLabel]],paint:digitsPaint},
  tracking:{title:'Compare with the harmonic series',controls:[['order','Number of copies',2,6,1,2],['exponent','Decay exponent α',1,60,1,30,alphaLabel]],paint:trackPaint},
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
  barbell:[['Short cliques',[3]],['Best shape',[10]],['Short path',[15]]],
  passage:[['Sparse',[55,1]],['Dense',[90,1]],['Another sample',[75,2]]],
  rauzy:[['Short word',[6,1]],['Longer word',[60,1]],['Another toss',[60,2]]],
  sandpile:[['Smallest',[1]],['Sides 8 and 9',[4]],['Sides 18 and 19',[9]]],
  lastvertex:[['First sweep',[1]],['Cross the arc',[3]],['Cover the arc',[5]]],
  fivecycle:[['First step',[0]],['Third step',[2]],['Closing step',[4]]],
  colours:[['Sixty-four vertices',[1]],['Just short',[6]],['Fewer colours than vertices',[7]]],
  capjump:[['Equator',[0,5]],['Small cap',[.96,25]],['Near the pole',[.99,50]]],
  ringwalk:[['Neighbor',[8,2,1]],['Same position',[8,2,0]],['Across the ring',[12,3,6]]],
  entropy:[["Level 1 dominates",[.22]],["Near the crossing",[.334]],["Level 2 dominates",[.6]]],
  penalty:[['Right angle',[1,90,.25]],['Cancellation',[1,150,.25]],['No penalty',[1.5,60,0]]],
  mixture:[["Exact labels",[75,25,0]],["One flip in four",[75,25,25]],["Pure noise",[75,25,50]]],
  words:[["Short windows",[2,1,0]],["Four symbols",[4,7,14]],["Whole lap",[4,16,3]]],
  tuple:[["All close",[18,50,25]],["One close pair",[90,10,25]],["Separated",[90,50,25]]],
  digits:[["Lower endpoint",[80]],["Cantor law",[90]],["Base four",[120]]],
  tracking:[["Pairs",[2,30]],["Triples",[3,30]],["Triple threshold",[3,20]]],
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
      const formatter=m.controls.find(t=>t[0]===key)[6];
      const caption=formatter?formatter(vals[key]):String(vals[key]);
      $('#value-'+key,el).textContent=caption;
      if(formatter)input.setAttribute('aria-valuetext',caption);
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
