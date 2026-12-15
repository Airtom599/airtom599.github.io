/* Estatísticas opcionais do portal: nenhum carregamento de gtag antes do aceite. */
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
  return !location.search&&!location.hash&&!/(?:^|\/)pesquisa\.html$/i.test(location.pathname);
}
function start(){
  if(loaded||preference!=='aceito'||!eligible())return;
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
function stop(){
  window[disabled]=true;
  if(loaded&&window.gtag)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  clearAnalyticsCookies();
  if(loaded)location.reload();
}
function choose(value){
  preference=value;
  try{localStorage.setItem(key,JSON.stringify({choice:value,until:Date.now()+ttl}));}catch(e){}
  if(value==='aceito')start();else stop();
  banner.hidden=true;manage.focus();
}
function el(tag,txt){const e=document.createElement(tag);if(txt)e.textContent=txt;return e;}
const banner=el('section');
banner.className='estatisticas-preferencias';banner.id='estatisticas-preferencias';
banner.setAttribute('aria-labelledby','estatisticas-titulo');
const title=el('h2','Estatísticas opcionais de acesso');title.id='estatisticas-titulo';title.tabIndex=-1;
const desc=el('p','Com sua autorização, usamos o Google Analytics para entender quantas pessoas visitam páginas do portal. Você pode rejeitar sem perder acesso ao conteúdo e alterar sua escolha a qualquer momento.');
const policy=el('a','Política de privacidade');policy.href='/privacidade.html';
const actions=el('div');actions.className='estatisticas-acoes';
const reject=el('button','Rejeitar estatísticas'),accept=el('button','Aceitar estatísticas');
for(const b of [reject,accept]){b.type='button';actions.appendChild(b);}
reject.addEventListener('click',()=>choose('recusado'));accept.addEventListener('click',()=>choose('aceito'));
banner.append(title,desc,policy,actions);
banner.hidden=preference!==null;
const main=document.querySelector('main');
if(main)main.parentNode.insertBefore(banner,main);else document.body.prepend(banner);
const manage=el('button','Preferências de estatísticas');
manage.type='button';manage.className='estatisticas-gerenciar';manage.setAttribute('aria-controls',banner.id);
manage.addEventListener('click',()=>{banner.hidden=false;title.focus();});
(document.querySelector('footer .wrap')||document.querySelector('footer')||document.body).appendChild(manage);
if(preference==='aceito')start();else clearAnalyticsCookies();
window.addEventListener('storage',function(e){
  if(e.key!==key&&e.key!==null)return;
  const next=read();
  if(next===preference)return;
  preference=next;
  banner.hidden=next!==null;
  if(next==='aceito')start();else stop();
});
})();
