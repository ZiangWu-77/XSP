'use strict';
(() => {
 const film=document.querySelector('#showcase-film');
 if(!film)return;
 const screen=film.closest('.film-screen'),toggle=document.querySelector('#film-toggle');
 const seek=document.querySelector('#film-seek'),timer=document.querySelector('#film-time');
 const sound=document.querySelector('#film-sound'),captions=document.querySelector('#film-captions');
 const fullscreen=document.querySelector('#film-fullscreen'),watch=document.querySelector('#watch-film');
 let inView=false,scrubPointer=null,resumeAfterScrub=false,pendingSeek=null;
 const status=document.querySelector('#film-status');
 function report(message=''){status.textContent=message;status.hidden=!message;}
 const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 const duration=()=>Number.isFinite(film.duration)?film.duration:Number(seek.max);
 const isFullscreen=()=>document.fullscreenElement===screen||screen.classList.contains('is-expanded')||film.webkitDisplayingFullscreen;
 // Sound is on from the first user-initiated play, including Space. No silent autoplay.
 film.defaultMuted=false;film.muted=false;film.loop=false;film.controls=false;
 document.querySelector('#film-controls').hidden=false;
 function updateTimeline(time){
  const length=duration();
  if(!(length>0))return;
  seek.max=length;seek.value=Math.max(0,Math.min(length,time));
  seek.style.setProperty('--film-progress',100*time/length+'%');
  seek.setAttribute('aria-valuetext',stamp(time)+' of '+stamp(length));
  timer.textContent=stamp(time)+' / '+stamp(length);
 }
 function sync(){
  const playing=!film.paused;
  screen.classList.toggle('is-playing',playing);screen.classList.toggle('is-paused',!playing);
  screen.classList.toggle('is-muted',film.muted);
  toggle.setAttribute('aria-label',playing?'Pause film':'Play film');
  sound.setAttribute('aria-label',film.muted?'Unmute film':'Mute film');
  sound.setAttribute('aria-pressed',String(!film.muted));
  if(scrubPointer===null)updateTimeline(pendingSeek??film.currentTime);
 }
 function play(){
  // Call play directly inside the click/key handler: keep audible playback
  // attached to its user gesture and leave all media requests to the browser.
  report(film.readyState<3?'Loading film…':'');film.preload='auto';
  if(film.error)film.load();
  if(film.ended)film.currentTime=0;
  film.play().catch(error=>{
   if(error.name!=='AbortError')report(error.name==='NotAllowedError'?'Press Play to start the film with sound.':'The film could not start. Press Play to retry, or download the MP4 below.');
   sync();
  });
 }
 function pause(){film.pause();report();sync();}
 function togglePlayback(){if(film.paused)play();else pause();}
 function applyPendingSeek(){
  if(pendingSeek!==null&&film.readyState>=1){
   if(Math.abs(film.currentTime-pendingSeek)>.01)film.currentTime=pendingSeek;
   pendingSeek=null;
  }
 }
 function seekTo(time){
  report();pendingSeek=Math.max(0,Math.min(duration(),time));
  updateTimeline(pendingSeek);film.preload='auto';applyPendingSeek();
 }
 function startAt(time){seekTo(time);play();}
 ['loadedmetadata','durationchange','timeupdate','play','pause','ended','volumechange','seeked'].forEach(event=>film.addEventListener(event,sync));
 film.addEventListener('loadedmetadata',applyPendingSeek);
 film.addEventListener('playing',()=>report());
 film.addEventListener('waiting',()=>{if(!film.paused)report('Loading film…');});
 film.addEventListener('error',()=>report('The film could not load. Press Play to retry, or download the MP4 below.'));
 toggle.addEventListener('click',togglePlayback);
 film.addEventListener('click',()=>{screen.focus({preventScroll:true});togglePlayback();});
 sound.addEventListener('click',()=>{film.muted=!film.muted;sync();});
 captions.addEventListener('click',()=>{
  const track=film.textTracks[0];if(!track)return;
  const show=track.mode!=='showing';track.mode=show?'showing':'hidden';
  captions.setAttribute('aria-pressed',String(show));
 });
 // Absolute pointer positioning makes track clicks and thumb drags seek directly.
 // Keep timeupdate from moving the thumb underneath the pointer during a drag.
 function seekFromPointer(event){
  const box=seek.getBoundingClientRect(),inset=7;
  const fraction=Math.max(0,Math.min(1,(event.clientX-box.left-inset)/(box.width-2*inset)));
  seekTo(fraction*duration());
 }
 seek.addEventListener('pointerdown',event=>{
  if(event.button!==0||scrubPointer!==null)return;
  event.preventDefault();seek.focus({preventScroll:true});
  scrubPointer=event.pointerId;resumeAfterScrub=!film.paused;pause();
  seek.setPointerCapture(event.pointerId);seekFromPointer(event);
 });
 seek.addEventListener('pointermove',event=>{if(event.pointerId===scrubPointer)seekFromPointer(event);});
 function finishScrub(event){
  if(event.pointerId!==scrubPointer)return;
  const pointer=scrubPointer;scrubPointer=null;
  if(seek.hasPointerCapture(pointer))seek.releasePointerCapture(pointer);
  if(resumeAfterScrub&&!document.hidden&&(inView||isFullscreen()))play();
  resumeAfterScrub=false;sync();
 }
 ['pointerup','pointercancel','lostpointercapture'].forEach(event=>seek.addEventListener(event,finishScrub));
 seek.addEventListener('input',()=>{if(scrubPointer===null)seekTo(Number(seek.value));});
 function syncFullscreen(){
  const active=Boolean(isFullscreen());
  fullscreen.setAttribute('aria-label',active?'Exit fullscreen':'View film fullscreen');
  fullscreen.setAttribute('aria-pressed',String(active));
 }
 function expandInline(){
  screen.classList.add('is-expanded');document.body.classList.add('film-expanded');
  screen.focus({preventScroll:true});syncFullscreen();
 }
 function exitFullscreen(){
  if(screen.classList.contains('is-expanded')){
   screen.classList.remove('is-expanded');document.body.classList.remove('film-expanded');
   fullscreen.focus({preventScroll:true});
  }
  if(document.fullscreenElement===screen)document.exitFullscreen().catch(()=>{});
  if(film.webkitDisplayingFullscreen&&film.webkitExitFullscreen)film.webkitExitFullscreen();
  syncFullscreen();
 }
 fullscreen.addEventListener('click',()=>{
  if(isFullscreen()){exitFullscreen();return;}
  if(screen.requestFullscreen)screen.requestFullscreen().then(syncFullscreen).catch(expandInline);
  else if(film.webkitEnterFullscreen){try{film.webkitEnterFullscreen();}catch{expandInline();}}
  else expandInline();
 });
 document.addEventListener('fullscreenchange',syncFullscreen);
 film.addEventListener('webkitbeginfullscreen',syncFullscreen);
 film.addEventListener('webkitendfullscreen',syncFullscreen);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&isFullscreen()){event.preventDefault();exitFullscreen();return;}
  if(event.code!=='Space'&&event.key!==' ')return;
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||document.querySelector('dialog[open]'))return;
  const target=event.target;
  if(target.isContentEditable||target.closest('textarea,select,input:not(#film-seek)'))return;
  const withinPlayer=screen.contains(target)||target===watch||target.closest('.film-chapters');
  if(!withinPlayer&&(!inView||target.closest('button,a,[role=button]')))return;
  event.preventDefault();
  if(!event.repeat)togglePlayback();
 });
 watch.addEventListener('click',()=>{
  document.querySelector('#film').scrollIntoView({behavior:'instant',block:'center'});
  startAt(0);screen.focus({preventScroll:true});
 });
 document.querySelectorAll('[data-film-time]').forEach(button=>button.addEventListener('click',()=>startAt(Number(button.dataset.filmTime))));
 new IntersectionObserver(entries=>{
  inView=entries[0].isIntersecting;
  if(!inView&&!isFullscreen()&&scrubPointer===null)pause();
 },{threshold:.3}).observe(film);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 sync();syncFullscreen();
})();
