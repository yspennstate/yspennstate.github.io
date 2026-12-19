// Temperley-Lieb planar diagrams: enumeration, stacking product, drawing. Pure functions.
// Points 0..n-1 bottom (left to right), n..2n-1 top (left to right). A diagram is an array mate[] with mate[mate[p]]=p.
const cache=new Map();
export function diagrams(n){
  if(!Number.isInteger(n)||n<2||n>6)throw RangeError("Choose two to six strands");
  if(cache.has(n))return cache.get(n);
  const order=[...Array(n).keys(),...Array.from({length:n},(_,i)=>2*n-1-i)]; // around the boundary
  const out=[];
  const rec=(lo,hi)=>{ // noncrossing matchings of order[lo..hi]
    if(lo>hi)return [[]];
    const res=[];
    for(let m=lo+1;m<=hi;m+=2)for(const a of rec(lo+1,m-1))for(const b of rec(m+1,hi))res.push([[order[lo],order[m]],...a,...b]);
    return res;
  };
  for(const pairs of rec(0,2*n-1)){const mate=Array(2*n);for(const [a,b] of pairs){mate[a]=b;mate[b]=a;}out.push(mate);}
  // identity first, then by number of through-strands, then lexicographic
  const through=m=>m.filter((q,p)=>p<n&&q>=n).length;
  out.sort((x,y)=>through(y)-through(x)||(String(x)<String(y)?-1:String(x)>String(y)?1:0));
  cache.set(n,out);return out;
}
export const catalan=n=>{let c=1;for(let k=0;k<n;k++)c=c*2*(2*k+1)/(k+2);return Math.round(c);};
// Product: a below, b on top; a's top is glued to b's bottom. Returns [mate, loops].
export function product(a,b,n){
  // nodes: 0..n-1 bottom of a, n..2n-1 middle, 2n..3n-1 top of b
  const parent=[...Array(3*n).keys()],find=x=>parent[x]===x?x:(parent[x]=find(parent[x]));
  const join=(x,y)=>{parent[find(x)]=find(y);};
  a.forEach((q,p)=>join(p,q));                       // a uses 0..2n-1 directly
  b.forEach((q,p)=>join(p+n,q+n));                   // b shifted by n
  const outer=[...Array(n).keys(),...Array.from({length:n},(_,i)=>2*n+i)];
  const mate=Array(2*n),byRoot=new Map();
  for(const v of outer){const r=find(v),w=v<n?v:v-n;if(byRoot.has(r)){const u=byRoot.get(r);mate[u]=w;mate[w]=u;}else byRoot.set(r,w);}
  const roots=new Set(outer.map(find));let loops=0;const seen=new Set();
  for(let v=n;v<2*n;v++){const r=find(v);if(!roots.has(r)&&!seen.has(r)){seen.add(r);loops++;}}
  const internal=Array.from({length:n},(_,k)=>!roots.has(find(n+k)));
  return [mate,loops,internal];
}
export const same=(x,y)=>x.every((q,p)=>y[p]===q);
