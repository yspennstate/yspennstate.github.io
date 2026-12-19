import {home,slug,pdfURL,pdfLink,zenURL,editionText} from '../core.js';
import {guides} from '../guides.js';

// The address bar only picks keys. File locations always come from the site catalogue.
const git='https://raw.githubusercontent.com/yspennstate/';
const safeRepo=/^[\w.-]+$/;
const safePath=/^(?:[\w.-]+\/)*[\w.-]+\.pdf$/i;
export const fileLimit=48*1024*1024;
export function rawSource([repo,revision,path]){
  if(!safeRepo.test(repo)||!/^[\da-f]{40}$/.test(revision)||!safePath.test(path)
    ||[repo,...path.split('/')].some(part=>/^\.+$/.test(part)))throw Error('Unknown copy');
  return git+slug(repo)+'/'+revision+'/'+path.split('/').map(slug).join('/');
}
export function editions(p,checks) {
  const out=[],pin=guides[p.id]?.record;
  if(p.pdf) {
    if(!/^\.\.\/papers\/[\w.-]+\.pdf$/.test(p.pdf))throw Error('Unknown edition');
    out.push({id:'site',title:'Academic website',url:'../'+p.pdf,source:'../'+p.pdf,host:'Academic website'});
  }
  if(p.preprint){
    const link=pdfLink(p);
    if(!link.startsWith(git)||!safePath.test(link.slice(git.length))||link.includes('/../'))throw Error('Unknown preprint');
    const revised=p.preprintEdition===2;
    out.push({id:revised?'github-2':'github',title:revised?'Second edition · GitHub':'GitHub preprint',
      url:link,source:p.preprint,host:'GitHub',versioned:revised});
  }
  for(const r of p.records||[]){
    if(!/^\d+$/.test(String(r.id)))throw Error('Unknown record');
    const files=r.files.slice().sort((a,b)=>Number(/supplement/i.test(a.name))-Number(/supplement/i.test(b.name)));
    for(const [i,f] of files.entries()){
      if(!safePath.test(f.name)||f.name.includes('/'))throw Error('Unknown file');
      const original=pdfURL(r,f);
      out.push({id:String(r.id)+(i?'-'+(i+1):''),name:f.name,source:zenURL(r),
        title:['Zenodo '+r.id,editionText(r),i?(/supplement/i.test(f.name)?'Supplement':'File '+(i+1)):''].filter(Boolean).join(' · '),
        url:f.github?rawSource(f.github):original,original,host:f.github?'GitHub':'Zenodo',extra:i>0});
    }
  }
  if(!out.length)throw Error('No public file');
  const preferred=pin?out.findIndex(d=>d.id===String(pin)):0;
  if(preferred<0)throw Error('Unknown guide edition');
  if(preferred>0)out.unshift(out.splice(preferred,1)[0]);
  for(const [i,ed] of out.entries()){
    const [digest,bytes]=checks[p.id]?.[ed.id]||[];
    if(!/^[a-f0-9]{64}$/.test(digest)||!Number.isSafeInteger(bytes)||bytes<=0||bytes>fileLimit)throw Error('No fingerprint for '+p.id+' / '+ed.id);
    ed.digest=digest;ed.bytes=bytes;ed.primary=i===0;
  }
  return out;
}

export function selection(hash){
  const [route,parameters='']=hash.replace(/^#/,'').split('?'),args=new URLSearchParams(parameters);
  let id='';
  try{if(route.startsWith('paper/'))id=decodeURIComponent(route.slice(6));}catch{}
  const n=Number(args.get('page'));
  const item=args.get('item')||'',ed=args.get('edition')||'';
  return {id,page:Number.isSafeInteger(n)&&n>0&&n<=50000?n:1,
    item:/^[a-z0-9.-]{1,100}$/.test(item)?item:'',
    ed:/^[a-z0-9-]{1,35}$/.test(ed)?ed:'',...(args.get('view')==='scroll'?{scroll:true}:{})};
}
// Retain the original route as an alias for a revised preprint.
export function choiceForLink(p,choices,hash){
  const {ed}=selection(hash);
  if(!ed||ed==='github'&&p.preprintEdition===2)return choices[0];
  return choices.find(d=>d.id===ed);
}
export function anchor(p,edition,page=1,item='',scroll=false){
  const args=new URLSearchParams({page:String(page)});
  if(!edition.primary||edition.versioned)args.set('edition',edition.id);
  if(item)args.set('item',item);
  if(scroll)args.set('view','scroll');
  return '#paper/'+slug(p.id)+'?'+args;
}

export async function verifyFile(buffer,ed){
  if(buffer.byteLength!==ed.bytes)throw Error('File size differs');
  const bytes=new Uint8Array(buffer);
  if(String.fromCharCode(...bytes.subarray(0,5))!=='%PDF-')throw Error('File type differs');
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const hex=[...new Uint8Array(digest)].map(c=>c.toString(16).padStart(2,'0')).join('');
  if(hex!==ed.digest)throw Error('File contents differ');
  return bytes;
}
export async function fetchEdition(ed,signal) {
  let last;
  for(const link of new Set([ed.url,ed.original].filter(Boolean))) {
    if(signal.aborted)break;
    try {
      const res=await fetch(link,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(!res.ok||!res.body||Number(res.headers.get('content-length'))>fileLimit)throw Error('File unavailable');
      const reader=res.body.getReader(),out=new Uint8Array(ed.bytes);
      let offset=0;
      do {
        const {done,value}=await reader.read();
        if(done)break;
        if(value.byteLength>ed.bytes-offset){
          await reader.cancel();
          throw Error('Larger than this edition');
        }
        out.set(value,offset);offset+=value.byteLength;
      }while(!signal.aborted);
      if(offset!==ed.bytes)throw Error('File incomplete');
      return {bytes:await verifyFile(out.buffer,ed),via:link===ed.original?'Zenodo':ed.host};
    }catch(e){last=e;}
  }
  throw last||Error('No public file available');
}
