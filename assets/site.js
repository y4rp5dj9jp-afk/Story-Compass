(function(){
var all=function(s,r){return [].slice.call((r||document).querySelectorAll(s))},$=function(i){return document.getElementById(i)};
var S=all('.screen'),by=function(id){return S.filter(function(s){return s.dataset.id===id})[0]};
var back=$('back'),next=$('next'),tip=$('tip'),cur=null,ask=null,last=null;
function store(v){try{if(v===undefined){v=sessionStorage.getItem('goto');sessionStorage.removeItem('goto');return v}sessionStorage.setItem('goto',v)}catch(e){return null}}
function hideTip(){if(tip){tip.hidden=true;last=null}}
function show(id,first){
  var s=by(id)||S[0];id=s.dataset.id;
  if(s===cur)return;
  S.forEach(function(x){x.classList.toggle('on',x===s)});cur=s;hideTip();
  if(!/^story/.test(id))ask=null;
  all('.tabs a').forEach(function(a){if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(back){var i=S.indexOf(s),no='nobar' in s.dataset;document.body.classList.toggle('nobar',no);
    if(!no){back.setAttribute('href','#'+S[i-1].dataset.id);$('count').textContent=s.dataset.n||'';
      next.hidden='last' in s.dataset;next.textContent=ask?'Back to the question':s.dataset.go||'Next';
      next.setAttribute('href','#'+(ask||(S[i+1]||S[0]).dataset.id))}}
  all('.panel',s).forEach(function(p){p.scrollTop=0});
  if(!first){var h=s.querySelector('h1');if(h)h.focus({preventScroll:true})}
}
// Change the screen directly. The address is only updated as an extra, so nothing depends on it.
function go(id){show(id);try{history.pushState({id:id},'','#'+id)}catch(e){}}
window.addEventListener('click',function(e){
  if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||!e.target.closest)return;
  var a=e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href'),k=h.indexOf('#'),page=h.slice(0,k),id=h.slice(k+1);
  if(k<0||/^(https?|mailto):/.test(h))return;
  if(page&&!(by(id)&&location.pathname.split('/').pop()===page)){store(id);return}
  if(!by(id))return;
  e.preventDefault();if(a.dataset.ask)ask=cur.dataset.id;go(id);
},true);
var hash=function(){return location.hash.slice(1)};
addEventListener('popstate',function(e){show(e.state&&e.state.id||hash())});
addEventListener('hashchange',function(){if(by(hash()))show(hash())});
var want=store();show(by(hash())?hash():want,true);
addEventListener('keydown',function(e){if(e.key==='Escape')return hideTip();if(e.altKey||e.ctrlKey||e.metaKey)return;
  var f=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,a;if(!f)return;
  if(back){if(!document.body.classList.contains('nobar')){a=f>0?next:back;if(!a.hidden)go(a.getAttribute('href').slice(1))}}
  else if(cur.matches('.intro')){a=f>0?cur.querySelector('[data-next]').getAttribute('href').slice(1):cur.dataset.prev;if(a)go(a)}});
all('.show').forEach(function(b){b.onclick=function(){b.hidden=true;b.nextElementSibling.hidden=false}});
document.addEventListener('click',function(e){if(!tip)return;var w=e.target.closest('.w');if(!w||w===last)return hideTip();last=w;
  var b=document.createElement('b');b.textContent=w.textContent.toLowerCase();tip.textContent='';tip.appendChild(b);tip.appendChild(document.createTextNode(w.dataset.d));tip.hidden=false});
var fl=$('flip');if(fl)fl.onclick=function(){var b=fl.parentNode.classList.toggle('back');fl.textContent=b?'Look at it in the water':'Turn it back'};
all('.ops').forEach(function(o){var bs=all('button',o),fb=o.nextElementSibling;bs.forEach(function(b,i){b.onclick=function(){
  if(i==o.dataset.a){b.className='yes';bs.forEach(function(x){x.disabled=true});fb.textContent='Yes, that’s right!'}
  else{b.className='no';b.disabled=true;fb.innerHTML='Not this one. <a data-ask="1" href="#'+o.dataset.s+'">Look back at the story</a> and try again.'}}})});
})();
