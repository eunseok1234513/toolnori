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
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null;
function size(text){
 if(!segmenter)return Array.from(text).length;
 let n=0;for(const part of segmenter.segment(text))n++;return n;
}
function count(){
 const t=$('words').value;
 const counts=[size(t),size(t.replace(/\s/g,'')),(t.match(/\S+/g)||[]).length,new TextEncoder().encode(t).length];
 $('stats').replaceChildren(...['공백 포함','공백 제외','단어','바이트'].map((name,i)=>{
 const item=document.createElement('span'),b=document.createElement('b');
 b.textContent=counts[i].toLocaleString('ko-KR');item.append(name,b);return item;
 }));
}
$('words').oninput=count;
$('clear').onclick=()=>{$('words').value='';count();$('words').focus()};
function randomIndex(n){
 const bytes=new Uint8Array(1);
 do{crypto.getRandomValues(bytes)}while(bytes[0]>=256-256%n);
 return bytes[0]%n;
}
function generate(){
 const groups=['abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
 if($('digits').checked)groups.push('0123456789');
 if($('symbols').checked)groups.push('!@#$%&*+-=?_');
 const chars=groups.join(''),len=Number($('len').value);
 let pwd;
 do{pwd=Array.from({length:len},()=>chars[randomIndex(chars.length)]).join('')}
 while(!groups.every(g=>[...pwd].some(c=>g.includes(c))));
 $('output').value=pwd;$('num').textContent=len;$('msg').textContent='';
}
for(const id of ['len','digits','symbols'])$(id).oninput=generate;
$('again').onclick=generate;
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('output').value);$('msg').textContent='복사했어요. 클립보드에 남을 수 있어요.'}
 catch{$('output').select();$('msg').textContent='선택된 비밀번호를 직접 복사하세요.'}
};
for(const d of document.querySelectorAll('dialog')){
 const x=document.createElement('button');x.className='close';x.textContent='×';x.setAttribute('aria-label','닫기');x.onclick=()=>d.close();d.append(x);
 d.onclose=()=>{$('words').value='';$('output').value='';$('msg').textContent='';count()};
}
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>{
 const id=b.dataset.open;
 if(id==='pw')generate();
 if(id==='count')count();
 $(id).showModal();
};
window.addEventListener('pagehide',()=>{$('words').value='';$('output').value='';document.querySelector('dialog[open]')?.close()});

function dedup(){
 const lines=$('raw').value.split('\n').map(x=>$('trim').checked?x.trim():x).filter(x=>x.trim());
 const unique=[...new Set(lines)];
 $('unique').value=unique.join('\n');
 $('summary').textContent=lines.length+'줄 중 '+(lines.length-unique.length)+'줄 제거 · 결과 '+unique.length+'줄';
 $('copyLines').disabled=!unique.length;
}
$('trim').onchange=$('raw').oninput=dedup;
$('wipe').onclick=()=>{$('raw').value='';dedup();$('raw').focus()};
$('copyLines').onclick=async()=>{
 try{await navigator.clipboard.writeText($('unique').value);$('summary').textContent='정리한 목록을 복사했어요.'}
 catch{$('unique').select();$('summary').textContent='선택한 목록을 직접 복사하세요.'}
};
function dates(){
 const days=($('end').valueAsNumber-$('start').valueAsNumber)/86400000;
 $('days').textContent=!Number.isFinite(days)?'두 날짜를 선택하세요.':days===0?'D-Day · 같은 날이에요.':days>0?'D−'+days+' · 목표일까지 '+days+'일':'D+'+(-days)+' · 목표일에서 '+(-days)+'일 지남';
}
function today(){
 const d=new Date();
 $('start').value=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
 dates();
}
$('today').onclick=today;
$('start').oninput=$('end').oninput=dates;
const fmt=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2});
function calculate(){
 const a=$('base').valueAsNumber,b=$('rate').valueAsNumber;
 const ratio=$('mode').selectedIndex===1;
 $('result').textContent=!Number.isFinite(a+b)?'숫자 두 개를 입력하세요.':
 a<0||b<0?'0 이상의 숫자를 입력하세요.':
 ratio?a===0?'전체는 0보다 커야 해요.':Number.isFinite(b/a*100)?fmt(b/a*100)+'%':'입력 범위를 확인하세요.':
 b>100?'할인율은 100%까지 입력하세요.':
 fmt(a*(b/100))+'원 할인 · 최종 '+fmt(a*((100-b)/100))+'원';
}
$('base').oninput=$('rate').oninput=calculate;
$('mode').onchange=()=>{
 const ratio=$('mode').selectedIndex===1;
 $('first').textContent=ratio?'전체':'원래 가격 (원)';
 $('second').textContent=ratio?'부분':'할인율 (%)';
 $('base').value=$('rate').value='';calculate();
};
$('lines').addEventListener('close',()=>{$('raw').value='';dedup()});
$('percent').addEventListener('close',()=>$('mode').onchange());
$('dates').addEventListener('close',()=>{$('end').value='';today()});
dedup();today();calculate();
