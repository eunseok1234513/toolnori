(function analytics(){
  'use strict';
  const tag=document.currentScript;
  const id=tag.dataset.id;
  const key='tn-metrics-v1';
  const host=location.hostname;
  if(!['toolnori.com','www.toolnori.com'].includes(host)||location.pathname!=='/'||window.top!==window.self)return;
  const read=()=>{try{return localStorage.getItem(key)}catch{return null}};
  const save=v=>{try{localStorage.setItem(key,v);return true}catch{return false}};
  const box=document.querySelector('#tn-metrics');
  if(!box || location.origin!=='https://'+host || !/^G-[A-Z0-9]{6,20}$/.test(id)) return;
  const settings=document.querySelector('#tn-options');
  settings.hidden=false;
  const status=box.querySelector('p');
  const prompt=status.textContent;
  let started=false;
  function stop(){
    window['ga-disable-'+id]=true;
    for(const name of ['_ga','_ga_'+id.slice(2)]){
      document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax';
    }
    if(started) location.reload();
  }
  function start(){
    if(started || read()!=="yes" || location.search || (location.hash && !['#tools','#guide'].includes(location.hash)) || !tag.dataset.page || window.top!==window.self)return;
    started=true;
    window.dataLayer=window.dataLayer||[];
    function gtag(){window.dataLayer.push(arguments)}
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    gtag('config',id,{
      send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure',cookie_expires:2592000,cookie_update:false,
      page_location:'https://'+host+tag.dataset.page,page_referrer:'',page_title:document.title
    });
    gtag('event','page_view',{send_to:id});
    const s=document.createElement('script');
    s.referrerPolicy='no-referrer';
    s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.appendChild(s);
  }
  function show(){
    status.textContent=(read()==='yes'?'현재 동의 상태입니다. ':read()==='no'?'현재 거절 상태입니다. ':'')+prompt;
    box.hidden=false;
  }
  settings.onclick=()=>{show();box.scrollIntoView({block:'center'});box.querySelector('[data-no]').focus()};
  box.querySelector('[data-no]').onclick=()=>{const saved=save('no');box.hidden=true;stop();if(!saved)alert('선택을 저장하지 못했어요. 브라우저의 사이트 데이터를 지워 주세요.')};
  box.querySelector('[data-yes]').onclick=()=>{
    if(!save('yes')){status.textContent='설정을 저장할 수 없어 통계 수집을 시작하지 않았습니다.';return}
    box.hidden=true;
    if(window['ga-disable-'+id])location.reload();else start();
  };
  window.addEventListener('storage',e=>{if((e.key===key||e.key===null)&&read()!=='yes')stop()});
  window.addEventListener('pageshow',e=>{if(e.persisted&&started&&read()!=='yes')stop()});
  if(read()==='yes')start();else if(read()!=='no')show();
})();