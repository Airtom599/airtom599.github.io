/* Medição agregada do portal — Cloudflare Web Analytics, independente do Google Analytics.
   Não se aplica a formulários, pesquisas, calculadoras individuais ou URLs possivelmente sensíveis. */
(function(){
  'use strict';
  const key='portal-metricas-sem-cookies-off-v1';
  const hostname='airtom599.github.io';
  function browserOptOut(){
    return navigator.globalPrivacyControl===true || ['1','yes'].includes(navigator.doNotTrack) || window.doNotTrack==='1';
  }
  function localOptOut(){
    try{return localStorage.getItem(key)==='1';}catch(e){return true;}
  }
  function blockedPath(path){
    return /(?:^|\/)(?:pesquisa|atendimento|privacidade|404|index-antigo|index-atualizado)\.html$/i.test(path)
      || (/^\/calculadoras\//i.test(path) && !/^\/calculadoras\/(?:index\.html)?$/i.test(path))
      || /^\/c\//i.test(path);
  }
  function safeUrl(url){
    if(url.hash || blockedPath(url.pathname))return false;
    // Links de campanhas públicas são admitidos; a Cloudflare informa que não registra query strings.
    for(const name of url.searchParams.keys()){
      if(!/^(?:utm_(?:source|medium|campaign|term|content|id)|fbclid|igshid|mibextid|gclid|dclid|wbraid|gbraid)$/i.test(name))return false;
    }
    return true;
  }
  function run(){
    const button=document.querySelector('[data-metricas-sem-cookies]');
    const status=document.querySelector('[data-metricas-status]');
    if(button&&status){
      function render(){
        if(browserOptOut()){
          button.disabled=true;
          status.textContent='Desativadas pelo sinal de privacidade do seu navegador.';
          return;
        }
        try{localStorage.getItem(key);}catch(e){
          button.disabled=true;
          status.textContent='Medição desativada: o navegador não permite guardar esta preferência.';
          return;
        }
        const off=localOptOut();
        button.textContent=off?'Ativar medição sem cookies':'Desativar medição sem cookies';
        status.textContent=off?'Medição sem cookies desativada neste navegador.':'Medição sem cookies habilitada nas páginas elegíveis deste portal.';
      }
      button.addEventListener('click',function(){
        try{if(localOptOut())localStorage.removeItem(key);else localStorage.setItem(key,'1');}catch(e){}
        render();
      });
      render();
    }
    if(location.hostname!==hostname||browserOptOut()||localOptOut())return;
    try{
      const current=new URL(location.href);
      if(!safeUrl(current))return;
      if(document.referrer){
        const ref=new URL(document.referrer);
        if(ref.hostname===hostname&&!safeUrl(ref))return;
        if(ref.hostname!==hostname&&(ref.search||ref.hash))return;
      }
    }catch(e){return;}
    if(document.querySelector('script[data-cf-beacon]'))return;
    const beacon=document.createElement('script');
    beacon.type='module';
    beacon.src='https://static.cloudflareinsights.com/beacon.min.js';
    beacon.referrerPolicy='no-referrer';
    beacon.setAttribute('data-cf-beacon',JSON.stringify({token:'871f951475184f20b876cc07c68c0221',spa:false}));
    (document.body||document.head).appendChild(beacon);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
(()=>{const root=document.documentElement;const bar=document.querySelector('.portal-access');if(!bar)return;function get(k){try{return localStorage.getItem(k)==='1'}catch{return false}}function set(k,v){try{localStorage.setItem(k,v?'1':'0')}catch{}}for(const [key,cls] of [['fonte','portal-large'],['contraste','portal-contrast']]){const b=bar.querySelector('[data-pref="'+key+'"]');function apply(v){root.classList.toggle(cls,v);b.setAttribute('aria-pressed',String(v));set('portal-'+key,v)}apply(get('portal-'+key));b.addEventListener('click',()=>apply(!root.classList.contains(cls)))}bar.querySelector('[data-reset]').addEventListener('click',()=>{for(const b of bar.querySelectorAll('[data-pref]'))if(b.getAttribute('aria-pressed')==='true')b.click()});bar.querySelector('[data-print]').addEventListener('click',()=>window.print());})();
