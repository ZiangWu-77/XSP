'use strict';
function setReveal(stage,value){
 const n=Math.max(0,Math.min(100,Number(value)));stage.style.setProperty('--reveal',n+'%');
 const input=stage.querySelector('.reveal-range');input.value=n;input.setAttribute('aria-valuetext',Math.round(n)+' percent original model');
 stage.querySelector('.original-tag').style.opacity=Math.min(1,n/10);stage.querySelector('.xsp-tag').style.opacity=Math.min(1,(100-n)/10);
}
function configureReveal(stage,original,pruned,originalLabel,prunedLabel){
 stage.style.setProperty('--ratio',pruned.width/pruned.height);
 const a=stage.querySelector('.reveal-original img'),b=stage.querySelector('.reveal-base');
 a.src=original.src;a.alt='Original model · '+originalLabel;a.width=original.width;a.height=original.height;
 b.src=pruned.src;b.alt='XSP pruned model · '+prunedLabel;b.width=pruned.width;b.height=pruned.height;
 stage.querySelector('.original-tag').textContent='Original · '+originalLabel;stage.querySelector('.xsp-tag').textContent=prunedLabel;
 setReveal(stage,50);
}
function bindReveal(stage){
 const input=stage.querySelector('.reveal-range');let pointer=null;
 const at=e=>{const r=stage.getBoundingClientRect();setReveal(stage,100*(e.clientX-r.left)/r.width);};
 input.addEventListener('input',()=>setReveal(stage,input.value));
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||input.getClientRects().length===0)return;e.preventDefault();pointer=e.pointerId;stage.setPointerCapture(e.pointerId);input.focus({preventScroll:true});at(e);});
 stage.addEventListener('pointermove',e=>{if(pointer===e.pointerId)at(e);});
 const finish=e=>{if(pointer===e.pointerId){pointer=null;if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);}};
 stage.addEventListener('pointerup',finish);stage.addEventListener('pointercancel',finish);stage.addEventListener('lostpointercapture',()=>{pointer=null;});
 setReveal(stage,50);
}
document.querySelectorAll('[data-slider]').forEach(bindReveal);
function initFeaturedComparison(examples,openExampleCallback){
 const picks=[['h3-landscape_07','H3 · Landscape'],['h3-poster_fashion_08','H3 · Typography'],['h3-portrait_12','H3 · Portrait'],['h3-wildlife_04','H3 · Wildlife'],['qwen-stilllife_09','Qwen · Still life'],['qwen-portrait_05','Qwen · Portrait']];
 const stage=document.querySelector('#featured-comparison'),rail=document.querySelector('#comparison-samples');let current;
 function select(e){current=e;configureReveal(stage,e.original,e.pruned,e.originalLabel,e.prunedLabel);document.querySelector('#featured-title').textContent=e.title;rail.querySelectorAll('button').forEach(b=>{const on=b.dataset.id===e.id;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});}
 for(const [id,title] of picks){const e=examples.find(x=>x.id===id);if(!e)continue;const b=document.createElement('button');b.className='comparison-sample';b.dataset.id=id;b.setAttribute('aria-label',title+': '+e.title);b.setAttribute('aria-pressed','false');const im=document.createElement('img');im.src=e.thumbnail;im.alt='';im.width=128;im.height=78;im.loading='lazy';const label=document.createElement('span');label.textContent=title;b.append(im,label);b.addEventListener('click',()=>select(e));rail.append(b);}
 document.querySelector('#featured-open').addEventListener('click',()=>{if(current)openExampleCallback(current,'generation');});
 select(examples.find(e=>e.id===picks[0][0]));
}
