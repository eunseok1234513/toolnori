'use strict';
const $=id=>document.getElementById(id),list=$('courses'),form=document.querySelector('form');
const grades={'4.5':['A+', 'A0','B+','B0','C+','C0','D+','D0'],'4.3':['A+','A0','A-','B+','B0','B-','C+','C0','C-','D+','D0','D-']};
const points={'4.5':[45,40,35,30,25,20,15,10],'4.3':[43,40,37,33,30,27,23,20,17,13,10,7]};
function options(s){
 const prev=s.value;
 s.replaceChildren(new Option('선택',''),...[...grades[$('scale').value],'F','P','NP'].map(g=>new Option(g,g)));
 s.value=prev;s.selectedIndex=Math.max(0,s.selectedIndex);
}
function calculate(){
 let total=0,count=0,major=0,mc=0,earned=0,invalid=0;
 for(const row of list.children){
  const el=row.querySelector('input[type=number]'),c=el.valueAsNumber,g=row.querySelector('select').value;
  if(!g)continue;
  if(!el.validity.valid||!Number.isFinite(c)){invalid++;continue}
  if(g!=='F'&&g!=='NP')earned+=c;
  if(g==='P'||g==='NP')continue;
  const scale=$('scale').value,v=(points[scale][grades[scale].indexOf(g)]??0)*c;
  total+=v;count+=c;
  if(row.querySelector('input[type=checkbox]').checked){major+=v;mc+=c}
 }
 const avg=(n,c)=>c?(Math.round(n*10/c)/100).toFixed(2):'—';
 $('avg').textContent=avg(total,count);$('major').textContent=avg(major,mc);
 $('credits').textContent=count;$('earned').textContent=earned;
 $('status').textContent=invalid?invalid+'과목 제외 · 학점을 0.5~30 사이 0.5 단위로 입력하세요.':count?$('scale').value+' 만점 · 전공 계산 학점 '+mc:'등급을 고르면 평점이 표시돼요.';
}
function add(){
 const row=document.createElement('div');row.className='course';
 row.innerHTML='<label>과목명<input type="text" placeholder="선택 입력"></label><label>학점<input type="number" value="3" min=".5" step=".5" max="30" required></label><label>등급<select></select></label><label class="major">전공<input type="checkbox"></label><button type="button" aria-label="과목 삭제">×</button>';
 options(row.querySelector('select'));list.append(row);
 row.querySelector('button').onclick=()=>{row.remove();if(!list.children.length)add();calculate()};
 return row;
}
function init(){list.replaceChildren();for(let i=0;i<4;i++)add();calculate()}
$('add').onclick=()=>add().querySelector('input').focus();
$('scale').oninput=()=>{
 let cleared=0;
 for(const s of list.querySelectorAll('select')){const had=s.value;options(s);if(had&&!s.value)cleared++}
 calculate();if(cleared)$('status').textContent='새 만점 기준에 없는 등급 '+cleared+'개를 다시 선택하세요.';
};
form.oninput=e=>{if(e.target!==$('scale'))calculate()};
form.onsubmit=e=>e.preventDefault();
form.onreset=e=>{e.preventDefault();if(confirm('입력한 과목을 모두 지울까요?'))init()};
init();
