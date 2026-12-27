(() => {
 const memory=new Map();
 function read(key){
   try{return memory.has(key)?memory.get(key):JSON.parse(localStorage.getItem('tn-'+key))}
   catch{return null}
 }
 function write(key,value){
   try{localStorage.setItem('tn-'+key,JSON.stringify(value));memory.delete(key)}
   catch{memory.set(key,value)}
   window.dispatchEvent(new Event('nori:update'));
 }
 function list(key){
   const ids=read(key);
   return Array.isArray(ids)?ids.filter(id=>typeof id==='string' && /^[a-z-]+$/.test(id)):[];
 }
 function visit(id){write('recent',[id,...list('recent').filter(x=>x!==id)].slice(0,6))}
 const starIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1Z"/></svg>';
 function star(parent,id,name){
   const btn=document.createElement('button');
   btn.className='star';
   btn.type='button';
   btn.innerHTML=starIcon;
   btn.setAttribute('aria-label',name+' 즐겨찾기');
   function refresh(){
     const on=list('saved').includes(id);
     btn.setAttribute('aria-pressed',String(on));
     btn.title=on?'즐겨찾기 해제':'즐겨찾기 추가';
   }
   btn.onclick=()=>{
     const ids=list('saved');
     write('saved',ids.includes(id)?ids.filter(x=>x!==id):[id,...ids]);
   };
   parent.append(btn);
   window.addEventListener('nori:update',refresh);
   refresh();
 }
 window.ToolNori={list,visit,star,starIcon,clear:()=>write('recent',[])};
 const system=matchMedia('(prefers-color-scheme: dark)');
 const toggle=document.createElement('button');
 toggle.className='theme';
 toggle.setAttribute('aria-label','다크 모드');
 function sync(){
   const dark=(read('theme')|| (system.matches?'dark':'light'))==='dark';
   document.documentElement.dataset.theme=dark?'dark':'light';
   toggle.setAttribute('aria-pressed',String(dark));
   toggle.title=dark?'라이트 모드':'다크 모드';
   toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(dark?
   '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>':
   '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>')+'</svg>';
 }
 toggle.onclick=()=>write('theme',toggle.ariaPressed==='true'?'light':'dark');
 sync();
 window.addEventListener('nori:update',sync);
 system.addEventListener('change',sync);
 for(const event of ['storage','pageshow'])window.addEventListener(event,()=>window.dispatchEvent(new Event('nori:update')));
 document.addEventListener('DOMContentLoaded',()=>{
   const bar=document.querySelector('header .bar');
   if(!bar)return;
   const id=document.body.dataset.page;
   if(id){
     visit(id);
     star(bar,id,document.querySelector('h1').textContent);
   }
   bar.append(toggle);
 });
})();
