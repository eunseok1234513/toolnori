'use strict';
const $=id=>document.getElementById(id);
const tool=document.body.dataset.tool;
document.querySelector('form').onsubmit=e=>e.preventDefault();
if(tool==='count'){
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

}
if(tool==='lines'){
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
dedup();
}
if(tool==='dates'){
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
today();
}
if(tool==='percent'){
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
 $('base').placeholder=ratio?'예) 40':'예) 50000';
 $('rate').placeholder=ratio?'예) 8':'예) 20';
 $('base').value=$('rate').value='';calculate();
};
calculate();
}

window.addEventListener('pagehide',()=>{if($('clear'))$('clear').click();if($('wipe'))$('wipe').click()});
