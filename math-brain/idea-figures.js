// Diagrams for the worked examples. Each has a textual explanation on its card.
import {esc} from './core.js';
const b='#2955d9',t='#007d70',v='#7348bc',s='#445979',g='#98a9c2',w='#ffffff',rose='#b32f61';
const label=(x,y,word,c=s,size=14,a='middle')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${a}">${esc(word)}</text>`;
const point=(x,y,c=b,r=5,fill=c)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="2" fill="${fill}"/>`;
const line=(x1,y1,x2,y2,c=s,width=2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const path=(d,c=s,width=2,fill='none',opacity=1)=>`<path d="${d}" stroke="${c}" stroke-width="${width}" fill="${fill}" opacity="${opacity}"/>`;
const rect=(x,y,width,height,fill,c=fill,r=5)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" stroke="${c}" stroke-width="1.5" fill="${fill}"/>`;
const tag=(x,y,width,text,ink=b,fill='#e7eeff')=>rect(x,y,width,30,fill,ink,6)+label(x+width/2,y+20,text,ink);
const svg=(msg,content)=>`<svg viewBox="0 0 336 194" role="img" aria-label="${esc(msg)}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
export function ideaFigure(name){
  switch(name){
  case 'triangle':
    return svg('The point on edge AB may inherit either of its two endpoint labels.',
      path('M49 137 L287 137 L168 35 Z',g,2,'#edf3ff')+line(49,137,287,137,b,4)+
      point(49,137)+point(287,137)+point(168,35,t)+point(116,137,v,6,w)+
      label(37,154,'A',b,17)+label(299,154,'B',b,17)+label(168,23,'C',t,17)+
      line(116,145,116,156,v,1.5)+label(116,173,'A or B',v));
  case 'affine':
    return svg('A triangle with two vertices labeled A has a segment as its image.',
      path('M27 135 L139 135 L66 48 Z',b,2,'#dce8ff')+point(27,135)+point(139,135,t)+point(66,48)+
      label(27,156,'A',b)+label(139,156,'B',t)+label(66,35,'A',b)+line(204,105,308,105,v,4)+
      point(204,105)+point(308,105,t)+label(204,128,'A',b)+label(308,128,'B',t)+
      label(82,183,'Triangle')+label(255,183,'Image segment')+path('M146 85 Q178 67 214 85',g,1.5));
  case 'degree':
    return svg('An interior point y remains away from the boundary during the deformation.',
      path('M70 120 L94 44 L205 28 L274 88 L224 158 L132 162 Z',b,2.4,'#e9f2ff')+
      path('M70 120 L94 44 L205 28 L274 88 L224 158 L132 162 Z',b,1.2)+
      line(94,44,205,28,t,5)+point(119,40,t,5,w)+point(174,32.5,t)+
      label(144,18,'One edge',t)+point(164,97,v)+label(180,103,'y',v,17)+
      label(168,186,'Degree at y = 1',b));
  case 'count':
    return svg('Three diagonals from one vertex divide a convex hexagon into four triangles.',
      path('M48 95 L107 25 L226 25 L287 95 L226 165 L107 165 Z',b,2,'#eaf0ff')+
      path('M48 95 L226 25 L287 95 Z',b,1.5,'#d0defe')+path('M48 95 L226 165 L107 165 Z',b,1.5,'#cfeee9')+
      line(48,95,226,165,b)+point(48,95,t,6)+
      label(127,53,'1',b,17)+label(195,74,'2',b,17)+label(195,126,'3',b,17)+label(127,145,'4',t,17));
  case 'band':
    return svg('The diagonal crosses the band for x between zero and one half.',
      path('M90 165 V25 H230 V165 Z',g,1,w)+path('M90 165 L230 95 V60 L90 130 Z',b,1.6,'#dbe8ff')+
      line(90,165,230,25,s,1.5,'5 4')+line(90,165,160,95,t,4)+point(90,165,t,4)+point(160,95,t,4)+
      line(160,95,160,165,t,1,'3 3')+label(160,181,'1/2',t)+label(87,181,'0')+label(230,181,'1')+
      label(244,26,'y = x',s,13,'start')+label(240,83,'F(x)',b,14,'start'));
  case 'signs':
    return svg('Moving right and down gives signs plus and minus.',
      rect(95,20,148,148,w,g,0)+line(169,20,169,168,g,1,'3 3')+line(95,94,243,94,g,1,'3 3')+
      path('M132 57 H206 V131',g,1.5)+line(132,57,206,131,b,2.5)+point(132,57,t)+point(206,131,b)+
      label(122,46,'x',t)+label(216,149,'y',b)+label(170,48,'+',b,20)+label(221,98,'−',b,20)+
      label(169,187,'y − x = (1/2, −1/2)'));
  case 'plane':
    return svg('A cut at 1/2 separates zero from the interval [1,2], but not from the pair {−1,1}.',
      label(168,22,'Convex interval',s)+line(26,57,310,57,g)+line(212,57,294,57,t,6)+
      point(48,57,v)+point(212,57,t)+point(294,57,t)+line(130,36,130,80,b,2,'4 3')+
      label(48,79,'0',v)+label(130,95,'1/2',b)+label(212,79,'1',t)+label(294,79,'2',t)+
      label(168,124,'A disconnected pair',s)+line(26,149,310,149,g)+
      point(44,149,t)+point(168,149,v)+point(292,149,t)+label(44,174,'−1',t)+label(168,174,'0',v)+label(292,174,'1',t));
  case 'usc':
    return svg('Over x equal to zero the graph fills [0,1]. Every positive input has only the output zero.',
      line(95,166,95,24,b,4)+line(95,166,237,166,t,4)+point(95,24,b)+point(95,166,b)+point(237,166,t)+
      label(79,28,'1')+label(79,178,'0')+label(237,186,'1')+label(108,94,'At zero',b,14,'start')+
      label(206,152,'For x > 0',t));

  case 'stretch':
    return svg('A unit circle and its image under the stretch with singular values 3 and 1.',
      line(18,93,318,93,g,1)+line(168,25,168,159,g,1)+
      '<ellipse cx="168" cy="93" rx="135" ry="45" fill="#e1e8ff" stroke="#2955d9" stroke-width="2"/>'+
      point(168,93,t,45,'none')+line(168,93,303,93,b,2)+line(168,93,168,48,t,2)+
      label(247,83,'3',b,16)+label(154,74,'1',t,16)+
      label(76,182,'Unit circle',t)+label(240,182,'Ellipse',b));
  case 'gram':
    return svg('Square a singular value of 15, then divide by 100 to obtain 2.25.',
      line(60,94,275,94,g)+tag(10,79,77,'15')+tag(126,79,83,'225',t,'#e4f6ef')+tag(248,79,78,'2.25',v,'#ece8ff')+
      label(47,54,'s',b,19)+label(167,54,'s²',t,19)+label(287,54,'s² / N',v,19)+
      label(106,135,'Square',s,13)+label(228,135,'Divide by N',s,13)+label(168,179,'Here N = 100'));
  case 'bulk':
    return svg('On the same eigenvalue scale, the support is a quarter to two and a quarter for c = 1/4, and zero to four for c = 1.',
      label(39,27,'c = 1/4',b,14,'start')+line(52,51,184,51,b,5)+point(52,51,b)+point(184,51,b)+
      label(52,73,'0.25',b)+label(184,73,'2.25',b)+
      label(36,102,'c = 1',t,14,'start')+line(35.5,122,299.5,122,t,5)+point(35.5,122,t)+point(299.5,122,t)+
      line(35.5,150,299.5,150,g,1.5)+seq(5,i=>line(35.5+i*66,147,35.5+i*66,154,g,1.5)+label(35.5+i*66,172,i)));
  case 'fit':
    return svg('A schematic bulk with two marked values outside it. The marks are illustrative.',
      rect(41,38,169,102,'#ebf0fe','#dae3fa',3)+line(22,141,312,141,g)+
      path('M41 141 C48 40 78 50 93 57 S153 93 210 141',b,2.6)+
      seq(16,i=>point(54+i*7.7,116+(i%3)*8,t,2.7))+
      point(247,132,rose,4)+point(293,132,rose,4)+label(114,25,'Bulk fit',b)+
      label(268,96,'Two large',rose)+label(268,113,'values',rose)+label(168,172,'Schematic spectrum',s,13));
  case 'factor':
    return svg('A 2 by 1 column times a 1 by 2 row gives a rank-one 2 by 2 matrix.',
      rect(14,46,46,92,'#e5ebff',b)+label(37,78,3,b,17)+label(37,121,0,b,17)+
      label(77,98,'×',s,20)+rect(94,69,92,46,'#dff5ee',t)+label(117,98,3,t,17)+label(163,98,0,t,17)+
      label(204,98,'=',s,20)+rect(222,46,92,92,'#f0ebff',v)+
      seq(4,i=>label(245+(i%2)*46,78+Math.floor(i/2)*43,i?'0':'9',v,17))+
      label(37,168,'2 × 1')+label(140,168,'1 × 2')+label(268,168,'2 × 2'));
  case 'storage':
    return svg('At rank 40 the factors together fill the original storage budget. At rank 39 they use 180 fewer entries.',
      label(30,22,'Original',s,14,'start')+label(306,22,'7,200',s,14,'end')+rect(30,31,276,20,'#c6d1e6')+
      label(30,79,'Rank 40',s,14,'start')+label(306,79,'4,800 + 2,400',s,14,'end')+
      rect(30,88,184,20,b,b,1)+rect(214,88,92,20,t,t,1)+
      label(30,136,'Rank 39',s,14,'start')+label(306,136,'4,680 + 2,340',s,14,'end')+
      rect(30,145,179.4,20,b,b,1)+rect(209.4,145,89.7,20,t,t,1)+line(306,33,306,176,g,1.3,'3 3'));
  case 'order':
    return svg('Switching the order of a stretch and a shear changes the output from (3,1) to (4,1).',
      label(168,25,'Start at (1, 1)')+
      line(35,66,297,66,g)+tag(7,51,94,'Stretch')+tag(121,51,94,'Shear',t,'#e4f6ef')+
      tag(235,51,94,'(3, 1)',v,'#eee8ff')+
      line(35,131,297,131,g)+tag(7,116,94,'Shear',t,'#e4f6ef')+tag(121,116,94,'Stretch')+
      tag(235,116,94,'(4, 1)',v,'#eee8ff')+label(168,180,'Order of actions, left to right',s,13));
  case 'frame':
    return svg('The two factors at the intermediate time multiply to the identity.',
      label(168,22,'A two-step product')+rect(119,45,98,42,'#dcf5ed',t)+
      label(72,72,'P₂   L₁',b,18)+label(168,72,'P₁⁻¹  P₁',t,18)+label(266,72,'L₀   P₀⁻¹',b,18)+
      line(168,88,168,103,t,1.5)+label(168,120,'Identity',t)+
      label(168,165,'P₂   L₁   L₀   P₀⁻¹',b,20));
  case 'loop':
    return svg('Scalar gains of 2, 3 and 1/6 on a loop have product 1.',
      path('M80 140 L168 32 L256 140 Z',g,2.3,'#eaf0ff')+point(80,140,b)+point(168,32,b)+point(256,140,b)+
      label(103,77,'2',b,17)+label(233,77,'3',b,17)+label(168,164,'1/6',b,17)+label(168,110,'1',t,23)+
      label(52,143,'Start',s,12));
  case 'jump':
    return svg('A ratio midway in the minimax sense, 3/2, leaves a positive jump 1/2 and a negative jump −1/2.',
      label(168,26,'At ρ = R = 1.5')+line(168,43,168,147,g,1.4)+
      rect(168,56,103,20,b,b,2)+rect(65,112,103,20,v,v,2)+
      label(282,72,'+0.5',b,15,'start')+label(54,128,'−0.5',v,15,'end')+
      label(152,72,'First center',s,14,'end')+label(184,128,'Second center',s,14,'start')+
      label(168,171,'0',s,14));
  default: return '';
  }
}
