/* Estatísticas de audiência: Google Analytics sem publicidade, com oposição. */
(function(){
'use strict';
const id='G-B5NW0JVVVN', key='portal-estatisticas-v1', ttl=180*24*60*60*1000;
const disabled='ga-disable-'+id;
let loaded=false;
let preference;
function read(){
  try {
    const v=JSON.parse(localStorage.getItem(key)||'null');
    if(v && ['aceito','recusado'].includes(v.choice) && Number.isFinite(v.until) && v.until>Date.now()) return v.choice;
  } catch(e){}
  return null;
}
preference=read();
window[disabled]=true;
function eligible(){
  return !navigator.globalPrivacyControl && !['1','yes'].includes(navigator.doNotTrack) && window.doNotTrack!=='1' && !location.search && !location.hash && !/(?:^|\/)(?:pesquisa|atendimento|404|privacidade)\.html$/i.test(location.pathname) && !/^\/calculadoras\//i.test(location.pathname);
}
function start(){
  if(loaded||preference==='recusado'||!eligible())return;
  loaded=true;
  window[disabled]=false;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments);};
  window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('js',new Date());
  let ref='';
  try{if(document.referrer)ref=new URL(document.referrer).origin;}catch(e){}
  window.gtag('config',id,{
    page_location:location.origin+location.pathname,
    page_referrer:ref,
    allow_google_signals:false,
    allow_ad_personalization_signals:false,
    cookie_expires:15552000,
    cookie_update:false
  });
  const tag=document.createElement('script');
  tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.appendChild(tag);
}
function clearAnalyticsCookies(){
  try {
    for(const raw of document.cookie.split(';')){
      const name=raw.split('=')[0].trim();
      if(!/^_ga(?:_[A-Za-z0-9_-]+)?$/.test(name))continue;
      const expire=name+'=; Max-Age=0; Path=/; SameSite=Lax';
      document.cookie=expire;
      document.cookie=expire+'; Domain='+location.hostname;
    }
  }catch(e){}
}
const button=document.querySelector('[data-ga-optout]');
if(button){function render(){button.textContent=preference==='recusado'?'Reativar Google Analytics':'Desativar Google Analytics';}render();button.addEventListener('click',()=>{preference=preference==='recusado'?'aceito':'recusado';try{localStorage.setItem(key,JSON.stringify({choice:preference,until:Date.now()+ttl}));}catch(e){}if(preference==='recusado'){window[disabled]=true;clearAnalyticsCookies();}render();});}
if(preference!=='recusado'&&eligible())start();else clearAnalyticsCookies();
})();
