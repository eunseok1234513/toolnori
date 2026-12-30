// Run the tag on an empty document, away from forms, file controls and downloads.
(() => {
  if(parent===self||parent!==top||!['https://toolnori.com','https://www.toolnori.com'].includes(location.origin))return;
  let path,title,ref;
  try{
    if(parent.location.origin!==location.origin||localStorage.getItem('tn-metrics-v2')!=='yes')return;
    path=parent.location.pathname;
    title=parent.document.title;
    ref=parent.document.referrer;
  }catch{return}
  const pages=['/','/character-count','/date-calculator','/gpa-calculator','/image-compress','/image-convert','/image-resize','/image-to-pdf','/password','/pdf-merge','/pdf-split','/pdf-to-image','/percent-calculator','/qr-generator','/remove-duplicate-lines'];
  if(!pages.includes(path))return;
  // Use only known host names. Never copy a raw URL or search term into an event.
  const sources=[
    [/^(?:m\.)?search\.naver\.com$/,'naver','organic'],
    [/^(?:www\.)?google\.(?:com|co\.kr|co\.jp|co\.uk|ca|de|fr|com\.au)$/,'google','organic'],
    [/^(?:m\.)?search\.daum\.net$/,'daum','organic'],
    [/^(?:www\.)?bing\.com$/,'bing','organic'],
    [/^(?:www\.)?duckduckgo\.com$/,'duckduckgo','organic'],
    [/^(?:m\.)?blog\.naver\.com$/,'blog.naver.com','referral'],
    [/^(?:m\.)?cafe\.naver\.com$/,'cafe.naver.com','referral'],
    [/^(?:www\.|m\.)?naver\.com$/,'naver.com','referral'],
    [/^(?:www\.|l\.|m\.)?instagram\.com$/,'instagram','social'],
    [/^(?:www\.|l\.|m\.)?facebook\.com$/,'facebook','social'],
    [/^(?:www\.|m\.)?youtube\.com$/,'youtube','referral'],
    [/^(?:talk|story)\.kakao\.com$/,'kakao','social']
  ];
  const config={
    send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
    cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure',cookie_expires:2592000,cookie_update:false,
    page_location:location.origin+path,page_referrer:'',page_title:title
  };
  try{
    const u=new URL(ref);
    const source=sources.find(([pattern])=>pattern.test(u.hostname));
    if(source&&['https:','http:'].includes(u.protocol)){
      config.page_referrer='https://'+u.hostname+'/';
      config.campaign_source=source[1];
      config.campaign_medium=source[2];
    }
  }catch{/* No referrer: leave attribution to GA4. */}
  const id='G-WDBPDCNV0Y';
  window.dataLayer=[];
  window.gtag=function(){window.dataLayer.push(arguments)};
  gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  // Apply privacy and attribution before the tag initializes its automatic events.
  gtag('set',config);
  gtag('js',new Date());
  gtag('config',id,config);
  gtag('event','page_view',{...config,send_to:id});
  const tag=document.createElement('script');
  tag.referrerPolicy='no-referrer';
  tag.async=true;
  tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.append(tag);
})();
