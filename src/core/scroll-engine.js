// Native scroll is the sole motion clock. Nothing intercepts scrolling or rewrites history.
import { updateScene } from './scene-director.js';
import { chooseChapter, clamp } from './character-controller.js';

export function createScrollEngine() {
  const chapters = [...document.querySelectorAll('main .chapter')];
  const links = [...document.querySelectorAll('.chapter-nav a[href^="#"]')];
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const scene of scenes) scene.setAttribute('data-moving', '');
  let pending = 0, active = '', destroyed = false;
  const render = () => {
    pending = 0;
    if (destroyed || document.hidden) return;
    const height = window.innerHeight;
    const width = window.innerWidth;
    const id = chooseChapter(chapters.map(chapter => ({id:chapter.id, ...bounds(chapter)})), Math.min(height*.47, 350), height, document.documentElement.scrollHeight - window.scrollY <= height + 2);
    if (id !== active) {
      active = id;
      for (const link of links) {
        if (link.hash === '#'+id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
    for (const scene of scenes) {
      const rect = scene.getBoundingClientRect();
      if (rect.bottom < -30 || rect.top > height+30) continue;
      const progress = clamp((height - rect.top) / Math.max(1,height + rect.height), 0, 1);
      updateScene(scene, progress, reduced.matches || width <= 760 || height <= 520);
    }
  };
  function bounds(node) { const {top,bottom} = node.getBoundingClientRect(); return {top,bottom}; }
  const request = () => {
    if (!pending && !destroyed && !document.hidden) pending = requestAnimationFrame(render);
  };
  const reset = () => {
    if(reduced.matches) for(const scene of scenes)updateScene(scene,.5,true);
    request();
  };
  function visibility() {
    if(document.hidden && pending) {cancelAnimationFrame(pending);pending=0;}
    else request();
  }
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',reset,{passive:true});
  window.addEventListener('hashchange',request);
  window.addEventListener('pageshow',request);
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',reset);
  document.fonts?.ready.then(request);
  request();
  return ()=> {
    destroyed=true;if(pending)cancelAnimationFrame(pending);
    window.removeEventListener('scroll',request);
    window.removeEventListener('resize',reset);
    window.removeEventListener('hashchange',request);
    window.removeEventListener('pageshow',request);
    document.removeEventListener('visibilitychange',visibility);
    reduced.removeEventListener('change',reset);
  };
}
