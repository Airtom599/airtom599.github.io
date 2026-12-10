(function(){
'use strict';
const all=window.Calculadoras;if(!all)return;
const $=s=>document.querySelector(s);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
if($('#calc-busca')){const q=$('#calc-busca'),c=$('#calc-count');const filter=()=>{let n=0;for(const card of document.querySelectorAll('[data-calc-card]')){card.hidden=!norm(card.textContent).includes(norm(q.value.trim()));if(!card.hidden)n++}for(const group of document.querySelectorAll('[data-calc-group]'))group.hidden=![...group.querySelectorAll('[data-calc-card]')].some(x=>!x.hidden);c.textContent=n+' ferramentas encontradas';};q.addEventListener('input',filter);filter();return;}
const host=$('#calc-form');if(!host)return;
const tool=all.tools.find(t=>t.id===host.dataset.calc);if(!tool)return;
const inputMap={}, fieldMap={}, checks={}, deductions={};
const form=el('form',undefined,'calc-controls');form.noValidate=false;form.autocomplete='off';
const labor=!!tool.options;
const groups=labor?[
 ['Dados do vínculo e verbas rescisórias',0,13],['Jornada, horas extras e adicionais',13,32],['DSR e médias para reflexos',32,37],['FGTS, adicionais, diferenças e demais valores',37,tool.fields.length]
]:[['Parâmetros do cálculo',0,tool.fields.length]];
// Every field appears exactly once; grouping is visual only.
for(const [title,start,end] of groups){
 const fs=el('fieldset');fs.append(el('legend',title));let grid=el('div',undefined,'calc-fields');fs.append(grid);
 for(const f of tool.fields.slice(start,end)){
  const box=el('div',undefined,'calc-field'),label=el('label',f.label);label.htmlFor='calc-'+f.id;
  let control=el(f.type==='select'?'select':'input');control.id='calc-'+f.id;control.name=f.id;control.autocomplete='off';
  if(f.type==='select'){for(const [val,label] of f.options){let opt=el('option',label);opt.value=val;control.append(opt)}}else{control.type=f.type;control.required=f.type!=='text';for(const key of ['min','max','step'])if(f[key]!==undefined)control[key]=f[key];if(f.default!==undefined)control.value=f.default;if(f.type==='number')control.inputMode=f.step==='1'?'numeric':'decimal';if(f.type==='date'){control.min='1900-01-01';control.max='2200-12-31';}if(f.type==='text')control.maxLength=5000;}
  box.append(label,control);if(f.help){let help=el('small',f.help);help.id='help-'+f.id;control.setAttribute('aria-describedby',help.id);box.append(help)}grid.append(box);inputMap[f.id]=control;fieldMap[f.id]=box;
 }
 form.append(fs);
}
if(labor){
 let fs=el('fieldset');fs.append(el('legend','Selecione as verbas e reflexos'));fs.append(el('p','Marque somente verbas que tenham fundamento no caso. “Marcar todas” seleciona opções, não confirma sua exigibilidade. Os valores já pagos são abatidos na própria rubrica.'));
 let actions=el('div',undefined,'calc-actions'),mark=el('button','Marcar todas'),unmark=el('button','Desmarcar todas','secondary');mark.type=unmark.type='button';actions.append(mark,unmark);fs.append(actions);
 let count=el('p','','calc-count');count.setAttribute('aria-live','polite');fs.append(count);let grid=el('div',undefined,'calc-checks');
 const update=()=>{let n=0;for(const [k,c] of Object.entries(checks)){if(c.checked)n++;if(deductions[k])deductions[k].disabled=!c.checked}count.textContent=n+' de '+tool.options.length+' rubricas selecionadas';};
 const baseItems=new Set(['saldo','aviso','decimo','ferias','feriasV']);
 for(const [id,labelText] of tool.options){
  let box=el('div',undefined,'calc-check'),c=el('input'),l=el('label',labelText);c.type='checkbox';c.id='check-'+id;c.checked=baseItems.has(id);l.htmlFor=c.id;box.append(c,l);checks[id]=c;
  if(id!=='honor'){let dl=el('label','Já pago nesta rubrica (R$)','calc-deduct'),di=el('input');di.type='number';di.min=0;di.max=1e12;di.step='.01';di.value=0;di.required=true;di.id='ded-'+id;dl.htmlFor=di.id;di.setAttribute('aria-label',labelText+' – valor já pago');dl.append(di);box.append(dl);deductions[id]=di;}
  c.addEventListener('change',()=>{update();visibility();});grid.append(box);
 }
 mark.onclick=()=>{Object.values(checks).forEach(c=>c.checked=true);update();visibility();refresh()};unmark.onclick=()=>{Object.values(checks).forEach(c=>c.checked=false);update();visibility();refresh()};fs.append(grid);form.prepend(fs);update();
}
function visibility(){
 const show=(id,yes)=>{if(fieldMap[id])fieldMap[id].hidden=!yes;};
 if(labor){
 const h=k=>checks[k]&&checks[k].checked;
 const map={diasSaldo:'saldo',diasAviso:'aviso',avos13:'decimo',anos13:'decimoV',avosFer:'ferias',feriasV:'feriasV',feriasD:'feriasD',he50:'he50',he100:'he100',heConv:'heConv',pctConv:'heConv',domValor:'dom',hIntervalo:'intervalo',pctIntervalo:'intervalo',interValor:'interjornada',noturnoH:'noturno',pctNoturno:'noturno',diasUteis:'dsr',diasRep:'dsr',avosRef13:'ref13',avosRefFer:'refFer',baseFGTS:'fgts',baseMulta:'multaFGTS',insalBase:'insal',insalPct:'insal',insalMeses:'insal',periBase:'peri',periPct:'peri',periMeses:'peri',difValor:'dif',m477Base:'m477',base467:'m467',seguroValor:'seguro',outrosValor:'outros',jurosValor:'juros',honPct:'honor'};
 for(const [id,k] of Object.entries(map))show(id,h(k)||(id==='diasAviso'&&h('refAviso')));
 const mode=inputMap.jornada.value,he=h('he50');show('jornada',he);for(const id of ['entrada','saidaHora','pausa','normal'])show(id,he&&mode!=='manual');show('diasTrab',he&&mode==='diaria');for(const id of ['diasSemana','normalSem'])show(id,he&&mode==='semanal');show('excluirDatas',he&&['semanal','alternada'].includes(mode));show('normal',he&&['diaria','semanal'].includes(mode));show('mesesMedia',h('ref13')||h('refFer')||h('refAviso'));
 }else if(tool.id==='salario-maternidade'){
 let cat=inputMap.categoria.value,event=inputMap.evento.value;show('remu',['empregada','domestica'].includes(cat));show('soma',!['empregada','domestica','especial'].includes(cat));show('teto',!['empregada','especial'].includes(cat));show('internacao',event==='parto');show('antes',event==='parto');show('zika',event==='parto');
 }else if(tool.id==='pensao-alimenticia'){
 let m=inputMap.modo.value,x=inputMap.extra.value;show('renda',m==='bruta'||m==='liquida');show('descontos',m==='liquida');show('minimo',m==='minimo');show('fixo',m==='fixo');show('pct',m!=='fixo');show('extra',m!=='fixo');show('base13',m!=='fixo'&&['13','ambos'].includes(x));show('baseTerco',m!=='fixo'&&['terco','ambos'].includes(x));
 }
 for(const fs of form.querySelectorAll('fieldset')){const fields=fs.querySelectorAll('.calc-field');if(fields.length)fs.hidden=[...fields].every(x=>x.hidden);}
}
form.addEventListener('change',visibility);visibility();
let action=el('div',undefined,'calc-actions'),submit=el('button','Calcular / atualizar'),reset=el('button','Novo cálculo','secondary');submit.type='submit';reset.type='reset';action.append(submit,reset);form.append(action);
let status=el('p','','calc-status');status.setAttribute('role','status');form.append(status);host.append(form);
let result=$('#calc-result'),tableBody=$('#calc-rows'),last=null,lastInputs=null,hasCalculated=false;
const CSV=values=>values.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';');
function valueText(r){return r.kind==='money'?all.br(r.value):r.kind==='number'?all.num(r.value):String(r.value)}
function display(rows,inputs){
 result.hidden=false;tableBody.replaceChildren();
 for(const r of rows){
  let tr=el('tr');if(/^(Total|Saldo nominal|Valor mensal bruto|Pensão total)/.test(r.label))tr.classList.add('total');
  let key=el('th',r.label);key.scope='row';if(r.formula)key.append(el('small',r.formula));
  let v=el('td',valueText(r),'calc-value');if(r.kind==='text'){tr.classList.add('calc-text-row');const td=el('td');td.colSpan=2;td.append(el('strong',r.label),el('p',String(r.value)));if(r.formula)td.append(el('small',r.formula));tr.append(td);tableBody.append(tr);continue;}
  if(r.gross!==undefined)v.append(el('small','Bruto: '+all.br(r.gross)+' · abatido: '+all.br(r.deducted)));
  tr.append(key,v);tableBody.append(tr);
 }
 const param=$('#calc-input-rows');param.replaceChildren();for(const [n,v] of inputs){const tr=el('tr'),k=el('th',n),td=el('td',v);k.scope='row';tr.append(k,td);param.append(tr)}
 last=rows;lastInputs=inputs;
 status.textContent='Cálculo atualizado. Confira as hipóteses e a memória abaixo.';
}
function compute(){
 const a={};let inRows=[];
 for(const f of tool.fields){let c=inputMap[f.id];if(!c.checkValidity())throw Error('Confira: '+f.label);a[f.id]=f.type==='number'?Number(c.value):c.value;
  if(f.type==='number'&&(!Number.isFinite(a[f.id])||c.value===''))throw Error('Preencha: '+f.label);
  if(!fieldMap[f.id].hidden)inRows.push([f.label,f.type==='select'?c.selectedOptions[0].textContent:c.value]);
 }
 if(tool.id==='salario-maternidade'&&a.evento!=='parto'){a.internacao=0;a.antes=0;a.zika='nao';}
 if(tool.id==='pensao-alimenticia'&&a.modo==='fixo')a.extra='nenhum';
 if(labor&&!checks.he50.checked)a.jornada='manual';
 let chosen=new Set(Object.keys(checks).filter(k=>checks[k].checked)),ded={};
 for(const [k,c] of Object.entries(deductions)){if(!c.disabled&&!c.checkValidity())throw Error('Confira o abatimento.');ded[k]=c.disabled?0:Number(c.value);}
 if(labor){if(!chosen.size)throw Error('Selecione pelo menos uma verba.');inRows.push(['Verbas selecionadas',[...chosen].map(k=>tool.options.find(x=>x[0]===k)[1]).join(', ')])}
 let rows=tool.calc(a,labor?chosen:undefined,ded);for(const r of rows){if(r.kind!=='text'&&(!Number.isFinite(r.value)||Math.abs(r.value)>1e15))throw Error('Resultado fora dos limites permitidos.')}
 display(rows,inRows);
}
function refresh(){if(!hasCalculated)return;try{compute()}catch(e){status.textContent=e.message;result.hidden=true;last=null;}}
form.addEventListener('submit',e=>{e.preventDefault();hasCalculated=true;try{compute();result.scrollIntoView({block:'start',behavior:'instant'});result.querySelector('h2').focus();}catch(e){status.textContent=e.message;result.hidden=true;last=null;}});
form.addEventListener('input',()=>{if(hasCalculated)refresh();});form.addEventListener('change',()=>{if(hasCalculated)refresh();});
form.addEventListener('reset',()=>{result.hidden=true;last=null;lastInputs=null;hasCalculated=false;status.textContent='';setTimeout(()=>{visibility();for(const [k,c] of Object.entries(checks))if(deductions[k])deductions[k].disabled=!c.checked;const count=form.querySelector('.calc-count');if(count)count.textContent=Object.values(checks).filter(c=>c.checked).length+' de '+tool.options.length+' rubricas selecionadas';},0);});
$('#calc-print').onclick=()=>window.print();
$('#calc-copy').onclick=async()=>{if(!last)return;let t=tool.title+' – simulação informativa\n'+last.map(r=>r.label+': '+valueText(r)+(r.formula?' ('+r.formula+')':'')).join('\n')+'\n'+tool.limits;try{await navigator.clipboard.writeText(t);$('#calc-export-status').textContent='Demonstrativo copiado.'}catch{let area=el('textarea');area.value=t;area.setAttribute('aria-label','Demonstrativo para copiar');result.append(area);area.select();$('#calc-export-status').textContent='Selecione e copie o texto.';}};
$('#calc-csv').onclick=()=>{if(!last)return;let rows=[[tool.title,'Simulação informativa'],['Parâmetros','Valor'],...lastInputs,['Descrição','Valor','Fórmula','Bruto','Abatimento'],...last.map(r=>[r.label,r.kind==='money'||r.kind==='number'?all.round(r.value).toString().replace('.',','):r.value,r.formula,r.gross!==undefined?r.gross.toFixed(2).replace('.',','):'',r.deducted!==undefined?r.deducted.toFixed(2).replace('.',','):'']),['Limitações',tool.limits]];let strip=v=>typeof v==='string'&&/^[=+@-]/.test(v)&&!/^-[0-9,]+$/.test(v)?"'"+v:v;let blob=new Blob(['\ufeff'+rows.map(r=>CSV(r.map(strip))).join('\r\n')],{type:'text/csv;charset=utf-8;'});let url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=tool.id+'-simulacao.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#calc-export-status').textContent='CSV exportado.'};
})();
