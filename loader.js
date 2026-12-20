/* Story Compass loading screen: a full-screen compass that covers the page, and blocks taps and keys, until it is ready. */
(function(){
var d=document,root=d.documentElement,me=d.currentScript,video=!!me&&me.hasAttribute('data-video'),SPIN=2600;
var css=d.createElement('style');
css.textContent='#ld{position:fixed;inset:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:min(4vh,30px);padding:20px;text-align:center;cursor:wait;touch-action:none;user-select:none;-webkit-user-select:none;background:transparent;color:#fff;font:400 clamp(28px,4.6vmin,46px)/1.2 "Patrick Hand",Andika,Arial,sans-serif}'
+'#ld.on{display:flex}#ld.full{background:#0b535a radial-gradient(circle at 50% 42%,#1c8b94,#0b535a 62%)}#ld>*{visibility:hidden}#ld.see>*{visibility:visible}'
+'#ld .cmp{position:relative;width:min(56vmin,320px);aspect-ratio:1;flex:none}#ld svg{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block;overflow:visible}'
+'#ld .ndl{position:absolute;inset:0;will-change:transform;animation:ldspin '+SPIN+'ms cubic-bezier(.45,.05,.4,1) infinite}'
+'@keyframes ldspin{0%{transform:rotate(0)}12%{transform:rotate(-24deg)}62%{transform:rotate(752deg)}74%{transform:rotate(704deg)}84%{transform:rotate(730deg)}92%{transform:rotate(715deg)}100%{transform:rotate(720deg)}}'
+'@keyframes ldsway{50%{transform:rotate(24deg)}}'
+'#ld p{margin:0;min-height:1.2em;max-width:16em;-webkit-text-stroke:7px #24323b;paint-order:stroke fill}'
+'#ld a{font:400 22px/1.2 "Patrick Hand",Andika,Arial,sans-serif;color:#24323b;background:#ffb9a3;border:3px solid #24323b;border-radius:14px;padding:13px 24px;text-decoration:none;cursor:pointer}#ld a[hidden]{display:none}#ld a:focus-visible{outline:4px solid #fff;outline-offset:3px}'
+'@media(prefers-reduced-motion:reduce){#ld .ndl{animation:ldsway 5s ease-in-out infinite}}@media print{#ld{display:none!important}}';
(d.head||root).appendChild(css);

var ticks='';for(var i=0;i<24;i++)ticks+='<path d="M100 34v'+(i%6?6:0)+'" transform="rotate('+i*15+' 100 100)"/>';
var box=d.createElement('div');box.id='ld';
box.innerHTML='<div class="cmp" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="10" r="9" fill="none" stroke="#24323b" stroke-width="11"/><circle cx="100" cy="10" r="9" fill="none" stroke="#e2a12e" stroke-width="5"/>'
+'<circle cx="100" cy="104" r="88" fill="#24323b"/><circle cx="100" cy="104" r="83" fill="#e2a12e"/><path d="M30 78A75 75 0 0 1 92 29" fill="none" stroke="#ffe39a" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="104" r="69" fill="#fff6dc" stroke="#24323b" stroke-width="5"/>'
+'<g transform="translate(0 4)"><g stroke="#8a6a3c" stroke-width="3" stroke-linecap="round">'+ticks+'</g><path d="M100 62l9 29 29 9-29 9-9 29-9-29-29-9 29-9z" fill="#f0d9a4"/>'
+'<g font-family="Andika,Arial,sans-serif" font-weight="700" font-size="22" text-anchor="middle" fill="#24323b"><text x="100" y="57" fill="#c9281f">N</text><text x="152" y="108">E</text><text x="100" y="160">S</text><text x="47" y="108">W</text></g></g></svg>'
+'<div class="ndl" style="transform-origin:50% 52%"><svg viewBox="0 0 200 200"><g transform="translate(0 4)" stroke="#24323b" stroke-width="4.5" stroke-linejoin="round"><path d="M100 61l11 39H89z" fill="#e5352b"/><path d="M100 139l11-39H89z" fill="#0f7f89"/><circle cx="100" cy="100" r="9" fill="#ffd23f"/></g></svg></div></div>'
+'<p role="status"></p><a href="#" hidden></a>';
var say=box.querySelector('p'),link=box.querySelector('a'),ndl=box.querySelector('.ndl');
root.appendChild(box);

var run=0,seenAt=0,timers=[];
function clear(){timers.forEach(clearTimeout);timers=[]}
function later(f,ms){timers.push(setTimeout(f,ms))}
function see(){if(box.classList.contains('see'))return;seenAt=Date.now();
  ndl.style.animationDelay=-(seenAt%SPIN)+'ms';box.classList.add('full','see');say.textContent='Loading…'}
// Block the page at once. The compass itself only appears if the wait is long enough to notice.
function open(full,wait){run++;clear();box.classList.add('on');if(full)box.classList.add('full');
  later(see,wait);later(function(){say.textContent='Still loading. The internet is slow.'},9000);return run}
function close(n){if(n!==run)return;var left=box.classList.contains('see')?600-(Date.now()-seenAt):0;
  clear();later(function(){box.className='';say.textContent='';link.hidden=true},Math.max(0,left))}
function offer(text,label,href,act){see();say.textContent=text;link.textContent=label;link.href=href;link.onclick=act||null;link.hidden=false}

['keydown','keyup','keypress'].forEach(function(t){addEventListener(t,function(e){
  if(!box.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key))return;
  if(!link.hidden&&(e.key==='Enter'||e.key==='Tab')){if(d.activeElement!==link){e.preventDefault();link.focus()}else if(e.key==='Tab')e.preventDefault();e.stopImmediatePropagation();return}
  e.preventDefault();e.stopImmediatePropagation()},true)});
box.addEventListener('wheel',function(e){e.preventDefault()},{passive:false});

// Which pictures does a screen need?
var have={};
function bg(el){var u=[],m,r=/url\("?([^")]+)"?\)/g,s=getComputedStyle(el).backgroundImage;while((m=r.exec(s)))if(m[1].slice(0,5)!=='data:')u.push(m[1]);return u}
function fetchBg(u){return new Promise(function(ok){var i=new Image();i.onload=i.onerror=function(){have[u]=1;ok()};i.src=u})}
function waits(s){var w=[];
  [].forEach.call(s.querySelectorAll('img'),function(i){if(i.complete)return;i.fetchPriority='high';
    w.push(new Promise(function(ok){i.addEventListener('load',ok,{once:true});i.addEventListener('error',ok,{once:true})}))});
  bg(s).forEach(function(u){if(!have[u])w.push(fetchBg(u))});return w}
function max(p,ms){return Promise.race([p,new Promise(function(ok){setTimeout(ok,ms)})])}
// A picture that never arrives must not lock a student out, so the page opens after 15 seconds whatever happens.
function screen(s){var w=waits(s);if(!w.length){if(box.classList.contains('on'))close(run);return}
  var n=open(false,200);max(Promise.all(w),15000).then(function(){close(n)})}

var first=open(true,150);
function start(){
  if(video){
    var back=d.getElementById('home'),f=window.film;
    if(!f){offer('The video didn’t load.','Try again',location.href,function(e){e.preventDefault();location.reload()});return}
    f.ready.then(function(){close(first)},function(){close(first)});return}
  var s=d.querySelector('.screen.on'),w=s?waits(s):[];
  if(d.fonts&&d.fonts.ready)w.push(max(d.fonts.ready,3000));
  max(Promise.all(w),15000).then(function(){close(first)});
  var m=d.querySelector('main');
  if(m)new MutationObserver(function(l){l.forEach(function(x){if(x.target.matches('.screen.on')&&!/\bon\b/.test(x.oldValue||''))screen(x.target)})}).observe(m,{attributes:true,attributeOldValue:true,attributeFilter:['class'],subtree:true});
  // Once the page is ready, quietly fetch the other screens' backgrounds so "Next" doesn't have to wait.
  function ahead(){[].forEach.call(d.querySelectorAll('.screen:not(.on)'),function(x){var c=x.cloneNode(false);c.classList.add('on');c.style.display='none';x.parentNode.appendChild(c);var u=bg(c);c.remove();u.forEach(function(v){if(!have[v])fetchBg(v)})})}
  if(d.readyState==='complete')ahead();else addEventListener('load',ahead)}
if(video)later(function(){var b=d.getElementById('home');if(b)offer('Still loading. The internet is slow.','Go back',b.href,function(){try{sessionStorage.setItem('goto','song')}catch(e){}})},25000);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();

// Going to another page of the site: cover this one until the new one takes over.
addEventListener('click',function(e){
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!e.target.closest)return;
  var a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download')||a.origin!==location.origin||!/(\.html|\/)$/.test(a.pathname))return;
  if(a.pathname===location.pathname&&a.search===location.search&&a.hash)return;
  if(a===link)return;
  var n=open(false,200);setTimeout(function(){close(n)},20000)});
addEventListener('pageshow',function(e){if(e.persisted){run++;clear();box.className='';link.hidden=true}});
})();
