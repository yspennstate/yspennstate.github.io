// Aggregate visits to a public page. Run only on the public academic site, never in a preview.
export function recordOpening(doc,loc,browser){
  if(loc.origin!=='https://yspennstate.github.io')return false;
  const atlas=['/math-brain/','/math-brain/index.html'].includes(loc.pathname);
  if(!atlas&&!['/','/index.html','/research.html'].includes(loc.pathname))return false;
  if(browser.globalPrivacyControl===true||['1','yes'].includes(browser.doNotTrack))return false;
  if(loc.search)return false;
  if(!atlas&&loc.hash&&!doc.getElementById(loc.hash.slice(1)))return false;
  if(atlas&&loc.hash&&!/^#(?:atlas|ideas|papers|about|guides|connect|citations|paper|idea|link|topic)(?:\/[a-zA-Z0-9._-]+)?(?:\?step=\d+(?:&example=[0-9.,-]+)?)?$/.test(loc.hash))return false;
  if(doc.querySelector('script[data-cf-beacon]'))return false;
  const id=doc.querySelector('meta[name="web-analytics"]')?.content;
  if(!id||!/^[a-f0-9]{32}$/i.test(id))return false;
  const tag=doc.createElement('script');
  tag.type='module';
  tag.src='https://static.cloudflareinsights.com/beacon.min.js';
  tag.setAttribute('data-cf-beacon',JSON.stringify({token:id,spa:false}));
  doc.head.appendChild(tag);
  return true;
}
if(typeof document!=='undefined'&&typeof location!=='undefined'&&typeof navigator!=='undefined'){
  recordOpening(document,location,navigator);
}
