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
function browserOptOut(){
  return navigator.globalPrivacyControl===true || ['1','yes'].includes(navigator.doNotTrack) || window.doNotTrack==='1';
}
function eligible(){
  // Permite o link público do cartaz; outros parâmetros e fragmentos continuam excluídos.
  return !browserOptOut() && (!location.search || location.search==='?v=poster') && !location.hash && !/(?:^|\/)(?:pesquisa|atendimento|404|privacidade|index-antigo|index-atualizado)\.html$/i.test(location.pathname) && !/^\/(?:calculadoras|c)\//i.test(location.pathname);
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
    send_page_view:false,
    page_location:location.origin+location.pathname,
    page_referrer:ref,
    allow_google_signals:false,
    allow_ad_personalization_signals:false,
    cookie_expires:15552000,
    cookie_update:false
  });
  // Envio explícito único da visualização inicial, sem query string ou fragmento.
  window.gtag('event','page_view',{send_to:id,page_location:location.origin+location.pathname,page_referrer:ref,page_title:document.title});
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
const status=document.querySelector('[data-ga-status]');
if(button){
  function render(){
    if(browserOptOut()){button.disabled=true;if(status)status.textContent='Medição bloqueada pelas preferências do navegador.';return;}
    button.textContent=preference==='recusado'?'Reativar Google Analytics':'Desativar Google Analytics';
    if(status)status.textContent=preference==='recusado'?'Desativado neste navegador.':'Habilitado nas páginas elegíveis. Acesse a página inicial para testar.';
  }
  render();
  button.addEventListener('click',()=>{const next=preference==='recusado'?'aceito':'recusado';try{localStorage.setItem(key,JSON.stringify({choice:next,until:Date.now()+ttl}));}catch(e){if(status)status.textContent='Não foi possível salvar sua preferência neste navegador.';return;}preference=next;if(preference==='recusado'){window[disabled]=true;clearAnalyticsCookies();}render();});
}
if(preference!=='recusado'&&eligible())start();else clearAnalyticsCookies();
})();
