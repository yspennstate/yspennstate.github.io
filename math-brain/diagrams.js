import { esc } from './core.js';

// All drawing inputs are local to the example. Coordinates share a 360 by 216 view box.
const ink='#182b49',faint='#c8d4e6',mid='#547199',blue='#244fc3',teal='#007260',rust='#ae401f',white='#fff';
const fmt=v=>Number(v.toFixed(2));
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const seg=(x,y,u,v,color=faint,thick=2,dash='')=>`<line x1="${fmt(x)}" y1="${fmt(y)}" x2="${fmt(u)}" y2="${fmt(v)}" stroke="${color}" stroke-width="${thick}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const circle=(x,y,r,fill=white,stroke=blue,thick=2.6)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${thick}"/>`;
const rect=(x,y,w,h,fill,stroke='none',rx=4)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const txt=(x,y,t,size=15,col=ink,weight=550,anchor='middle')=>`<text x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}" fill="${col}" font-size="${size}" font-weight="${weight}">${esc(t)}</text>`;
const curve=(d,c=blue,w=2.5,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
const ringAt=(i,n,r=70,x=180,y=108)=>[x+r*Math.sin(i*2*Math.PI/n),y-r*Math.cos(i*2*Math.PI/n)];
const line=(a,b,color=blue,w=2)=>seg(...a,...b,color,w);
const frame=(code,alt,kind)=>`<svg viewBox="0 0 360 216" xmlns="http://www.w3.org/2000/svg" class="example-plot" role="img" aria-label="${esc(alt)}" data-kind="${esc(kind)}" stroke-linecap="round" stroke-linejoin="round"><title>${esc(alt)}</title>${code}</svg>`;

function layers(counts,names) {
 const points=counts.map((n,i)=>Array.from({length:n},(_,j)=>[55+i*250/(counts.length-1),95+(j-(n-1)/2)*Math.min(40,142/(n-1||1))]));
 const links=points.slice(1).map((column,i)=>points[i].map(a=>column.map(b=>line(a,b,faint,1.8)).join('')).join('')).join('');
 return links+points.map((column,i)=>column.map(([x,y])=>circle(x,y,10,i===1?blue:white,i===2?teal:blue,3)).join('')+txt(column[0][0],195,names[i]+' '+counts[i],15)).join('');
}
function split(points,slope){
 const pos=([x,y])=>[180+42*x,103-32*y],dx=2.75*42*slope;
 return seg(22,103,338,103)+seg(180,15,180,191,mid,2,'4 6')+
 seg(180+dx,15,180-dx,191,blue,3)+
 points.map(([x,y])=>x>0?circle(...pos([x,y]),7,blue,blue):circle(...pos([x,y]),7,white,rust)).join('')+
 txt(85,202,'Inactive',15,rust)+txt(270,202,'Active',15,blue);
}
function matrices(pair,names){
 return pair.map((rows,i)=>{
  const x=95+i*170,y=96,w=rows[0].length,h=rows.length,d=Math.min(49,110/w,134/h);
  let body=rows.map((a,j)=>a.map((value,k)=>{
    const cx=x+(k-(w-1)/2)*d,cy=y+(j-(h-1)/2)*d;
    const colour=value>0?blue:value<0?rust:mid;
    return rect(cx-d*.45,cy-d*.45,d*.9,d*.9,value>0?'#dfe9ff':value<0?'#ffe9de':'#fff')+txt(cx,cy+6,value,Math.min(18,.77*d/(.58*String(value).length)),colour,630);
  }).join('')).join('');
  for(const sign of [-1,1]){
   const X=x+sign*(w*d/2+6),Y=y-h*d/2-3;
   body+=curve(`M${X-sign*8} ${Y}H${X}V${2*y-Y}H${X-sign*8}`,ink,2.3);
  }
  return body+txt(x,193,names[i],15);
 }).join('');
}
function bars(items,cap){
 const step=Math.min(53,164/items.length),shift=items.some(t=>t[1]<0),zero=shift?154:108;
 const width=Math.min(137,291-zero),maximum=Number(cap)||Math.max(...items.map(t=>Math.abs(t[1])))||1;
 let out=seg(zero,18,zero,198,mid,1.5);
 for(const [i,[label,val,shown]] of items.entries()){
  const y=108+(i-(items.length-1)/2)*step,w=val*width/maximum,h=Math.min(24,.58*step);
  const c=val>=0?blue:rust;
  out+=txt(12,y+5,label,14,ink,560,'start')+seg(zero,y,zero+width,y,faint,1.25);
  if(val!==0)out+=rect(Math.min(zero,zero+w),y-h/2,Math.abs(w),h,c,'none',3);
  else out+=circle(zero,y,3,mid,mid);
  out+=txt(345,y+5,shown,15,c,660,'end');
 }
 return out;
}
function signs(row){
 const n=row.length,s=220/n;
 return [1,-1].map((r,j)=>txt(32,74+76*j,j===0?'x':'−x',20,ink)+row.map((val,i)=>{
  const x=81+s*i,y=68+76*j,v=r*val,c=v>0?teal:rust;
  return circle(x,y,17,v>0?'#e1f5ee':'#ffebe1',c,2)+txt(x,y+6,v>0?'+':'−',21,c,660);
 }).join('')).join('')+txt(180,198,'The same pair products',15,mid);
}
function intervals(rows,labels){
 const start=119,len=198;
 let out=labels.map((t,i)=>txt(start+len*i/(labels.length-1),191,t,14,mid)+seg(start+len*i/(labels.length-1),26,start+len*i/(labels.length-1),171,faint,1.4,'3 6')).join('');
 for(const [i,[name,a,b,closed]] of rows.entries()){
  const y=60+74*i,c=i?teal:blue;
  out+=txt(10,y+5,name,14,ink,560,'start')+seg(start,y,start+len,y,faint,2)+seg(start+a*len,y,start+b*len,y,c,6)+circle(start+a*len,y,6,white,c)+circle(start+b*len,y,6,closed?c:white,c);
 }
 return out;
}
function tokens(row){
 const s=302/(row.length-1||1);
 return txt(180,40,'Order of arrival',16,ink)+seg(29,100,331,100,mid,2.3)+row.map((v,i)=>{
  const first=row.indexOf(v)===i,x=29+i*s;
  const mark=first?rect(x-19,81,38,38,blue,'none',6):circle(x,100,18,white,teal,2.5);
  return mark+txt(x,106,v,18,first?white:teal,650)+txt(x,145,i+1,14,mid);
 }).join('')+txt(180,188,'Round',15,mid);
}
function tile(left,top){
 const s=60,x0=190-(top.length-1)*s/2,y0=125-(left.length-1)*s/2;
 return top.map((v,i)=>txt(x0+i*s,y0-48,'g = '+v,15,teal)).join('')+left.map((v,j)=>{
  const y=y0+j*s;
  return txt(x0-62,y+5,'f = '+v,15,blue)+top.map((w,i)=>rect(x0+i*s-28,y-28,56,56,i%2?'#e0f4ee':'#e6edff')+txt(x0+i*s,y+6,'('+v+', '+w+')',16)).join('');
 }).join('');
}
function binary(rows,fixed){
 const d=39,x0=180-(rows[0].length-1)*d/2;
 return rows.map((r,j)=>r.map((a,i)=>{
  const x=x0+d*i,y=62+j*d;
  return rect(x-17,y-17,34,34,i===fixed?blue:a?'#cfeee5':'#fff',i===fixed?blue:faint,5)+txt(x,y+6,a,17,i===fixed?white:ink);
 }).join('')).join('')+txt(x0+fixed*d,28,'Fixed',14,blue);
}
function phase(rings,shift){
 const cx=142,cy=108,r=77,f=i=>ringAt(i,rings,r,cx,cy),p=f(shift),q=f(0);
 return circle(cx,cy,r,'none',faint,2.2)+line([cx,cy],q,blue)+line([cx,cy],p,rust)+line(q,p,rust,3)+circle(cx,cy,3,ink,ink)+
 many(rings,i=>circle(...f(i),6,i===0?blue:white,blue))+circle(...p,6,rust,rust)+
 circle(245,85,5,blue,blue)+txt(258,90,'Shift',14,blue,550,'start')+circle(245,121,5,rust,rust)+txt(258,126,'Midpoint',14,rust,550,'start');
}

function signsCount(n,names){
 const pts=Array.from({length:2**n},(_,k)=>Array.from({length:n},(_,i)=>k>>i&1?1:-1));
 const w=n<=3?4:8,d=n<=3?22:10;
 const step=316/w;
 const body=pts.map((v,k)=>{
   const x=22+step*(k%w+.5),y=65+Math.floor(k/w)*64;
   return rect(x-step*.45,y-20,step*.9,40,'#edf4ff')+v.map((s,j)=>txt(x+(j-(n-1)/2)*d,y+6,s>0?'+':'−',n<=3?20:13,s>0?teal:rust,660)).join('');
 }).join('');
 return txt(180,24,names[0],15,ink)+body+txt(180,191,names[1],15,mid);
}
function scalarPlot(series,labels){
 const [ymin,ymax,fmtMin,fmtMax]=labels;
 const pts=series.map(([label,value],i)=>[64+264*i/(series.length-1),165-125*(value-ymin)/(ymax-ymin)]);
 const rule=[0,1].map((k)=>seg(52,165-125*k,333,165-125*k,faint,1.2,k?'4 6':'')+txt(44,170-125*k,k?fmtMax:fmtMin,13,mid,520,'end')).join('');
 const strokes=pts.slice(1).map((p,i)=>line(pts[i],p,blue,2.8)).join('');
 return rule+seg(52,40,52,165,mid,1.4)+strokes+pts.map(([x,y],i)=>circle(x,y,5.6,white,blue,2.8)+txt(x,191,series[i][0],14,ink)+txt(x,y-12,series[i][2]||'',14,teal,640)).join('');
}
function translateDots(points,shift){
 const pos=([x,y])=>[40+37*x,148-27*y];
 const centroid=points[0].map((_,d)=>points.reduce((s,p)=>s+p[d],0)/points.length);
 const plus=([x,y])=>[x+shift[0],y+shift[1]];
 let out=seg(20,148,335,148,faint,1.5)+seg(40,14,40,167,faint,1.5);
 for(const p of points)out+=line(pos(p),pos(plus(p)),mid,1.4);
 for(const [set,m,c] of [[points,centroid,blue],[points.map(plus),plus(centroid),teal]]){
   const [x,y]=pos(m);
   out+=set.map(p=>circle(...pos(p),7,white,c)).join('')+rect(x-6,y-6,12,12,c,c,1);
 }
 return out+txt(180,192,'Squares mark the two means',15,mid);
}
function numberAxis(marks,labels){
 const [lo,hi,start,end,top,bottom]=labels;
 const x=v=>38+284*(v-lo)/(hi-lo);
 return txt(180,31,top,15,teal)+seg(38,82,322,82,teal,6)+[lo,hi].map((a,i)=>circle(x(a),82,4.5,white,teal)+txt(x(a),60,i?end:start,14,mid)).join('')+
 marks.map(([v,label],i)=>{
   const y=[116,140,112,149,117][i],xx=x(v)+[0,-21,-18,0,18][i];
   return seg(x(v),82,xx,y-16,mid,1.4)+circle(x(v),82,3.6,white,blue,2.1)+txt(xx,y,label,13,ink,600);
 }).join('')+txt(180,184,bottom,15,blue);
}
function vectors(sets,names){
 return sets.map((values,i)=>{
   const x=80+200*i,y=107,h=64/Math.max(1,...sets.flat().map(Math.abs)),w=50/values.length;
   return txt(x,29,names[i],15,ink)+seg(x-60,y,x+60,y,mid,1.5)+values.map((v,j)=>{
     const X=x+(j-(values.length-1)/2)*w*2,c=v<0?rust:blue;
     const h0=v*h;
     return seg(X,y,X,y-h0,c,5)+circle(X,y-h0,5,white,c)+txt(X,197,v,15,c);
   }).join('');
 }).join('')+seg(161,107,198,107,mid,2)+curve('M192 101L199 107L192 113',mid,2);
}
function orders(data,names){
  const X=[43,160,276],Y=t=>103-125*t;
  const paths=data.map((row,i)=>{
    const c=i?teal:blue;
    return row.slice(1).map((t,j)=>seg(X[j],Y(row[j]),X[j+1],Y(t),c,3)).join('')
      +row.map((t,j)=>circle(X[j],Y(t),5,white,c,2.5)).join('')
      +txt(X[1],Y(row[1])+(i?23:-14),names[i],15,c,610)
      +txt(324,Y(row[2])+5,i?'¼':'0',18,c,640);
  }).join('');
  return seg(20,Y(0),300,Y(0),faint,1.5,'4 5')+paths+txt(41,84,'0',15)+txt(43,207,'start',14,mid)+txt(276,207,'finish',14,mid);
}
function squares(dim,radii){
  return dim.map((d,i)=>{
    const y=43+65*i,s=160/d;
    return txt(18,y+5,'d = '+d,14,ink,530,'start')+many(d,j=>rect(88+j*s,y-14,s-1.7,28,j%2?'#b8e2d9':'#dbe9ff',j%2?teal:blue,1.8))
      +txt(341,y+5,'r = '+radii[i],15,ink,590,'end');
  }).join('');
}
function ratioPlot(points,extent){
 const [lo,hi,ceiling]=extent,X=x=>43+285*(x-lo)/(hi-lo),Y=y=>164-125*y/ceiling;
 return seg(36,164,338,164,mid,1.3)+seg(36,164,36,23,mid,1.3)
   +points.slice(1).map(([x,y],i)=>seg(X(points[i][0]),Y(points[i][1]),X(x),Y(y),blue,3)).join('')
   +points.map(([x,y])=>circle(X(x),Y(y),4.7,white,blue,2.7)+txt(X(x),191,x,14)+txt(X(x),Y(y)-13,y,14,teal,610)).join('');
}
function blocks(rows,labels){
 let out='';
 rows.forEach((r,j)=>{
   const y=46+50*j;
   out+=txt(35,y+5,labels[j],16,ink,620);
   out+=r.map((v,i)=>rect(75+80*i,y-17,74,34,v?'#ffe8d4':'#e0edff',v?rust:blue,4)+txt(112+80*i,y+5,v?'test':'train',15,v?rust:blue,610)).join('');
 });
 return out+txt(184,198,'Three views of each case',14,mid);
}
function band(points,settings){
 const [lo,hi,low,top,caption]=settings,pos=v=>30+300*(v-lo)/(hi-lo);
 const marks=points.map(([v,title,offset],i)=>{
   const x=pos(v),y=i%2?155:73;
   return seg(x,110,x+offset,y+(i%2?-18:8),mid,1.8)
     +circle(x,110,5.5,white,v>top||v<low?rust:blue,2.6)+txt(x+offset,y,title,16,ink);
 }).join('');
 return rect(pos(low),83,pos(top)-pos(low),54,'#e2f1fe','none',5)+seg(30,110,330,110,mid,1.5)
  +txt(180,32,caption,15,blue,610)+marks
  +txt(180,198,'Shaded region · reference band',14,mid);
}
function pairBounds(vals,names){
 const a=Math.min(0,...vals.flat()),b=Math.max(0,...vals.flat()),X=v=>117+(v-a)*184/(b-a);
 const label=t=>String(t).replace('-','−');
 return seg(X(0),12,X(0),201,faint,2,'4 6')+
   vals.map(([l,r],i)=>{
    const y=33+i*63,c=[blue,rust,teal][i],xl=X(l),xr=X(r);
    return txt(10,y+5,names[i],13,ink,560,'start')+seg(113,y,305,y,faint,1.5)+seg(xl,y,xr,y,c,6)
      +circle(xl,y,4,white,c)+circle(xr,y,4,white,c)+txt(xl-5,y+24,label(l),14,c,560,'end')+txt(xr+5,y+24,label(r),14,c,560,'start');
   }).join('');
}
function masses(ns,names){
 const w=280/(ns.length-1);
 return seg(18,167,342,167,mid,2)+ns.map((n,i)=>{
    const x=40+i*w;
    return many(n,j=>circle(x,153-24*j,8,i%2?'#e2f3ee':'#e7efff',i%2?teal:blue,2))
      +txt(x,193,names[i],16,ink,600);
 }).join('');
}
function tangent(abc,domain){
 const [a,b,c]=abc,[lo,hi]=domain;
 const X=t=>46+230*t,Y=v=>175-115*v;
 const pt=(x,y)=>fmt(X(x))+' '+fmt(Y(y));
 const f=t=>a+b*t+c*t*t;
 const d=`M ${pt(lo,f(lo))} Q ${pt((lo+hi)/2,f(lo)+(hi-lo)/2*(b+2*c*lo))} ${pt(hi,f(hi))}`;
 return seg(18,Y(0),342,Y(0),faint,2)+seg(X(0),16,X(0),202,faint,2)
  +seg(X(lo),Y(a+b*lo),X(hi),Y(a+b*hi),rust,2.4,'6 5')
  +curve(d,blue,3)+circle(X(0),Y(a),5,white,blue)+circle(X(1),Y(f(1)),5,white,blue)
  +seg(X(1),Y(f(1))+9,X(1),Y(0)-9,mid,1.6,'3 4')+circle(X(1),Y(0),5,white,rust)
  +txt(X(0),28,'1',15,ink)+txt(X(1),200,'t = 1',14,ink)+txt(182,57,'f(t)',16,blue)+txt(131,149,'1 − t',15,rust);
}
function cap(t,alpha){
  const x=115,y=109,r=89,cut=x+t*r,h=r*Math.sqrt(1-t*t);
  return circle(x,y,r,white,mid,2)+seg(x-r,y,x+r,y,faint,1.5)+seg(x,y,cut,y-h,blue,2)
    +curve(`M ${fmt(cut)} ${fmt(y-h)} A ${r} ${r} 0 0 1 ${fmt(cut)} ${fmt(y+h)} Z`,rust,2,'#ffd9c4')
    +seg(cut,y-h,cut,y+h,teal,2.4)+circle(x,y,3,mid,mid)+txt(151,130,t,15,blue)
    +seg(cut,y-h,232,57,teal,1.5)+txt(239,53,'Radius',14,teal,600,'start')
    +txt(239,72,fmt(h/r),15,teal,640,'start')+seg(x+r,y,232,138,rust,1.5)
    +txt(239,141,'Peak',14,rust,600,'start')+txt(239,160,fmt(alpha*(1-t)),15,rust,640,'start');
}
function orbits(data,labels){
 const X=j=>35+72*j,Y=t=>168-t*115;
 return seg(24,168,335,168,mid,1.6)+data.map((s,i)=>{
    const c=i?rust:blue;
    return s.slice(1).map((v,j)=>seg(X(j),Y(s[j]),X(j+1),Y(v),c,2.8)).join('')
      +s.map((v,j)=>circle(X(j),Y(v),4.5,white,c,2.4)).join('')
      +txt(119,41+22*i,labels[i],15,c,610);
 }).join('')+data[0].map((_,j)=>txt(X(j),193,j,14,mid)).join('');
}
function orthants(basis,labels){
 const x=180,y=108,s=82;
 return rect(x-s,y-s,s,s,'#e3f1ff','none',0)+rect(x,y,s,s,'#dff5ef','none',0)
  +seg(x-110,y,x+110,y,mid,1.7)+seg(x,y-95,x,y+95,mid,1.7)
  +seg(x-s*basis[0][0],y+s*basis[0][1],x+s*basis[0][0],y-s*basis[0][1],blue,2.9)
  +circle(x,y,4,white,ink,2)+txt(57,48,labels[0],16,blue)
  +txt(303,178,labels[1],16,teal)+txt(231,66,'(+, +)',16,mid)+txt(131,160,'(−, −)',16,mid);
}
const renderers={orders,squares,ratioPlot,blocks,band,pairBounds,masses,tangent,cap,orbits,orthants,choices:signsCount,series:scalarPlot,translate:translateDots,strip:numberAxis,vectors,layers,split,matrix:matrices,bars,signs,intervals,tokens,tile,binary,ring:phase};
export function illustration([kind,a,b,caption]){
 const render=renderers[kind];
 if(typeof render!=='function'||!caption)throw Error('Check illustration '+kind);
 return frame(render(a,b),caption,kind);
}
