// PDF.js, Apache-2.0. Check the published bytes before either module can run.
// Only fixed library URLs are requested here. No PDF address or file is passed.
const release='6.5.438';
const builds=[
  ['pdf.min.mjs',"522ad2c83bc8a0010e7f0cc60d0892b77c8d2bf2c9702dc12288311d94270f42",537769],
  ['pdf.worker.min.mjs',"b4c8353ded0d88d2e2009574a29eb4e0c3ff7e942ecdf51ef5f71566a9667f31",1327591],
];
const providers=['https://cdn.jsdelivr.net/npm/','https://unpkg.com/'];

async function moduleFile([name,digest,size]) {
  for(const origin of providers) {
    const stop=new AbortController();
    const timer=setTimeout(()=>stop.abort(),14000);
    try {
      const url=origin+'pdfjs-dist@'+release+'/legacy/build/'+name;
      const response=await fetch(url,{signal:stop.signal,mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
      if(response.status!==200||!response.body)continue;
      const reader=response.body.getReader();
      const buf=new Uint8Array(size);
      let off=0;
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        if(value.byteLength>size-off){await reader.cancel();throw Error('Unexpected library size');}
        buf.set(value,off);off+=value.byteLength;
      }
      if(size!==off)continue;
      const sum=await crypto.subtle.digest('SHA-256',buf);
      const hex=Array.from(new Uint8Array(sum),value=>value.toString(16).padStart(2,'0')).join('');
      if(digest===hex)return new Blob([buf],{type:'text/javascript'});
    }catch{
      // A missing or changed library is never executed. Try the other mirror.
    }finally{clearTimeout(timer);}
  }
  throw Error('The checked PDF engine is unavailable');
}

export const checkedModules=()=>Promise.all(builds.map(moduleFile));
async function load(){
  const parts=await checkedModules();
  const app=URL.createObjectURL(parts[0]),worker=URL.createObjectURL(parts[1]);
  try {
    const engine=await import(app);
    if(engine.version!==release)throw Error('PDF engine version changed');
    engine.GlobalWorkerOptions.workerSrc=worker;
    // Keep the worker URL until this tab closes. Later documents use the same worker code.
    return engine;
  }catch(e){URL.revokeObjectURL(worker);throw e;}
  finally{URL.revokeObjectURL(app);}
}
let ready;
export const getEngine=()=>ready??=load().catch(error=>{ready=null;throw error;});
