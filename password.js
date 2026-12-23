'use strict';
const $=id=>document.getElementById(id);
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

window.addEventListener('pagehide',()=>{
  $('output').value='';
  $('msg').textContent='';
});
window.addEventListener('pageshow',generate);
