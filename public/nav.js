(()=>{const n=document.querySelector('.site-nav');if(!n)return;
const t=n.querySelector('.tog'),m=n.querySelector('.links'),hero=document.querySelector('[data-hero]');
/* Keyboard users: after an in-page jump, move focus to the destination heading (no extra scroll). */
let pend=null;const focusDest=h=>{const s=document.getElementById(h.slice(1));if(!s)return;const x=s.matches('h1,h2,h3')?s:s.querySelector('h1,h2')||s;if(!x.hasAttribute('tabindex'))x.setAttribute('tabindex','-1');x.setAttribute('data-nav-target','');x.focus({preventScroll:true})};
const set=o=>{n.classList.toggle('open',o);t.setAttribute('aria-expanded',String(o));t.setAttribute('aria-label',o?'Close menu':'Open menu')};
t.addEventListener('click',e=>{const o=!n.classList.contains('open');set(o);if(o&&e.detail===0)m.querySelector('a').focus()});
n.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;set(false);
if(!a.hash||a.pathname!==location.pathname)return;
if(a.hash===location.hash){const x=document.getElementById(a.hash.slice(1));if(x){e.preventDefault();x.scrollIntoView()}if(e.detail===0)focusDest(a.hash)}
else if(e.detail===0){const id=a.hash;pend=id;setTimeout(()=>{if(pend===id)pend=null},1500)}});
document.addEventListener('click',e=>{if(!n.contains(e.target))set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){set(false);t.focus()}});
const mq=matchMedia('(min-width:761px)'),onMq=e=>{if(e.matches)set(false)};
if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq);/* iOS 13 and older */
const sc=()=>n.classList.toggle('is-scrolled',hero&&hero.offsetParent!==null?hero.getBoundingClientRect().bottom<n.getBoundingClientRect().bottom:scrollY>24);
let f=0;addEventListener('scroll',()=>{f||(f=requestAnimationFrame(()=>{f=0;sc()}))},{passive:true});addEventListener('resize',sc);addEventListener('hashchange',()=>{requestAnimationFrame(sc);if(pend){const id=pend;pend=null;requestAnimationFrame(()=>focusDest(id))}});addEventListener('pageshow',sc);sc()})();
