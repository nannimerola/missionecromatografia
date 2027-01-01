const F=96485,M=63.546,Cmg=2*F/(M*1000),tare=12.7634,vol=.05;
let mass,step,t,remain,q,qu,last,steady,history,rows,params;
const steps=['Tara','Preparazione','Elettrolisi','Lavaggio','Pesata','Risultato'];
const instructions=['Pulisci e asciuga la rete di Pt; raffredda e registra la tara al decimo di milligrammo.','Preleva 50,00 mL, simula il condizionamento in elettrolita solforico. Posiziona anodo e catodo; in modalità E aggiungi riferimento Ag/AgCl. Controlla che non si tocchino.','Esegui un intervallo di elettrolisi e osserva I, U, carica e crescita del rame. Impostazioni bloccate a inizio prova.','Simula il controllo di Cu residuo, il risciacquo sotto polarizzazione, la disconnessione, l’asciugatura e il raffreddamento.','Pesa il catodo. Confronta l’incremento con l’ultima pesata e valuta il test della soluzione.','Analisi completata. Confronta massa pesata, carica utile e carica totale; stampa la relazione.'];
function getParams(){return {mode:$('mode').value,i:+$('current').value,u:+$('voltage').value,k:+$('stir').value}}
function settings(){
 const p=getParams();$('setI').hidden=p.mode!=='i';$('setU').hidden=p.mode!=='u';$('setE').hidden=p.mode!=='e';$('iSet').textContent=fmt(p.i,2)+' A';$('uSet').textContent=fmt(p.u,1)+' V';$('ref').setAttribute('visibility',p.mode==='e'?'visible':'hidden');$('eTag').textContent=p.mode==='e'?'E catodo controllato':'E catodo (stima)';$('generator').textContent=p.mode==='e'?'POTENZIOSTATO':p.mode==='i'?'GALVANOSTATO':'GENERATORE DC';
 $('modeNote').innerHTML=p.mode==='i'?'I è imposta e costante; la tensione si adatta. Quando il trasporto del Cu²⁺ non sostiene I, cresce la corrente concorrente.':p.mode==='u'?'U è imposta ai due morsetti: I può scendere, ma il potenziale del catodo non è controllato rispetto a un riferimento. U elevata aumenta il rischio di reazioni concorrenti.':'Il potenziostato varia U tra catodo e controelettrodo per mantenere E<sub>cat</sub> rispetto ad Ag/AgCl. La corrente utile diminuisce con la concentrazione.';
}
function values(r,p,totalMass=mass){
 const fraction=clamp(r/totalMass,0,1),k=p.k*(p.mode==='u'?(0.65+0.38*(p.u-1.6)):1),iLim=r*k*Cmg/60;
 let useful,total,U,E;
 const eq=.340+.02958*Math.log10(Math.max(r/(1000*vol*M),1e-12))-.197;
 if(p.mode==='i'){total=p.i;useful=Math.min(total,iLim);const surplus=1-useful/total;E=eq-.07-.38*surplus;U=1.02-E+2.1*total+.28*surplus}
 else if(p.mode==='u'){const side=.0015+(.003+.020*(p.u-1.6)**2)*(1-.65*fraction);const ohmicCap=Math.max(0,(p.u-1.05+eq-.07)/2.1-side);useful=Math.min(iLim,ohmicCap);total=useful+side;U=p.u;E=1.05+2.1*total-U}
 else {useful=iLim;total=useful+.0012;E=-.100;U=1.05-E+2.1*total}
 return {t,i:total,useful,side:total-useful,U,E,m:totalMass-r,q,qu}
}
function record(){history.push(values(remain,params))}
function reset(){
 mass=$('sample').selectedIndex===0?100:$('sample').selectedIndex===1?73.2:124.6;
 step=t=q=qu=steady=0;remain=mass;last=tare;rows=[];history=[];params=getParams();
 $('data').innerHTML='<tr><td colspan="6">Nessuna pesata.</td></tr>';$('tare').textContent='Tara non registrata.';$('calc').innerHTML='';$('answer').hidden=true;$('criterion').textContent='';$('balance').textContent='Bilancia: —';$('genRead').textContent='OFF';$('metal').setAttribute('fill','#c2d4d9');$('cuLabel').setAttribute('opacity',0);$('solution').setAttribute('opacity',0);$('meniscus').setAttribute('opacity',0);$('oxygen').setAttribute('opacity',0);$('hydrogen').setAttribute('opacity',0);
 for(const id of ['sample','mode','current','voltage','stir'])$(id).disabled=false;
 settings();show();render();
}
function show(){
 $('steps').innerHTML=steps.map((s,i)=>'<span class="'+(i===step?'active':i<step?'done':'')+'">'+s+'</span>').join('');
 $('progress').style.width=step/5*100+'%';$('stepTitle').textContent=steps[step];$('hint').textContent=instructions[step];$('next').textContent=['Pesa il catodo','Prepara la cella','Esegui '+$('interval').value+' min','Lava e asciuga','Registra pesata','Nuova prova'][step];$('state').textContent=step===5?'Misura conclusa':step===2?'Pronto per elettrolisi':steps[step];
}
function integrate(minutes){
 if(!history.length)record();
 const end=t+minutes;
 while(t<end-1e-8){
  const dt=Math.min(.05,end-t),v=values(remain,params),dm=Math.min(remain,v.useful*60*dt/Cmg),dqu=dm*Cmg;remain-=dm;q+=v.i*60*dt;qu+=dqu;t+=dt;
  if(history[history.length-1].t+0.49<t||t>=end-1e-8)record();
 }
 t=end;
}
function render(){
 const v=values(remain,params),live=history.length>0;
 $('iVal').textContent=live?fmt(v.i,3):'—';$('uVal').textContent=live?fmt(v.U,2):'—';$('eVal').textContent=live?fmt(v.E,3):'—';$('time').textContent=fmt(t,1)+' min';$('charge').textContent=fmt(q,1)+' C';$('eta').textContent=q>0?fmt(100*qu/q,1)+'%':'—';
 if(live){$('genRead').textContent=step===4||step===5||step===2&&t>0?'OFF · pesata':params.mode==='i'?fmt(params.i,3)+' A':params.mode==='u'?fmt(params.u,2)+' V':fmt(v.E,3)+' V vs rif.';$('metal').setAttribute('fill','url(#cu)');$('cuLabel').setAttribute('opacity',1);$('solution').setAttribute('opacity',.075+.74*remain/mass);$('meniscus').setAttribute('opacity',.15+.45*remain/mass);$('oxygen').setAttribute('opacity',step===4||step===5||step===2&&t>0?0:.8);$('hydrogen').setAttribute('opacity',step===4||step===5||step===2&&t>0?0:clamp(v.side/v.i,0,.9))}
 const maxT=Math.max(15,Math.ceil(t/15)*15),common={xmin:0,xmax:maxT,xLabel:'Tempo (min)',ymin:0};
 const pl=(name,color,prop,dash=false)=>({name,color,points:history.map(d=>[d.t,d[prop]]),dash});
 chart($('curveI'),{...common,ymax:Math.max(.10,Math.ceil(Math.max(params.mode==='i'?params.i:0,...history.map(v=>v.i))/.10)*.10),yLabel:'Corrente (A)',label:'Corrente totale, del rame e concorrente',yd:3,series:[pl('I totale','#174c7d','i'),pl('I Cu utile','#b96c43','useful'),pl('I concorrente','#7e5aa3','side',true)]});
 chart($('curveU'),{...common,ymin:Math.min(-.6,Math.floor(Math.min(0,...history.map(v=>v.E))*2)/2),ymax:Math.max(2,Math.ceil(Math.max(params.mode==='u'?params.u:0,...history.map(v=>v.U))*2)/2),yLabel:'Tensione / potenziale (V)',label:'Tensione cella e potenziale catodico',series:[pl('U cella','#174c7d','U'),pl('E catodo vs Ag/AgCl','#078277','E',true)]});
 chart($('curveM'),{...common,ymax:Math.max(20,Math.ceil((mass-remain)/20)*20+10),yLabel:'Massa Cu (mg)',label:'Massa di rame depositato',yd:0,series:[pl('Massa Cu depositata','#b96c43','m'),{name:'Pesate',color:'#145a63',dotsOnly:true,points:rows.map(r=>[r.t,r.mg])}]});
 chart($('curveQ'),{...common,ymax:Math.max(100,Math.ceil(q/100)*100),yLabel:'Carica (C)',label:'Carica totale e utile',yd:0,series:[pl('Q totale','#174c7d','q'),pl('Q Cu','#b96c43','qu'),]});
 $('compareNote').innerHTML=history.length?params.mode==='i'?'A corrente costante la linea I totale rimane orizzontale; se I<sub>Cu</sub> scende, I concorrente cresce. Il deposito non cresce più allo stesso ritmo.':params.mode==='u'?'U costante: osserva che I ed E catodo possono variare. Se E diventa troppo negativo, la selettività non è garantita.':'A E catodico costante la corrente utile cala con Cu²⁺. La curva della massa si avvicina a un plateau; la corrente totale non deve necessariamente annullarsi.':'Avvia l’elettrolisi per costruire le tracce. Ripeti la stessa prova con un altro tipo di controllo per confrontare le curve.';
}
function compare(){
 const sampleMass=100,sers=[],masses=[];
 for(const [mode,color,name] of [['i','#214e83','I costante'],['u','#8661a8','U costante'],['e','#048477','E catodo costante']]){
   const p={mode,k:+$('stir').value,i:.55,u:2.1};let r=sampleMass,pts=[],ms=[];
   for(let j=0;j<=1200;j++){const v=values(r,p,sampleMass);if(j%20===0){pts.push([j*.05,v.i]);ms.push([j*.05,sampleMass-r])}r=Math.max(0,r-v.useful*60*.05/Cmg)}
   sers.push({name,color,points:pts});masses.push({name,color,points:ms});
 }
 const common={xmin:0,xmax:60,xLabel:'Tempo (min)',ymin:0};
 chart($('compareCurve'),{...common,ymax:Math.ceil(Math.max(...sers.flatMap(s=>s.points.map(p=>p[1])))*10)/10,yLabel:'Corrente totale (A)',label:'Confronto teorico corrente nei tre modi',yd:2,series:sers});
 chart($('compareMass'),{...common,ymax:100,yLabel:'Massa Cu (mg)',label:'Confronto teorico crescita del deposito nei tre modi',yd:0,series:masses});
}
$('comparison').addEventListener('toggle',()=>{if($('comparison').open)compare()});
function weigh(){
 const current=+(tare+(mass-remain)/1000).toFixed(4),mg=(current-tare)*1000,inc=(current-last)*1000,res=remain/vol,negative=res<=10;steady=Math.abs(inc)<=.20001?steady+1:0;last=current;const r={t,m:current,mg,inc,q,test:negative?'Negativo':'Positivo'};if(!rows.length)$('data').innerHTML='';rows.push(r);tableRow('data',[fmt(t,0),fmt(current,4),fmt(mg,1),fmt(inc,1),fmt(q,1),r.test]);$('balance').textContent='Bilancia: '+fmt(current,4)+' g';$('criterion').textContent='Massa costante: '+Math.min(steady,2)+'/2 controlli ≤ 0,2 mg · Cu residuo: test '+r.test.toLowerCase()+'.';
 if(steady>=2&&negative){step=5;const c=(current-tare)/vol,ideal=q/Cmg;
 $('answer').hidden=false;$('answer').innerHTML='Risultato: '+fmt(c,3)+' g/L di Cu'+($('sample').selectedIndex===0?' · recupero '+fmt(100*c/2,2)+'%':'');
 $('calc').innerHTML='<div class="formula">m(Cu) = '+fmt(current,4)+' − '+fmt(tare,4)+' = '+fmt(current-tare,4)+' g<br>c = '+fmt(current-tare,4)+' g / 0,05000 L = <strong>'+fmt(c,3)+' g/L</strong><br>Q<sub>Cu</sub> = '+fmt(qu,2)+' C; m da Q<sub>Cu</sub> = '+fmt(qu/Cmg,2)+' mg<br>Se attribuissi tutta Q al rame: '+fmt(ideal,2)+' mg (sovrastima se η &lt; 100%)</div><p>Il risultato si riferisce all’aliquota; per un digestato diluito occorre il fattore di diluizione.</p>';
 }else step=2;
}
$('next').onclick=()=>{
 if(step===5){reset();return}if(step===0){$('tare').textContent='Catodo iniziale: '+fmt(tare,4)+' g';$('balance').textContent='Bilancia: '+fmt(tare,4)+' g';step++}
 else if(step===1){params=getParams();for(const id of ['sample','mode','current','voltage','stir'])$(id).disabled=true;$('solution').setAttribute('opacity',.8);$('meniscus').setAttribute('opacity',.6);step++}
 else if(step===2){integrate(+$('interval').value);$('balance').textContent='Bilancia: catodo in cella';step++}
 else if(step===3){$('genRead').textContent='OFF · risciacquo';$('oxygen').setAttribute('opacity',0);$('hydrogen').setAttribute('opacity',0);$('balance').textContent='Bilancia: catodo asciutto';step++}
 else if(step===4)weigh();
 show();render();
};
$('sample').onchange=reset;$('reset').onclick=reset;$('interval').onchange=show;for(const id of ['mode','current','voltage','stir'])$(id).oninput=()=>{params=getParams();settings();render();if($('comparison').open)compare()};
$('csv').onclick=()=>{const blob=new Blob(['Tempo min;Massa g;Cu mg;Incremento mg;Q C;Test residuo\n'+rows.map(r=>[fmt(r.t,0),fmt(r.m,4),fmt(r.mg,1),fmt(r.inc,1),fmt(r.q,1),r.test].join(';')).join('\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pesate-rame.csv';a.click();URL.revokeObjectURL(a.href)};
window.addEventListener('resize',()=>{render();if($('comparison').open)compare()});notes('observations','merola-elettrograv-note');reset();
