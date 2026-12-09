/* App layout helper: on the bottom navigation bar (narrow screens), keep the
   active destination scrolled into view. Presentation only; no state. */
(function(){
  if(typeof document==='undefined'||typeof window==='undefined')return;
  function centerActive(){
    const nav=document.getElementById('mainTabs');
    if(!nav||!window.matchMedia||!window.matchMedia('(max-width: 1023px)').matches)return;
    const active=nav.querySelector('.lx-nav-item.is-active');
    if(!active||nav.scrollWidth<=nav.clientWidth)return;
    const left=active.offsetLeft-(nav.clientWidth-active.offsetWidth)/2;
    nav.scrollLeft=Math.max(0,left);
  }
  function start(){
    const nav=document.getElementById('mainTabs');
    if(!nav)return;
    centerActive();
    if(typeof MutationObserver==='function'){
      let queued=false;
      new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;centerActive();});})
        .observe(nav,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
    }
    if(window.addEventListener)window.addEventListener('resize',centerActive);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
