'use strict';

// Resolve the section at the reading line instead of whichever observer entry
// happens to arrive last while the page is scrolling through tall galleries.
(() => {
  const links = [...document.querySelectorAll('.nav-inner nav a')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  let frame = 0, destination = null, settle;
  function mark(id) {
    for (const link of links) {
      const active = link.hash === '#' + id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function update() {
    frame = 0;
    const line = document.querySelector('.site-header').getBoundingClientRect().bottom + 36;
    if (destination) {
      const target = document.getElementById(destination);
      if (target && Math.abs(target.getBoundingClientRect().top - line) > 40) {
        mark(destination);
        return;
      }
      destination = null;
    }
    let current = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) current = section.id;
      else break;
    }
    mark(current);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  function release() { destination = null; schedule(); }
  for (const link of links) link.addEventListener('click', () => {
    destination = link.hash.slice(1);
    mark(destination);
    clearTimeout(settle);
    settle = setTimeout(release, 1300);
  });
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('scrollend', release, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  addEventListener('hashchange', schedule);
  // Manual input immediately releases the anchor-click highlight.
  for (const type of ['wheel', 'touchstart']) addEventListener(type, release, {passive:true});
  document.fonts.ready.then(schedule);
  schedule();
})();
