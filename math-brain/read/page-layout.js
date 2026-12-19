// Coordinates in CSS pixels. Store the height of each page, retain a small set of canvases.
export class PageLayout {
  constructor(count,width,ratio=1.29412) {
    if(!Number.isInteger(count)||count<1)throw RangeError('Page count');
    this.count=count;
    this.ratios=new Float64Array(count).fill(this.safe(ratio));
    this.gap=18;
    this.starts=new Float64Array(count+1);
    this.size(width);
  }
  safe(value) {
    if(!Number.isFinite(value)||value<=0)throw RangeError('Page dimensions');
    return value;
  }
  size(width) {
    this.width=this.safe(width);
    this.pack(0);
  }
  pack(first){
    for(let n=first;n<this.count;n++)
      this.starts[n+1]=this.starts[n]+this.width*this.ratios[n]+this.gap;
    this.height=this.starts[this.count]-this.gap;
  }
  set(n,ratio) {
    if(n<1||n>this.count||!Number.isInteger(n))throw RangeError('Page');
    this.safe(ratio);
    if(Math.abs(this.ratios[n-1]-ratio)*this.width<.0000001)return false;
    this.ratios[n-1]=ratio;
    this.pack(n-1);
    return true;
  }
  top(n){return this.starts[n-1];}
  paperHeight(n){return this.width*this.ratios[n-1];}
  at(y) {
    // Split the white space in half so both directions switch on the same boundary.
    let l=0,r=this.count;
    while(r-l>1){
      const k=(l+r)>>1;
      if(this.starts[k]-this.gap/2<=y)l=k;else r=k;
    }
    return l+1;
  }
  bookmark(top,offset){
    const y=top+offset,n=this.at(y);
    return {n,fraction:(y-this.top(n))/this.paperHeight(n)};
  }
  restore({n,fraction},offset){
    return this.top(n)+fraction*this.paperHeight(n)-offset;
  }
  nearby(scrollTop,height,preferred=0){
    const first=this.at(scrollTop),last=this.at(scrollTop+height);
    const n=preferred||this.at(scrollTop+height*.28);
    const list=[n];
    for(let k=1;k<=6;k++){
      if(n+k<=Math.min(last+1,this.count))list.push(n+k);
      if(n-k>=Math.max(1,first-1))list.push(n-k);
    }
    return list.slice(0,7);
  }
}
