const $=id=>document.getElementById(id);
const filters=[...document.querySelectorAll('.filters button')];
const cards=[...document.querySelectorAll('.card')];
const norm=s=>s.replace(/\s+/g,'').toLowerCase();
function search(){
 const q=norm($('q').value);
 const type=filters.find(b=>b.ariaPressed==='true').textContent;
 for(const c of cards)c.hidden=!(type==='전체'||c.dataset.tag.startsWith(type))||!norm(c.dataset.tag+c.textContent).includes(q);
 $('empty').hidden=cards.some(c=>!c.hidden);
}
for(const b of filters)b.onclick=()=>{filters.forEach(f=>f.setAttribute('aria-pressed',String(f===b)));search()};
$('q').oninput=search;
$('reset').onclick=()=>{$('q').value='';filters[0].click()};
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!document.querySelector('dialog[open]')&&document.activeElement!==$('q')){e.preventDefault();$('q').focus()}
});
for(const d of document.querySelectorAll('dialog')){
 const x=document.createElement('button');x.className='close';x.textContent='×';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();d.append(x);
}
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>$(b.dataset.open).showModal();
window.addEventListener('pagehide',()=>document.querySelector('dialog[open]')?.close());
