const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rect=(x,y,w,h,fill,stroke='#7a9bad',r=0,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" ${more}/>`;
const text=(x,y,s,size=16,align='middle',fill='#244b60',weight=650)=>`<text x="${x}" y="${y}" text-anchor="${align}" fill="${fill}" font-family="system-ui,sans-serif" font-weight="${weight}" font-size="${size}">${esc(s)}</text>`;
const line=(x,y,x2,y2,c='#6b8c9b',w=1.5,extra='')=>`<path d="M${x} ${y} L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
const circ=(x,y,r,f,s='#6b8c9b',extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="1.5" ${extra}/>`;
const ion=(x,y,s,color='#e1f4ef',r=18)=>circ(x,y,r,color,'#6d9d9a')+text(x,y+5,s,s.length>5?11:14);
const arrow=(x,y,x2,y2,c='#00786f',both=false)=>line(x,y,x2,y2,c,2.4,'marker-end="url(#arr)"'+(both?' marker-start="url(#arrback)"':''));
const call=(x,y,tx,ty,s,align='start')=>line(x,y-5,tx,ty,'#6e8998',1.25)+circ(tx,ty,3,'#006c64','none')+text(x,y,s,15,align);
const svg=(body,w=760,h=490,label='Schema elettrodo')=>`<svg role="img" aria-label="${esc(label)}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="glass"><stop stop-color="#b3d4e4" stop-opacity=".85"/><stop offset=".18" stop-color="#fff" stop-opacity=".8"/><stop offset=".5" stop-color="#edfaff" stop-opacity=".4"/><stop offset=".87" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#9dbecd" stop-opacity=".8"/></linearGradient>
<linearGradient id="silver"><stop stop-color="#506a77"/><stop offset=".3" stop-color="#e4eef1"/><stop offset=".72" stop-color="#a1bac3"/><stop offset="1" stop-color="#526976"/></linearGradient>
<linearGradient id="cu"><stop stop-color="#8f4425"/><stop offset=".23" stop-color="#ffbf8f"/><stop offset=".72" stop-color="#c26734"/><stop offset="1" stop-color="#8d4226"/></linearGradient>
<pattern id="salt" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#ddd8cb"/><circle cx="2" cy="3" r="1.3" fill="#9caaa8"/><circle cx="7" cy="7" r="1.6" fill="#fff"/></pattern>
<pattern id="porous" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#e1cf9b"/><circle cx="2" cy="3" r="1.6" fill="#8b8061"/><circle cx="7" cy="7" r="1.2" fill="#fff"/></pattern>
<pattern id="pt" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#263e4c"/><circle cx="2" cy="2" r="1.2" fill="#95a7b3"/></pattern>
<marker id="arr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#00786f"/></marker>
<marker id="arrback" markerWidth="7" markerHeight="7" refX="1" refY="3" orient="auto"><path d="M6 0L0 3L6 6Z" fill="#00786f"/></marker></defs>${body}</svg>`;
const part=(id,content)=>`<g data-part="${id}">${content}</g>`;
const wire=(x,port,c)=>`<path d="M${port} 77V94Q${port} 110 ${(x+port)/2} 110H${x}V144" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
function volt(ampero=false){return rect(251,8,258,76,'#153346','#31596e',14)+rect(270,19,220,38,'#c6f7df','#071f2c',5)+text(380,45,ampero?'POTENZIOSTATO':'mV · ALTA IMPEDENZA',16,'middle','#173a37',750)+circ(292,75,7,'#cf4040','#fff')+circ(469,75,7,'#182c35','#fff')+(ampero?circ(380,75,7,'#a27b38','#fff'):'')+text(292,68,ampero?'WE':'+',13,'middle','#fff')+text(469,68,ampero?'CE':'−',13,'middle','#fff')+(ampero?text(380,68,'RE',13,'middle','#fff'):'')}
function beaker(sol){return `<ellipse cx="380" cy="454" rx="305" ry="17" fill="#9fbac8" opacity=".27"/><path d="M78 237V422Q78 454 380 454T682 422V237" fill="url(#glass)" stroke="#82a8b8" stroke-width="2.5"/><path d="M82 287V421Q82 448 380 448T678 421V287" fill="#a6d9e8" fill-opacity=".72"/><ellipse cx="380" cy="287" rx="298" ry="20" fill="#a6d9e8" stroke="#7ab9ce"/><ellipse cx="380" cy="237" rx="302" ry="16" stroke="#8baabb" stroke-width="2.5" fill="#fff" fill-opacity=".12"/><path d="M92 271V415M656 277h17m-12 25h12m-17 25h17m-12 25h12m-17 25h17" fill="none" stroke="#91b8cb" stroke-width="3"/>`+text(380,441,sol,16,'middle','#244b60')}
function ref(x=522,start=144,base=387){
return part('riferimento',rect(x-34,start,68,base-start,'url(#glass)','#7898aa',9)+rect(x-28,start+52,56,base-start-61,'#d7e8ef','#a0bac7',4)+rect(x-22,start+64,44,base-start-102,'#c0dfef','#739ba9',4)+rect(x-5,start-10,10,base-start-80,'url(#silver)','#546673',3)+rect(x-8,start+100,16,base-start-145,'url(#salt)','#acb9bf',3)+rect(x-24,base-39,48,13,'url(#porous)','#a59770',3)+rect(x-23,base-25,46,16,'#cde9ef','#a1bfc9',3)+rect(x-25,base-8,50,8,'url(#porous)','#a59770',2)+text(x,start+42,'Ag/AgCl',15)+text(x,start+92,'KCl',13)+text(x,base-16,'KNO₃',10));}
function rod(x,col,typ='metal'){let body=rect(x-6,138,12,34,'url(#silver)','#577481',3)+rect(x-23,165,46,213,col,'#587582',4);if(typ==='salt')body+=rect(x-25,280,50,98,'url(#salt)','#a3b2b4',5);return part('sensore',body)}
function tank(x,start=145,bottom=374,inner='#dceff5',radius=10){return rect(x-67,start,134,bottom-start,'url(#glass)','#749aaa',radius)+rect(x-58,start+49,116,bottom-start-58,inner,'#95b8c6',radius)+rect(x-8,start-8,16,bottom-start-64,'url(#silver)','#738993',3)+rect(x-12,start+107,24,bottom-start-145,'url(#salt)','#8aa3b0',3)}
function macro(e){
let b=volt(e.kind==='ampero')+beaker(e.solution),p=[],labels='',x=240;
const add=(id,name,desc)=>p.push({id,name,desc});
const common=()=>{b+=wire(x,292,'#cb3b3f')+wire(522,469,'#233c4b')+ref();add('riferimento','Riferimento Ag/AgCl','Riferimento esterno a KCl saturo (+197 mV vs SHE a 25 °C) con giunzione esterna KNO₃. La giunzione è idealmente trascurata.');labels+=call(585,163,522,230,'Ag/AgCl','start')+call(586,398,548,383,'Setto poroso','start');};
if(['metal','salt','redox','hydrogen'].includes(e.kind)){
 common(); b+=rod(x,e.kind==='hydrogen'?'url(#pt)':e.metal==='Cu'?'url(#cu)':'url(#silver)',e.kind);
 add('sensore',e.kind==='salt'?'Ag rivestito di AgCl':e.kind==='hydrogen'?'Pt platinato':'Conduttore '+e.metal,e.kind==='redox'?'Il platino non compare nella semireazione: scambia elettroni con la coppia redox.':e.kind==='hydrogen'?'Superficie catalitica porosa su Pt, in equilibrio con H₂ e H⁺.':e.kind==='salt'?'Il sale insolubile AgCl riveste il metallo ed è in equilibrio con Ag, Cl⁻ e Ag⁺.':'Il metallo puro è in equilibrio reversibile con i propri ioni.');
 labels+=call(98,180,x-22,193,e.kind==='salt'?'Ag + AgCl':e.kind==='hydrogen'?'Pt platinato':'Lamina '+e.metal);
 if(e.kind==='hydrogen'){b+=part('gas',`<path d="M96 204H137Q155 204 155 228V359" stroke="#719caf" stroke-width="15" fill="none"/><path d="M96 204H137Q155 204 155 228V359" stroke="#fff" stroke-width="10" fill="none"/>`+[0,1,2,3].map((v)=>circ(170+v%2*13,349-v*20,5+v%2,'#efffff','#79acb9')).join('')+text(105,193,'H₂(g)',16));add('gas','Dissoluzione del gas','La pressione parziale e il coefficiente di fugacità fissano la fugacità del gas.');}
 for(let i=0;i<5;i++){let xx=310+(i%3)*49,yy=310+Math.floor(i/3)*50;b+=ion(xx,yy,e.kind==='redox'?(i%2?'Fe²⁺':'Fe³⁺'):e.ion,'#e8f4ed',16)}
 add('campione','Soluzione campione','Nel modello si controllano le attività relative delle specie in soluzione; il circuito non trasporta corrente macroscopica.');
}
else if(['calomel','complex'].includes(e.kind)){
 common();b+=part('sensore',rect(x-59,151,118,242,'url(#glass)','#7399ab',18)+rect(x-51,217,102,168,'#d7eaf0','#9ebfc9',10)+rect(x-5,139,10,220,'url(#silver)','#7792a0',2)+rect(x-49,349,98,35,'url(#silver)','#617583',7)+text(x,374,'Hg(l)',17));
 if(e.kind==='calomel'){b+=part('pasta',rect(x-50,321,100,27,'url(#salt)','#acaba0',3)+text(x,340,'Hg₂Cl₂ + Hg',13));add('pasta','Pasta Hg₂Cl₂/Hg','Il sale poco solubile è in intimo contatto con Hg(l) e con l’elettrolita a Cl⁻.');}
 else {b+=ion(x-25,264,'HgY²⁻','#fdf0dd',24)+ion(x+25,299,'CaY²⁻','#daf2df',24);add('pasta','Complessi in soluzione','Il potenziale del mercurio dipende dai complessi del ligando EDTA; l’equilibrio col Ca²⁺ determina la risposta indiretta.');}
 b+=rect(x+52,293,8,36,'url(#porous)','#9c885b',3);labels+=call(93,201,x-47,235,e.kind==='calomel'?'Cl⁻ interno':'Complessi EDTA')+call(100,400,x-30,368,'Mercurio liquido');
 add('sensore','Contatto elettronico e Hg','Il contatto conduttore collega il mercurio al terminale. Si tratta di una struttura simulata: il mercurio è tossico.');
}
else if(e.kind==='glass'){
 x=265;b+=wire(x,292,'#cb3b3f')+wire(405,469,'#233c4b');
 b+=part('riferimento',rect(189,146,224,230,'url(#glass)','#7094a7',14)+rect(194,199,214,177,'#cde9f0','#87b4c6',10)+rect(386,135,12,178,'url(#silver)','#5a7887',3)+rect(381,249,22,65,'url(#salt)','#a6b0ae',3)+rect(402,337,12,30,'url(#porous)','#9f8c5c',2)+text(365,225,'KCl',14));b+=part('interno',rect(226,148,106,223,'url(#glass)','#7598a8',10)+rect(231,203,96,162,'#d2eddf','#a0bfb1',8)+rect(259,135,13,157,'url(#silver)','#68818e',3)+rect(254,245,23,46,'url(#salt)','#a5b1b2',3)+text(279,309,'pH 7',16)+text(279,328,'Cl⁻',14));
 b+=part('membrana',`<path d="M231 350Q216 380 225 404Q235 433 279 434Q324 432 333 405Q342 380 326 350L326 364Q337 390 323 406Q309 423 279 424Q248 423 235 406Q221 388 231 364Z" fill="#8abbd2" stroke="#5d91ae" stroke-width="2"/><path d="M233 371Q218 425 278 428Q337 425 324 371" stroke="#d2a449" stroke-width="3" opacity=".9" fill="none"/>`);
 labels+=call(78,172,244,173,'Corpo isolante')+call(81,251,260,259,'Ag/AgCl interno')+call(80,419,253,419,'Bulbo di vetro')+call(461,203,390,219,'Riferimento')+call(470,351,409,348,'Diaframma poroso');
 add('interno','Elettrodo interno','Filo Ag/AgCl nella soluzione a pH e attività di cloruro costanti.');add('riferimento','Riferimento integrato','Ag/AgCl di riferimento esterno integrato in camera anulare di KCl; setto poroso a contatto col campione.');add('membrana','Bulbo e strati idratati','Vetro speciale per lo scambio ionico. Lo strato sottile idratato su entrambi i lati dà il potenziale dipendente dal pH.');
}
else if(['solid','liquid','polymer'].includes(e.kind)){
 common(); let y=378;b+=part('interno',tank(x,146,y,e.kind==='solid'?'#d7e9f1':'#d7eddc')+text(x,315,e.kind==='solid'?'NaF + NaCl':e.kind==='liquid'?'CaCl₂':'KCl',15)+text(x,333,'attività fissa',12));
 if(e.kind==='solid')b+=part('membrana',rect(x-67,y-2,134,25,'#64798c','#416273',5)+Array.from({length:10},(_,i)=>circ(x-56+i*12,y+10,3,i%3?'#cceddc':'#f9d99d','#d5ecdf')).join(''));
 if(e.kind==='polymer')b+=part('membrana',rect(x-67,y-1,134,18,'#d8ad67','#ac8242',4)+Array.from({length:7},(_,i)=>circ(x-54+i*18,y+8,5,'none','#9a6d3c')).join(''));
 if(e.kind==='liquid'){b+=part('reservoir',rect(x-64,187,27,186,'#efd39b','#bd9355',3)+rect(x+36,187,27,186,'#efd39b','#bd9355',3));b+=part('membrana',rect(x-67,y-2,134,21,'url(#porous)','#b7955a',4));add('reservoir','Serbatoio organico','Fase immiscibile con acqua contenente lo scambiatore lipofilo; mantiene impregnata la membrana.');labels+=call(74,203,x-53,237,'Fase organica');}
 labels+=call(85,170,x-8,169,'Ag/AgCl interno')+call(80,275,x-34,293,'Soluzione interna')+call(78,417,x-38,y+9,e.kind==='solid'?'Cristallo LaF₃':e.kind==='liquid'?'Supporto poroso':'Film PVC');
 add('interno','Soluzione e contatto interni',e.inner+'. L’elettrodo interno Ag/AgCl collega la soluzione al circuito elettronico.');add('membrana','Membrana selettiva',e.membrane+'. Il segnale dipende dalla differenza di attività dello ione ai due lati.');for(let i=0;i<3;i++)b+=ion(350+i*38,404,e.ion,'#f1f8e9',14);
}
else if(['gas','enzyme'].includes(e.kind)){
 x=265;b+=wire(x,292,'#cb3b3f')+wire(438,469,'#233c4b');
 b+=part('corpo',rect(191,142,290,242,'url(#glass)','#7598ab',14)+rect(200,190,272,192,'#d1ebed','#9abcc4',10));
 b+=part('vetro',rect(233,145,86,190,'url(#glass)','#7297ac',10)+rect(240,189,72,142,'#d4ebd9','#98b6a4',8)+rect(268,133,12,140,'url(#silver)','#5f7c89',2)+rect(262,232,24,44,'url(#salt)','#a1aaaa',3)+`<path d="M233 309Q218 355 276 358Q333 356 319 309" fill="#b7e0eb" stroke="#639bb4" stroke-width="4"/>`+text(275,219,'pH',15));
 b+=part('riferimento',rect(406,151,48,175,'url(#glass)','#789aab',6)+rect(411,196,38,124,'#d0e7f2','#9cb8c0',3)+rect(424,135,12,144,'url(#silver)','#617e8a',3)+rect(420,238,20,45,'url(#salt)','#a2b3b0',3)+rect(407,312,46,12,'url(#porous)','#9a8659',2));
 b+=rect(199,348,274,31,'#afdbde','#7ca4ac',3)+text(368,368,e.id==='co2'?'HCO₃⁻ / Cl⁻':'NH₄Cl',14);
 b+=part('membrana',rect(192,379,289,12,'#d4c48a','#9d925a',3));
 if(e.kind==='enzyme'){b+=part('enzima',rect(192,392,289,22,'#b7dca8','#7ea573',4)+text(337,407,'Ureasi immobilizzata',13)+rect(192,414,289,8,'url(#porous)','#af9c70',3));add('enzima','Membrana biocatalitica','La membrana di dialisi trattiene l’ureasi; l’urea diffonde e viene idrolizzata in prodotti rilevabili.');}
 labels+=call(80,172,250,177,'Vetro interno')+call(506,204,431,233,'Ag/AgCl')+call(507,349,427,365,'Film interno')+call(507,391,480,385,'Membrana gas');
 if(e.kind==='enzyme')labels+=call(78,417,193,403,'Ureasi');
 add('vetro','Indicatore pH interno','Elettrodo a vetro con proprio riferimento interno in tampone. Rileva il pH del film ricevente.');add('riferimento','Riferimento nel film','Il riferimento Ag/AgCl comunica con il film ricevente, isolato dagli ioni del campione; entrambi i terminali sono interni alla sonda.');add('membrana','Membrana idrofoba','Barriera permeabile a CO₂ o NH₃ neutre, non agli ioni del campione finché rimane integra.');add('corpo','Film ricevente',e.inner+'; il suo equilibrio acido-base trasduce la specie volatile in una variazione di pH.');
}
else {
 b+=wire(205,292,'#cb3b3f')+wire(405,380,'#aa8041')+wire(550,469,'#233c4b')+ref(405,144,363);b+=part('we',rod(205,'url(#silver)')+rect(177,339,56,13,'#c7c599','#9b9c68',4)+rect(174,352,62,20,'#a7d29d','#759b70',4)+rect(171,372,68,8,'url(#porous)','#b29a6a',2));b+=part('ce',rod(550,'url(#silver)'));
 labels+=call(83,189,190,190,'Lavoro · Pt')+call(83,392,203,363,'Strato GOx')+call(459,171,405,220,'Rif. Ag/AgCl')+call(600,186,550,205,'Controel.','start');
 add('we','Elettrodo di lavoro','Pt, membrana di trasporto, strato GOx e membrana interna selettiva per H₂O₂. Il potenziostato impone +0,60 V vs Ag/AgCl nel modello.');add('riferimento','Riferimento Ag/AgCl','Misura il potenziale senza assorbire corrente significativa.');add('ce','Controelettrodo','Chiude il percorso della corrente con l’elettrodo di lavoro; la reazione al controelettrodo dipende dall’elettrolita.');
}
 b+=labels+text(380,477,e.kind==='ampero'?'Circuito a tre elettrodi · corrente misurata':'Cella a circuito aperto · corrente macroscopica nulla',15,'middle','#476779');
 return {html:svg(b,760,490,e.name+': sezione e catena di misura'),parts:p}
}
const travel=(x,y,dx,dy,s,f='#f0fbef',r=17,delay=0)=>`<g transform="translate(${x} ${y})"><g class="animated moving" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${delay}s">${ion(0,0,s,f,r)}</g></g>`;
function micro(e,step){
let b='',lab=e.tag, col=e.kind==='metal'?'#dba27a':'#d7e6eb';
const zone=(x,w,f,title,subtitle='')=>rect(x,42,w,220,f,'#9bb7c5',7)+text(x+w/2,27,title,17)+text(x+w/2,282,subtitle,14,'middle','#526c7c');
let redox=['metal','salt','redox','hydrogen','calomel','complex'].includes(e.kind);
if(redox){
 let salt=['salt','calomel'].includes(e.kind),mx=salt?277:332;
 b+=zone(20,mx-20,e.kind==='metal'?'#edd3bd':'#d4e3e7',e.metal==='Hg'?'Mercurio liquido':e.metal+' · conduttore','Conduzione elettronica');
 b+=zone(salt?392:mx,740-(salt?392:mx),'#dbf2f5','Fase acquosa','Attività delle specie in soluzione');
 if(salt)b+=zone(mx,115,'#ece8d7',e.kind==='salt'?'AgCl(s)':'Hg₂Cl₂(s)','Sale poco solubile');
 let iface=salt?392:mx;
 for(let j=0;j<4;j++){b+=line(mx-8,62+j*48,mx-8,80+j*48,'#6789a0',3)+line(iface+9,62+j*48,iface+9,80+j*48,'#b67c44',3)}
 b+=text(mx-16,252,'Interfaccia',13,'end')+text(iface+17,252,'Doppio strato',13,'start')
 if(e.kind==='metal'){
 for(let j=0;j<7;j++)b+=circ(72+j%3*70,92+Math.floor(j/3)*59,18,'#b9693a','#87451d')+text(72+j%3*70,97+Math.floor(j/3)*59,'Cu',13,'middle','white');
 b+=arrow(mx+34,108,mx+165,108)+arrow(mx+165,186,mx+34,186)+travel(mx+34,108,131,0,'Cu²⁺','#fff0d9',21)+travel(mx+165,186,-131,0,'Cu²⁺','#fff0d9',21,-1)+text(501,82,'Ossidazione',14)+text(501,219,'Riduzione',14);
 } else if(salt){
 b+=arrow(164,112,335,112)+arrow(335,183,164,183)+travel(164,112,170,0,'e⁻','#e5f2fb',15)+travel(335,183,-170,0,'e⁻','#e5f2fb',15,-1);
 b+=arrow(iface+21,112,iface+186,112)+arrow(iface+186,187,iface+21,187)+travel(iface+21,112,165,0,'Cl⁻','#fff0cf',17)+travel(iface+186,187,-165,0,'Cl⁻','#fff0cf',17,-1);b+=text(547,85,'Scambio Cl⁻',15);
 } else if(e.kind==='redox'){
 b+=ion(481,94,'Fe³⁺','#f8e8ad',24)+ion(481,204,'Fe²⁺','#d8f2d7',24)+arrow(443,103,360,144)+arrow(360,157,443,197)+arrow(443,197,360,157)+arrow(360,144,443,103)+travel(443,103,-78,42,'Fe³⁺','#f8e8ad',20)+travel(365,157,78,40,'Fe²⁺','#d8f2d7',20,-1)+arrow(200,150,318,150,'#00756e',true)+travel(200,150,115,0,'e⁻','#e5f2fb',15)+text(530,153,'Scambio redox',14,'start');
 } else if(e.kind==='hydrogen'){
 for(let j=0;j<5;j++)b+=circ(317,66+j*39,8,'#2c4553','#8aa5b2');
 b+=ion(570,88,'H⁺','#f9e3cb')+ion(615,111,'H⁺','#f9e3cb')+ion(570,208,'H₂','#e5f2fb',22)+arrow(565,131,365,136)+arrow(365,185,550,204)+travel(565,131,-200,5,'H⁺','#f9e3cb',17)+travel(365,185,185,19,'H₂','#e5f2fb',19,-1)+arrow(173,150,304,150,'#00756e',true)+travel(173,150,131,0,'2e⁻','#e5f2fb',17);
 } else {
 b+=ion(494,82,'HgY²⁻','#f9e9cf',27)+ion(613,144,'Ca²⁺','#dcefd6',24)+ion(490,215,'CaY²⁻','#dcefd6',27)+ion(688,213,'Y⁴⁻','#f1e2f5',23)+arrow(465,95,355,124)+arrow(355,164,465,202)+arrow(659,203,602,155,'#00756e',true)+travel(465,95,-110,29,'HgY²⁻','#f9e9cf',25)+travel(355,164,110,38,'Y⁴⁻','#f1e2f5',22,-1)+text(520,151,'Equilibri accoppiati',14);
 }
 if(step===1)b+=rect(iface-16,48,32,208,'none','#cc8135',5,'stroke-dasharray="5 5" class="animated pulse"');
 if(step===2)b+=text(380,309,'Equilibrio dinamico: velocità diretta = velocità inversa · I netto = 0',15,'middle','#006b62');
 else b+=text(380,309,'Scambi microscopici reversibili ai confini di fase (schema qualitativo)',15,'middle','#476779');
}
else if(['glass','solid','liquid','polymer'].includes(e.kind)){
 let mtitle=e.kind==='glass'?'Membrana di vetro':e.kind==='solid'?'Reticolo LaF₃':e.kind==='liquid'?'Fase organica liquida':'PVC plastificato';
 b+=zone(15,225,'#d8edf2','Soluzione interna','Attività interna fissa')+zone(240,280,e.kind==='glass'?'#e1e9ed':e.kind==='solid'?'#dce4e9':'#f3e4c3',mtitle,'Trasporto / scambio ionico')+zone(520,225,'#d8eff1','Campione','Attività esterna variabile');
 if(e.kind==='glass'){
 b+=rect(240,43,30,217,'#a5cfde','#7eb0c8',5)+rect(490,43,30,217,'#a5cfde','#7eb0c8',5);
 for(let j=0;j<4;j++){b+=text(254,83+j*47,'SiO⁻',12)+text(505,83+j*47,'SiO⁻',12)+ion(312+j%2*111,82+Math.floor(j/2)*103,'Na⁺','#edf0cc',17)}
 b+=arrow(175,106,237,106,'#00756e',true)+arrow(523,183,615,183,'#00756e',true)+travel(175,106,60,0,'H⁺','#f9e3cb',17)+travel(615,183,-90,0,'H⁺','#f9e3cb',17,-1)+text(380,150,'Ioni mobili',15)+text(380,170,'nel vetro',15)+text(256,308,'Strati idratati ai confini · non passano elettroni',15,'middle','#006c64');
 } else if(e.kind==='solid'){
 for(let row=0;row<4;row++)for(let j=0;j<5;j++){let cx=268+j*54,cy=70+row*52;if((row===1&&j===2)||(row===2&&j===3)){b+=circ(cx,cy,14,'#fff','#b78444','stroke-dasharray="4 3"')+text(cx,cy+4,'□',12);}else b+=ion(cx,cy,(row+j)%2?'F⁻':'La³⁺',(row+j)%2?'#d6eed2':'#cfdae5',17)}
 b+=arrow(328,123,378,123,'#00756e',true)+travel(328,123,50,0,'F⁻','#d8f1d0',16)+arrow(555,177,518,177,'#00756e',true)+travel(565,177,-70,0,'F⁻','#d8f1d0',16,-1)+text(380,308,'Lacune di F⁻ e salti reversibili · flusso netto nullo all’equilibrio',15,'middle','#006c64');
 } else {
 let ca=e.kind==='liquid';for(let j=0;j<4;j++){let xx=301+(j%2)*151,yy=89+Math.floor(j/2)*123;b+=circ(xx,yy,ca?25:32,'#f3eddc','#976e43');if(ca){b+=text(xx,yy-5,'L⁻',13)+text(xx,yy+11,'L⁻',13)}else {for(let k=0;k<6;k++)b+=circ(xx+Math.cos(k*Math.PI/3)*24,yy+Math.sin(k*Math.PI/3)*24,4,'#c4824b','#98663d');b+=text(xx,yy+5,'L',16)}}
 b+=arrow(181,110,291,110,'#00756e',true)+arrow(585,186,461,186,'#00756e',true)+travel(181,110,110,0,e.ion,'#e6f4d0',21)+travel(585,186,-124,0,e.ion,'#e6f4d0',21,-1)+text(380,308,ca?'Scambio e ripartizione con ligando anionico':'Valinomicina: complessazione reversibile di K⁺',15,'middle','#006c64');
 }
 if(step===2)b+=text(380,331,'Δφ di membrana dipende dal rapporto delle attività · I netto = 0',14);
}
else if(e.kind==='gas'||e.kind==='enzyme'){
 let enz=e.kind==='enzyme',gas=e.id==='co2'?'CO₂':'NH₃';
 b+=zone(15,enz?145:185,'#d9eef4','Campione','Specie neutra');
 if(enz)b+=zone(160,172,'#dcefcf','Ureasi','Idrolisi');
 let xm=enz?332:200;b+=zone(xm,42,'#e6d9a7','', '');b+=zone(xm+42,740-xm-42-125,'#deeff0','Film ricevente','Equilibrio acido-base');b+=zone(615,130,'#ccdce8','Vetro','Segnale pH');
 for(let i=0;i<6;i++)b+=circ(xm+21,65+i*35,4,'#fcfbf2','#9a8b61');b+=text(xm+21,303,'Membrana gas',13);
 if(enz){b+=ion(93,130,'Urea','#f7e9c7',25)+circ(246,140,41,'#89b989','#5a9562')+text(246,144,'ureasi',16,'middle','#fff')+arrow(118,130,200,130)+travel(118,130,82,0,'Urea','#f7e9c7',20)+text(246,198,'2 NH₃ + CO₂',14);}
 let from=xm-45,to=xm+96;b+=arrow(from,99,to,99)+travel(from,99,to-from,0,gas,'#f5e8cc',20)+arrow(to,198,from,198)+travel(to,198,from-to,0,gas,'#f5e8cc',20,-1);
 b+=text((xm+42+615)/2,155,e.id==='co2'?'H⁺ ↑ · pH ↓':'OH⁻ ↑ · pH ↑',15);b+=arrow(552,138,631,138)+ion(662,138,'H⁺','#f8e7d0',19)+text(380,330,enz?'Catalisi e trasporto fino a risposta stabile; trasduttore a corrente nulla':'Diffusione reversibile fino all’equilibrio nel modello; trasduzione a pH',14,'middle','#006b62')
}
else {
 b+=zone(15,160,'#d9eff5','Campione','Glucosio + O₂')+zone(175,46,'#e8d5a0','','')+zone(221,240,'#d9edcb','Strato GOx','Catalisi')+zone(461,48,'#e9d8a8','','')+zone(509,236,'#d6e0e5','Pt · lavoro','Ossidazione H₂O₂');
 b+=text(198,303,'Diffusiva',13)+text(485,303,'Selettiva',13);
 b+=circ(337,126,55,'#8dc083','#528d53')+text(337,117,'GOx',20,'middle','#fff')+text(337,140,step===1?'FADH₂ ⇢ FAD':'FAD ⇢ FADH₂',14,'middle','#fff');
 b+=arrow(106,122,275,122)+travel(106,122,169,0,'Gluc.','#f8e6bb',24)+arrow(340,212,544,212)+travel(340,212,204,0,'H₂O₂','#e0f3f5',23,-.5)+arrow(557,110,698,110)+travel(557,110,141,0,'2e⁻','#e5f2fb',18,-1);
 b+=text(630,147,'H₂O₂ → O₂',16)+text(630,168,'+ 2H⁺ + 2e⁻',16)+text(380,330,'Corrente faradica sostenuta dal potenziostato · stato stazionario, non equilibrio globale',14,'middle','#006b62');
}
return svg(b,760,345,e.name+' · meccanismo '+e.steps[step][0])
}
