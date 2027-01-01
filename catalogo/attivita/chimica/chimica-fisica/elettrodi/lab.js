const $=id=>document.getElementById(id),nf=(v,d=1)=>Number(v).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d}), signed=(v,d=1)=>(Math.abs(v)<.5*10**(-d)?'':v>0?'+':'')+nf(Math.abs(v)<.5*10**(-d)?0:v,d);
let active=types[0],x=[],step=0,playing=false,animTimer=null,settleTimer=null,current=0,stable=true,parts=[],selectedPart=null;
let memory={rows:[],notes:''};try{memory=JSON.parse(localStorage.getItem('merola.elettrodi.1'))||memory;if(!Array.isArray(memory.rows))memory.rows=[]}catch{}
const persist=()=>{try{localStorage.setItem('merola.elettrodi.1',JSON.stringify(memory))}catch{}};
const set=(id,v)=>$(id).textContent=v,redox=e=>Number.isFinite(e.e0),amp=e=>e.kind==='ampero',measure=(e,values)=>e.signal(values)-(redox(e)?REF:0);
function prettyPower(v){const val=10**v;if(val===1)return '1';if(val>=.01)return nf(val,Math.abs(v-Math.round(v))<1e-8?Math.max(0,-v):3);let exponent=Math.floor(Math.log10(val)+1e-9),m=val/10**exponent;return (Math.abs(m-1)<.00001?'':nf(m,2)+' × ')+'10'+String(exponent).split('').map(v=>({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[v])).join('')}
function dataLabel(e,values){
if(e.id==='h2')return 'a(H⁺) = '+prettyPower(-values[0])+' · f(H₂) = '+prettyPower(values[1])+' bar';
if(e.id==='glass')return 'pH = '+nf(values[0],1)+' · a(H⁺) = '+prettyPower(-values[0]);
if(e.id==='pt')return 'a(Fe³⁺)/a(Fe²⁺) = '+prettyPower(values[0]);
if(e.id==='glucose')return 'c(glucosio) = '+nf(values[0],2)+' mmol/L';
if(e.id==='urea')return 'c(urea) = '+prettyPower(values[0])+' mol/L';
return 'a('+ (e.id==='co2'?'CO₂*':e.ion)+') = '+prettyPower(values[0])+' (adimensionale)';
}
let groups=[...new Set(types.map(e=>e.group))];
for(const group of groups){
 const g=document.createElement('div');g.className='group';g.textContent=group;$('options').append(g);
 const optgroup=document.createElement('optgroup');optgroup.label=group;$('mobileSelect').append(optgroup);
 for(const e of types.filter(e=>e.group===group)){
  let btn=document.createElement('button');btn.dataset.id=e.id;btn.innerHTML='<small>'+esc(e.tag)+'</small>'+esc(e.short);btn.onclick=()=>load(e.id);$('options').append(btn);optgroup.append(new Option(e.name,e.id));
 }
}
$('mobileSelect').onchange=ev=>load(ev.target.value);
function load(id){
 let e=types.find(t=>t.id===id);if(!e)return;active=e;step=0;stopAnim();clearTimeout(settleTimer);stable=true;x=e.axis.map(a=>a.start);current=measure(e,x);
 for(const b of $('options').querySelectorAll('button')){b.classList.toggle('active',b.dataset.id===id);b.setAttribute('aria-pressed',String(b.dataset.id===id))}
 $('mobileSelect').value=id;set('name',e.name);set('category',e.tag);set('formula',e.formula);set('origin',e.origin);
 set('mode',amp(e)?'AMPEROMETRIA':'POTENZIOMETRIA');set('unit',e.units);set('meterNote',amp(e)?'I · WE a +0,60 V vs Ag/AgCl':'ΔV · indicatore − riferimento');
 let d=macro(e);$('diagram').innerHTML=d.html;parts=d.parts;
 $('parts').replaceChildren();selectedPart=null;for(const p of parts){let b=document.createElement('button');b.textContent=p.name;b.onclick=()=>selectPart(p.id);b.dataset.id=p.id;$('parts').append(b)}
 let zoom=document.createElement('button');zoom.textContent='Ingrandisci schema';zoom.onclick=()=>openZoom();$('parts').append(zoom);
 set('partInfo','Tocca un componente per leggerne la funzione.');
 $('inputs').replaceChildren();
 e.axis.forEach((a,i)=>{
 let div=document.createElement('div');div.className='ctrl';div.innerHTML=`<label for="sl${i}">${esc(a.label)}</label><output class="rangeval" id="v${i}"></output><input id="sl${i}" type="range" min="${a.min}" max="${a.max}" step="${a.step}" value="${a.start}"><div class="ticks"><span>${a.min}</span><span>${a.max}</span></div>`;
 $('inputs').append(div);$('sl'+i).oninput=()=>{x[i]=Number($('sl'+i).value);update(true)}
 });
 set('reaction',e.rx);set('mechanism',e.mechanism);set('limits',e.limits);set('bookref',e.book);set('microMode',amp(e)?'Trasferimento netto di carica':e.kind==='enzyme'?'Catalisi + misura potenziometrica':'Scambi reversibili · I netto = 0')
 $('steps').replaceChildren();e.steps.forEach((v,i)=>{let b=document.createElement('button');b.textContent=v[0];b.onclick=()=>setStep(i);$('steps').append(b)});
 setStep(0);set('saved','');update(false);
}
function selectPart(id){selectedPart=id;let p=parts.find(o=>o.id===id);if(!p)return;set('partInfo',p.desc);$('parts').querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.id===id));$('diagram').querySelectorAll('[data-part]').forEach(g=>{g.classList.toggle('part-highlight',g.dataset.part===id)})}
function openZoom(){
 let dlg=document.createElement('dialog');dlg.className='zoom';dlg.innerHTML='<div class="panelhead"><h2>'+esc(active.name)+'</h2><button class="subbutton">Chiudi</button></div><div class="zoomview">'+$('diagram').innerHTML+'</div><p class="fine">Scorri orizzontalmente per osservare i dettagli.</p>';document.body.append(dlg);dlg.querySelector('button').onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();dlg.showModal();
}
function update(wait){
 let e=active;
 e.axis.forEach((a,i)=>set('v'+i,nf(x[i],a.step===.05||a.step===.25?2:1)));
 set('physicalValue',dataLabel(e,x));
 let val=measure(e,x),signal=e.signal(x);
 if(redox(e))$('detail').innerHTML=`<b>E indicatore vs SHE:</b> ${signed(signal,2)} mV<br>Riferimento Ag/AgCl sat. KCl: +197 mV<br>ΔV = E<sub>ind</sub> − E<sub>rif</sub><br><small>E° = ${signed(e.e0,2)} mV vs SHE</small>`;
 else if(amp(e))$('detail').innerHTML='<b>WE:</b> +600 mV vs Ag/AgCl<br><b>Misura:</b> corrente faradica µA<br><small>La risposta non è un potenziale di equilibrio.</small>';
 else $('detail').innerHTML='<b>Misura:</b> ΔV della catena completa<br><small>'+esc(e.kind==='enzyme'?'Risposta stabile di un sistema a catalisi enzimatica. K è una costante di taratura, non E°.':CAL)+'</small>';
 chart();
 clearTimeout(settleTimer);
 function finish(){current=val;stable=true;set('meter',signed(current));set('state',amp(e)?'Corrente stabile':e.kind==='enzyme'?'Risposta stabile':'Equilibrio locale');$('state').classList.remove('wait');$('save').disabled=false}
 if(wait){stable=false;$('save').disabled=true;set('state',amp(e)||e.kind==='enzyme'?'Stabilizzazione':'Verso l’equilibrio');$('state').classList.add('wait');set('meter',signed(current+(val-current)*.65));set('saved','Attendi la stabilizzazione simulata.');settleTimer=setTimeout(()=>{finish();set('saved','Segnale stabile, puoi registrarlo.')},900)}
 else finish()
}
function setStep(i){step=i;$('microdiagram').innerHTML=micro(active,i);$('steps').querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',String(i===j))});set('steptext',active.steps[i][1]);}
function stopAnim(){playing=false;clearInterval(animTimer);document.querySelector('.micro').classList.remove('playing');set('animate','Avvia animazione')}
$('animate').onclick=()=>{if(playing){stopAnim();return}playing=true;set('animate','Pausa animazione');document.querySelector('.micro').classList.add('playing');animTimer=setInterval(()=>setStep((step+1)%3),4000)}
function chart(){
 let e=active,a=e.axis[0],values=Array.from({length:61},(_,i)=>a.min+(a.max-a.min)*i/60),ys=values.map(v=>measure(e,[v,...x.slice(1)])),target=measure(e,x),lo=Math.min(...ys),hi=Math.max(...ys);
 if(hi-lo<1){lo-=1;hi+=1}let pad=(hi-lo)*.08;lo-=pad;hi+=pad;
 const X=v=>85+(v-a.min)/(a.max-a.min)*628,Y=v=>220-(v-lo)/(hi-lo)*180;
 let b=rect(85,40,628,180,'#f3f8f8','#bfd1d9',6);
 for(let i=0;i<5;i++){let yy=lo+(hi-lo)*i/4;b+=line(85,Y(yy),713,Y(yy),'#cddde2',1)+text(76,Y(yy)+4,nf(yy,0),12,'end','#587382');let xx=a.min+(a.max-a.min)*i/4;b+=line(X(xx),40,X(xx),220,'#e1e9ed',1)+text(X(xx),240,nf(xx,1),12,'middle','#587382')}
 b+=`<path d="${values.map((v,i)=>(i?'L':'M')+X(v).toFixed(2)+' '+Y(ys[i]).toFixed(2)).join(' ')}" fill="none" stroke="#00756e" stroke-width="3"/>`
 b+=line(X(x[0]),220,X(x[0]),Y(target),'#c37a37',1.8,'stroke-dasharray="4 4"')+circ(X(x[0]),Y(target),6,'#cf8138','#fff')+text(85,23,e.units,14,'start')+text(399,273,a.label,14);
 $('chart').innerHTML=svg(b,760,290,'Curva di risposta simulata di '+e.name);
 set('slope',e.slope===null?'Modello cinetico':(e.kind==='enzyme'?'Pendenza simulata ':e.id==='glass'||e.id==='h2'?'Pendenza vs pH ':'Pendenza ')+signed(e.slope,2)+' mV/'+(e.id==='glass'||e.id==='h2'?'pH':'decade'));
 set('chartnote',amp(e)?'Curva didattica di saturazione a potenziale controllato. Parametri scelti per la simulazione.':e.axis.length>1?'Curva al valore corrente di fugacità. S = 2,303 RT/F = '+nf(S,2)+' mV a 298,15 K.':'Punto arancione = condizioni correnti. S = 2,303 RT/F = '+nf(S,2)+' mV a 298,15 K. '+(redox(e)?'Curva del potenziale rispetto al riferimento Ag/AgCl indicato.':'Intercetta esemplificativa da taratura.'));
}
$('sample').onclick=()=>{x=active.axis.map(a=>a.start);x.forEach((v,i)=>$('sl'+i).value=v);update(true)}
$('save').onclick=()=>{if(!stable)return;memory.rows.push({name:active.name,input:dataLabel(active,x),value:signed(current)+' '+active.units,model:redox(active)?'E da Nernst, ΔV vs Ag/AgCl':amp(active)?'Amperometria · modello cinetico':'Catena potenziometrica, calibrata'});persist();renderBook();set('saved','Misura aggiunta al quaderno.')}
function renderBook(){
 $('records').replaceChildren();set('bookcount',memory.rows.length+' misure');if(!memory.rows.length){let tr=$('records').insertRow(),td=tr.insertCell();td.colSpan=5;td.textContent='Nessuna misura registrata. Scegli un elettrodo e modifica il campione.';return}
 memory.rows.forEach((r,i)=>{let tr=$('records').insertRow();for(let key of ['name','input','value','model'])tr.insertCell().textContent=r[key];let btn=document.createElement('button');btn.textContent='Rimuovi';btn.className='subbutton';btn.setAttribute('aria-label','Rimuovi misura '+(i+1));btn.onclick=()=>{memory.rows.splice(i,1);persist();renderBook()};tr.insertCell().append(btn)})
}
$('notes').value=memory.notes||'';$('notes').oninput=()=>{memory.notes=$('notes').value;persist()}
$('clear').onclick=()=>{if(confirm('Eliminare tutte le misure e le osservazioni di questo laboratorio?')){memory={rows:[],notes:''};$('notes').value='';persist();renderBook()}}
$('print').onclick=()=>window.print();$('csv').onclick=()=>{let quote=s=>'"'+String(s).replace(/"/g,'""')+'"';let data=[['Elettrodo','Campione','Segnale stabile','Modello'],...memory.rows.map(r=>[r.name,r.input,r.value,r.model]),[],['Osservazioni',memory.notes||'']].map(r=>r.map(quote).join(';')).join('\r\n');let url=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='quaderno_elettrodi.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
const E0cell=340+761.8,logK=2*E0cell/S;
function eq(v,exact=false){let q=exact?logK:v,emf=(E0cell-S*q/2)/1000,dg=-2*F*emf/1000;set('qval',nf(q,3));set('emf',signed(emf,4)+' V');set('dg',signed(dg,2)+' kJ/mol');set('kval',nf(logK,3));set('eqstatus',exact||Math.abs(q-logK)<.001?'Equilibrio globale: Q = K, ΔᵣG = 0 ed E = 0.':q===0?'Stato standard: Q = 1, gli equilibri locali possono essere stabiliti; la f.e.m. è E°.':q<logK?'ΔᵣG < 0: la reazione scritta è favorita. A circuito aperto non scorre corrente.':'ΔᵣG > 0: è favorita la reazione inversa.')}
$('q').oninput=()=>eq(Number($('q').value));$('standard').onclick=()=>{$('q').value=0;eq(0)};$('globaleq').onclick=()=>{$('q').value=logK;eq(logK,true)};
load('cu');renderBook();eq(0);
