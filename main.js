const $=id=>document.getElementById(id);
const filters=[...document.querySelectorAll('.filters button')];
const tabs=[$('saved'),$('recent')];
const norm=s=>s.replace(/\s+/g,'').toLowerCase();
const cards=[...document.querySelectorAll('.card')].map(link=>{
 const id=link.hostname===location.hostname?link.pathname.slice(1):'phishguard';
 const item=link.parentElement;
 ToolNori.star(item,id,link.querySelector('strong').textContent);
 if(id==='phishguard')link.addEventListener('click',()=>ToolNori.visit(id));
 return {item,id,tag:link.dataset.tag,keywords:norm(link.dataset.tag+link.textContent)};
});
$('saved').insertAdjacentHTML('afterbegin',ToolNori.starIcon);
let mode='all',category='전체';
function render(){
 const q=norm($('q').value);
 const ids=ToolNori.list(mode);
 const tab=tabs.find(t=>t.id===mode);
 for(const t of tabs)t.ariaPressed=String(t===tab);
 for(const f of filters)f.ariaPressed=String(!tab&&f.textContent===category);
 $('heading').textContent=tab?tab.textContent:'도구 모음';
 $('erase').hidden=mode!=='recent'||!ids.length;
 let count=0;
 for(const c of cards){
   const included=tab?ids.includes(c.id):category==='전체'||c.tag.startsWith(category);
   c.item.hidden=!included||!c.keywords.includes(q);
   if(!c.item.hidden)count++;
 }
 const grid=document.querySelector('.grid');
 const order=tab?[...cards].sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)):cards;
 order.forEach((c,i)=>{if(grid.children[i]!==c.item)grid.insertBefore(c.item,grid.children[i])});
 $('count').textContent=count;
 $('empty').hidden=count>0;
 $('notice').textContent=q||!tab?'일치하는 도구가 없어요.':mode==='saved'?'도구의 별을 눌러 즐겨찾기에 추가하세요.':'최근에 연 도구가 여기에 표시돼요.';
}
for(const t of tabs)t.onclick=()=>{
 mode=mode===t.id?'all':t.id;
 category='전체';
 $('q').value='';
 render();
 $('tools').scrollIntoView();
};
for(const f of filters)f.onclick=()=>{
 mode='all';category=f.textContent;render();
};
$('q').oninput=render;
$('reset').onclick=()=>{$('q').value='';filters[0].click()};
$('erase').onclick=ToolNori.clear;
window.addEventListener('nori:update',render);
render();
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!document.querySelector('dialog[open]')&&document.activeElement!==$('q')){e.preventDefault();$('q').focus()}
});
for(const d of document.querySelectorAll('dialog')){
 const x=document.createElement('button');x.className='close';x.textContent='×';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();d.append(x);
}
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>$(b.dataset.open).showModal();
window.addEventListener('pagehide',()=>document.querySelector('dialog[open]')?.close());
