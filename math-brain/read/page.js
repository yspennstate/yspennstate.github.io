import { describePage, linesOnPage, labelBox } from './landmarks.js';

export function position(el,box) {
  if(!box)return;
  const {x,y,w,h}=box;
  Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
}

export function cancelPage(jobs){
  jobs.canvasJob?.cancel();
  jobs.textJob?.cancel();
  jobs.canvasJob=null;jobs.textJob=null;
}
export async function renderPage(s,n,sheet,target,jobs,current,budget=7900000,changedRatio=null){
    const page=await s.pdf.getPage(n);if(!current())return;
    const content=await page.getTextContent().catch(()=>({items:[],styles:{}}));
    if(!current())return;
    const info=describePage(content.items,n);
    s.index.set(n,info);const lines=linesOnPage(content.items);
    const base=page.getViewport({scale:1});

    const view=page.getViewport({scale:target/base.width});
    if(!Number.isFinite(view.height/view.width)||view.height<=0||view.width<=0)throw Error('Invalid dimensions');
    s.ratios?.set(n,view.height/view.width);
    changedRatio?.(view.height/view.width);
    const ratio=Math.min(2.35,Math.max(1.3,window.devicePixelRatio||1),Math.sqrt(budget/(view.width*view.height)),7800/Math.max(view.width,view.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.floor(view.width*ratio));canvas.height=Math.max(1,Math.floor(view.height*ratio));
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label','PDF page '+n+' of '+s.pdf.numPages+'. Plain text is available for the current page.');
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw Error('Canvas unavailable');
    const job=page.render({canvas,canvasContext:ctx,viewport:view,
      transform:[canvas.width/view.width,0,0,canvas.height/view.height,0,0],
      annotationMode:s.lib.AnnotationMode.DISABLE,background:'#fff'});
    jobs.canvasJob=job;
    await job.promise;
    if(!current())return;
    jobs.canvasJob=null;
    const layer=document.createElement('div');
    layer.className='textLayer';layer.setAttribute('aria-hidden','true');
    layer.style.setProperty('--total-scale-factor',String(view.scale));
    sheet.style.width=view.width+'px';sheet.style.height=view.height+'px';
    sheet.replaceChildren(canvas,layer);
    for(const marker of info.markers) {
      const box=labelBox(marker,view);
      if(!box)continue;
      const btn=document.createElement('button');btn.type='button';
      btn.className='label';btn.dataset.originPage=String(n);btn.dataset.label=marker.id;btn.dataset.kind=marker.kind;
      btn.title='Explore '+marker.label;btn.setAttribute('aria-label',btn.title);
      position(btn,box);sheet.appendChild(btn);
    }
    if(content.items.length&&s.lib.TextLayer){
      try{
        const layerJob=new s.lib.TextLayer({textContentSource:content,container:layer,viewport:view});
        jobs.textJob=layerJob;
        await layerJob.render();
      }catch{layer.remove();}
      if(!current())return;jobs.textJob=null;
    }
  return {info,lines,view};
}
