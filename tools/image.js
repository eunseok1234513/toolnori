'use strict';
const $=id=>document.getElementById(id);
const form=document.querySelector('form'),photo=$('photo'),format=$('format'),save=$('save');
let source,original,result,version=0;
const size=n=>n<1000?n+' B':n<1e6?(n/1000).toFixed(1)+' KB':(n/1e6).toFixed(2)+' MB';
function status(s){$('status').textContent=s}
function reset(){
 version++;
 URL.revokeObjectURL(result);result=null;
 save.hidden=true;save.removeAttribute('href');
 if(original)photo.src=original;
 photo.alt='원본 이미지';status('');
 $('level').textContent=$('quality').value+'%';
 $('qualityBox').hidden=format.value==='png'||!!$('target')?.value;
 $('settings').disabled=!source;
}
async function load(file){
 if(!file)return;
 URL.revokeObjectURL(original);
 original=source=null;photo.hidden=true;photo.removeAttribute('src');$('blank').hidden=false;
 reset();const seq=version;
 $('source').textContent='JPG · PNG · WebP / 최대 30MB, 2,400만 픽셀';
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3e7)return status('30MB 이하 JPG, PNG, WebP 중 하나를 선택하세요.');
 const url=URL.createObjectURL(file);
 const img=new Image();img.src=url;status('이미지를 읽고 있어요…');
 try{
  await img.decode();
  if(seq!==version)return;
  const w=img.naturalWidth,h=img.naturalHeight;
  if(!w||!h||w*h>24e6||Math.max(w,h)>16384)return status('2,400만 픽셀 이하, 한 변 16,384px 이하 이미지를 선택하세요.');
  original=url;source=img;
  if($('w')){$('w').value=w;$('h').value=h;format.value=file.type.slice(6)}
  else if(document.body.dataset.tool==='image-convert')format.value=file.type==='image/jpeg'?'png':'jpeg';
  else format.value=file.type==='image/jpeg'?'jpeg':'webp';
  $('source').textContent=file.name+' · '+w+' × '+h+' px · '+size(file.size);
  img.file=file;photo.hidden=false;$('blank').hidden=true;reset();
 }catch{if(seq===version)status('이미지를 읽지 못했어요. 파일 형식을 확인하세요.')}
 finally{if(original!==url)URL.revokeObjectURL(url)}
}
const drop=$('drop');
drop.onclick=()=>$('file').click();
$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');load(e.dataTransfer.files[0])};
form.oninput=e=>{
 if(e.target===$('file')||!source)return;
 if($('lock')?.checked){
  const ratio=source.naturalWidth/source.naturalHeight;
  if(e.target.id==='h'&&$('h').value)$('w').value=Math.max(1,Math.round($('h').value*ratio));
  else if($('w').value)$('h').value=Math.max(1,Math.round($('w').value/ratio));
 }
 reset();
};
form.onsubmit=async e=>{
 e.preventDefault();if(!source)return;
 reset();const seq=version,img=source;
 const w=$('w')?.valueAsNumber??img.naturalWidth,h=$('h')?.valueAsNumber??img.naturalHeight;
 if(w*h>24e6)return status('결과가 2,400만 픽셀을 넘어요. 크기를 줄여 주세요.');
 const fmt=format.value,mime='image/'+fmt,target=Number($('target')?.value||0)*1000;
 const canvas=document.createElement('canvas');
 $('settings').disabled=true;status('변환 중…');
 try{
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(fmt==='jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h);
  async function encode(q){
   const file=await new Promise(resolve=>canvas.toBlob(resolve,mime,q/100));
   if(seq!==version||file?.type!==mime)throw Error();
   return file;
  }
  let quality=+$('quality').value,blob;
  if(target){
   let lo=5,hi=100;quality=5;blob=await encode(5);
   if(blob.size<=target)while(lo<hi){
    const q=Math.ceil((lo+hi)/2),candidate=await encode(q);
    if(candidate.size<=target){quality=lo=q;blob=candidate}else hi=q-1;
   }
  }else blob=await encode(quality);
  if(seq!==version)return;
  photo.alt='결과 이미지';photo.src=result=URL.createObjectURL(blob);
  save.href=result;save.download=img.file.name.replace(/\.[^.]*$/,'')+'-toolnori.'+(fmt==='jpeg'?'jpg':fmt);
  save.hidden=false;
  const diff=(1-blob.size/img.file.size)*100;
  const message=target?(blob.size>target?'목표 용량 초과 · 픽셀 크기를 먼저 줄여 주세요.':'목표 용량 이내'):'';
  status([w+' × '+h+' px · '+size(blob.size)+' ('+blob.size.toLocaleString()+' B)',Math.abs(diff).toFixed(1)+'% '+(diff>=0?'감소':'증가')+(fmt==='png'?'':' · 화질 '+quality+'%'),message].filter(Boolean).join('\n'));
 }catch{if(seq===version)status('이 브라우저에서 변환하지 못했어요. 더 작은 이미지나 다른 저장 형식을 선택하세요.')}
 finally{canvas.width=canvas.height=0;if(seq===version)$('settings').disabled=false}
};
