"use strict";

const $ = id => document.getElementById(id);
const tech = document.body.dataset.tech;
const ir = tech === "vibro-rotazionale";
const didactic = new URLSearchParams(location.search).get("modo")==="didattico";
document.body.dataset.mode = didactic ? "didattico" : "avanzato";
const unit = ir ? "cm⁻¹" : "GHz";
const cGHz = 29.9792458;
const colors = {rot:"#168178", P:"#2456ae", R:"#ad5015", hot:"#a83276", overtone:"#087a6d", trace:"#102d45"};
const hyperfineCenter = 110.2013541;
const spinRotationKHz = 32.63;
const hotBandCenter = 2116.80;
const number = (value, digits = 2) => value.toLocaleString("it-IT", {maximumFractionDigits:digits});
const gases = {
  co:{name:"¹²C¹⁶O", B0:1.92253, B1:1.904994, D:0.00000612, band:2143.274, mass:27.995, broadening:0.07},
  isotope:{name:"¹³C¹⁶O", B0:1.83797185, B1:1.8216, D:0.0000058, band:2096.071, mass:28.998, broadening:0.07},
  hcl:{name:"H³⁵Cl", B0:10.44019811, B1:10.136181632, D:0.00052807588762, D1:0.00052137299704, band:2885.9760363, mass:35.977, broadening:0.18},
  hcl37:{name:"H³⁷Cl", B0:10.424515107, B1:10.121186316, D:0.00052648617004, D1:0.00051981013520, band:2883.8700505, mass:37.973, broadening:0.18},
  hclmix:{name:"HCl · miscela isotopica", components:[["hcl",0.76],["hcl37",0.24]]},
  n2:{name:"¹⁴N₂"}
};

const rotationCases = [
  {name:"CO · Tre righe", summary:"Rotore rigido e intervalli regolari", settings:{gas:"co", temperature:100, from:80, to:380, refined:false},
   task:"Individua le prime tre transizioni nella tabella e sottrai le frequenze di due righe consecutive. Quanto vale l’intervallo?",
   answers:["Circa 115 GHz","Circa 230 GHz","L’intervallo cresce di 115 GHz a ogni riga"], correct:0,
   why:"Le righe cadono circa a 115,3, 230,5 e 345,8 GHz. Per il rotore rigido ν = 2Bc(J + 1), quindi le righe adiacenti distano 2Bc."},
  {name:"CO · Riscalda il gas", summary:"Popolazioni rotazionali e intensità", settings:{gas:"co", temperature:65, from:75, to:975},
   task:"Confronta 65 K e 330 K. Premi «Acquisisci spettro» dopo ogni variazione e usa le altezze relative in tabella.",
   answers:["Le righe si spostano tutte a destra","Aumenta il peso relativo delle righe con J più alto","Compare una riga per ΔJ = 0"], correct:1,
   why:"Il riscaldamento popola maggiormente i livelli con J elevato. In questo modello le frequenze dipendono da B e D, mentre la temperatura modifica le intensità."},
  {name:"CO e ¹³CO · Cambia la massa", summary:"Momento d’inerzia e distanza tra righe", settings:{gas:"isotope", temperature:100, from:80, to:380},
   task:"Acquisisci ¹³CO e ¹²CO con le stesse impostazioni. Confronta la prima transizione e la distanza fra righe consecutive.",
   answers:["¹³CO ha righe più distanti","Le due sequenze coincidono","¹³CO ha righe più ravvicinate"], correct:2,
   why:"Con ¹³C aumenta la massa ridotta e quindi il momento d’inerzia. B diminuisce e le righe si avvicinano."},
  {name:"N₂ · Una misura senza righe", summary:"Selezione per dipolo elettrico", settings:{gas:"n2", temperature:295, from:80, to:380},
   task:"Osserva lo spettro di N₂. Usa CO come controllo positivo con lo stesso intervallo.",
   answers:["N₂ non ha momento di dipolo permanente","N₂ non può ruotare","La temperatura impedisce tutte le rotazioni"], correct:0,
   why:"Una molecola di N₂ può ruotare. L'assorbimento rotazionale puro di dipolo elettrico richiede un dipolo permanente, assente in N₂."},
  {name:"CO · Distorsione centrifuga", summary:"Come cambia la spaziatura al crescere di J", settings:{gas:"co",temperature:450,from:660,to:1390,ideal:true},
   task:"Annota tre frequenze consecutive nella tabella. Disattiva la correzione di distorsione centrifuga, riacquisisci e confronta le differenze successive. Il grafico si può ingrandire attorno a ciascuna riga.",
   answers:["La spaziatura si riduce quando J aumenta","Le righe diventano dei doppietti isotopici","La spaziatura cresce quando J aumenta"],correct:0,
   why:"Con la distorsione centrifuga il termine −D[J(J + 1)]² sottrae sempre più energia ai livelli alti. Nello spettro di assorbimento lo scarto dalla spaziatura rigida cresce con J."},
  {name:"¹³CO · Struttura iperfine", summary:"Spin nucleare e confronto sub-Doppler", settings:{gas:"isotope",temperature:295,pressure:0.003,from:110.2009,to:110.2018,ideal:true,hyperfine:true,narrow:true},
   task:"Osserva le due componenti e confronta le frequenze nella tabella. In «Visualizzazione e modello» disattiva la lettura sub-Doppler e riacquisisci. Verifica se le due componenti restano distinguibili.",
   answers:["Le due componenti appartengono alla stessa transizione rotazionale J = 0 → 1","Le due componenti sono le righe di ¹²CO e ¹³CO","Lo sdoppiamento deriva solo dalla risoluzione"],correct:0,
   why:"Lo spin nucleare del ¹³C (I = 1/2) si accoppia alla rotazione. Si ottengono F′ = 1/2 e 3/2 da F″ = 1/2. Al primo ordine, la separazione calcolata è 3Cᵢ/2 ≈ 49 kHz."},
  {name:"CO · Media delle scansioni e rumore", summary:"Chimica analitica · Misura una riga di assorbimento debole",
   settings:{gas:"co",instrument:"wr34",from:228,to:233,pressure:0.1,path:10,width:0.08,averages:1},
   supplement:"averaging",
   task:"Acquisisci con 1 scansione. In «Sorgente e scansione» passa a 16 scansioni mediate e acquisisci di nuovo. Lascia disattivata «Traccia pulita». Confronta la deviazione standard della linea di base e la posizione della riga intorno a 230,538 GHz.",
   answers:["La linea di base è meno rumorosa e la frequenza della riga resta la stessa","La riga si sposta ad ogni media","La media cambia la pressione del campione"],correct:0,
   why:"La media attenua le fluttuazioni casuali. Con rumore indipendente, 16 scansioni riducono a circa un quarto la deviazione standard della componente casuale. Il tempo di misura aumenta."},
  {name:"CO · Cambia guida d’onda",summary:"Scansione fra moduli e frequenze fuori gamma",settings:{gas:"co",instrument:"wr65",from:80,to:380,temperature:100},
   task:"Acquisisci da 80 a 380 GHz in WR‑6.5. Prova il banco multibanda, misura il fondo e acquisisci di nuovo. Cerca la riga a 230,538 GHz.",
   answers:["La riga è fuori gamma in WR‑6.5","La guida sposta la riga","CO non ruota a quella frequenza"],correct:0,
   why:"WR-6.5 termina a 170 GHz. La riga a 230,538 GHz è accessibile con un modulo compatibile, ad esempio WR-3.4."},
  {name:"CO · Allargamento per collisioni", summary:"Chimica fisica · Separa larghezza di riga e frequenza centrale",
   settings:{gas:"co",instrument:"wr34",from:227,to:234,temperature:100,pressure:1,path:1,width:0.05,ideal:true},
   supplement:"pressure",
   task:"Acquisisci a 1 mbar e poi a 30 mbar, mantenendo fissi temperatura, cammino e larghezza strumentale. Confronta la larghezza a metà altezza nel riepilogo sopra il grafico e la frequenza teorica in tabella.",
   answers:["La riga si allarga e nel modello il suo centro resta fisso","La riga diventa più stretta","La pressione crea un nuovo isotopo"],correct:0,
   why:"Le collisioni interrompono più spesso la coerenza della transizione. Nel modello cresce la componente lorentziana del profilo, mentre la frequenza centrale resta fissata dai livelli energetici."}
];

const irCases = [
  {name:"HCl · Le prime righe P e R", summary:"Due rami e un centro senza riga", settings:{gas:"hcl", temperature:80, from:2828, to:2944, resolution:1, refined:false},
   task:"Trova P(1), R(0) e il marcatore ν₀. Quale transizione corrisponderebbe a una riga esattamente al centro in questo primo modello?",
   answers:["ΔJ = +1","ΔJ = 0","ΔJ = −1"], correct:1,
   why:"P(1) porta J da 1 a 0 e R(0) da 0 a 1. Un ramo Q corrisponderebbe a ΔJ = 0, vietato nella fondamentale di HCl qui rappresentata."},
  {name:"CO · Risolvi la banda", summary:"Righe vicine e risoluzione FTIR", settings:{gas:"co", temperature:295, from:2090, to:2195, resolution:8},
   task:"Acquisisci a 8 cm⁻¹. Poi imposta 0,5 cm⁻¹, rimisura il fondo e acquisisci di nuovo. Puoi nascondere le righe teoriche per confrontare i profili.",
   answers:["A 0,5 cm⁻¹ si distinguono più righe","A 8 cm⁻¹ si distinguono più righe","La risoluzione sposta il centro della banda"], correct:0,
   why:"Un valore di risoluzione nominale più piccolo corrisponde a righe strumentali più strette. Le posizioni teoriche restano le stesse."},
  {name:"HCl · Dal modello ideale al raffinato", summary:"B nello stato v = 0 e nello stato v = 1", settings:{gas:"hcl", temperature:295, from:2690, to:3060, resolution:1, refined:true},
   supplement:"structure",
   task:"Confronta le posizioni con il modello raffinato attivo e disattivo. Che cosa cambia passando a B₁ diverso da B₀ e includendo D?",
   answers:["Compare il ramo Q","I rami scambiano lato","Le spaziature fra righe adiacenti variano con J"], correct:2,
   why:"La costante rotazionale cambia fra i livelli vibrazionali. Anche la distorsione centrifuga modifica leggermente le posizioni. Le regole di selezione restano le stesse."},
  {name:"¹³CO · Effetto isotopico", summary:"La massa cambia anche la vibrazione", settings:{gas:"isotope", temperature:295, from:2030, to:2210, resolution:1},
   task:"Acquisisci ¹³CO e ¹²CO nello stesso intervallo. Confronta il centro delle due bande.",
   answers:["Il centro si sposta verso numeri d’onda minori per ¹³CO","Il centro resta invariato","Il centro si sposta verso numeri d’onda maggiori per ¹³CO"], correct:0,
   why:"La massa ridotta più elevata abbassa la frequenza di vibrazione. Nel modello armonico ν̃ è proporzionale a √(k/μ)."},
  {name:"N₂ · Una banda assente", summary:"Variazione del momento di dipolo", settings:{gas:"n2", temperature:295, from:2080, to:2400, resolution:1},
   task:"Confronta N₂ con CO a parità di impostazioni. Lascia attiva la simulazione dell’atmosfera purgata.",
   answers:["N₂ non vibra","La vibrazione di N₂ non cambia il dipolo elettrico","Il ramo P annulla il ramo R"], correct:1,
   why:"N₂ vibra, ma durante lo stiramento la molecola omonucleare resta apolare. La fondamentale è inattiva nell'assorbimento IR di dipolo elettrico."},
  {name:"HCl naturale · Risolvi i doppietti", summary:"Applicazione avanzata · Due isotopologi nello stesso spettro", settings:{gas:"hclmix", temperature:295, from:2857,to:2913,resolution:4},
   task:"Risolvi P(1) e R(0) nei due isotopologi acquisendo prima a 4 cm⁻¹, poi a 0,5 cm⁻¹. Rimisura il fondo dopo ogni modifica della risoluzione e controlla le posizioni nella tabella delle misure.",
   answers:["Ogni coppia ha una separazione di circa 2,1 cm⁻¹","I due isotopologi generano un ramo Q","Il secondo picco nasce dall'aumento di pressione"],correct:0,
   why:"Per P(1) le misure differiscono di 2,075 cm⁻¹ e per R(0) di 2,136 cm⁻¹. Con una risoluzione più fine emergono due contributi per lo stesso J iniziale."},
  {name:"CO · Banda calda", summary:"Struttura P/R della transizione v = 1 → 2", settings:{gas:"co",temperature:1200,from:2085,to:2180,resolution:0.25,hotBand:true,ideal:true},
   task:"Cerca le righe magenta della banda calda. Zooma intorno a 2116,8 cm⁻¹, poi confronta 1200 K e 295 K con la stessa risoluzione. Controlla in tabella l’altezza teorica relativa delle righe v = 1 → 2.",
   answers:["La banda calda si indebolisce quando il campione si raffredda","La banda calda si sposta sulle stesse righe della fondamentale","La banda calda è il ramo Q"],correct:0,
   why:"La banda calda parte da v = 1, popolato più a temperatura alta. L’anarmonicità riduce l’intervallo 1 → 2 rispetto a 0 → 1. Anche la banda calda presenta i rami P e R."},
  {name:"FTIR · Interferenza della CO₂ atmosferica", summary:"Chimica analitica · Controlla il fondo e il cammino ottico",
   settings:{gas:"co",from:2100,to:2390,purge:false},
   supplement:"purge",
   task:"Acquisisci con lo spurgo disattivato. Cerca il contributo intorno a 2350 cm⁻¹. In «Cella e rivelatore» attiva lo spurgo, misura di nuovo il fondo e riacquisisci. Confronta il contributo della CO₂ e le righe del CO.",
   answers:["Il contributo vicino a 2350 cm⁻¹ si attenua, mentre restano le righe del CO","Scompaiono tutte le righe del CO","Le righe del CO si spostano verso 2350 cm⁻¹"],correct:0,
   why:"Lo spurgo stabilizza l’atmosfera attraversata dal fascio. Se la quantità di CO₂ nel cammino ottico cambia tra fondo e campione, può restare un segnale residuo vicino a 2350 cm⁻¹."},
  {name:"HCl · Scansione estesa",summary:"Prima banda armonica e scelta dello strumento",settings:{gas:"hcl",instrument:"mir",from:2400,to:6150,resolution:2,ideal:true},
   task:"Cerca la fondamentale e la prima armonica intorno a 5668 cm⁻¹. Ingrandisci la banda debole, poi scegli la configurazione ZX, misura il fondo e riacquisisci senza cambiare intervallo.",
   answers:["L’armonica resta fuori gamma con ZX","ZX sposta il centro della banda","La scelta della finestra cambia il campione"],correct:0,
   why:"Il limite nominale superiore di ZX è 5000 cm⁻¹. La prima armonica resta al di fuori della gamma anche quando la scansione richiesta continua."},
  {name:"CO · Taratura FTIR con la legge di Beer–Lambert", summary:"Chimica analitica · Area della riga e pressione parziale",
   settings:{gas:"co",from:2145.5,to:2148.5,temperature:150,pressure:1,resolution:0.5,ideal:true},
   supplement:"beer",
   task:"Acquisisci a 1, 2 e 4 mbar, mantenendo fissi temperatura, cammino ottico e risoluzione. Annota l’area in ciascuna acquisizione. Come cambia quando raddoppi la pressione?",
   answers:["L’area raddoppia circa","L’area resta invariata","La riga cambia numero d’onda"],correct:0,
   why:"A temperatura e cammino fissati, la densità del gas è proporzionale alla pressione parziale. Nella regione lineare l’area integrata cresce circa in proporzione. La taratura qui usa punti simulati."}
];

const allCases = ir ? irCases : rotationCases;
const didacticPressure = ir ? [2,5,10] : [0.5,1,2];
const didacticPath = ir ? [5,10,20] : [25,50,100];
const didacticCases = ir ? [
  {index:0, controls:{resolution:[0.5,1,4],temperature:[80,150,295],pressure:didacticPressure}},
  {index:1, controls:{resolution:[0.5,1,4,8],temperature:[150,295,450],pressure:didacticPressure,path:didacticPath}},
  {index:3, controls:{gas:["co","isotope"],resolution:[0.5,1,4],temperature:[150,295,450],pressure:didacticPressure}},
  {index:4, controls:{gas:["co","n2"],pressure:didacticPressure,path:didacticPath}, range:[2080,2220]}
] : [
  {index:0, controls:{temperature:[65,100,180],pressure:didacticPressure,path:didacticPath}},
  {index:1, controls:{temperature:[65,150,330],pressure:didacticPressure,path:didacticPath}, range:[100,950]},
  {index:2, controls:{gas:["co","isotope"],temperature:[65,100,180],pressure:didacticPressure,path:didacticPath}},
  {index:3, controls:{gas:["co","n2"],pressure:didacticPressure,path:didacticPath}}
];
const cases = didactic ? didacticCases.map(({index,controls,range})=>{
  const entry = allCases[index];
  return {...entry, controls, settings:range?{...entry.settings,from:range[0],to:range[1]}:entry.settings};
}) : allCases;
const gasOptions = [["co","¹²C¹⁶O"],["isotope","¹³C¹⁶O"],["hcl","H³⁵Cl"],
  ...(ir ? [["hcl37","H³⁷Cl"],["hclmix","HCl naturale (76/24)"]] : []),["n2","¹⁴N₂"]];
const profiles = instrumentProfiles[ir?"ftir":"microwave"];
const rangeOptions = ir ? {min:200,max:12500} : {min:1,max:1500};
const common = {
  gas:"co", temperature:295, pressure:ir ? 5 : 1, path:ir ? 10 : 50, ideal:false, refined:true, hotBand:false,
  from:ir ? 2050 : 80, to:ir ? 2250 : 380, gain:1
};
const defaults = ir ? {...common, instrument:"tracer", resolution:1, scans:16, apod:"hann", detector:"dtgs", window:"kbr", purge:true, axis:"up", vertical:"A"} :
  {...common, instrument:"multi", points:2048, width:0.5, power:0, tau:5, dwell:20, averages:4, detector:"diode", vertical:"A"};

const fields = [
  {name:"Configurazione strumentale",open:true,items:[["instrument","Strumento o modulo",
    Object.entries(profiles).map(([key,profile])=>[key,profile.label])]]},
  {name:"Campione gassoso", open:true, items:[
    ["gas","Gas",gasOptions],["temperature","Temperatura (K)",60,ir?1400:650,5],
    ["pressure","Pressione del gas (mbar)",ir?0.1:0.001,100,ir?0.1:"any"],["path","Cammino nella cella (cm)",1,200,1]
  ]},
  {name:"Sorgente e scansione", items: ir ? [
    ["from","Estremo inferiore (cm⁻¹)",rangeOptions.min,rangeOptions.max,1],
    ["to","Estremo superiore (cm⁻¹)",rangeOptions.min,rangeOptions.max,1],
    ["resolution","Risoluzione nominale (cm⁻¹)",[[0.25,"0,25"],[0.5,"0,5"],[0.9,"0,9"],[1,"1"],[2,"2"],[4,"4"],[8,"8"],[16,"16"]]],
    ["scans","Scansioni mediate",[[1,"1"],[4,"4"],[16,"16"],[32,"32"],[64,"64"]]],
    ["apod","Apodizzazione",[["box","Rettangolare"],["hann","Hann"],["bh","Blackman–Harris"]]]
  ] : [
    ["from","Frequenza iniziale (GHz)",rangeOptions.min,rangeOptions.max,"any"],
    ["to","Frequenza finale (GHz)",rangeOptions.min,rangeOptions.max,"any"],
    ["points","Punti di scansione",[[256,"256"],[512,"512"],[1024,"1 024"],[2048,"2 048"],[4096,"4 096"],[8192,"8 192"]]],
    ["power","Potenza sorgente (dBm)",-30,10,1],
    ["dwell","Tempo per punto (ms)",1,100,1],
    ["averages","Scansioni mediate",[[1,"1"],[4,"4"],[16,"16"],[64,"64"]]]
  ]},
  {name:"Cella e rivelatore", items: ir ? [
    ["window","Finestre della cella",[["kbr","KBr"],["caf","CaF₂"],["fir","FIR (profilo didattico)"]]],
    ["detector","Rivelatore",[["dtgs","DTGS / DLATGS"],["mct","MCT"],["ingaas","InGaAs (kit NIR)"]]],
    ["purge","Simula spurgo del cammino ottico","checkbox"],
    ["gain","Guadagno relativo",0.5,8,0.5]
  ] : [
    ["width","Larghezza strumentale (GHz)",0.05,10,0.05],
    ["detector","Rivelatore",[["diode","Diodo"],["hetero","Eterodina"]]],
    ["tau","Costante di tempo (ms)",1,100,1],
    ["gain","Guadagno relativo",0.5,8,0.5]
  ]},
  {name:"Visualizzazione e modello", items: [
    ...(ir ? [
      ["vertical","Ordinata",[["A","Assorbanza"],["T","Trasmittanza (%)"],["B","Segnale di fondo (%)"]]],
      ["axis","Verso dell'asse",[["up","Crescente"],["down","Decrescente"]]],
      ["hotBand","Banda calda 1 → 2 del ¹²CO","checkbox"]
    ] : [["vertical","Ordinata",[["A","Assorbanza"],["B","Segnale di fondo (%)"]]],["narrow","Lettura sub-Doppler del ¹³CO","checkbox"]]),
    ["ideal","Traccia pulita (senza rumore e fondo residuo)","checkbox"],
    ["refined",ir ? "Modello raffinato (B₁ diverso da B₀, con D)" : "Correzione di distorsione centrifuga (D)","checkbox"]
  ]}
];

const source = ir ?
  ["Sorgente IR","Emette radiazione infrarossa su un ampio intervallo. Nel banco virtuale è rappresentata da un emettitore termico a incandescenza.","L’interferometro modula l’insieme delle frequenze emesse."] :
  ["Sorgente a frequenza variabile","Genera onde elettromagnetiche. La frequenza avanza a passi tra i valori impostati e il sistema misura la radiazione trasmessa a ciascun passo.","Intervalli diversi possono richiedere più bande hardware in uno strumento reale."];
const transfer = ir ?
  ["Interferometro di Michelson","Un divisore di fascio manda la luce verso uno specchio fisso e uno mobile. I due fasci tornano al divisore e si ricombinano.","La corsa dello specchio determina la differenza di cammino ottico massima e influisce sulla risoluzione."] :
  ["Guida d’onda","Convoglia il segnale dalla sorgente alla cella e dal campione al rivelatore. La guida va scelta per l’intervallo di frequenze impiegato.","Nel banco si vedono la guida metallica e le flange di collegamento."];
const cell = ir ?
  ["Cella gas con finestre IR","Contiene il campione gassoso. Le finestre trasmettono una parte dell’infrarosso. Il gas assorbe a numeri d’onda corrispondenti alle transizioni consentite.","Il cammino ottico e la pressione parziale influenzano l’assorbanza. Le collisioni possono allargare le righe."] :
  ["Cella di assorbimento","Contiene il campione gassoso lungo il percorso delle onde. Il gas polare assorbe quando la frequenza corrisponde a una transizione rotazionale.","La schermatura e le finestre terminali permettono di accoppiare la cella alla guida d’onda."];
const detector = ir ?
  ["Rivelatore IR","Converte la radiazione modulata trasmessa dal campione in un segnale elettrico. La registrazione in funzione della differenza di cammino ottico è l’interferogramma.","DTGS è un rivelatore piroelettrico. MCT è un rivelatore a semiconduttore, generalmente raffreddato nei sistemi ad alta sensibilità."] :
  ["Rivelatore a microonde","Misura la radiazione trasmessa. Un diodo rivelatore converte la potenza RF in segnale elettrico, mentre un ricevitore eterodina la converte a una frequenza intermedia per elaborarla.","La costante di tempo riduce il rumore. Se è troppo lunga rispetto al tempo per punto, le righe possono apparire più larghe."];
const computer = ir ?
  ["Elaborazione FTIR","La trasformata di Fourier converte l’interferogramma in uno spettro a singolo fascio. Il rapporto fra spettro del campione e fondo dà la trasmittanza.","Si può visualizzare T (%) oppure A = −log₁₀(T/100). La simulazione genera direttamente il profilo spettrale."] :
  ["Elaborazione e spettro","Associa ogni frequenza al segnale misurato e lo confronta con il fondo acquisito senza il contributo del campione.","L’assorbanza aumenta alle frequenze dove il gas attenua il segnale trasmesso."];
const parts = [
  [ir?"Sorgente IR":"Sorgente",source], [ir?"Interferometro":"Guida d’onda",transfer],
  ["Cella gas",cell], ["Rivelatore",detector], ["Elaborazione",computer]
];

const steel = 'fill="url(#steel)" stroke="#d7eff8" stroke-opacity=".45"';
const face = 'fill="#152b3c" stroke="#688b9d"';
const shapes = [
  ir ? '<rect x="26" y="38" width="103" height="58" rx="8" '+steel+'/><ellipse cx="93" cy="64" rx="32" ry="25" fill="#192d3c"/><ellipse cx="93" cy="64" rx="22" ry="18" fill="#ae613c"/><ellipse cx="93" cy="64" rx="12" ry="12" fill="#ffb16d"/><path d="M92 64h63" class="ray" stroke-width="3"/><rect x="31" y="94" width="94" height="8" rx="2" fill="#1e3341"/>':
  '<path d="M18 45 45 29h96l-15 16v48H18Z" '+steel+'/><path d="M126 45 141 29v49l-15 15" fill="#4a6678"/><rect x="26" y="53" width="93" height="32" rx="3" '+face+'/><rect x="32" y="58" width="46" height="18" rx="2" fill="#b2edd9"/><path d="M36 69q4-8 9 0t9 0t9 0t10 0" fill="none" stroke="#195748"/><circle cx="107" cy="69" r="8" '+steel+'/><circle cx="88" cy="68" r="3" fill="#75ecc1"/>',
  ir ? '<rect x="12" y="13" width="137" height="88" rx="9" fill="#1e3547" stroke="#6b8fa6"/><path d="M1 64h108M73 33v31m0 0v34h88" fill="none" class="ray" stroke-width="2.5"/><path d="M58 78l31-31" stroke="#bceafa" stroke-width="5"/><path class="mirror" d="M53 33h40" stroke="#d6e9f4" stroke-width="5"/><path d="M109 46v36" stroke="#d6e9f4" stroke-width="5"/><path d="M57 21h30" stroke="#6e91a4" stroke-dasharray="3 3"/>':
  '<rect x="13" y="54" width="134" height="21" rx="2" '+steel+'/><path d="M25 57h113m-113 14h113" stroke="#e1eff5" opacity=".65"/><rect x="14" y="46" width="13" height="37" rx="2" '+steel+'/><rect x="135" y="46" width="13" height="37" rx="2" '+steel+'/><circle cx="20" cy="51" r="2" fill="#273c4d"/><circle cx="141" cy="51" r="2" fill="#273c4d"/>',
  '<rect x="26" y="45" width="108" height="40" fill="'+(ir?'#789ba866':'#8cb9bd77')+'" stroke="#b5dbde"/><path d="M28 52h105M28 78h105" stroke="#c5e0e5" opacity=".65"/><ellipse cx="134" cy="65" rx="10" ry="20" '+steel+'/><ellipse cx="26" cy="65" rx="10" ry="20" '+steel+'/><ellipse cx="24" cy="65" rx="5" ry="13" fill="#9adace"/><path d="M78 45V31h24" stroke="#a9c5d3" stroke-width="6" fill="none"/><rect x="92" y="24" width="22" height="10" rx="3" '+steel+'/><path d="M44 86v12m73-12v12" stroke="#547588" stroke-width="7"/><path d="M32 65h94" stroke="'+(ir?'#ffb18a':'#64e6d3')+'" stroke-width="2" stroke-dasharray="4 4"/>',
  '<path d="M30 45 49 34h76l-15 11v48H30Z" '+steel+'/><path d="M110 45l15-11v49l-15 10" fill="#456074"/><rect x="36" y="53" width="67" height="32" rx="4" '+face+'/><circle cx="55" cy="69" r="10" fill="#779cae"/><circle cx="55" cy="69" r="5" fill="#233946"/><path d="M76 62h16m-16 7h16m-16 7h16" stroke="#89a4b3" stroke-width="2"/><path d="M125 71q25 5 26 24" fill="none" stroke="#132432" stroke-width="4"/>',
  '<rect x="24" y="20" width="111" height="68" rx="5" '+steel+'/><rect x="30" y="26" width="99" height="55" rx="3" fill="#112936"/><path d="M38 69h83m-80 0V36" stroke="#618294" fill="none"/><path d="M41 69h14l4-16 4 16h10l4-27 4 27h11l4-21 4 21h18" stroke="#7eeed0" fill="none" stroke-width="2"/><path d="M79 88v13m-30 2h60" stroke="#bbcfd9" stroke-width="6"/>'
];

const componentCallouts = ir ? [
  [[84,47,"Emettitore IR"],[140,52,"Fascio IR in uscita"]],
  [[62,20,"Specchio mobile"],[124,57,"Specchio fisso"],[64,77,"Separatore di fascio"]],
  [[107,16,"Valvola di carico"],[20,78,"Finestra IR"],[79,57,"Cammino nel gas"]],
  [[46,62,"Ingresso ottico"],[91,53,"Corpo del rivelatore"],[146,82,"Uscita elettrica"]],
  [[47,75,"Asse del numero d’onda"],[78,36,"Righe dello spettro"]]
] : [
  [[67,49,"Generatore a frequenza variabile"],[110,56,"Uscita verso il modulo di banda"]],
  [[16,40,"Flangia di raccordo"],[81,64,"Condotto metallico"],[144,40,"Flangia di uscita"]],
  [[107,16,"Valvola di carico"],[20,78,"Finestra terminale"],[79,57,"Cammino nel gas"]],
  [[47,58,"Ingresso a microonde"],[91,53,"Corpo del rivelatore"],[146,82,"Uscita elettrica"]],
  [[47,75,"Asse delle frequenze"],[78,36,"Righe dello spettro"]]
];

function hardwareDiagram(index, key, callouts = []) {
  const gradient = "steel"+key;
  const markers = callouts.map(([x,y],i) =>
    '<g class="diagram-marker" transform="translate('+x+' '+y+')"><circle r="7"/><text y=".5">'+(i+1)+'</text></g>'
  ).join("");
  return '<svg class="hardware" viewBox="0 0 160 110" aria-hidden="true"><defs><linearGradient id="'+gradient+
    '" x2="0" y2="100%"><stop stop-color="#b9d4df"/><stop offset=".45" stop-color="#7797a9"/><stop offset="1" stop-color="#3d596b"/></linearGradient></defs>'+
    shapes[index].replaceAll("#steel","#"+gradient)+markers+'</svg>';
}

let caseIndex = 0;
let settings;
let measured;
let background;
let busy = false;
let view = "physical";
let component = 0;
let activeProgress = 1;
let plotMapping;
let zoomWindow;
let plotDrag;
const controlErrors = new Map();
let instrumentAdjustment = "";

function fieldsForCase() {
  if (!didactic) return fields;
  const definitions = fields.flatMap(group=>group.items);
  const items = Object.entries(cases[caseIndex].controls).map(([key,choices])=>{
    const [,label,options] = definitions.find(([field])=>field===key);
    return [key,label,Array.isArray(options) ? options.filter(([value])=>choices.includes(value)) :
      choices.map(value=>[value,number(value)])];
  });
  return [{name:"Comandi dell’esperienza",open:true,items}];
}

function makeControls() {
  const currentFields = fieldsForCase();
  $("controls").innerHTML = currentFields.map(({name,open,items}) =>
    '<details'+(open?' open':'')+'><summary>'+name+'</summary>'+
    items.filter(([key])=>key in settings).map(([key,label,arg,max,step]) => {
      const value = settings[key];
      const id = "param-" + key;
      let control;
      if (Array.isArray(arg)) {
        control = '<select id="'+id+'">'+arg.map(([v,title]) =>
          '<option value="'+v+'"'+(v===value?' selected':'')+'>'+title+'</option>').join("")+'</select>';
      } else if (arg === "checkbox") {
        control = '<input id="'+id+'" type="checkbox"'+(value?' checked':'')+'>';
      } else {
        control = '<input id="'+id+'" type="number" min="'+arg+'" max="'+max+'" step="'+step+'" value="'+value+'">';
      }
      return '<div class="control"><label for="'+id+'">'+label+'</label>'+control+
        '<small class="field-message" id="'+id+'-message" hidden></small></div>';
    }).join("")+'</details>'
  ).join("");
  for (const {items} of currentFields) {
    for (const spec of items) {
      const [key,,arg,max] = spec;
      const element = $("param-"+key);
      if (!element) continue;
      element.addEventListener(Array.isArray(arg) || arg==="checkbox" ? "change" : "input", () => {
        instrumentAdjustment = "";
        if (arg === "checkbox") settings[key] = element.checked;
        else if (Array.isArray(arg)) settings[key] = typeof arg[0][0] === "number" ? Number(element.value) : element.value;
        else {
          const value = element.valueAsNumber;
          if (!Number.isFinite(value) || value<arg || value>max) {
            controlErrors.set(key,"Inserisci un valore tra "+number(arg,6)+" e "+number(max,6)+".");
            statusForSettings();
            return;
          }
          controlErrors.delete(key);
          settings[key] = value;
        }
        if (key==="instrument") {
          syncInstrumentControls();
          drawInstrument();
        }
        if (["axis","vertical"].includes(key)) {
          drawPlot();
        }
        statusForSettings();
      });
    }
  }
}

function statusForSettings() {
  if (!showValidation()) {
    $("status").textContent = "Correggi i parametri evidenziati in rosso prima di acquisire.";
  } else if (background !== backgroundKey(settings)) {
    $("status").textContent = "Configurazione cambiata. Misura il fondo prima di acquisire il campione.";
  } else {
    $("status").textContent = "Impostazioni aggiornate. Il grafico mostra l’ultima acquisizione.";
  }
}

function backgroundKey(s) {
  const keys = ir ? ["from","to","window","purge","detector","gain","apod","resolution"] :
    ["from","to","detector","gain","power","points","width","tau","dwell"];
  return [s.instrument,...keys.map(k=>s[k])].join("|");
}

function syncInstrumentControls() {
  if (!ir || didactic) return;
  const nir = settings.instrument==="nir";
  const compact = ["mir","zx"].includes(settings.instrument);
  const detector = $("param-detector");
  for (const option of detector.options) {
    option.disabled = nir ? option.value!=="ingaas" :
      option.value==="ingaas" || ((settings.instrument==="fir" || compact) && option.value==="mct");
  }
  const changes = [];
  if (detector.selectedOptions[0].disabled) {
    detector.value = settings.detector = nir?"ingaas":"dtgs";
    changes.push("rivelatore "+detector.selectedOptions[0].textContent);
  }
  const resolution = $("param-resolution");
  for (const option of resolution.options) {
    const value = Number(option.value);
    option.disabled = nir ? value<2 : compact ? value<2 && value!==0.9 : value===0.9;
  }
  if (resolution.selectedOptions[0].disabled) {
    resolution.value = settings.resolution = nir?2:compact?0.9:1;
    changes.push("risoluzione "+number(settings.resolution)+" "+unit);
  }
  instrumentAdjustment = changes.length ? "Per il profilo scelto sono stati impostati "+changes.join(" e ")+". Acquisisci di nuovo il fondo." : "";
}

function showValidation() {
  const issues = [...controlErrors].map(([key,message])=>({keys:[key],message,error:true}));
  const add = (keys,message,error = false)=>issues.push({keys,message,error});
  const {from,to,instrument,gas} = settings;
  if (!controlErrors.has("from") && !controlErrors.has("to")) {
    if (to<=from) {
      add(["from","to"],"L'estremo finale deve essere maggiore di quello iniziale.",true);
    } else {
      const bands = profiles[instrument].bands;
      const intersections = bands.map(([low,high])=>[Math.max(low,from),Math.min(high,to)])
        .filter(([low,high])=>low<high).sort(([a],[b])=>a-b);
      if (!intersections.length) {
        add(["from","to"],"Intervallo interamente fuori dalla gamma del banco. Cambia gli estremi o il profilo.",true);
      } else {
        const checks = intersections.flatMap(([low,high])=>Array.from({length:17},(_,i)=>low+(high-low)*i/16));
        if (checks.every(x=>transmissionFactor(x,settings)<0.035)) {
          add(["from","to","window","detector"],"In questa finestra il fondo è insufficiente in tutta la scansione. Cambia intervallo, finestre o rivelatore.",true);
        } else {
          const end = intersections.reduce((edge,[low,high])=>low<=edge?Math.max(edge,high):edge,from);
          const limits = [["from",from],["to",to]].filter(([,x])=>transmissionFactor(x,settings)<0.035).map(([key])=>key);
          if (end<to || limits.length || checks.some(x=>transmissionFactor(x,settings)<0.035)) {
            add(limits.length?limits:["instrument"],"Copertura parziale. Le zone grigie resteranno senza segnale misurabile.");
          }
          if (ir && gas!=="n2" && checks.filter(x=>transmissionFactor(x,settings)>=0.035).every(x=>!coveredByMolecularModel(settings,x))) {
            add(["from","to"],"La finestra è raggiungibile dallo strumento, ma il modello del gas non contiene bande in questa regione.");
          }
        }
      }
    }
  }
  if (!didactic && !ir && settings.tau>settings.dwell) {
    add(["tau","dwell"],"La costante di tempo supera il tempo per punto. Il rivelatore può allargare le righe.");
  }
  if (!didactic && ir && settings.hotBand && gas!=="co") {
    add(["hotBand"],"La banda calda è inclusa solo per il ¹²CO. Cambia gas o disattiva l'opzione.");
  }
  if (!didactic && !ir && settings.narrow && !hyperfineActive(settings)) {
    add(["narrow"],"La lettura sub-Doppler è disponibile nell'esperienza «Struttura iperfine» del ¹³CO.");
  }
  const valid = !issues.some(issue=>issue.error);
  for (const control of $("controls").querySelectorAll(".control")) {
    const field = control.querySelector("input,select");
    const key = field.id.slice(6);
    const errors = issues.filter(issue=>issue.keys.includes(key));
    const invalid = errors.some(issue=>issue.error);
    const note = $(field.id+"-message");
    note.textContent = errors.map(issue=>issue.message).join(" ");
    note.hidden = !errors.length;
    control.dataset.issue = invalid?"error":errors.length?"warning":"";
    if (invalid) field.setAttribute("aria-invalid","true");
    else field.removeAttribute("aria-invalid");
    if (errors.length) field.setAttribute("aria-describedby",note.id);
    else field.removeAttribute("aria-describedby");
  }
  const banner = $("validation");
  banner.replaceChildren(...[instrumentAdjustment,...issues.map(issue=>issue.message)].filter(Boolean).map(message=>{
    const row = document.createElement("li");
    row.textContent = message;
    return row;
  }));
  banner.hidden = !banner.childElementCount;
  banner.dataset.issue = valid?"warning":"error";
  $("scan").disabled = busy || !valid;
  $("background").disabled = busy || !valid;
  return valid;
}

function instrumentParts() {
  const instrument = (settings ?? defaults).instrument;
  const current = parts.slice();
  if (ir && (instrument==="nir" || instrument==="fir")) {
    const near = instrument==="nir";
    current[0] = near ? ["Lampada al tungsteno",["Lampada al tungsteno","La sorgente del kit NIR illumina l’interferometro nel vicino infrarosso.","La gamma nominale inizia a 3800 cm⁻¹."]] : parts[0];
    current[1] = ["Interferometro",["Michelson con separatore "+(near?"in CaF₂":"in CsI"),
      near?"Nel kit NIR, il separatore in CaF₂ è rivestito al silicio.":"Nel kit FIR, il separatore in CsI è rivestito al germanio.",
      "Le finestre della cella campione sono componenti separati dal separatore di fascio."]];
    current[3] = near ? ["Rivelatore InGaAs",["Rivelatore InGaAs","Il fotodiodo converte il segnale nel vicino infrarosso.","Il kit NIR prevede risoluzioni nominali da 2 a 16 cm⁻¹."]] : parts[3];
  } else if (!ir) {
    const label = profiles[instrument].label;
    const guide = waveguides.find(([key])=>key===instrument);
    current[1] = [instrument==="multi"?"Guide per banda":label,["Guida d’onda · "+label,transfer[1],
      guide ? "L’apertura misura "+number(guide[4],1)+" × "+number(guide[5],1)+" µm. Il taglio teorico del modo dominante è "+
        number(guide[6],2)+" GHz. La gamma operativa del modulo nel banco è "+guide[2]+"–"+guide[3]+" GHz." :
        "Una guida con sorgente e ricevitore abbinati delimita le frequenze utilizzabili. Confronta le aperture nella sezione sotto il banco."]];
  }
  return current;
}

function waveguideComparison(selected) {
  const cards = waveguides.map(([key,label,min,max,width,height])=>{
    const w = width/22;
    const h = height/22;
    return '<button type="button" class="guide-choice" data-guide="'+key+'" aria-pressed="'+(selected===key)+'">'+
      '<strong>'+label+'</strong><svg viewBox="0 0 128 66" aria-hidden="true"><rect x="'+(64-w/2)+'" y="'+(33-h/2)+
      '" width="'+w+'" height="'+h+'"/></svg><span>'+number(width,1)+' × '+number(height,1)+
      ' µm</span><span class="guide-band">'+min+'–'+max+' GHz</span><span>'+sgxModels[key]+'</span></button>';
  }).join("");
  const guide = waveguides.find(([key])=>key===selected);
  const current = guide
    ? 'Modulo singolo · '+guide[1]+' · '+guide[2]+'–'+guide[3]+' GHz'
    : 'Banco multibanda · misure riunite da più moduli';
  return '<section class="waveguide-comparison"><h3>Quale guida d’onda devo scegliere?</h3>'+
    '<p><strong>La guida resta montata per tutta la scansione entro la sua banda.</strong> Quando passi a una banda diversa, nel banco reale si riconfigura la catena di sorgente, guida e ricevitore. Il banco multibanda simula l’unione delle misure ottenute nelle singole bande.</p>'+
    '<p class="guide-selected"><strong>Configurazione attiva</strong><br>'+current+'</p>'+
    '<p>Scegli una scheda in base alla <strong>banda operativa (GHz)</strong>. I disegni mostrano l’apertura interna alla stessa scala (larghezza × altezza). Le aperture più piccole sono usate per le frequenze più alte. Sotto la banda compare il codice dell’estensore VDI abbinato.</p>'+
    '<div class="guide-grid" aria-label="Aperture e bande operative delle guide">'+cards+'</div>'+
    '<button type="button" class="quiet guide-multi" data-guide="multi" aria-pressed="'+(selected==="multi")+'">Banco multibanda</button>'+
    '<p>Per misurare la riga del CO a <strong>230,538 GHz</strong> puoi scegliere WR-4.3 (170–260 GHz) o WR-3.4 (220–330 GHz). Con WR-6.5, che arriva a 170 GHz, la riga cade nella zona grigia fuori gamma. Dopo un cambio di modulo, rimisura il fondo. <a href="'+waveguideDimensions+
    '" target="_blank" rel="noopener">Dimensioni e frequenze di taglio VDI</a></p></section>';
}

function drawInstrument(pushFocus = false) {
  const physical = view === "physical";
  const components = instrumentParts();
  const profile = profiles[(settings ?? defaults).instrument];
  const key = (settings ?? defaults).instrument;
  const photo = ir ? instrumentPhotos[key==="mir" || key==="zx"?"compact":"research"] :
    key==="multi"?instrumentPhotos.microwaveSystem:instrumentPhotos.microwave;
  const maker = ir?"Shimadzu":"Virginia Diodes";
  const guide = waveguides.find(([id])=>id===key);
  const model = ir ? maker+" "+profile.label :
    guide ? maker+" Mini SGX "+sgxModels[key]+" · guida "+guide[1] : maker+" Mini SGX · banco virtuale multibanda";
  const bands = profile.bands.map(([low,high,label])=>(label?label+" ":"")+low+"–"+high).join(" · ");
  $("instrumentProfile").innerHTML = didactic ?
    "<strong>"+(ir?"Banco FTIR":"Banco a microonde")+"</strong><p>Seleziona un componente per vedere come funziona.</p>" :
    "<strong>"+model+"</strong> · "+bands+" "+unit+
    '<p>'+profile.parts+' <a href="'+(ir?profile.source:rfSpecs)+
    '" target="_blank" rel="noopener">'+(ir?"Specifiche del costruttore":"Catalogo dei modelli VDI")+'</a></p>'+
    (!ir?waveguideComparison(key):"")+
    (physical?'<details class="instrument-photo"><summary>'+(ir?"Foto dell’apparecchiatura di riferimento":"Foto esemplificativa del sistema SGX")+'</summary><figure>'+
      '<img loading="lazy" referrerpolicy="no-referrer" alt="'+(ir?'Spettrometro FTIR '+maker:'Modulo di estensione per microonde '+maker)+'">'+
      '<figcaption>Fonte: '+maker+'. '+(ir?"Il disegno sopra mostra i componenti del banco virtuale.":
        "La foto mostra un esempio commerciale, valido per riconoscere il sistema. Le aperture delle singole guide si confrontano nel disegno in scala.")+'</figcaption></figure></details>':"");
  if (physical && !didactic) {
    const photoDetails = $("instrumentProfile").querySelector(".instrument-photo");
    const img = photoDetails.querySelector("img");
    photoDetails.addEventListener("toggle",()=>{
      if (photoDetails.open && !img.hasAttribute("src")) img.src = photo;
    });
  }
  for (const button of $("instrumentProfile").querySelectorAll("[data-guide]")) {
    button.addEventListener("click",()=>{
      if (busy) return;
      const field = $("param-instrument");
      const next = button.dataset.guide;
      if (field.value!==next) {
        field.value = next;
        field.dispatchEvent(new Event("change"));
        $("instrumentProfile").querySelector('[data-guide="'+next+'"]').focus({preventScroll:true});
      }
    });
  }
  $("showPhysical").setAttribute("aria-pressed", physical);
  $("showBlocks").setAttribute("aria-pressed", !physical);
  $("instrument").innerHTML = '<div class="'+(physical?"physical":"blocks")+(busy?' running':'')+'" data-tech="'+tech+'" style="--parts:'+parts.length+'">'+
    components.map(([short],i) => {
      return '<button class="'+(physical?"part":"block")+'" type="button" aria-controls="componentInfo" aria-pressed="'+(component===i)+'" data-part="'+i+'">'+(physical?hardwareDiagram(i,i):"")+'<span>'+short+'</span></button>';
    }).join("")+'</div>';
  for (const button of $("instrument").querySelectorAll("button")) {
    button.addEventListener("click", () => {
      component = Number(button.dataset.part);
      selectComponent();
    });
  }
  selectComponent();
  if (pushFocus) $("instrument").querySelector('[aria-pressed="true"]').focus();
}

function selectComponent() {
  for (const button of $("instrument").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", Number(button.dataset.part) === component);
  }
  const [title, body, hint] = instrumentParts()[component][1];
  $("componentTitle").textContent = title;
  $("componentText").textContent = body;
  $("componentHint").textContent = hint;
  const callouts = componentCallouts[component];
  const legend = callouts.map(([, , label])=>"<li>"+label+"</li>").join("");
  $("componentDiagram").innerHTML = hardwareDiagram(component,"detail",callouts)+
    '<figcaption><strong>Schema funzionale</strong><ol>'+legend+'</ol></figcaption>';
}

function sampleComponents(key) {
  return gases[key].components || [[key,1]];
}

function molecularLines(s, key, abundance, hot = false, order = 1) {
  const gas = gases[key];
  if (!gas.B0) return [];
  const B0 = hot ? gas.B1 : gas.B0;
  const B1 = s.refined ? gas.B0+(hot?2:order)*(gas.B1-gas.B0) : B0;
  const chloride = key==="hcl" || key==="hcl37";
  const mainGas = gases[chloride?"hcl":"co"];
  const origin = (chloride ? [5668,8347] : [4260.064,6350.436])[order-2];
  const band = hot ? hotBandCenter : order===1 ? gas.band : origin*gas.band/mainGas.band;
  const D = s.refined ? gas.D : 0;
  const energies = (J,B,distortion) => {
    const term = J*(J+1);
    return B*term-distortion*term*term;
  };
  const upperD = s.refined && ir ? (gas.D1 ?? D) : D;
  const invTemperature = 1.438776877/s.temperature;
  const excitedFraction = ir && key==="co" && s.hotBand ? Math.exp(-invTemperature*gas.band) : 0;
  const vibrationalFactor = (hot ? 2*excitedFraction : [1,0.012,0.001][order-1])/(1+excitedFraction);
  let partitionFunction = 0;
  for (let J=0; J<=65; J++) {
    partitionFunction += (2*J+1)*Math.exp(-invTemperature*energies(J,B0,D));
  }
  const lines = [];
  for (let J=0; J<=45; J++) {
    const lower = energies(J,B0,D);
    const populationFactor = Math.exp(-invTemperature*lower)/partitionFunction;
    const add = (branch, upperJ, center, factor) => {
      const wn = center + energies(upperJ, ir ? B1 : B0, upperD) - lower;
      const x = ir ? wn : wn*cGHz;
      const intensity = abundance * vibrationalFactor * factor * populationFactor * -Math.expm1(-invTemperature*wn) * wn;
      lines.push({x, J, upperJ, branch, gas:key, intensity, hot, order});
    };
    if (ir) {
      if (J>0) add("P", J-1, band, J);
      add("R", J+1, band, J+1);
    } else {
      add("rot", J+1, 0, J+1);
    }
  }
  return lines;
}

function hyperfineActive(s) {
  return !ir && s.hyperfine && s.gas==="isotope";
}

function modeledLines(s) {
  const lines = sampleComponents(s.gas).flatMap(([key,abundance])=>molecularLines(s,key,abundance));
  if (hyperfineActive(s)) {
    const base = lines.find(line=>line.J===0);
    return [
      {...base, x:hyperfineCenter-spinRotationKHz/1e6, intensity:base.intensity/3, componentLabel:"F = 1/2 → 1/2"},
      {...base, x:hyperfineCenter+spinRotationKHz/2e6, intensity:2*base.intensity/3, componentLabel:"F = 1/2 → 3/2"}
    ];
  }
  if (ir && s.hotBand && s.gas==="co") lines.push(...molecularLines(s,"co",1,true));
  if (ir && s.to>=3800) {
    for (const [key,abundance] of sampleComponents(s.gas)) {
      lines.push(...molecularLines(s,key,abundance,false,2),...molecularLines(s,key,abundance,false,3));
    }
  }
  return lines;
}

function transitionLines(s) {
  const lines = modeledLines(s);
  const strongest = Math.max(0,...lines.map(line=>line.intensity));
  if (!strongest) return [];
  return lines.map(line=>({...line, relative:line.intensity/strongest})).filter(line=>line.relative>0.00003).sort((a,b)=>a.x-b.x);
}

function transmissionFactor(x, s) {
  return spectralPass(profiles[s.instrument],x)*(ir?cellResponse(s,x):1);
}

function lineName(line) {
  if (line.componentLabel) return "¹³CO · J = 0 → 1 · "+line.componentLabel;
  if (line.branch==="rot") return "J "+line.J+" → "+line.upperJ;
  const band = line.hot?"1 → 2 · ":line.order>1?"0 → "+line.order+" · ":"";
  return gases[line.gas].name+" · "+band+line.branch+"("+line.J+") · J "+line.J+" → "+line.upperJ;
}

function lineProfile(line, s, instrumentWidth) {
  const gas = gases[line.gas];
  const doppler = hyperfineActive(s) && s.narrow ? 0 : line.x * 7.1623e-7 * Math.sqrt(s.temperature/gas.mass);
  const gaussian = Math.hypot(instrumentWidth,doppler);
  const lorentz = 2 * gas.broadening * s.pressure / 1013.25 * (296/s.temperature)**0.65 * (ir?1:cGHz);
  const width = 0.5346 * lorentz + Math.hypot(gaussian,Math.sqrt(0.2166)*lorentz);
  const ratio = lorentz/width;
  const mixing = Math.max(0,Math.min(1,1.36603*ratio-0.47719*ratio**2+0.11116*ratio**3));
  return {...line,width,mixing};
}

function prepareMeasurement(config, preloaded = false) {
  const spectrum = transitionLines(config);
  const points = ir ? Math.max(6144,Math.min(32768,Math.ceil(3*(config.to-config.from)/config.resolution)+1)) : config.points;
  const approxStep = (config.to-config.from)/(points-1);
  const fine = hyperfineActive(config);
  const gaussian = fine ? 0.000018 : ir ? config.resolution*({box:0.95,hann:1.25,bh:1.6}[config.apod]) :
    Math.hypot(config.width, 0.7*approxStep*config.tau/config.dwell);
  const profiles = spectrum.map(line=>lineProfile(line,config,gaussian));
  const referenceConfig = {...config,temperature:296};
  const intensityAt296K = Math.max(0,...modeledLines(referenceConfig).filter(line=>!line.hot).map(line=>line.intensity));
  const detectorFactor = ["hetero","mct"].includes(config.detector) ? 0.65 : 1;
  const sourceFactor = ir ? 1 : 10**(-config.power/25);
  const integration = ir ? 1 : Math.sqrt(20/Math.max(1,config.dwell+config.tau));
  const noise = Math.max(0.0005,Math.min(0.05,
    0.007*sourceFactor*detectorFactor*integration/(Math.sqrt(ir?config.scans:config.averages)*Math.sqrt(config.gain))));
  const scale = (fine?0.000018:ir?0.48:0.21)*(config.pressure/(fine?0.003:ir?5:1))*(config.path/(ir?10:50))*(295/config.temperature);
  const reduced = profiles.filter(line=>line.x>=config.from-14*line.width && line.x<=config.to+14*line.width);
  const visible = reduced.filter(line=>line.x>=config.from && line.x<=config.to && line.relative>=(line.hot || line.order>1?0.00003:0.004));
  const width = visible.reduce((narrowest,line)=>Math.min(narrowest,line.width),Infinity);
  const data = [];
  for (let i=0; i<points; i++) {
    const x = config.from+i*approxStep;
    const response = transmissionFactor(x,config);
    if (response<0.035) {
      data.push({x,a:null,response,state:"outside"});
      continue;
    }
    const inModel = !ir || coveredByMolecularModel(config,x);
    let absorbance = 0;
    for (const line of reduced) {
      const offset = (x-line.x)/line.width;
      if (Math.abs(offset)>14) continue;
      const gauss = 0.939437*Math.exp(-4*Math.LN2*offset*offset);
      const collisional = 0.636620/(1+4*offset*offset);
      absorbance += scale*(line.intensity/intensityAt296K)*
        ((1-line.mixing)*gauss+line.mixing*collisional)/line.width;
    }
    if (!config.ideal) {
      const residualCO2 = Math.exp(-((x-2349)**2)/75);
      const residualWater = Math.exp(-((x-1596)**2)/85)+0.7*Math.exp(-((x-3756)**2)/110);
      if (ir && !config.purge) absorbance += 0.068*residualCO2+0.045*residualWater;
      if (!ir) absorbance += 0.006*Math.sin((x-config.from)*0.15);
      const pseudoRandom = Math.sin((i+1)*120.353)*43758.5453;
      absorbance += (2*(pseudoRandom-Math.floor(pseudoRandom))-1)*noise / Math.max(0.05,response);
    }
    const clip = Math.max(0,-Math.log10(0.0001*config.gain/response));
    data.push({x, a:inModel?Math.min(clip,absorbance):null,response,
      state:!inModel?"unmodeled":absorbance>=clip?"saturated":response<0.36?"weak":"valid"});
  }
  const references = (fine ? [] : referenceRows(ir,sampleComponents(config.gas).map(([key])=>key),config.hotBand))
    .filter(row=>row.x>=config.from && row.x<=config.to).sort((left,right)=>left.x-right.x);
  return {config:{...config}, lines:visible, references, data, width, preloaded};
}

function plotWindow() {
  const {from,to} = measured.config;
  return zoomWindow || [from,to];
}

function setPlotWindow(center, span) {
  if (!measured || busy) return;
  const {from,to} = measured.config;
  const full = to-from;
  const minimum = 8*full/(measured.data.length-1);
  const width = Math.min(full,Math.max(minimum,span));
  const start = Math.min(to-width,Math.max(from,center-width/2));
  zoomWindow = width>=full*0.999999 ? undefined : [start,start+width];
  drawPlot();
}

function zoomBy(multiplier, shift = 0) {
  const [start,end] = plotWindow();
  const span = end-start;
  setPlotWindow((start+end)/2+span*shift,span*multiplier);
}

function drawPlot() {
  const canvas = $("plot");
  if (!measured) return;
  const {config, data, lines} = measured;
  const [from,to] = plotWindow();
  const span = to-from;
  const fine = hyperfineActive(config);
  const step = (config.to-config.from)/(data.length-1);
  const startIndex = Math.max(0,Math.floor((from-config.from)/step));
  const endIndex = Math.min(Math.ceil((to-config.from)/step)+1,data.length);
  const dpi = Math.min(3,window.devicePixelRatio || 1);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  canvas.width = Math.round(W*dpi);
  canvas.height = Math.round(H*dpi);
  const pen = canvas.getContext("2d");
  pen.scale(dpi,dpi);
  const X = W < 500 ? 47 : 56;
  const Y = H-43;
  const right = W-14;
  const top = 17;
  const down = ir && settings.axis==="down";
  const trans = ir && settings.vertical==="T";
  const backgroundMode = settings.vertical==="B";
  const graphValue = a => trans ? 100*10**(-a) : a;
  const acquired = Math.max(1,Math.floor(data.length*activeProgress));
  const visibleData = data.slice(startIndex,Math.min(acquired,endIndex)).filter(point=>point.a!==null);
  const trueMax = Math.max(zoomWindow?0.001:fine?0.004:0.03,...visibleData.map(point=>point.a));
  const trueMin = Math.min(zoomWindow?-0.001:fine?-0.005:-0.02,...visibleData.map(point=>point.a));
  const yMax = backgroundMode ? 108 : trans ? Math.max(105,Math.min(160,graphValue(trueMin))) : trueMax*1.14;
  const yMin = trans || backgroundMode ? 0 : trueMin*1.15;
  const y = value => Y-(value-yMin)/(yMax-yMin)*(Y-top);
  const x = value => X+(down ? to-value : value-from)/span*(right-X);
  const unx = pixel => from+(down ? right-pixel : pixel-X)/(right-X)*span;
  const inWindow = line=>line.x>=from && line.x<=to;
  plotMapping = {x,unx,left:X,right,top,bottom:Y, lines:lines.filter(inWindow), fine};
  const formatX = value=>number(fine?(value-hyperfineCenter)*1e6:value,
    fine?(span<0.00001?2:1):Math.max(1,Math.min(7,2-Math.floor(Math.log10(span)))));
  const rangeLabel = formatX(from)+" – "+formatX(to)+" "+(fine?"kHz relativi":unit);
  if ($("zoomRange").textContent!==rangeLabel) $("zoomRange").textContent = rangeLabel;
  $("zoomIn").disabled = span<=8.01*step;
  $("zoomOut").disabled = $("zoomReset").disabled = !zoomWindow;
  $("panLeft").disabled = Math.abs((down?to:from)-(down?config.to:config.from))<step*0.001;
  $("panRight").disabled = Math.abs((down?from:to)-(down?config.from:config.to))<step*0.001;
  pen.fillStyle = "#fbfdfe";
  pen.fillRect(0,0,W,H);
  let regionStart = startIndex;
  for (let i=startIndex+1;i<=endIndex;i++) {
    if (i<endIndex && data[i].state===data[regionStart].state) continue;
    const color = coverageColors[data[regionStart].state];
    if (color) {
      const px1 = Math.min(right,Math.max(X,x(data[regionStart].x-step/2)));
      const px2 = Math.min(right,Math.max(X,x(data[i-1].x+step/2)));
      pen.fillStyle = color;
      pen.fillRect(Math.min(px1,px2),top,Math.abs(px2-px1),Y-top);
    }
    regionStart = i;
  }
  pen.font = "11px system-ui, sans-serif";
  pen.textBaseline = "middle";
  pen.textAlign = "right";
  for (let i=0;i<=4;i++) {
    const value = yMin+(yMax-yMin)*i/4;
    const pos = y(value);
    pen.strokeStyle = "#e0e9ed";
    pen.beginPath();
    pen.moveTo(X,pos);
    pen.lineTo(right,pos);
    pen.stroke();
    pen.fillStyle = "#476171";
    pen.fillText(number(value,trans||backgroundMode?0:zoomWindow?4:3),X-4,pos);
  }
  pen.textAlign = "center";
  const marks = W<500?4:8;
  for (let i=0;i<=marks;i++) {
    const value = from+span*i/marks;
    const pos = x(value);
    pen.strokeStyle = "#e0e9ed";
    pen.beginPath();
    pen.moveTo(pos,top);
    pen.lineTo(pos,Y);
    pen.stroke();
    pen.fillStyle = "#476171";
    pen.fillText(formatX(value),pos,Y+13);
  }
  pen.fillText(ir?"Numero d'onda (cm⁻¹)":fine?"Scarto da 110,2013541 GHz (kHz)":"Frequenza (GHz)",(X+right)/2,H-9);
  pen.save();
  pen.translate(10,(Y+top)/2);
  pen.rotate(-Math.PI/2);
  pen.fillText(backgroundMode?"Fondo relativo (%)":trans?"Trasmittanza (%)":fine?"Segnale relativo":"Assorbanza",0,0);
  pen.restore();

  pen.save();
  pen.beginPath();
  pen.rect(X,top,right-X,Y-top);
  pen.clip();
  const gas = gases[config.gas];
  const centers = ir ? [[gas.band,"ν₀","#737987"]] : [];
  if (ir && config.hotBand && config.gas==="co") centers.push([hotBandCenter,"ν₀ (1 → 2)",colors.hot]);
  for (const [value,label,color] of centers) {
    if (!(value>=from && value<=to)) continue;
    const center = x(value);
    pen.strokeStyle = color;
    pen.setLineDash([4,4]);
    pen.beginPath();
    pen.moveTo(center,top);
    pen.lineTo(center,Y);
    pen.stroke();
    pen.setLineDash([]);
    pen.fillStyle = color;
    pen.fillText(label,center,top+9);
  }
  if (!backgroundMode && $("sticks").checked) {
    for (const line of plotMapping.lines) {
      if (line.x>data[acquired-1].x) continue;
      const base = y(trans?100:0);
      const height = line.relative*(Y-top)*0.63;
      pen.strokeStyle = colors[line.hot?"hot":line.order>1?"overtone":line.branch];
      pen.globalAlpha = 0.6;
      pen.lineWidth = 1.4;
      pen.beginPath();
      pen.moveTo(x(line.x),base);
      pen.lineTo(x(line.x),trans ? base+height : base-height);
      pen.stroke();
    }
  }
  if (!backgroundMode && $("showReferences")?.checked) {
    pen.globalAlpha = 1;
    pen.strokeStyle = "#923e77";
    pen.lineWidth = 2;
    for (const reference of measured.references) {
      if (!inWindow(reference) || reference.x>data[acquired-1].x) continue;
      const position = x(reference.x);
      pen.beginPath();
      pen.moveTo(position,top+1);
      pen.lineTo(position,top+11);
      pen.stroke();
    }
  }
  pen.globalAlpha = 1;
  pen.strokeStyle = colors.trace;
  pen.lineWidth = 1.5;
  pen.beginPath();
  let segment = false;
  for (let i=startIndex;i<Math.min(acquired,endIndex);i++) {
    const point = data[i];
    if (!backgroundMode && point.a===null) {
      segment = false;
      continue;
    }
    const px = x(point.x);
    const py = y(backgroundMode?100*point.response:graphValue(point.a));
    if (!segment) pen.moveTo(px,py);
    else pen.lineTo(px,py);
    segment = true;
  }
  pen.stroke();
  if (plotDrag && Math.abs(plotDrag.from-plotDrag.to)>5) {
    pen.fillStyle = "#2456ae30";
    pen.fillRect(Math.min(plotDrag.from,plotDrag.to),top,Math.abs(plotDrag.from-plotDrag.to),Y-top);
  }
  pen.restore();
}

function showMeasurement() {
  const {config,lines,width,preloaded} = measured;
  const fine = hyperfineActive(config);
  const result = lines.length ?
    "Larghezza minima simulata a metà altezza ≈ "+number(fine?width*1e6:width,fine?1:5)+" "+(fine?"kHz":unit)+"." :
    config.gas==="n2" ?
      "N₂: nessuna transizione di dipolo elettrico del campione nel modello." :
      "Nessuna riga teorica con intensità apprezzabile nell’intervallo selezionato.";
  const step = (config.to-config.from)/(measured.data.length-1);
  const sampling = step > width/2 ? " Campionamento rado: aumenta i punti o restringi l’intervallo." : "";
  const cutoff = measured.data.some(point=>point.state==="outside") ?
    " La configurazione non misura l’intero intervallo richiesto." : "";
  $("status").textContent = (preloaded?"Esempio iniziale · ":"Acquisizione completata · ")+gases[config.gas].name+
    " · "+number(config.temperature,0)+" K · "+number(config.pressure,3)+" mbar. "+result+sampling+cutoff+
    (fine?(config.narrow?" Lettura sub-Doppler schematica.":" Profilo con allargamento Doppler."):"");
  if (didactic) {
    $("status").textContent = (preloaded?"Spettro iniziale · ":"Spettro acquisito · ")+gases[config.gas].name+
      " · "+number(config.temperature,0)+" K."+(lines.length?"":" "+result);
  }
  $("lineUnits").textContent = (ir?"Numero d’onda":"Frequenza")+" ("+unit+")";
  $("lines").innerHTML = lines.length ? lines.map(line=>"<tr><td>"+lineName(line)+
    (transmissionFactor(line.x,config)<0.035?" · fuori gamma":"")+"</td><td>"+number(line.x,fine?9:4)+
    "</td><td>"+number(100*line.relative,line.hot?4:1)+"%</td></tr>").join("") :
    '<tr><td colspan="3">Nessuna riga teorica nell’intervallo</td></tr>';
  $("lineInfo").textContent = lines.length ? "Clicca una riga nel grafico per identificarla." : "";
  $("plot").setAttribute("aria-label","Spettro simulato di "+gases[config.gas].name+" con "+lines.length+
    " righe teoriche nell’intervallo. I dati sono nella tabella delle transizioni.");
  if (!didactic) updateReferencePanel();
  const states = new Set(measured.data.map(point=>point.state));
  const notices = [];
  if (!didactic && sampling) notices.push("Campionamento rado. Aumenta i punti a microonde oppure restringi la finestra di scansione.");
  if (!didactic && states.has("saturated")) notices.push("Saturazione nella traccia appena acquisita. Prova a ridurre pressione o cammino nella cella.");
  if (!didactic && states.has("weak")) notices.push("Fondo debole nella traccia. Controlla i bordi della banda e, nel FTIR, la trasmissione di finestre e rivelatore.");
  if (!didactic && !lines.length && config.gas!=="n2") notices.push("Nessuna riga apprezzabile nella finestra. Controlla gas e intervallo prima di interpretare l'assenza di picchi.");
  $("measurementNotice").textContent = notices.join(" ");
  $("measurementNotice").hidden = !notices.length;
  const areaOutput = $("scienceArea");
  if (areaOutput) {
    const {data} = measured;
    const comparable = config.gas==="co" && config.from===2145.5 && config.to===2148.5 &&
      data.every(point=>point.a!==null && point.state!=="saturated");
    const area = comparable ? data.slice(1).reduce((sum,point,i)=>
      sum+(point.x-data[i].x)*(point.a+data[i].a)/2,0) : null;
    areaOutput.textContent = area===null ? "Per integrare R(0), acquisisci il CO da 2145,5 a 2148,5 cm⁻¹ con segnale utilizzabile e senza saturazione." :
      (preloaded?"Esempio iniziale":"Ultima acquisizione")+" · "+number(config.pressure,4)+" mbar · "+
      number(config.temperature,1)+" K · cammino "+number(config.path,1)+" cm · area "+number(area,5)+" cm⁻¹.";
  }
  const noiseOutput = $("scienceNoise");
  if (noiseOutput) {
    const baseline = measured.data.filter(point=>point.x>=228.2 && point.x<=229.2 && point.a!==null);
    if (baseline.length>1) {
      const mean = baseline.reduce((sum,point)=>sum+point.a,0)/baseline.length;
      const variance = baseline.reduce((sum,point)=>sum+(point.a-mean)**2,0)/(baseline.length-1);
      noiseOutput.textContent = config.averages+" scansioni mediate · deviazione standard "+number(Math.sqrt(variance),6)+" (assorbanza).";
    } else {
      noiseOutput.textContent = "Includi la regione 228,2–229,2 GHz per stimare il rumore della linea di base.";
    }
  }
  if (!ir) {
    const profile = profiles[config.instrument];
    const bands = [...new Set(measured.data.map(point=>waveguideAt(profile,point.x)).filter(Boolean))];
    $("waveguideStatus").textContent = bands.length ?
      (config.instrument==="multi"?"Segmenti coperti dai moduli ":"Guida fissa per tutta la scansione · ")+bands.join(" → ")+
      (config.instrument==="multi"?". Il banco virtuale unisce acquisizioni di banda diverse.":".") :
      "Nessuna guida della configurazione copre l’intervallo richiesto.";
  }
  $("coverage").innerHTML = Object.entries(coverageLabels).filter(([key])=>states.has(key)).map(([key,label])=>
    '<span class="coverage-key" style="--region:'+coverageColors[key]+'">'+label+'</span>').join("");
  $("legend").innerHTML = basicLegend + (ir && config.hotBand && config.gas==="co" ?
    '<span class="key" style="--key:'+colors.hot+'">Banda calda 1 → 2</span>' : "")+
    (lines.some(line=>line.order>1)?'<span class="key" style="--key:'+colors.overtone+'">Bande armoniche calcolate</span>':"");
  drawPlot();
}

function updateReferencePanel() {
  const panel = $("referencePanel");
  if (!measured.references.length) {
    panel.replaceChildren();
    return;
  }
  const showMarkers = $("showReferences")?.checked ?? true;
  const open = panel.querySelector("details")?.open ?? false;
  const sourceKeys = [...new Set(measured.references.map(row=>row.source))];
  const comparison = measured.references.map(row=>{
    const model = measured.lines.find(line=>line.order===1 && Boolean(line.hot)===Boolean(row.hot) && line.gas===row.gas && line.branch===row.branch && line.J===row.J);
    const digits = referenceSources[row.source].digits;
    const label = row.branch==="rot" ? row.J+" → "+(row.J+1) : (row.hot?"1 → 2 · ":"")+row.branch+"("+row.J+")";
    return {...row,label,model,digits};
  });
  const rows = comparison.map(row=>{
    const {model,digits,label} = row;
    return "<tr><td>"+gases[row.gas].name+" · "+label+"</td><td>"+number(row.x,digits)+
      "</td><td>"+(model?number(model.x,digits):"—")+"</td><td>"+(model?number(model.x-row.x,digits):"—")+"</td></tr>";
  }).join("");
  const links = sourceKeys.map(key=>{
    const {label,url} = referenceSources[key];
    return '<a href="'+url+'" target="_blank" rel="noopener">'+label+'</a>';
  }).join(" · ");
  panel.innerHTML = '<label class="reference-marker"><input type="checkbox" id="showReferences"'+(showMarkers?" checked":"")+
    '> Mostra posizioni di riferimento (tacche viola in alto)</label><details'+(open?" open":"")+
    '><summary>Confronto con i dati pubblicati</summary><div class="table-wrap"><table><thead><tr><th>Transizione</th>'+
    '<th>Riferimento ('+unit+')</th><th>Modello ('+unit+')</th><th>Modello − riferimento ('+unit+
    ')</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="reference-source">'+links+
    '</p><button class="quiet" type="button" id="downloadReference">Scarica confronto CSV</button></details>';
  $("showReferences").addEventListener("change",drawPlot);
  $("downloadReference").addEventListener("click",()=>{
    const header = ["Gas","Transizione","Unità","Riferimento","Modello","Modello - riferimento","Fonte"];
    const lines = comparison.map(row=>{
      const format = value=>value.toFixed(row.digits).replace(".",",");
      return [gases[row.gas].name,row.label,unit,format(row.x),row.model?format(row.model.x):"",
        row.model?format(row.model.x-row.x):"",referenceSources[row.source].url];
    });
    const url = URL.createObjectURL(new Blob(["\uFEFF",[header,...lines].map(row=>row.join(";")).join("\r\n")],
      {type:"text/csv;charset=utf-8"}));
    const download = document.createElement("a");
    download.href = url;
    download.download = "confronto_spettroscopico.csv";
    download.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}

function showSupplement(kind) {
  const panel = $("supplement");
  panel.hidden = !kind;
  if (!kind) {
    panel.replaceChildren();
    return;
  }
  if (kind==="pressure") {
    panel.innerHTML = '<h3>Che cosa misura la larghezza di riga?</h3>'+
      '<p>La larghezza a metà altezza è la distanza tra i due punti a metà del massimo della riga. Anche strumento e moto termico contribuiscono alla larghezza. A impostazioni fisse, il confronto tra pressioni isola nel modello l’effetto delle collisioni.</p>';
    return;
  }
  if (kind==="beer") {
    panel.innerHTML = '<h3>Misura l’area della riga R(0)</h3>'+
      '<p>Il banco integra l’assorbanza della traccia tra 2145,5 e 2148,5 cm⁻¹. Dividi l’area per la pressione di ogni acquisizione: in regime lineare i rapporti sono simili. È il principio di una taratura con standard a concentrazione nota.</p>'+
      '<p><output id="scienceArea" aria-live="polite"></output></p>'+
      '<p><a href="https://goldbook.iupac.org/terms/view/B00626" target="_blank" rel="noopener">IUPAC · Legge di Beer–Lambert</a> · '+
      '<a href="https://www.epa.gov/sites/default/files/2019-06/documents/method_320.pdf" target="_blank" rel="noopener">EPA · Metodo FTIR per gas</a></p>';
    return;
  }
  if (kind==="structure") {
    const measuredHcl = (branch,J)=>referenceData.ir.hcl.rows.find(row=>row[0]===branch && row[1]===J)[2];
    const upper = (measuredHcl("R",1)-measuredHcl("P",1))/6;
    const lower = (measuredHcl("R",0)-measuredHcl("P",2))/6;
    panel.innerHTML = '<h3>Ricava B dalle differenze tra righe</h3>'+
      '<p>Confrontando due transizioni con un livello in comune si elimina l’energia di quel livello. Si può così ricavare una costante molecolare da frequenze misurate.</p>'+
      '<p>R(1) e P(1) partono entrambe da J = 1. La loro differenza misura la distanza tra J = 0 e J = 2 in v = 1.</p>'+
      '<p>R(0) e P(2) arrivano entrambe a J = 1. La differenza misura la stessa distanza in v = 0.</p>'+
      '<p>Dividendo per 6 le differenze misurate si ottiene B₁ ≈ '+number(upper,4)+' cm⁻¹ e B₀ ≈ '+number(lower,4)+
      ' cm⁻¹. Le due stime trascurano il contributo residuo della distorsione centrifuga.</p>';
    return;
  }
  if (kind==="averaging") {
    panel.innerHTML = '<h3>Misura il rumore lontano dalla riga</h3>'+
      '<p>La riga debole del CO è misurata in trasmissione con la sorgente e il ricevitore del banco WR-3.4. Il simulatore calcola la deviazione standard tra 228,2 e 229,2 GHz, fuori dal picco. Mantieni fissi potenza, guadagno e tempo per punto per confrontare le medie.</p>'+
      '<p><output id="scienceNoise" aria-live="polite"></output></p>'+
      '<p><a href="https://helpfiles.keysight.com/csg/m9485a/s2_opt/trce_noise.htm" target="_blank" rel="noopener">Keysight · Media e rumore nella misura a microonde</a></p>';
    return;
  }
  if (kind==="purge") {
    panel.innerHTML = '<h3>Riconosci un contributo dell’aria</h3>'+
      '<p>Il fascio attraversa anche l’aria fuori dalla cella. In un FTIR con cammino ottico spurgabile, confronta acquisizioni con e senza spurgo, ciascuna con il proprio fondo. Lo spettro simulato rappresenta con un profilo semplificato una variazione della CO₂ tra fondo e campione in condizioni senza spurgo.</p>'+
      '<p><a href="https://www.shimadzu.com/an/service-support/technical-support/ftir/faq/affect.html" target="_blank" rel="noopener">Shimadzu · Effetti dell’aria sullo spettro FTIR</a></p>';
  }
}

function setBusy(next) {
  busy = next;
  $("scan").disabled = next;
  $("background").disabled = next;
  $("reset").disabled = next;
  document.querySelectorAll(".case, #controls input, #controls select").forEach(control=>control.disabled=next);
  $("instrument").firstElementChild.classList.toggle("running",next);
  showValidation();
}

function acquire(isBackground) {
  if (busy || !showValidation()) return;
  const runningConfig = {...settings};
  const key = backgroundKey(runningConfig);
  if (!isBackground && background!==key) {
    $("status").textContent = "Prima acquisisci il fondo con questa configurazione.";
    $("background").focus();
    return;
  }
  setBusy(true);
  $("progress").hidden = false;
  $("progress").value = 0;
  $("status").textContent = isBackground ? "Acquisizione del fondo con la cella di riferimento…" :
    ir ? "Scansione interferometrica e ricostruzione dello spettro…" : "Scansione delle frequenze e lettura del rivelatore…";
  if (!isBackground) {
    if (runningConfig.from!==measured.config.from || runningConfig.to!==measured.config.to) zoomWindow = undefined;
    measured = prepareMeasurement(runningConfig);
  }
  const start = performance.now();
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 :
    isBackground ? 560 : ir ? 740+75*Math.log2(runningConfig.scans) : 850+45*Math.log2(runningConfig.averages);
  function frame(now) {
    const percent = Math.min(1,(now-start)/duration);
    $("progress").value = percent;
    if (!ir && percent<1) {
      const current = runningConfig.from+Math.max(0,percent)*(runningConfig.to-runningConfig.from);
      const guide = waveguideAt(profiles[runningConfig.instrument],current);
      $("waveguideStatus").textContent = guide ? "Guida in uso · "+guide : "Frequenza corrente fuori gamma";
    }
    if (!isBackground) {
      activeProgress = percent;
      drawPlot();
    }
    if (percent<1) {
      requestAnimationFrame(frame);
      return;
    }
    $("progress").hidden = true;
    setBusy(false);
    if (isBackground) {
      background = key;
      $("status").textContent = "Fondo acquisito. Ora puoi acquisire lo spettro del campione.";
      if (!ir) $("waveguideStatus").textContent = runningConfig.instrument==="multi" ?
        "Fondo simulato per ciascun segmento coperto." : "Fondo acquisito con "+profiles[runningConfig.instrument].label+".";
    } else {
      showMeasurement();
    }
  }
  requestAnimationFrame(frame);
}

function showCase(index) {
  if (busy) return;
  zoomWindow = undefined;
  caseIndex = index;
  const item = cases[index];
  settings = {...defaults,...item.settings};
  if (index===0 || didactic) settings.ideal = true;
  controlErrors.clear();
  instrumentAdjustment = "";
  $("caseWindow").textContent = didactic ?
    "Finestra dell’esperienza · "+number(settings.from,4)+"–"+number(settings.to,4)+" "+unit : "";
  $("cases").innerHTML = cases.map((entry,i)=>'<button type="button" class="case" data-case="'+i+'" aria-pressed="'+(i===index)+'">'+
    entry.name+'<span>'+entry.summary+'</span></button>').join("");
  for (const button of $("cases").querySelectorAll("button")) {
    button.addEventListener("click", () => {
      showCase(Number(button.dataset.case));
      $("cases").querySelector('[aria-pressed="true"]').focus();
    });
  }
  makeControls();
  syncInstrumentControls();
  drawInstrument();
  if (settings.hyperfine || settings.hotBand) {
    $("controls").querySelector("details:last-child").open = true;
  }
  activeProgress = 1;
  background = backgroundKey(settings);
  measured = prepareMeasurement(settings,true);
  $("scan").disabled = $("background").disabled = false;
  $("exerciseTitle").textContent = item.name;
  $("task").textContent = item.task;
  $("feedback").textContent = "";
  showSupplement(item.supplement);
  $("choices").innerHTML = '<legend>Quale interpretazione è corretta?</legend>'+item.answers.map((answer,i)=>
    '<label><input type="radio" name="answer" value="'+i+'" required> '+answer+'</label>').join("");
  showMeasurement();
  showValidation();
}

$(didactic?"didacticMode":"advancedMode").setAttribute("aria-current","page");
$("modeDescription").textContent = didactic ?
  "Una finestra spettrale dedicata e tre o quattro comandi per esperienza." :
  "Profili commerciali, scansione configurabile e confronto con dati pubblicati.";
if (didactic) {
  for (const link of document.querySelectorAll(".top a[href='rotazionale.html'],.top a[href='vibro-rotazionale.html']")) {
    link.href = link.getAttribute("href")+"?modo=didattico";
  }
}
$("bench").textContent = ir ? "Spettrometro infrarosso FTIR" : "Spettrometro a scansione in assorbimento";
const basicLegend = '<span class="key" style="--key:'+colors.trace+'">Traccia simulata</span>'+
  (ir?'<span class="key" style="--key:'+colors.P+'">Ramo P (ΔJ = −1)</span><span class="key" style="--key:'+colors.R+'">Ramo R (ΔJ = +1)</span>' :
  '<span class="key" style="--key:'+colors.rot+'">Transizioni ΔJ = +1</span>');
$("theory").innerHTML = (ir ?
  '<p>La fondamentale è v = 0 → 1. Per le biatomiche qui proposte con transizione Σ → Σ si osservano P (ΔJ = −1) e R (ΔJ = +1). Nel modello iniziale B₁ = B₀ e P(1) e R(0) distano 4B₀. Il marcatore ν₀ indica il centro della banda del gas singolo.</p><p>Modello raffinato: ν̃ = ν₀ + F₁(J′) − F₀(J), con Fᵥ(J) = BᵥJ(J + 1) − Dᵥ[J(J + 1)]². Il calcolo delle intensità combina popolazioni termiche e fattori dei rami. Nella tabella, 100% è la riga teorica più intensa del campione anche se cade fuori dalla finestra selezionata.</p><p>L’apodizzazione è rappresentata tramite una larghezza strumentale efficace. I limiti dei materiali e dei rivelatori e il contributo residuo dell’atmosfera sono approssimati.</p>' :
  '<p>In assorbimento rotazionale elettrico si osserva J → J + 1 per molecole con dipolo permanente. Nel rotore rigido ν = 2Bc(J + 1). B è in cm⁻¹ e c = 29,9792458 GHz per cm⁻¹. Da B si ricava il momento d’inerzia, I = h/(8π²cB) con unità coerenti.</p><p>Il modello raffinato usa F(J) = BJ(J + 1) − D[J(J + 1)]² per ricavare le differenze di energia. Le altezze teoriche relative includono la popolazione termica e l’intensità di transizione. Il valore 100% indica la riga teorica più intensa anche se è fuori dalla finestra selezionata.</p><p>Le frequenze più alte si estendono alla regione submillimetrica. Il banco rappresenta un insieme equivalente di bande strumentali.</p>')+
  '<p>Il profilo sintetico combina larghezza strumentale, Doppler e collisioni con un profilo pseudo-Voigt normalizzato in area. I coefficienti di allargamento sono rappresentativi e la scala di assorbanza è didattica. Nella miscela di HCl la pressione è la somma delle pressioni parziali dei due isotopologi. Le tacche viola indicano posizioni pubblicate senza codificare le intensità.</p>'+
  '<p>Fonti: <a href="https://webbook.nist.gov/cgi/cbook.cgi?ID=C630080&amp;Mask=1000" target="_blank" rel="noopener">NIST · CO</a> · '+
  '<a href="https://webbook.nist.gov/cgi/cbook.cgi?ID=C7647010&amp;Mask=1000" target="_blank" rel="noopener">NIST · HCl</a> · '+
  '<a href="https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_(Physical_and_Theoretical_Chemistry)/Spectroscopy/Rotational_Spectroscopy/Rovibrational_Spectroscopy" target="_blank" rel="noopener">LibreTexts · Transizioni</a>'+
  (ir?' · <a href="https://www.shimadzu.com/an/service-support/technical-support/ftir/tips_and_tricks/apodization.html" target="_blank" rel="noopener">Shimadzu · FTIR</a>':"")+
  ' · <a href="bibliografia.html">Bibliografia e dati</a></p>';

$("showPhysical").addEventListener("click",()=>{view="physical";drawInstrument();});
$("showBlocks").addEventListener("click",()=>{view="blocks";drawInstrument();});
$("background").addEventListener("click",()=>acquire(true));
$("scan").addEventListener("click",()=>acquire(false));
$("reset").addEventListener("click",()=>showCase(caseIndex));
$("sticks").addEventListener("change",drawPlot);
$("quiz").addEventListener("submit",event=>{
  event.preventDefault();
  const selected = $("quiz").querySelector('input:checked');
  const item = cases[caseIndex];
  $("feedback").textContent = Number(selected.value)===item.correct ? "Esatto. "+item.why : "Riprova confrontando lo spettro e la tabella.";
});
$("zoomIn").addEventListener("click",()=>zoomBy(0.5));
$("zoomOut").addEventListener("click",()=>zoomBy(2));
$("zoomReset").addEventListener("click",()=>{
  if (busy) return;
  zoomWindow = undefined;
  drawPlot();
});
$("panLeft").addEventListener("click",()=>zoomBy(1,ir && settings.axis==="down"?0.5:-0.5));
$("panRight").addEventListener("click",()=>zoomBy(1,ir && settings.axis==="down"?-0.5:0.5));

const plot = $("plot");
function plotPixel(event) {
  const horizontal = event.clientX-plot.getBoundingClientRect().left;
  return Math.min(plotMapping.right,Math.max(plotMapping.left,horizontal));
}

function identifyLine(cursor) {
  if (!plotMapping.lines.length) return;
  const line = plotMapping.lines.reduce((nearest,next)=>Math.abs(plotMapping.x(next.x)-cursor)<
    Math.abs(plotMapping.x(nearest.x)-cursor) ? next : nearest);
  if (Math.abs(plotMapping.x(line.x)-cursor)<20) {
    $("lineInfo").textContent = lineName(line)+" · "+number(line.x,plotMapping.fine?9:4)+" "+unit+
      " · altezza teorica rel. "+number(100*line.relative,line.hot?4:1)+"%.";
  }
}

plot.addEventListener("pointerdown",event=>{
  if (busy || !plotMapping || !event.isPrimary || event.button!==0) return;
  const bounds = plot.getBoundingClientRect();
  const px = event.clientX-bounds.left;
  const py = event.clientY-bounds.top;
  if (px<plotMapping.left || px>plotMapping.right || py<plotMapping.top || py>plotMapping.bottom) return;
  plotDrag = {pointer:event.pointerId,from:px,to:px};
  plot.setPointerCapture(event.pointerId);
});
plot.addEventListener("pointermove",event=>{
  if (plotDrag?.pointer!==event.pointerId) return;
  plotDrag.to = plotPixel(event);
  drawPlot();
});
plot.addEventListener("pointerup",event=>{
  if (plotDrag?.pointer!==event.pointerId) return;
  const {from} = plotDrag;
  const to = plotPixel(event);
  plotDrag = undefined;
  if (Math.abs(to-from)>8) {
    const first = plotMapping.unx(from);
    const second = plotMapping.unx(to);
    setPlotWindow((first+second)/2,Math.abs(second-first));
  } else {
    identifyLine(to);
    drawPlot();
  }
});
plot.addEventListener("lostpointercapture",()=>{
  if (!plotDrag) return;
  plotDrag = undefined;
  drawPlot();
});
new ResizeObserver(drawPlot).observe(plot);
showCase(0);


