// These small constructions use only illustrative inputs, unless the text marks a reported value.
const blue='#164abb',pine='#006957',rust='#a1430b',ink='#162744',grey='#566680',soft='#dce4f2';
function fmt(v,d=3){
  const n=Number(v.toFixed(d));
  return n.toLocaleString('en-US',{maximumFractionDigits:d}).replace(/^-/, '−');
}
function linear(a,b,x=24,y=296){return t=>x+(t-a)/(b-a)*(y-x)}
function line(x1,y1,x2,y2,c=grey,w=1.5,dash=''){
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
}
function bar(x,y,w,h,c,r=0){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
}
function dot(x,y,c=blue,r=4.5){
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="1.5"/>`;
}
function label(x,y,t,c=ink,side='middle',b=550){
  return `<text x="${x}" y="${y}" fill="${c}" text-anchor="${side}" font-weight="${b}">${t}</text>`;
}
function trace(list,c=blue,w=2.6){
  return `<polyline points="${list.map(([x,y])=>x+','+y).join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}
function axis(x,y,vals){
  return line(x(vals[0]),y,x(vals.at(-1)),y,grey,1)+vals.map(v=>
    line(x(v),y-3,x(v),y+4)+label(x(v),y+20,fmt(v),grey)).join('');
}
function panel(values,result,alt,svg){
  return {values,result,alt,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 136" role="img" aria-label="${alt}" style="font:13px 'DM Sans',Arial,sans-serif">${svg}</svg>`};
}
function track(a,b,y,c=blue){
  return bar(a,y-5,b-a,10,c,3);
}
function pair(left,bottom,a,b,limit,mark=x=>fmt(x)){
  const x=linear(0,limit,16,304);
  return [[left,29,a,blue],[bottom,87,b,pine]].map(([name,y,v,c])=>
    label(16,y,name,c,'start')+label(304,y,mark(v),ink,'end',650)+track(16,304,y+17,soft)+track(16,x(v),y+17,c)).join('');
}
function graph(curve,x,y,n,min,max){
  return trace(Array.from({length:n+1},(_,i)=>{
    const v=min+(max-min)*i/n;
    return [x(v),y(curve(v))];
  }));
}

export function demo(key,v){
  if(!Number.isFinite(v))throw Error('A numerical input is required');
  switch(key){
    case 'closed':{
      const temp=2*v,undo=3/v;
      let svg='';
      for(const [x,t,n,b] of [[42,'Start',1,blue],[160,'Middle',temp,rust],[278,'Return',6,pine]]){
        svg+=bar(x-35,62,70,40,b===rust?'#fff1e5':'#e8f0ff',10)+label(x,87,fmt(n),b,'middle',700)+label(x,123,t);
      }
      for(const [x,t] of [[101,'× '+fmt(2*v)],[219,'× 3/'+v]]){
        svg+=trace([[x-43,52],[x-18,35],[x+18,35],[x+43,52]],grey,1.7)+trace([[x+34,52],[x+43,52],[x+41,44]],grey,1.7)+label(x,21,t);
      }
      return panel([temp,undo,6],`The middle reading is ${temp}. Multiply by 3/${v} to return to 6, whatever the middle scale.`,
        'Readings at three stops. The initial value is 1 and the final value is 6.',svg);
    }
    case 'return':{
      const a=-6*v,b=-36*v,f=-35*v,x=linear(-110,110,25,295),y=linear(0,7,99,15);
      const points=[[0,6],[a,6],[b,1],[f,1]].map(([u,w])=>[x(u),y(w)]);
      return panel([a,b,f,1],`Undo the shear to reach (${fmt(a)}, 6). Stretch to (${fmt(b)}, 1). Restoring the shear gives (${fmt(f)}, 1).`,
        'Three changes of coordinates. The vertical coordinate falls from 6 to 1.',
        axis(x,99,[-100,-50,0,50,100])+line(x(0),10,x(0),99,soft)+
        line(21,y(6),296,y(6),soft,1,'4 4')+line(21,y(1),296,y(1),soft,1,'4 4')+
        label(11,y(6)+4,'6',grey)+label(11,y(1)+4,'1',grey)+trace(points)+
        points.map(([u,w],i)=>dot(u,w,[ink,blue,rust,pine][i],i===2?5:4)).join('')+
        label(160,18,'Start',ink)+label(x(f),y(1)-13,fmt(f),pine));
    }
    case 'jump':{
      const a=v-1,b=v/2-2,k=Math.max(Math.abs(a),Math.abs(b)),x=linear(-1,5,24,295),y=linear(-2.75,4.25,100,22);
      return panel([a,b,k],`First jump ${fmt(a)}, second jump ${fmt(b)}. The larger absolute jump is ${fmt(k)}.${v===2?' This is the smallest possible value.':v===0?' The zero ratio would also make the transfer singular.':''}`,
        'The two lines reach zero at different ratios, 1 and 4.',
        label(20,15,'First jump',blue,'start')+label(300,15,'Second jump',rust,'end')+
        axis(x,108,[-1,0,1,2,3,4,5])+line(24,y(0),295,y(0),grey,1.4)+
        trace([[24,y(-2)],[295,y(4)]])+trace([[24,y(-2.5)],[295,y(.5)]],rust)+
        line(x(v),23,x(v),108,ink,1.3,'3 3')+dot(x(v),y(a))+dot(x(v),y(b),rust));
    }
    case 'edges':{
      const a=(1-Math.sqrt(v))**2,b=(1+Math.sqrt(v))**2,x=linear(0,4);
      return panel([a,b],`Variance 1 gives a lower edge of ${fmt(a,4)} and an upper edge of ${fmt(b,4)}. The interval has width ${fmt(4*Math.sqrt(v),4)}.`,
        'The horizontal band marks the limiting spectral interval for variance one.',
        label(20,24,'Lower  '+fmt(a,4),blue,'start')+label(300,24,'Upper  '+fmt(b,4),pine,'end')+
        bar(x(a),43,x(b)-x(a),33,'#d9ebe9',3)+line(x(a),36,x(a),83,blue,3)+line(x(b),36,x(b),83,pine,3)+
        axis(x,97,[0,1,2,3,4]));
    }
    case 'rank':{
      const ok=v>.8,x=linear(0,1.6,31,291);
      return panel([.8,v,ok],`The threshold is 0.8. ${fmt(v)} ${ok?'exceeds it. Both singular values qualify.':v===.8?'equals it. The strict test fails.':'falls below it. Only the larger value qualifies.'}`,
        'Two signal values compared with half the upper singular edge. The threshold is 0.8.',
        bar(x(.8),28,x(1.6)-x(.8),65,'#e2f3ef')+line(x(.8),24,x(.8),98,ink,1.6,'4 3')+label(x(.8),17,'0.8')+
        line(x(0),44,x(1.5),44,blue,3)+dot(x(1.5),44)+line(x(0),77,x(v),77,ok?pine:rust,3)+dot(x(v),77,ok?pine:rust)+
        axis(x,102,[0,.4,.8,1.2,1.6]));
    }
    case 'limits':{
      const a=.64/v,b=.64*v,x=linear(0,2000,31,287),y=linear(0,1280,101,23);
      return panel([a,b,.0001*b],`Each variance is ${fmt(a,7)}. The expected sum of squares is ${fmt(b)}. With coefficient 0.0001, that gives ${fmt(.0001*b,5)}.`,
        'At a fixed variance multiplier the expected squared norm grows linearly with width.',
        label(22,18,'Expected sum of squares',blue,'start')+label(302,18,fmt(b),pine,'end')+
        axis(x,102,[0,1000,2000])+trace([[x(0),y(0)],[x(2000),y(1280)]])+line(x(v),y(b),x(v),101,pine,1.5,'3 3')+dot(x(v),y(b),pine));
    }
    case 'pruned':{
      const a=.5-v,b=1.05*a;
      return panel([a,b],`After subtraction ${fmt(a)} remains. The pruned loss must be strictly below ${fmt(b,4)} in this comparison.${b>=.5?' This upper bound alone does not imply improvement.':''}`,
        'The first two bars show the subtraction. The final bar includes the factor of 1.05.',
        [['Original loss',.5,grey],['Difference',a,blue],['Upper bound',b,pine]].map(([name,n,c],i)=>
          label(17,20+42*i,name,c,'start')+label(301,20+42*i,fmt(n,4),ink,'end')+
          track(18,18+284*n/.525,33+42*i,c)).join(''));
    }
    case 'width':{
      const factor=m=>Math.sqrt(10000/(m+1)),f=factor(v),x=linear(0,10000,24,282),y=linear(0,10,100,24);
      return panel([v+1,f],`With width ${fmt(v)} the adjusted count is ${fmt(v+1)}. The square-root factor is ${fmt(f,4)}. The graph omits the logarithm and constants.`,
        'A decreasing square-root factor as the ReLU layer widens. The sample has 10,000 points.',
        label(12,16,'Square-root factor',blue,'start')+label(304,16,fmt(f,4),pine,'end')+
        axis(x,102,[100,5000,10000])+graph(factor,x,y,99,100,10000)+line(x(v),y(f),x(v),102,pine,1.5,'3 3')+dot(x(v),y(f),pine));
    }
    case 'random':{
      const error=1-v/20,ok=error<=.5;
      let marks='';
      for(let i=0;i<20;i++){
        const u=26+29.7*(i%10),w=i<10?52:83;
        marks+=bar(u-11,w-11,22,22,i<v?'#d6efe9':'#e7ecf6',5)+
          (i<v?trace([[u-5,w],[u-1,w+4],[u+6,w-5]],pine,2.2):label(u,w+4,'0',grey));
      }
      return panel([error,ok],`The ${20-v} zero predictions contribute one unit of squared error each. Average error ${fmt(error)} ${ok?'meets':'misses'} the 0.5 target.`,
        'Ticks are exact fits. Each other square is a prediction of zero for a sign label.',
        label(18,21,'Exact  '+v,pine,'start')+label(302,21,'Zero  '+(20-v),grey,'end')+marks+
        label(160,122,'Mean squared error  '+fmt(error),ok?pine:rust));
    }
    case 'hinges':{
      const a=Math.max(0,v+1),b=Math.max(0,v-1),c=a-b-1,x=linear(-3,3),y=linear(-1,1,88,23);
      return panel([a,b,c],`First hinge ${fmt(a)}, second hinge ${fmt(b)}. Their difference minus 1 gives ${fmt(c)}.${v===1||v===-1?' The slope changes here.':''}`,
        'The graph rises with slope one between −1 and 1 and is flat beyond both endpoints.',
        axis(x,106,[-3,-2,-1,0,1,2,3])+line(24,y(0),296,y(0),soft)+line(160,12,160,97,soft)+
        [-1,1].map(z=>line(x(z),12,x(z),104,grey,1,'3 3')).join('')+
        trace([[-3,-1],[-1,-1],[1,1],[3,1]].map(([t,k])=>[x(t),y(k)]))+label(9,y(1)+4,'1')+label(10,y(-1)+4,'−1')+
        line(x(v),y(c),x(v),105,rust,1.7,'4 3')+dot(x(v),y(c),rust,5.8));
    }
    case 'tail':{
      const factor=t=>Math.max(1,100/t**2),f=factor(v),x=linear(1,20),y=linear(0,100,96,26);
      return panel([100/v**2,f],`The ratio 100/L² is ${fmt(100/v**2,4)}. The maximum gives ${fmt(f,4)}.${v>=10?' The multiplier stays at 1 for L ≥ 10.':' This multiplies the magnitude of the negative exponent.'}`,
        'The multiplier decreases steeply and stops at one when the slope bound reaches ten.',
        label(14,16,'Exponent multiplier',blue,'start')+label(305,16,fmt(f,4),pine,'end')+
        axis(x,107,[1,5,10,15,20])+line(x(10),28,x(10),104,grey,1.3,'4 3')+
        graph(factor,x,y,190,1,20)+label(x(15),79,'Floor 1',grey)+dot(x(v),y(f),pine,5.4));
    }
    case 'confidence':{
      const rival=Math.max(1,v),margin=2.5-rival,x=linear(0,4,98,262);
      return panel([rival,margin,margin>0],`Strongest rival ${fmt(rival)}. The margin is ${fmt(margin)}. ${margin>0?'The correct class wins.':margin===0?'A tie falls outside the positive set.':'The third class wins.'}`,
        'Three pre-softmax scores. Class two is the correct class.',
        [['First',1,grey],['Correct',2.5,pine],['Third',v,blue]].map(([name,n,c],i)=>{
          const yy=28+39*i;
          return label(11,yy+4,name,c,'start')+track(98,262,yy,soft)+track(98,x(n),yy,c)+label(307,yy+4,fmt(n),ink,'end');
        }).join('')+line(x(2.5),12,x(2.5),121,ink,1.2,'3 3'));
    }
    case 'slab':{
      const x=linear(-.65,.65,21,299),y=linear(-.3,1.4,108,10);
      const points=[[-.48,.63],[-.31,.15],[-.2,.92],[-.1,.25],[0,1.19],[.07,.78],[.14,.07],[.26,1.16],[.35,.51],[.53,.83]];
      const inside=([a,b])=>Math.abs(a)<=v/2&&b<=1;
      const n=points.filter(inside).length;
      return panel([-v/2,v/2,n],`Horizontal limits are ${fmt(-v/2)} and ${fmt(v/2)}. The cut stays at y = 1. The truncated slab contains ${n} of the 10 points.`,
        'A vertical strip is cut off at the same horizontal line. Filled circles belong to the slab.',
        bar(x(-v/2),y(1),x(v/2)-x(-v/2),108-y(1),'#e0eeff')+
        line(16,y(1),304,y(1),rust,1.8)+label(299,19,'y = 1',rust,'end')+
        [-v/2,v/2].map(a=>line(x(a),y(1),x(a),108,blue,1.8)).join('')+
        axis(x,108,[-.5,0,.5])+points.map(p=>inside(p)?dot(x(p[0]),y(p[1]),blue,5):
          bar(x(p[0])-3.6,y(p[1])-3.6,7.2,7.2,grey,1)).join(''));
    }
    case 'doubling':{
      const a=.6,ok=v>=a,x=linear(0,1,25,294);
      return panel([a,v,ok],`The required mass is min(0.9, 1.5 × 0.4) = 0.6. A mass of ${fmt(v)} ${ok?'passes':'falls short'} at this scale.${v===a?' Equality suffices.':''}`,
        'The old mass is 0.4 and the target is 0.6. The lower bar shows the wider slab.',
        label(26,24,'Old',grey,'start')+label(x(a),24,'Target',pine)+label(x(.9),24,'Cap',rust)+
        track(25,x(.4),45,grey)+track(25,x(v),77,ok?pine:blue)+line(x(a),29,x(a),96,pine,2,'4 3')+
        line(x(.9),29,x(.9),96,rust,2,'4 3')+axis(x,104,[0,.2,.4,.6,.8,1]));
    }
    case 'stable':{
      const a=1-v,b=v*Math.LN2;
      return panel([a,b],`If the hypotheses give C₂ = ${fmt(v)}, the training accuracy stays at least ${fmt(100*a)}% and loss stays at most ${fmt(b,5)}.`,
        'Two conditional bounds on a common zero to one scale. They concern training.',
        pair('Accuracy floor','Loss ceiling',a,b,1,n=>fmt(n,5)));
    }
    case 'good':{
      const scores=[.8,.3,-.1,-.6],a=scores.filter(n=>n>v).length,b=scores.filter(n=>n< -v).length;
      const x=linear(-1,1,26,294);
      return panel([a,b,4-a-b],`Good ${a}, bad ${b}, between or on the boundaries ${4-a-b}. Two objects still have positive confidence for every setting.`,
        'The two vertical boundaries mark negative and positive margin. Dots show four fixed confidence scores.',
        bar(26,37,x(-v)-26,52,'#ffede0')+bar(x(-v),37,x(v)-x(-v),52,'#edf1f7')+bar(x(v),37,294-x(v),52,'#d7efe8')+
        label(26,22,'Bad  '+b,rust,'start')+label(160,22,'Middle  '+(4-a-b),grey)+label(294,22,'Good  '+a,pine,'end')+
        [-v,v].map(n=>line(x(n),33,x(n),95,ink,1.3,'3 3')).join('')+axis(x,105,[-1,-.5,0,.5,1])+
        scores.map(n=>dot(x(n),64,n>v?pine:n< -v?rust:grey,6)+label(x(n),51,fmt(n))).join(''));
    }
    case 'split':{
      const a=784*v,b=1000*v,n=a+b,old=784000,save=old-n,x=linear(0,784*1784,20,300);
      return panel([a,b,n,save],`The two factors store ${fmt(a)} and ${fmt(b)} weights. Together that is ${fmt(n)}, or ${fmt(Math.abs(save))} ${save>0?'fewer':'more'} than the dense matrix.`,
        'The first bar is the original layer. The two parts of the lower bar count weights in each factor.',
        label(20,21,'Original',grey,'start')+label(300,21,'784,000',ink,'end')+track(20,x(old),40,grey)+
        label(20,72,'Two factors',blue,'start')+label(300,72,fmt(n),ink,'end')+
        bar(20,84,x(a)-20,13,blue)+bar(x(a),84,x(n)-x(a),13,pine)+line(x(old),28,x(old),105,ink,1.5,'3 3')+
        label(20,121,'784 × k',blue,'start')+label(300,121,'k × 1,000',pine,'end'));
    }
    case 'mnist':{
      const n=v*1784,share=100*n/784000,acc=v===20?92:null;
      return panel([n,share,acc],`This rank stores ${fmt(n)} weights, ${fmt(share,2)}% of the original first layer. ${acc?'At rank 20 the paper reports 92% test accuracy.':'The rank-20 result cannot tell us test accuracy at this rank.'}`,
        'Weight counts in the original and factored first layer. Only rank twenty is paired here with measured accuracy.',
        pair('Original weights','At rank '+v,784000,n,784000));
    }
    case 'one-object':{
      const ok=v<=.8,x=linear(0,1.5,26,294);
      return panel([.8,v,ok],`The score gap is 2.3 − 1.5 = 0.8. It ${ok?'meets':'misses'} the proposed threshold ${fmt(v)}. ${ok?'The other hypotheses are still needed.':'The conclusion cannot be inferred for this object.'}`,
        'The fixed dot marks the object’s original score gap. The tinted interval meets the moving threshold.',
        label(26,23,'Threshold  '+fmt(v),blue,'start')+label(294,23,'Gap  0.8',ok?pine:rust,'end')+
        bar(26,42,268,37,'#eef1f7')+bar(x(v),42,294-x(v),37,'#d8eee6')+
        line(x(v),34,x(v),93,blue,2.3)+line(26,61,294,61,grey,1)+dot(x(.8),61,ok?pine:rust,7)+axis(x,104,[0,.5,1,1.5]));
    }
    case 'buffer':{
      const cut=(170+Math.round(v*100))/100,x=linear(1.68,1.82,23,297);
      const values=[1.73,1.78],kept=values.map(n=>n>=cut);
      return panel([cut,...kept],`Cutoff ${cut.toFixed(2)}. ${values.map((n,i)=>n+' is '+(kept[i]?'kept':'removed')+(n===cut?' at equality':'')).join('. ')}.`,
        'The upper edge is 1.70. The shaded region begins at the cutoff. Singular values there are kept.',
        label(22,22,'Edge  1.70',grey,'start')+label(297,22,'Cutoff  '+cut.toFixed(2),blue,'end')+
        bar(x(cut),35,x(1.82)-x(cut),57,'#d7efe8')+line(x(1.70),34,x(1.70),100,grey,1.2,'3 3')+
        line(x(cut),32,x(cut),100,blue,2)+values.map((n,i)=>dot(x(n),73,kept[i]?pine:rust,6)+label(x(n),54,fmt(n))).join('')+
        axis(x,104,[1.7,1.75,1.8]));
    }
    default:throw Error('Unknown example');
  }
}
