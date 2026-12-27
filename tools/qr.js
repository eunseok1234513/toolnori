'use strict';
const $=id=>document.getElementById(id);
const form=document.querySelector('form'),canvas=document.querySelector('canvas'),save=$('save');
let url,revision=0;
qrcode.stringToBytes=s=>Array.from(new TextEncoder().encode(s));
function reset(){
 revision++;URL.revokeObjectURL(url);
 save.hidden=canvas.hidden=true;save.removeAttribute('href');$('blank').hidden=false;
 const n=new TextEncoder().encode($('data').value).length;
 $('bytes').textContent=n.toLocaleString()+' / 1,800바이트';
 $('status').textContent=n>1800?'내용을 1,800바이트 이하로 줄여 주세요.':'';
 return n;
}
form.oninput=reset;
form.onsubmit=e=>{
 e.preventDefault();if(reset()>1800)return;
 const s=$('data').value,seq=revision;
 if(!s.trim())return $('status').textContent='링크나 문장을 입력하세요.';
 try{
  const qr=qrcode(0,'M');qr.addData(s,'Byte');qr.make();
  const n=qr.getModuleCount(),w=+$('pixels').value,k=Math.floor(w/(n+8)),pad=Math.floor((w-k*n)/2);
  canvas.width=canvas.height=w;
  const c=canvas.getContext('2d');c.fillStyle='white';c.fillRect(0,0,w,w);c.fillStyle='black';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect(pad+x*k,pad+y*k,k,k);
  canvas.toBlob(blob=>{
   if(seq!==revision)return;
   if(!blob)return $('status').textContent='PNG를 저장할 수 없어요.';
   save.href=url=URL.createObjectURL(blob);save.download='toolnori-qr.png';
   $('blank').hidden=true;canvas.hidden=save.hidden=false;
   $('status').textContent=w+' × '+w+' px · PNG';
  });
 }catch{$('status').textContent='생성하지 못했어요. 입력 길이를 줄여 보세요.'}
};
