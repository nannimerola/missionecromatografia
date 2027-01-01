const MC=63.546,MZ=65.38,MS=118.710,MP=207.20,FS=MS/150.708,FP=MP/239.198;
const samples={
 bronzi:[['Bronzo Cu–Sn (binario)',{Cu:90,Sn:10}],['Bronzo Cu–Sn–Zn',{Cu:86,Sn:9,Zn:5}],['Bronzo al piombo Cu–Sn–Pb',{Cu:85,Sn:8,Pb:7}],['Bronzo incognito Cu–Sn–Zn–Pb',{Cu:83.6,Sn:9.4,Zn:4.7,Pb:2.3}]],
 ottoni:[['Ottone Cu–Zn (binario)',{Cu:63,Zn:37}],['Ottone al piombo Cu–Zn–Pb',{Cu:60,Zn:38,Pb:2}],['Ottone navale Cu–Zn–Sn',{Cu:60,Zn:39,Sn:1}],['Ottone incognito Cu–Zn–Sn–Pb',{Cu:61.5,Zn:35.8,Sn:1.2,Pb:1.5}]],
 acciai:[['Acciaio basso legato A',{Cr:.85,Mn:.55}],['Acciaio basso legato B',{Cr:1.42,Mn:.37}],['Acciaio incognito C',{Cr:1.17,Mn:.78}]]
};
const descriptions={
 bilancia:['Pesata analitica','Recipiente/crogiolo o elettrodo pulito, raffreddato e asciutto. La tara e la misura finale appartengono allo stesso supporto.'],
 digestione:['Dissoluzione e ossidazione','Nel digestato si trasformano i metalli in ioni; si controllano la matrice e le forme chimiche. Operazione simulata.'],
 filtro:['Separazione solido-liquido','Il residuo contiene SnO₂·xH₂O; il filtrato e tutti i lavaggi raccolgono gli altri metalli.'],
 forno:['Calcinazione e raffreddamento','Il residuo idrato viene convertito in ossido a composizione definita e pesato a massa costante.'],
 cella:['Elettrogravimetria','Catodo Pt a rete negativo, anodo Pt positivo; se Pb è presente il PbO₂ è la forma anodica, non Pb metallico.'],
 zinco:['Complessometria dello zinco','Titolazione con EDTA standardizzato dopo separazione e condizionamento; punto finale dell’indicatore a pH appropriato.'],
 matraccio:['Trasferimento quantitativo','Il volume finale si legge al menisco dopo raffreddamento; il fattore di diluizione moltiplica la concentrazione misurata.'],
 uv:['Spettrofotometro UV-Vis','Sorgente → selettore di lunghezza d’onda → cuvetta → rivelatore. Bianco e standard nella stessa matrice.'],
 calcolo:['Elaborazione dei dati','Usa le letture del quaderno, non la composizione nominale del campione.']
};
let type,index,steps,measureRows,results,metalData,m,composition,dilute,w1,w2,steel,readings,unknown,fit,finished;
const colorCr='#bf752b',colorMn='#8252a1',colorMix='#087d77';
const crAnchors=[[350,.014],[375,.009],[400,.0048],[420,.00354],[440,386.8/103992],[460,.00305],[480,.00195],[500,.0008],[525,31.66/103992],[545,.00010],[565,.000045],[600,.000015],[650,.000004],[700,0]];
const mnAnchors=[[350,.001],[375,.0011],[400,.0012],[420,.00140],[440,99.5/54938],[460,.0042],[480,.010],[500,.0275],[515,.039],[525,2213/54938],[535,.0392],[545,.0424],[555,.038],[565,.0355],[580,.021],[600,.008],[625,.0021],[650,.0007],[700,.00003]];
function interp(anchors,x){for(let i=1;i<anchors.length;i++)if(x<=anchors[i][0]){const [a,b]=anchors[i-1],[c,d]=anchors[i];let f=clamp((x-a)/(c-a),0,1);f=(1-Math.cos(Math.PI*f))/2;return b+(d-b)*f}return anchors.at(-1)[1]}
const kCr=w=>interp(crAnchors,w),kMn=w=>interp(mnAnchors,w),blank=w=>.011+.013*Math.exp(-(((w-410)/95)**2));
const absVal=(w,C,N)=>blank(w)+kCr(w)*C+kMn(w)*N;
const noise=(w,i)=>0.00012*Math.sin(w*.031+i*2.7); // deterministic small photometric fluctuation
function datum(w,C,N,i){return +((absVal(w,C,N)+noise(w,i)).toFixed(4))}
function add(label,tool,detail,formula,display,measure=()=>{}){steps.push({label,tool,detail,formula,display,measure})}
function log(label,display){$('log').insertAdjacentHTML('beforeend','<li><strong>'+esc(label)+'</strong> · '+esc(display)+'</li>')}
function row(cells){measureRows.push(cells.map(String));if(measureRows.length===1)$('data').innerHTML='';tableRow('data',cells)}
function stepInfo(){
 const s=steps[index];$('progress').style.width=(index/steps.length*100)+'%';$('phase').textContent=index+' / '+steps.length+' operazioni';$('stepTitle').textContent=s?.label||'Analisi completata';$('hint').textContent=s?.detail||'Confronta i dati ottenuti, rispondi alle domande e salva la relazione.';$('stepFormula').innerHTML=s?.formula||'Controlla unità, fattori di conversione e bilancio.';$('next').textContent=s?s.label:'Concluso';$('next').disabled=!s;$('tool').textContent=s?descriptions[s.tool][0]:'Elaborazione completata';$('mechanism').textContent=s?descriptions[s.tool][1]:'Rivedi le misure e confronta i risultati.';draw(s?.tool||'calcolo');
}
function draw(tool){
 const base='<defs><linearGradient id="glass" x1="0" x2="1"><stop stop-color="#f8ffff" stop-opacity=".85"/><stop offset=".5" stop-color="#cae7ed" stop-opacity=".2"/><stop offset="1" stop-color="#ecf8fa" stop-opacity=".85"/></linearGradient><pattern id="mesh" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0L7 7M7 0L0 7" stroke="#516b76" stroke-width="1"/></pattern></defs>';
 const txt=(x,y,s,size=15)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#204b5c" font-size="'+size+'" font-weight="650">'+s+'</text>';
 let art='';
 if(tool==='bilancia'){art='<rect x="144" y="146" width="272" height="115" rx="14" fill="#9bb6c3" stroke="#7894a2"/><rect x="162" y="177" width="200" height="58" rx="7" fill="#183c50"/><text x="262" y="213" fill="#a5efc2" font-size="24" font-family="monospace" text-anchor="middle">0,0000 g</text><circle cx="390" cy="210" r="13" fill="#dbebef"/><ellipse cx="278" cy="139" rx="126" ry="17" fill="#aebfc8" stroke="#668591" stroke-width="2"/><ellipse cx="278" cy="129" rx="58" ry="17" fill="#d2dde0" stroke="#7b96a2"/><path d="M239 124l16-18 17 10 12-21 15 23 14-7 12 16z" fill="'+(type==='ottoni'?'#d2aa4f':type==='bronzi'?'#a2764c':'#8196a2')+'"/>'+txt(280,54,'Bilancia analitica · risoluzione 0,1 mg')+txt(280,289,'Massa netta = massa lorda − tara')}
 else if(tool==='digestione'){const col=steel?'#c79342':'#238abd';art='<rect x="164" y="249" width="232" height="26" rx="6" fill="#8a9faa"/><path d="M169 249q12-12 24 0t24 0t24 0t24 0" fill="none" stroke="#d47a55" stroke-width="3"/><path d="M188 77V237Q188 250 210 250H350Q372 250 372 237V77" fill="url(#glass)" stroke="#719aa8" stroke-width="3"/><ellipse cx="280" cy="78" rx="92" ry="10" fill="#eef8fa" stroke="#719aa8"/><path d="M191 151Q280 165 369 151V237Q369 246 350 246H210Q191 246 191 237Z" fill="'+col+'" opacity=".65"/><ellipse cx="280" cy="151" rx="89" ry="9" fill="'+col+'" opacity=".4"/><g fill="#c69e68" opacity=".8"><circle cx="244" cy="133" r="6"/><circle cx="278" cy="112" r="4"/><circle cx="306" cy="94" r="4"/></g>'+(!steel?'<path d="M205 234q30-12 73-3t78 3v10H205Z" fill="#f3f5e9"/>':'')+txt(280,42,'Digestione e trasformazione chimica')+txt(280,193,steel?'Cr³⁺, Mn²⁺, Fe³⁺':'Cu²⁺, Zn²⁺, Pb²⁺')+txt(280,286,steel?'Condizionamento della matrice':'Possibile residuo di SnO₂·xH₂O')}
 else if(tool==='filtro'){art='<path d="M218 44H342L303 145V203H257V145Z" fill="url(#glass)" stroke="#6b9bab" stroke-width="3"/><path d="M228 70H332L296 142H264Z" fill="#f8f6e8" stroke="#9eaa96"/><path d="M238 83H322L297 118H263Z" fill="#edddac"/><path d="M260 203Q280 216 300 203" fill="none" stroke="#3b9dd1" stroke-width="4"/><path d="M199 197V276H361V197" fill="url(#glass)" stroke="#719aa8" stroke-width="3"/><path d="M203 235Q280 245 357 235V272H203Z" fill="#3ba5c5" opacity=".7"/>'+txt(280,30,'Filtro a porosità fine')+txt(126,91,'Residuo Sn(IV)')+txt(440,240,'Filtrato + lavaggi')+'<path d="M185 90H235M358 238H387" fill="none" stroke="#628597" stroke-width="2"/>'}
 else if(tool==='forno'){art='<rect x="149" y="60" width="262" height="207" rx="9" fill="#8e9da8" stroke="#506b7a"/><rect x="175" y="85" width="210" height="153" rx="6" fill="#3d4244"/><path d="M190 219q20-22 40 0t40 0t40 0t40 0" stroke="#eb9963" stroke-width="5" fill="none"/><path d="M238 167Q244 219 280 219Q316 219 322 167Z" fill="#f1ecda" stroke="#9c9b8b"/><ellipse cx="280" cy="167" rx="42" ry="9" fill="#ede9d3"/><path d="M254 160q12-15 25-2t27 3Z" fill="#e1d8ae"/>'+txt(280,38,'Crogiolo · forno di calcinazione')+txt(280,288,'SnO₂(s) a massa costante')}
 else if(tool==='cella'){art='<rect x="190" y="13" width="180" height="57" rx="8" fill="#26465b"/><rect x="203" y="25" width="154" height="28" rx="4" fill="#0c2532"/><text x="280" y="45" text-anchor="middle" fill="#a5efc2" font-size="15" font-weight="700">ELETTROLISI DC</text><path d="M222 70V94H170V133" fill="none" stroke="#334955" stroke-width="5"/><path d="M338 70V94H390V133" fill="none" stroke="#c84a42" stroke-width="5"/><path d="M103 123V265Q103 277 129 277H431Q457 277 457 265V123" fill="url(#glass)" stroke="#7ca3b1" stroke-width="3"/><ellipse cx="280" cy="123" rx="177" ry="12" fill="#e5f4f7" stroke="#7ca3b1"/><path d="M107 177Q280 188 453 177V265Q453 273 431 273H129Q107 273 107 265Z" fill="#338cc5" opacity=".55"/><rect x="146" y="143" width="48" height="104" rx="5" fill="#d9976f" stroke="#915635"/><rect x="146" y="143" width="48" height="104" rx="5" fill="url(#mesh)"/><path d="M390 133q-49 14 0 29t0 26t0 26t0 26" fill="none" stroke="'+(composition?.Pb?'#685648':'#819da9')+'" stroke-width="7"/><rect x="251" y="260" width="58" height="8" rx="4" fill="white" stroke="#7298a6"/>'+txt(170,117,'Catodo −')+txt(390,117,'Anodo +')+txt(171,254,'Cu(s)',13)+txt(393,254,composition?.Pb?'PbO₂ / Pt':'Pt / O₂',13)+txt(280,298,'Conserva tutte le frazioni')}
 else if(tool==='zinco'){art='<rect x="268" y="26" width="24" height="162" rx="4" fill="url(#glass)" stroke="#7097a6" stroke-width="2"/><rect x="273" y="48" width="14" height="125" fill="#9ad0e2" opacity=".8"/><path d="M280 188V201H295" stroke="#7898a3" stroke-width="4" fill="none"/><path d="M280 201V216" stroke="#9bbfc9" stroke-width="2"/><path d="M260 224v-12h40v12l50 55q6 10-10 10H220q-16 0-10-10z" fill="url(#glass)" stroke="#799ca8" stroke-width="2"/><path d="M231 260H329l15 24H216Z" fill="#5a92aa" opacity=".8"/>'+txt(356,65,'Buretta EDTA')+txt(280,280,'Zn–EDTA',12)+txt(150,241,'Soluzione residua')}
 else if(tool==='matraccio'){art='<path d="M263 38V140L205 244Q188 278 235 285H325Q372 278 355 244L297 140V38Z" fill="url(#glass)" stroke="#7c9eac" stroke-width="3"/><path d="M263 110V140L205 244Q188 278 235 285H325Q372 278 355 244L297 140V110Z" fill="'+(steel?'#c2816c':'#4599c6')+'" opacity=".45"/><path d="M251 110H309" stroke="#254b58" stroke-width="2"/><path d="M310 110H420" stroke="#769aa7"/>'+txt(435,104,'Tacca')+txt(280,265,steel?'250,00 mL':'100,00 mL')+txt(280,25,'Matraccio tarato')}
 else if(tool==='uv'){art='<rect x="28" y="61" width="504" height="201" rx="15" fill="#9bb4c1" stroke="#6a8898" stroke-width="2"/><rect x="47" y="82" width="466" height="154" rx="8" fill="#29485b"/><circle cx="94" cy="159" r="24" fill="#f4d893" stroke="#faf0c8" stroke-width="4"/><path d="M117 159H168" stroke="#ffe3a3" stroke-width="4"/><path d="M168 127L209 159L168 191Z" fill="#ddeff4" stroke="#92afbf"/><path d="M209 159L252 136M209 159H252M209 159L252 182" fill="none" stroke-width="3" stroke="#baddfa"/><rect x="251" y="119" width="8" height="80" fill="#698693"/><rect x="251" y="154" width="8" height="10" fill="#d7eef8"/><path d="M259 159H313" stroke="'+(w1<490?'#75b8ff':'#a6ef9b')+'" stroke-width="5"/><rect x="313" y="119" width="44" height="80" rx="4" fill="#e5f0f3" stroke="#a2c3d0"/><rect x="319" y="141" width="32" height="53" fill="#a169a0" opacity=".8"/><path d="M357 159H424" stroke="#ffe697" stroke-width="2.5"/><rect x="423" y="132" width="35" height="54" rx="4" fill="#cfdce1" stroke="#87a6b0"/><path d="M458 159H495" stroke="#abcbd5" stroke-width="3"/>'+['Sorgente','Selettore λ','Cuvetta 1 cm','Rivelatore'].map((s,i)=>txt([94,205,335,443][i],286,s,14)).join('')+txt(280,36,'Schema funzionale del fotometro')}
 else{art='<rect x="125" y="46" width="310" height="226" rx="13" fill="white" stroke="#9eb7c2" stroke-width="3"/><path d="M155 100H405M155 133H405M155 166H405M155 199H405M155 232H405M229 85V245M315 85V245" stroke="#c3d5dd" stroke-width="2"/>'+txt(280,77,'Quaderno di laboratorio')+txt(280,296,'Dati · formule · risultato')}
 $('art').innerHTML='<svg viewBox="0 0 560 310" role="img" aria-label="'+esc(descriptions[tool][0])+'">'+base+art+'</svg>';
}
function grav(element,form,tara,factor,tool,depositDesc,depositFormula){
 const target=m*composition[element]/100/factor,final=+(tara+target).toFixed(4);
 add('Pesa il supporto per '+form,'bilancia','Registra la tara a massa costante del supporto per '+form+'. Usa lo stesso supporto per la misura finale.','m₀ = tara del supporto',fmt(tara,4)+' g');
 add(tool==='forno'?'Calcina il residuo':tool==='cella'?'Deposita '+form:'Tratta '+form,tool,depositDesc,depositFormula,form);
 add('Controlla massa costante di '+form,'bilancia','Simula il raffreddamento e la pesata, poi ripeti il ciclo. Le ultime due pesate differiscono al massimo di 0,1 mg. Registra la massa finale.','Δm = m_f − m₀; m('+element+') = Δm · f',fmt(final,4)+' g',()=>registerGrav(element,form,tara,final,factor));
}
function registerGrav(element,form,tara,final,factor){
 const net=final-tara,el=net*factor,percent=100*el/m;row([form,fmt(tara,4),fmt(final,4),fmt(net*1000,1),fmt(factor,5),fmt(el*1000,2),fmt(percent,2)]);results.push({element,method:form,tara,final,factor,el,percent});
}
function copperPath(){
 const tc=12.4567,fc=+(tc+m*composition.Cu/100).toFixed(4),tp=14.5152,fp=+(tp+m*(composition.Pb||0)/100/FP).toFixed(4);
 add('Tara il catodo di Pt','bilancia','Pulisci e pesa la rete di Pt. La tara serve anche se il primo stadio del deposito è parziale.','m₀(Cu) = '+fmt(tc,4)+' g',fmt(tc,4)+' g');
 if(composition.Pb){
  add('Tara l’anodo di Pt','bilancia','Nel ramo della lega contenente Pb, tara anche l’anodo per determinare il Pb come PbO₂.','m₀(PbO₂) = '+fmt(tp,4)+' g',fmt(tp,4)+' g');
  add('Deposita PbO₂ e parte del Cu','cella','Simula il primo stadio in ambiente nitrico. Il PbO₂ cresce all’anodo mentre una parte di Cu si deposita sulla rete catodica; l’alta concentrazione di nitrato ostacola il deposito completo di Cu. Mantieni la stessa rete per lo stadio seguente.','Anodo: Pb²⁺ + 2H₂O → PbO₂ + 4H⁺ + 2e⁻<br>Catodo: Cu²⁺ + 2e⁻ → Cu', 'PbO₂ + Cu parziale');
  add('Pesa l’anodo con PbO₂','bilancia','Lava, asciuga, raffredda e verifica la massa costante dell’anodo dopo il recupero del PbO₂. Il catodo di rame è conservato; non si azzera la sua tara.','m(Pb) = [m_f(PbO₂) − m₀(PbO₂)] · 207,20/239,198',fmt(fp,4)+' g',()=>registerGrav('Pb','PbO₂',tp,fp,FP));
  add('Condiziona il filtrato residuo','digestione','Simula il trattamento per ridurre l’interferenza dei nitrati e preparare il mezzo adatto alla deposizione quantitativa di Cu. Il metodo di riferimento prevede trattamento con urea in appropriata matrice acida; qui nessuna ricetta operativa.','Cu²⁺ residuo → Cu(s) nel secondo stadio','Matrice condizionata');
 }else add('Condiziona il filtrato per Cu','digestione','Nel filtrato ricco di Cu e Zn, simula la preparazione del mezzo appropriato alla deposizione selettiva di Cu; controlla anioni interferenti e pH.','Cu²⁺ resta in soluzione prima dell’elettrolisi','Matrice condizionata');
 add('Completa il deposito del rame','cella','Simula l’elettrolisi selettiva su Pt a rete, usando un potenziale catodico controllato rispetto ad Ag/AgCl o un metodo a corrente convalidato. Mantieni lo Zn²⁺ in soluzione. Confronta nel banco dedicato le curve I(t), U(t), E(t), m(t).','Cu²⁺ + 2e⁻ → Cu(s)<br>m = M∫I_Cu dt/(2F)', 'Cu(s) al catodo');
 add('Controlla Cu residuo','cella','Verifica che il rame sia esausto in soluzione (prova qualitativa simulata), non solo che il colore sia scomparso. In caso di test positivo si continuerebbe l’elettrolisi. Conserva la soluzione per lo Zn.','Test residuo virtuale · negativo','Cu residuo: negativo');
 add('Pesa il catodo a massa costante','bilancia','Risciacqua secondo il metodo sotto polarizzazione; simula asciugatura, raffreddamento e pesate ripetute. La differenza fra massa finale e tara comprende TUTTO il rame (anche l’eventuale frazione depositata nel primo stadio).','m(Cu) = m_f − m₀; f(Cu) = 1',fmt(fc,4)+' g',()=>registerGrav('Cu','Cu metallico',tc,fc,1));
}
function zincPath(){
 if(!composition.Zn)return;
 if($('znMethod').value==='electro'){
  add('Separa e condiziona la frazione Zn','digestione','Dopo il Cu simula il cambio di elettrolita, con condizioni selettive per Zn (es. mezzo citrato o ammoniacale adatto al metodo e al supporto). Il Pt può richiedere rivestimento di Cu. In mezzo acido la riduzione di H⁺ compete fortemente.','Zn²⁺ + 2e⁻ → Zn(s); 2H⁺ + 2e⁻ → H₂','Nuova frazione');
  grav('Zn','Zn metallico',13.3145,1,'cella','Simula Zn su supporto idoneo a potenziale controllato, non sul catodo già usato per Cu. Si assume deposito puro/aderente e recupero quantitativo; nella pratica non è garantito.','Zn²⁺ + 2e⁻ → Zn(s)');return;
 }
 const CZ=.02500,Vtotal=.10000,Valiq=.05000,Faliq=Vtotal/Valiq,Ve=+(m*composition.Zn/100/MZ/Faliq/CZ*1000).toFixed(2);
 add('Prepara la frazione di Zn','matraccio','Dopo il Cu (e Pb se presente) raccogli quantitativamente il filtrato, condiziona la matrice e portalo a 100,00 mL. Preleva 50,00 mL per la titolazione. Fattore aliquota = 2.','F_aliquota = 100,00/50,00 = 2','50,00 mL');
 add('Titra lo zinco con EDTA','zinco','Simula la regolazione di pH in ambiente tamponato, indicatore metallocròmico e titolazione con EDTA 0,02500 mol/L standardizzato. Assumi che Cu, Pb e Sn siano stati rimossi e che non vi siano altri ioni complessabili. Punto finale simulato.','Zn²⁺ + Y⁴⁻ ⇌ ZnY²⁻ · rapporto molare 1:1<br>m(Zn) = C_EDTA · V_eq · 2 · M(Zn)',fmt(Ve,2)+' mL',()=>{
  const el=CZ*Ve/1000*Faliq*MZ,percent=100*el/m;
  row(['Zn · EDTA','—','—','—','—',fmt(el*1000,2),fmt(percent,2)]);results.push({element:'Zn',method:'EDTA',Ve,CZ,Faliq,el,percent});
 });
}
function alloy(){
 $('head').innerHTML='<tr><th>Forma / metodo</th><th>Tara (g)</th><th>Finale (g)</th><th>Δm (mg)</th><th>Fattore f</th><th>m elemento (mg)</th><th>% m/m</th></tr>';
 add('Simula attacco nitrico','digestione','I trucioli omogeneizzati sono attaccati virtualmente: Cu, Zn e Pb passano a ioni solubili nelle condizioni assunte. Se presente, Sn(IV) dà ossido idrato insolubile. Controlla la dissoluzione completa della frazione solubile.','NO₃⁻ + 4H⁺ + 3e⁻ → NO + 2H₂O (esempio)<br>Sn → Sn(IV) · idrolisi',composition.Sn?'Soluzione + residuo':'Soluzione limpida');
 if(composition.Sn){
  add('Filtra e lava il residuo','filtro','Separa SnO₂·xH₂O e lava accuratamente; conserva filtrato e lavaggi insieme per Cu, Pb e Zn. Il residuo idrato può trattenere altri metalli e la sua massa non rappresenta direttamente Sn.','Residuo: SnO₂·xH₂O<br>Filtrato: Cu²⁺'+(composition.Zn?', Zn²⁺':'')+(composition.Pb?', Pb²⁺':''),'Due frazioni');
  grav('Sn','SnO₂',22.3412,FS,'forno','Calcina il residuo idrato per ottenere SnO₂, raffredda in essiccatore e verifica massa costante. La massa di Sn si ricava dalla massa dell’ossido, non dalla massa dell’idrato.','SnO₂·xH₂O → SnO₂ + xH₂O<br>f = 118,710/150,708');
 }else add('Verifica l’assenza di residuo','filtro','Nel campione selezionato non è presente Sn nel modello: non trattare un ipotetico precipitato come stagno. Trasferisci quantitativamente la soluzione.','Filtrato: Cu²⁺, Zn²⁺'+(composition.Pb?', Pb²⁺':''),'Nessun residuo');
 copperPath();zincPath();
 add('Calcola la composizione','calcolo','Applica i fattori gravimetrici e la stechiometria EDTA. Calcola ogni percentuale rispetto alla massa originale, quindi controlla la somma. Non forzare la chiusura a 100%.','% m/m = 100 · m(elemento)/m(lega)','Composizione % m/m',finishAlloy);
}
function finishAlloy(){
 let sum=results.reduce((a,r)=>a+r.percent,0),form='';
 for(const r of results){form+='<div class="formula"><strong>'+r.element+' · '+r.method+'</strong><br>'+ (r.method==='EDTA'?'n = '+fmt(r.CZ,5)+' mol/L × '+fmt(r.Ve/1000,5)+' L × '+fmt(r.Faliq,0)+'<br>m = n × 65,38 g/mol = '+fmt(r.el,6)+' g':'m = ('+fmt(r.final,4)+' − '+fmt(r.tara,4)+') × '+fmt(r.factor,5)+' = '+fmt(r.el,6)+' g')+'<br>% '+r.element+' = 100 × '+fmt(r.el,6)+' / '+fmt(m,4)+' = <strong>'+fmt(r.percent,2)+'%</strong></div>'}
 let zn=results.find(r=>r.element==='Zn'),difference=zn?100-results.filter(r=>r.element!=='Zn').reduce((a,r)=>a+r.percent,0):null;
 $('answer').hidden=false;$('answer').textContent=results.map(r=>r.element+' '+fmt(r.percent,2)+'%').join(' · ')+' · Somma '+fmt(sum,2)+'%';
 $('calc').innerHTML='<h3>Calcoli svolti dalle misure</h3>'+form+'<div class="note">Chiusura del bilancio: '+fmt(sum,2)+'%; scarto da 100%: '+fmt(sum-100,2)+' punti percentuali. '+(zn?'Zn per differenza (assumendo assenza di altri elementi): '+fmt(difference,2)+'%; Zn misurato indipendentemente: '+fmt(zn.percent,2)+'%.':'Campione ideale composto dagli elementi determinati.')+'</div>';
 $('exercise').hidden=false;$('exercise').innerHTML='<h3>Discussione</h3><ol><li>Perché non si può usare direttamente la massa del residuo di SnO₂·xH₂O?</li><li>Perché il Pb viene determinato come PbO₂ all’anodo, mentre il Cu si deposita al catodo?</li><li>Quale errore si ottiene se nel precipitare Sn si trattiene Cu? E se il catodo è ancora umido?</li><li>Confronta il contenuto di Zn per differenza con quello misurato. Quando la differenza non è affidabile?</li></ol>';
}
function fitSlope(rows,idx,x){
 const arr=rows.filter(v=>v[x]>0&&v[1-x]===0),bl=readings[0]?.A[idx];
 if(!arr.length||bl===undefined)return null;let sx=0,sy=0;for(const r of arr){sx+=r[x]*r[x];sy+=r[x]*(r.A[idx]-bl)}
 return sy/sx;
}
function spectrum(){
 if(!steel)return;
 const wl=+$('cursor').value,ws=range(350,700,140),series=[{name:'Cr(VI) · standard 20 mg/L',color:colorCr,points:ws.map(w=>[w,kCr(w)*20])},{name:'Mn(VII) · standard 12 mg/L',color:colorMn,points:ws.map(w=>[w,kMn(w)*12])}];
 if(unknown){series.push({name:'Acciaio · A netta misurata (profilo sintetico)',color:colorMix,width:3.2,points:ws.map(w=>[w,kCr(w)*unknown[0]+kMn(w)*unknown[1]])});if(finished&&fit?.C>=0&&fit?.N>=0){series.push({name:'Contributo Cr stimato',color:colorCr,dash:true,points:ws.map(w=>[w,kCr(w)*fit.C])},{name:'Contributo Mn stimato',color:colorMn,dash:true,points:ws.map(w=>[w,kMn(w)*fit.N])})}}
 const ymax=Math.max(.2,Math.ceil(Math.max(...series.flatMap(a=>a.points.map(p=>p[1])))*10)/10);
 chart($('spectrum'),{xmin:350,xmax:700,xticks:[350,400,440,500,545,600,650,700],xLabel:'Lunghezza d’onda λ (nm)',ymin:0,ymax,yLabel:'Assorbanza netta (A)',yd:3,label:'Spettri sintetici Cr(VI), Mn(VII) e miscela dopo acquisizione',stripes:true,lines:[{at:w1,text:w1+' nm',color:'#a76a31'},{at:w2,text:w2+' nm',color:'#8051a0'},{at:wl,text:'',color:'#087e78'}],series});
 $('cursorVal').textContent=wl+' nm';$('spectralPoint').innerHTML='A Cr (20 mg/L) = '+fmt(kCr(wl)*20,4)+'<br>A Mn (12 mg/L) = '+fmt(kMn(wl)*12,4)+(unknown?'<br>A miscela netta = '+fmt(kCr(wl)*unknown[0]+kMn(wl)*unknown[1],4):'');
 $('specExplain').innerHTML='A '+w1+' nm e '+w2+' nm si misurano entrambi i contributi. I marcatori verticali indicano le due lunghezze d’onda analitiche; sposta il cursore per leggere i valori. '+(unknown?'La curva della miscela è la somma delle assorbanze delle due specie.':'Acquisisci il campione per osservare la sua curva.');
}
function calibration(){
 if(!steel)return;
 for(let j=0;j<2;j++){
  const w=j?w2:w1,cs=fitSlope(readings.slice(1),j,0),ns=fitSlope(readings.slice(1),j,1),bl=readings[0]?.A[j]||0,series=[];
  for(const [idx,col,name,slope,max] of [[0,colorCr,'Cr',cs,20],[1,colorMn,'Mn',ns,12]]){
   const pts=readings.slice(1).filter(r=>r[idx]>0&&r[1-idx]===0).map(r=>[r[idx],r.A[j]-bl]);
   if(slope!==null){series.push({name:name+' · k = '+fmt(slope,6),color:col,points:[[0,0],[max,slope*max]]});series.push({name:name+' · misure',color:col,points:pts,dotsOnly:true})}
  }
  const maxY=Math.max(.05,...series.flatMap(s=>s.points.map(p=>p[1])));
  const title='<h3>'+w+' nm · A netta vs C</h3>';
  chart($(j?'cal2':'cal1'),{xmin:0,xmax:20,xLabel:'C elemento (mg/L)',ymin:0,ymax:Math.ceil(maxY*20)/20,yLabel:'Assorbanza netta',yd:3,label:'Taratura a '+w+' nm',series});
  $(j?'cal2':'cal1').insertAdjacentHTML('afterbegin',title);
 }
}
function wavelengthQuality(){
 const a=kCr(w1),b=kMn(w1),c=kCr(w2),d=kMn(w2),D=a*d-b*c,rel=Math.abs(D)/(Math.hypot(a,b)*Math.hypot(c,d)||1),strength=Math.max(Math.hypot(a,c),Math.hypot(b,d));
 const poor=w1===w2||rel<.12||Math.min(Math.hypot(a,c),Math.hypot(b,d))<.00015;
 $('wWarn').hidden=false;$('wWarn').className='note'+(poor?' warn':'');$('wWarn').textContent=poor?'Coppia λ poco informativa (bande deboli o risposte quasi proporzionali). Il risultato sarà instabile o non calcolabile. Usa 440 e 545 nm.':'Coppia λ distinguibile nel modello. Indice geometrico di separazione |sin θ| = '+fmt(rel,3)+' (vicino a 1: migliore separazione delle righe, non da solo indice di precisione).';
}
function steelPath(){
 $('head').innerHTML='<tr><th>Soluzione</th><th>C Cr (mg/L)</th><th>C Mn (mg/L)</th><th>A grezza '+w1+'</th><th>A grezza '+w2+'</th><th>A netta '+w1+'</th><th>A netta '+w2+'</th></tr>';
 add('Dissolvi virtualmente l’acciaio','digestione','Simula la digestione in matrice acida e la dissoluzione di Cr e Mn nella fase liquida. Nessun residuo o precipitato di analita nel modello.','Cr → Cr³⁺ + 3e⁻<br>Mn → Mn²⁺ + 2e⁻','Digestato');
 add('Ossida le forme analitiche','digestione','Simula persolfato e catalisi Ag⁺: ossida Cr(III) a Cr(VI), Mn(II) a permanganato. Elimina virtualmente l’ossidante residuo e condiziona l’acidità mantenendo stabili le forme analitiche.','2Cr³⁺ + 7H₂O + 3S₂O₈²⁻ → Cr₂O₇²⁻ + 14H⁺ + 6SO₄²⁻<br>2Mn²⁺ + 8H₂O + 5S₂O₈²⁻ → 2MnO₄⁻ + 16H⁺ + 10SO₄²⁻','Cr(VI) · Mn(VII)');
 add('Porta il digestato a volume','matraccio','Raffredda e trasferisci quantitativamente a 250,00 mL. '+(dilute===1?'Misura direttamente il digestato.':'Prepara la diluizione ulteriore selezionata: F = '+dilute+'.')+' Il cammino ottico è 1,00 cm.','C_digestato = C_cuvetta × '+dilute,'250,00 mL · F='+dilute);
 add('Prepara bianco e standard','matraccio','Usa due madri da 100,0 mg/L come elemento, tre standard puri di Cr (5, 10, 20 mg/L) e tre di Mn (2, 6, 12 mg/L), tutti a 100,00 mL nella stessa matrice. I mL di madre da pipettare coincidono numericamente con i mg/L finali. Compensa il fondo di matrice del ferro nel modello.','C₁V₁ = C₂V₂ · C₂ (mg/L) = 100,0 × V₁(mL)/100,00 mL','6 standard + bianco');
 const C=10*m*composition.Cr/.25/dilute,N=10*m*composition.Mn/.25/dilute;
 const sol=[['Bianco di matrice',0,0],['Cr standard 1',5,0],['Cr standard 2',10,0],['Cr standard 3',20,0],['Mn standard 1',0,2],['Mn standard 2',0,6],['Mn standard 3',0,12],['Acciaio in esame',C,N]];
 sol.forEach(([name,X,Y],i)=>{
  let A=[datum(w1,X,Y,i),datum(w2,X,Y,i)];
  add('Acquisisci '+name,'uv',i===0?'Misura il bianco di matrice a entrambe le λ rispetto al solvente. Le successive A nette saranno calcolate sottraendo queste letture.':i===7?'Acquisisci il digestato diluito alle due λ e confronta lo spettro complessivo. I coefficienti incrociati di Cr e Mn provengono dagli standard puri.':'Misura '+name+' alle due λ. Registra entrambe le letture e sottrai il bianco. Non assumere trasparenza dell’altro analita.','A_net = A_grezza − A_bianco · A = log₁₀(I₀/I)',w1+' nm: '+fmt(A[0],4)+' · '+w2+' nm: '+fmt(A[1],4),()=>{
   let item=[X,Y];item.A=A;if(i<7)readings.push(item);else{unknown=[X,Y];unknown.A=A}
   let net=i===0?[0,0]:A.map((v,j)=>v-readings[0].A[j]);row([name,i===7?'?':fmt(X,1),i===7?'?':fmt(Y,1),...A.map(x=>fmt(x,4)),...net.map(x=>fmt(x,4))]);spectrum();calibration();
  })
 });
 add('Risolvi le equazioni simultanee','calcolo','Calcola le quattro pendenze con i tre standard puri, ottieni D e risolvi il sistema. Moltiplica per la diluizione, il volume del digestato e dividi per la massa originale per ottenere le percentuali.','C_Cr = (u d − b v)/D; C_Mn = (a v − c u)/D<br>D = a d − b c','Risultato % m/m',finishSteel);
}
function finishSteel(){
 const a=fitSlope(readings.slice(1),0,0),b=fitSlope(readings.slice(1),0,1),c=fitSlope(readings.slice(1),1,0),d=fitSlope(readings.slice(1),1,1),D=a*d-b*c,[u,v]=unknown.A.map((v,j)=>v-readings[0].A[j]),rel=Math.abs(D)/(Math.hypot(a,b)*Math.hypot(c,d)||1);
 let s='<h3>Calcoli svolti dalle misure</h3><div class="formula">k = Σ(Cᵢ Aᵢ,net)/Σ(Cᵢ²) · regressione vincolata a zero dopo sottrazione del bianco.<br>'+w1+' nm: '+fmt(u,4)+' = '+fmt(a,6)+' C_Cr + '+fmt(b,6)+' C_Mn<br>'+w2+' nm: '+fmt(v,4)+' = '+fmt(c,6)+' C_Cr + '+fmt(d,6)+' C_Mn<br>D = '+fmt(D,9)+' · indice separazione = '+fmt(rel,3)+'</div>';
 $('answer').hidden=false;
 if(w1===w2||Math.abs(D)<1e-10||rel<.025){$('answer').textContent='Sistema non risolvibile in modo affidabile. Ripeti con λ ben separate.';$('calc').innerHTML=s+'<div class="note warn">Le rette sono quasi proporzionali oppure il segnale è troppo debole. Non si può ricavare una composizione attendibile.</div>';return}
 const C=(u*d-b*v)/D,N=(a*v-u*c)/D;
 fit={C,N};finished=true;const cPct=C*dilute*.25/(10*m),nPct=N*dilute*.25/(10*m);
 if(C<0||N<0){$('answer').textContent='Risultato non fisico: concentrazione negativa. Rivedi λ e taratura.';$('calc').innerHTML=s+'<div class="note warn">C_Cr = '+fmt(C,3)+'; C_Mn = '+fmt(N,3)+' mg/L. Non riportare percentuali negative.</div>';return}
 s+='<div class="formula">C_Cr = ('+fmt(u,4)+' × '+fmt(d,6)+' − '+fmt(b,6)+' × '+fmt(v,4)+') / '+fmt(D,9)+' = '+fmt(C,3)+' mg/L<br>C_Mn = ('+fmt(a,6)+' × '+fmt(v,4)+' − '+fmt(u,4)+' × '+fmt(c,6)+') / '+fmt(D,9)+' = '+fmt(N,3)+' mg/L</div><div class="formula">Cr: '+fmt(C,3)+' × '+dilute+' × 0,25000 = '+fmt(C*dilute*.25,4)+' mg<br>% Cr = '+fmt(C,3)+' × '+dilute+' × 0,25000 / (10 × '+fmt(m,4)+') = <strong>'+fmt(cPct,3)+'%</strong><br>Mn: '+fmt(N,3)+' × '+dilute+' × 0,25000 = '+fmt(N*dilute*.25,4)+' mg<br>% Mn = '+fmt(N,3)+' × '+dilute+' × 0,25000 / (10 × '+fmt(m,4)+') = <strong>'+fmt(nPct,3)+'%</strong></div>';
 if(rel<.12||C>20||N>12||C<5||N<2)s+='<div class="note warn">Attenzione: '+(rel<.12?'scarsa separazione delle risposte. ':'')+(C>20||N>12||C<5||N<2?'Una concentrazione è fuori dall’intervallo dei livelli non nulli di taratura; ripeti con livelli/diluizione adatti.':'')+'</div>';
 $('answer').textContent='Cr '+fmt(cPct,3)+'% · Mn '+fmt(nPct,3)+'% m/m';$('calc').innerHTML=s+'<p>Le percentuali sono quelle degli elementi, non dei sali o degli ossianioni. Non ricavare il ferro per differenza se il contenuto di altri elementi non è noto.</p>';
 $('exercise').hidden=false;$('exercise').innerHTML='<h3>Discussione</h3><ol><li>Calcola le assorbanze nette sottraendo il bianco. Quale errore si commetterebbe con A grezze?</li><li>Perché a 440 nm non è lecito attribuire tutta l’assorbanza al solo Cr?</li><li>Ricava una percentuale manualmente applicando l’equazione risolta e il fattore di diluizione.</li><li>Ripeti con una coppia di λ vicine per osservare il condizionamento del sistema.</li></ol>';spectrum();
}
function reset(){
 index=0;steps=[];measureRows=[];results=[];readings=[];unknown=null;fit=null;finished=false;composition=samples[type][$('sample').selectedIndex][1];m=+$('mass').value;dilute=+$('dilution').value;w1=+$('wl1').value;w2=+$('wl2').value;
 for(const id of ['sample','mass','dilution','wl1','wl2','znMethod'])$(id).disabled=false;
 $('data').innerHTML='<tr><td colspan="'+(steel?7:7)+'">Nessuna misura registrata.</td></tr>';$('log').innerHTML='';$('calc').innerHTML='';$('answer').hidden=true;$('exercise').hidden=true;$('meter').textContent='—';$('meterLabel').textContent='Lettura strumentale';$('sampleInfo').textContent=samples[type][$('sample').selectedIndex][0]+' · m lega = '+fmt(m,4)+' g'+(steel?' · V digestato = 250,00 mL · F = '+dilute:'');
 add('Pesa il campione','bilancia','Simula la pesata di trucioli omogeneizzati, puliti e rappresentativi. Registra la massa netta della lega.','m_lega = m_lorda − m_tara',fmt(m,4)+' g');
 steel?steelPath():alloy();stepInfo();if(steel){wavelengthQuality();spectrum();calibration()}
}
function load(){
 type=['bronzi','ottoni','acciai'].includes(location.hash.slice(1))?location.hash.slice(1):'bronzi';steel=type==='acciai';for(const k of ['bronzi','ottoni','acciai'])$('nav'+k).classList.toggle('active',k===type);
 $('eyebrow').textContent=steel?'Analisi quantitativa · Spettrofotometria UV-Vis':'Analisi quantitativa · Gravimetria e metodi elettrochimici';
 $('title').textContent=steel?'Acciai · determinazione di cromo e manganese':type==='bronzi'?'Analisi dei bronzi':'Analisi degli ottoni';
 $('aim').textContent=steel?'Determina simultaneamente due elementi attraverso l’additività delle assorbanze, gli spettri, il bianco e la taratura a due lunghezze d’onda.':type==='bronzi'?'Separa lo stagno per gravimetria, il rame e l’eventuale piombo per elettrogravimetria; determina anche lo zinco quando presente.':'Determina Cu e Zn nelle leghe rame-zinco e considera Sn e Pb negli ottoni speciali. Confronta la misura indipendente dello Zn con il calcolo per differenza.';
 $('flow').innerHTML=(steel?['Pesata','Digestione','Ossidazione Cr/Mn','Diluizione','Bianco + 6 standard','Spettro / due λ','Sistema + %']:['Pesata','Attacco nitrico','Residuo SnO₂ (se presente)','Elettrolisi Cu/Pb','Zn residuo','Bilancio %']).map(esc).map(v=>'<span>'+v+'</span>').join('<b>›</b>');
 $('flowDetail').textContent=steel?'Non basta una sola lunghezza d’onda: entrambe le specie assorbono ed è necessario separare i contributi matematicamente.':'Il residuo e il filtrato seguono percorsi differenti; nei campioni con Pb il primo stadio anodico è seguito dal completamento del Cu.';
 $('sample').replaceChildren(...samples[type].map(s=>new Option(s[0])));$('metalOptions').hidden=steel;$('steelOptions').hidden=!steel;$('alloyTheory').hidden=steel;$('steelTheory').hidden=!steel;$('spectra').hidden=!steel;
 $('source').innerHTML=steel?'<p><a href="https://pages.mtu.edu/~hyliu/ch4212/ch2212/syllabus_files/Cr_Mn.pdf" target="_blank" rel="noopener">Michigan Technological University · Spectrophotometric Analysis of a Mixture (440/545 nm)</a> · <a href="https://egyankosh.ac.in/bitstream/123456789/43299/1/Exp-3.pdf" target="_blank" rel="noopener">IGNOU · sovrapposizione delle bande, additività e interferenze</a> · <a href="https://philjournalsci.dost.gov.ph/images/pdf/pjs_pdf/vol144no2/pdf/determination_of_chromium_and_manganese_in_steel_FinalCopy_05_April_2016.pdf" target="_blank" rel="noopener">Vedad et al., Philippine Journal of Science 144 (2015) · acciai, coefficienti sperimentali a 440/525 nm</a>. Gli standard, spettri e coefficienti del simulatore non costituiscono dati certificati né una taratura sperimentale; sono ancorati all’ordine di grandezza di questi riferimenti.</p>':'<p><a href="https://staff.buffalostate.edu/nazareay/che301/lab7.pdf" target="_blank" rel="noopener">Buffalo State · analisi elettrogravimetrica delle leghe di rame (SnO₂, PbO₂, Cu)</a> · <a href="https://pubs.acs.org/jceda8/article/87/8/836/200293/Determination-of-Copper-and-Zinc-in-Brass-Two" target="_blank" rel="noopener">Determination of Copper and Zinc in Brass: Two Basic Methods, J. Chem. Educ. 87 (2010), 836–838</a> · <a href="https://egyankosh.ac.in/bitstream/123456789/113376/1/Block-1.pdf" target="_blank" rel="noopener">IGNOU · Electrogravimetry, separazione e deposito di diversi metalli</a>. Leghe ipotetiche e recuperi idealizzati. La titolazione di Zn dopo rimozione Cu è una variante didattica; il metodo reale va convalidato.</p>';
 try{$('observations').value=localStorage.getItem('merola-alloys-'+type)||''}catch{}reset();
}
for(const id of ['wl1','wl2'])$(id).replaceChildren(...[400,420,440,460,480,500,525,545,565,580,600,650].map(w=>new Option(w,w)));$('wl1').value='440';$('wl2').value='545';
for(const id of ['mass','sample','dilution','wl1','wl2','znMethod'])$(id).onchange=reset;$('reset').onclick=reset;$('cursor').oninput=spectrum;
$('next').onclick=()=>{const s=steps[index];if(!s)return;if(index===0)for(const id of ['sample','mass','dilution','wl1','wl2','znMethod'])$(id).disabled=true;s.measure();$('meter').textContent=s.display;$('meterLabel').textContent='Ultima lettura · '+s.label;log(s.label,s.display);index++;stepInfo()};
$('observations').oninput=()=>{try{localStorage.setItem('merola-alloys-'+type,$('observations').value)}catch{}};
$('csv').onclick=()=>{const headers=[...$('head').querySelectorAll('th')].map(e=>e.textContent),csv=[headers,...measureRows].map(row=>row.map(v=>'"'+v.replace(/"/g,'""')+'"').join(';')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='analisi-'+type+'.csv';a.click();URL.revokeObjectURL(a.href)};
window.addEventListener('resize',()=>{if(steel){spectrum();calibration()}});window.onhashchange=()=>{if(['#bronzi','#ottoni','#acciai'].includes(location.hash))load()};
load();
