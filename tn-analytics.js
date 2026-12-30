(() => {
  'use strict';
  const origin=location.origin;
  if(!['https://toolnori.com','https://www.toolnori.com'].includes(origin)||self!==top)return;
  const box=document.querySelector('#tn-metrics');
  const settings=document.querySelector('#tn-options');
  if(!box||!settings)return;
  const key='tn-metrics-v2';
  const old='tn-metrics-v1';
  const status=box.querySelector('p');
  const prompt=status.textContent;
  let frame=null;
  function read(){
    try {
      // A previous refusal still applies. A home-only opt-in does not.
      return localStorage.getItem(key) || (localStorage.getItem(old)==='no'?'no':null);
    } catch {return null}
  }
  function stop(){
    if(frame){
      frame.contentWindow['ga-disable-G-WDBPDCNV0Y']=true;
      frame.remove();
      frame=null;
    }
    for(const name of ['_ga','_ga_WDBPDCNV0Y']){
      const expired=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      document.cookie=expired;
      // Older Google tags may have used the parent domain.
      document.cookie=expired+'; Domain=toolnori.com';
    }
  }
  function start(){
    if(frame||read()!=='yes')return;
    frame=document.createElement('iframe');
    frame.hidden=true;
    frame.title='방문 통계';
    frame.referrerPolicy='no-referrer';
    frame.src='/tn-frame';
    document.body.append(frame);
  }
  function show(){
    const value=read();
    status.textContent=(value==='yes'?'현재 동의 상태입니다. ':value==='no'?'현재 거절 상태입니다. ':'')+prompt;
    box.hidden=false;
  }
  function sync(){
    const value=read();
    if(value==='yes')start();else stop();
    if(value==='yes'||value==='no')box.hidden=true;else show();
  }
  function choose(value){
    try{
      localStorage.setItem(key,value);
      localStorage.removeItem(old);
    }catch{
      stop();
      status.textContent='설정을 저장할 수 없어 현재 페이지의 통계를 중단했어요. 브라우저의 사이트 데이터를 지워 주세요.';
      return;
    }
    sync();
  }
  settings.hidden=false;
  settings.onclick=()=>{show();box.scrollIntoView({block:'center'});box.querySelector('[data-no]').focus()};
  box.querySelector('[data-no]').onclick=()=>choose('no');
  box.querySelector('[data-yes]').onclick=()=>choose('yes');
  window.addEventListener('storage',e=>{if(!e.key||[key,old].includes(e.key))sync()});
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  sync();
})();
