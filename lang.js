/* Two languages, Hebrew and English. T('עברית','English') picks one; fixed text in the HTML carries its English in data-en. */
const LANG=(()=>{let l;try{l=localStorage.getItem('mls-lang')}catch{}return l==='he'||l==='en'?l:/^(he|iw)/i.test(navigator.language||'')?'he':'en'})();
const T=(he,en)=>LANG==='he'?he:en;
document.documentElement.lang=LANG;document.documentElement.dir=LANG==='he'?'rtl':'ltr';
function translatePage(){
 if(LANG==='en'){for(const e of document.querySelectorAll('[data-en]'))e.textContent=e.dataset.en;for(const e of document.querySelectorAll('[data-en-label]'))e.setAttribute('aria-label',e.dataset.enLabel)}
 for(const b of document.querySelectorAll('.lang')){b.textContent=T('English','עברית');b.lang=T('en','he');b.onclick=()=>{try{localStorage.setItem('mls-lang',T('en','he'))}catch{}location.reload()}}
}
