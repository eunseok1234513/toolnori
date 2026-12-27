import {zipSync} from '../vendor/fflate.js';
const $=id=>document.getElementById(id);
const mode=document.body.dataset.tool;
const images=mode==='image-to-pdf', render=mode==='pdf-to-image', merge=mode==='pdf-merge';
const many=images||merge, minimum=merge?2:1;
const form=document.querySelector('form'), bar=document.querySelector('progress'), drop=$('drop'),save=$('save');
const initial=$('status').textContent;
let files=[],busy=false,link;
class Notice extends Error{}
function show(msg,error=false){
 $('status').textContent=msg;
 $('status').classList.toggle('error',error);
}
function reset(){
 if(link)URL.revokeObjectURL(link);
 link=null;save.hidden=true;save.removeAttribute('href');
 show(files.length>=minimum?'준비 완료 · '+files.length+'개 파일':initial);
}
function redraw(){
 reset();
 $('run').disabled=files.length<minimum;
 $('clear').hidden=!files.length;
 $('queue').replaceChildren();
 files.forEach((f,i)=>{
  const row=document.createElement('div'),name=document.createElement('span'),size=document.createElement('small');
  name.textContent=(i+1)+'. '+f.name;
  size.textContent=f.size<100000?Math.ceil(f.size/1000)+" KB":(f.size/1e6).toFixed(2)+' MB';
  name.append(size);row.append(name);
  function control(text,label,disabled,fn){
   const b=document.createElement('button');b.type='button';b.textContent=text;
   b.setAttribute('aria-label',(i+1)+'번 파일 '+label);b.disabled=disabled;
   b.onclick=()=>{fn();redraw()};row.append(b);
  }
  if(many){
   const move=j=>{[files[i],files[j]]=[files[j],files[i]]};
   control('↑','위로',i===0,()=>move(i-1));
   control('↓','아래로',i===files.length-1,()=>move(i+1));
  }
  control('×','삭제',false,()=>files.splice(i,1));
  $('queue').append(row);
 });
}
function select(items){
 if(busy||!items.length)return;
 reset();
 const added=Array.from(items),next=many?files.concat(added):added;
 if(next.length>(many?20:1)||next.reduce((a,f)=>a+f.size,0)>50e6)return show('파일 개수 또는 총 50MB 제한을 확인하세요.',true);
 if(added.some(f=>!f.size||!(images?/^image\/(jpeg|png|webp)$/.test(f.type):f.type==='application/pdf'||/\.pdf$/i.test(f.name))))return show(images?'JPG, PNG, WebP 파일을 선택하세요.':'비어 있지 않은 PDF 파일을 선택하세요.',true);
 files=next;redraw();
}
$('clear').onclick=()=>{files=[];redraw()};
drop.onclick=()=>$('files').click();
$('files').onchange=e=>{select(e.target.files);e.target.value=''};
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');select(e.dataTransfer.files)};
form.oninput=reset;
function indices(total){
 const limit=render?30:100;
 const range=$('range').value.trim()||'1-'+total,seen=new Set();
 for(const item of range.split(',')){
  const match=item.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if(!match)throw new Notice('페이지를 1, 3-5 형식으로 입력하세요.');
  const lo=Number(match[1]),hi=Number(match[2]||match[1]);
  if(lo<1||lo>hi||hi>total)throw new Notice('전체 '+total+'쪽이에요. 1~'+total+' 범위에서 작은 번호부터 입력하세요.');
  for(let n=lo;n<=hi;n++){
   seen.add(n);
   if(seen.size>limit)throw new Notice('전체 '+total+'쪽 중 한 번에 '+limit+'쪽까지 선택할 수 있어요.');
  }
 }
 return [...seen];
}
function step(i,n){bar.max=n;bar.value=i;show((i+1)+' / '+n+' 처리 중…')}
const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
function encoded(canvas,type){
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Notice('이미지 변환에 실패했어요. 해상도를 낮춰 주세요.')),type,.92));
}
function output(blob,name,count){
 if(!blob.size)throw new Notice('저장할 내용이 없어요.');
 link=URL.createObjectURL(blob);save.href=link;save.download=name;save.hidden=false;
 save.textContent=name.split('.').pop().toUpperCase()+' 다운로드 ↓';
 show(count+'쪽 완료 · '+Math.ceil(blob.size/1000).toLocaleString()+' KB');
}
function bundle(items){
 const names=Object.keys(items);
 if(names.length===1&&render){
  const name=names[0],ext=name.split('.').pop();
  return output(new Blob([items[name]],{type:{jpg:'image/jpeg',png:'image/png',pdf:'application/pdf'}[ext]}),name,1);
 }
 output(new Blob([zipSync(items,{level:0})],{type:'application/zip'}),'toolnori-pages.zip',names.length);
}
function keep(items,n,ext,bytes){
 items['page-'+String(n).padStart(4,'0')+'.'+ext]=bytes;
 if(Object.values(items).reduce((a,b)=>a+b.length,0)>100e6)throw new Notice('결과가 100MB를 넘어요. 페이지 범위를 줄여 주세요.');
}
async function renderPages(){
 const pdf=await import('../vendor/pdf.min.mjs');
 pdf.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs';
 class KoreanCMaps{
  async fetch({name}){
   const maps=(await import('../vendor/korean-cmaps.js')).default;
   if(!Object.hasOwn(maps,name))throw new Notice('지원하지 않는 문자 인코딩이에요.');
   return {cMapData:Uint8Array.from(atob(maps[name]),c=>c.charCodeAt(0)),isCompressed:true};
  }
 }
 const task=pdf.getDocument({data:await files[0].arrayBuffer(),CMapReaderFactory:KoreanCMaps,useWorkerFetch:false,useWasm:false,isEvalSupported:false,stopAtErrors:true});
 try{
  const doc=await task.promise,nums=indices(doc.numPages),items={},ext=$('format').value;
  for(const [i,n] of nums.entries()){
   step(i,nums.length);
   const page=await doc.getPage(n),viewport=page.getViewport({scale:Number($('scale').value)});
   if(viewport.width*viewport.height>16e6||Math.max(viewport.width,viewport.height)>8192)throw new Notice(n+'쪽이 너무 커요. 기본 해상도로 시도해 주세요.');
   const canvas=document.createElement('canvas');
   canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
   await page.render({canvas,viewport,background:'white'}).promise;
   const b=await encoded(canvas,ext==='png'?'image/png':'image/jpeg');
   keep(items,n,ext,new Uint8Array(await b.arrayBuffer()));
   canvas.width=canvas.height=0;page.cleanup();
  }
  bundle(items);
 }finally{await task.destroy()}
}
async function addPhoto(out,file){
 const bitmap=await createImageBitmap(file);
 try{
  const w=bitmap.width,h=bitmap.height;
  if(w*h>24e6||Math.max(w,h)>16384)throw new Notice('사진 한 장당 최대 2,400만 픽셀, 한 변 16,384px까지 지원해요.');
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');c.fillStyle='white';c.fillRect(0,0,w,h);c.drawImage(bitmap,0,0);
  const jpg=await encoded(canvas,'image/jpeg');canvas.width=canvas.height=0;
  const pic=await out.embedJpg(await jpg.arrayBuffer());
  const [pw,ph]=$('paper').value==='auto'?[w*.75,h*.75]:w>h?[841.89,595.28]:[595.28,841.89];
  const dims=pic.scaleToFit(pw,ph);
  out.addPage([pw,ph]).drawImage(pic,{x:(pw-dims.width)/2,y:(ph-dims.height)/2,...dims});
 }finally{bitmap.close()}
}
async function assemble(){
 await import('../vendor/pdf-lib.min.js');
 const {PDFDocument}=window.PDFLib;
 const out=await PDFDocument.create();
 for(const [i,file] of files.entries()){
  step(i,files.length);await pause();
  if(images){await addPhoto(out,file);continue}
  const doc=await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false});
  const total=doc.getPageCount();
  if(!total)throw new Notice('페이지가 없는 파일이에요.');
  if(merge&&total+out.getPageCount()>500)throw new Notice('한 번에 최대 500쪽까지 합칠 수 있어요.');
  const pages=merge?doc.getPageIndices():indices(total).map(n=>n-1);
  if(!merge&&$('mode').value==='zip'){
   const items={};
   for(const [j,k] of pages.entries()){
    step(j,pages.length);await pause();
    const part=await PDFDocument.create();
    part.addPage((await part.copyPages(doc,[k]))[0]);
    keep(items,k+1,'pdf',await part.save());
   }
   return bundle(items);
  }
  for(const page of await out.copyPages(doc,pages))out.addPage(page);
 }
 output(new Blob([await out.save()],{type:'application/pdf'}),'toolnori-'+mode+'.pdf',out.getPageCount());
}
form.onsubmit=async e=>{
 e.preventDefault();if(busy||files.length<minimum)return;
 busy=true;reset();$('inputs').disabled=$('clear').disabled=true;
 bar.hidden=false;bar.value=0;show('파일을 읽고 있어요…');
 try{await (render?renderPages():assemble())}
 catch(err){
  show(err instanceof Notice?err.message:/password|encrypt/i.test(err.name+' '+err.message)?'암호가 걸린 PDF는 지원하지 않아요.':images?'사진을 읽지 못했어요. 파일을 확인하세요.':'PDF를 처리할 수 없어요. 파일과 브라우저 지원 여부를 확인하세요.',true);
 }finally{busy=false;bar.hidden=true;$('inputs').disabled=$('clear').disabled=false}
};
