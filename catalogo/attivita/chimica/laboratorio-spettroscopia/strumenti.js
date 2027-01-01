"use strict";
const ftirSpecs = "https://www.ssi.shimadzu.com/products/molecular-spectroscopy/ftir/comparison/index.html";
const rfSpecs = "https://vadiodes.com/signal-generator-extension-modules-sgx/";
const coverageColors = {outside:"#d5dce2",unmodeled:"#dce9fb",weak:"#fff0c1",saturated:"#ffd8d4"};
const coverageLabels = {outside:"Fuori gamma o segnale insufficiente",unmodeled:"Regione molecolare non modellata",weak:"Segnale di fondo debole",saturated:"Campione quasi opaco · limite di misura"};
const waveguideSpecs = "https://www.vadiodes.com/VDI/pdf/VNA%20Brochure.pdf#page=2";
const waveguideDimensions = "https://vadiodes.com/wp-content/uploads/2011/12/VDI_Waveguide_Designations_2015.01.pdf";
const instrumentPhotos = {
  compact:"https://www.ssi.shimadzu.com/sites/ssi.shimadzu.com/files/products/Images/Spectroscopy/ftir/irspirit/irspirit-x-main-2024.png",
  research:"https://www.ssi.shimadzu.com/sites/ssi.shimadzu.com/files/products/Images/Spectroscopy/ftir/irtracer-100/irtracer-100-main.png",
  microwave:"https://vadiodes.com/wp-content/uploads/2024/11/sgximage2-700x444-1.jpg",
  microwaveSystem:"https://vadiodes.com/wp-content/uploads/2024/11/sgximagesystem700x444.jpg"
};
const waveguides = [
  ["wr10","WR‑10",75,110,2540,1270,59.01],
  ["wr65","WR‑6.5",110,170,1651,825.5,90.79],
  ["wr43","WR‑4.3",170,260,1092,546,137.3],
  ["wr34","WR‑3.4",220,330,864,432,173.5],
  ["wr22","WR‑2.2",330,500,570,285,263],
  ["wr15","WR‑1.5",500,750,380,190,394.5],
  ["wr10t","WR‑1.0",750,1100,250,125,599.6],
  ["wm164","WM‑164",1100,1500,164,82,914]
];
const sgxModels = {
  wr10:"WR10SGX-M",
  wr65:"WR6.5SGX-M",
  wr43:"WR4.3SGX-M",
  wr34:"WR3.4SGX-M",
  wr22:"WR2.2SGX-M",
  wr15:"WR1.5SGX-M",
  wr10t:"WR1.0SGX-M",
  wm164:"WR0.65SGX-M"
};
const instrumentProfiles = {
  ftir:{
    tracer:{label:"IRTracer‑100 · medio IR",bands:[[350,7800]],source:ftirSpecs,parts:"Configurazione standard con sorgente ceramica, separatore in KBr rivestito al germanio e rivelatore DLATGS."},
    mir:{label:"IRSpirit‑TX · medio IR",bands:[[350,7800]],source:ftirSpecs,parts:"Sorgente IR, interferometro, cella gas e rivelatore. La cella e il rivelatore possono ridurre la gamma nominale."},
    zx:{label:"IRSpirit‑ZX · medio IR",bands:[[550,5000]],source:"https://www.ssi.shimadzu.com/products/ftir/ftir-spectroscopy/irspirit-x/index.html",parts:"L’armonico dell’HCl a circa 5668 cm⁻¹ è oltre il limite superiore di questa configurazione."},
    fir:{label:"IRTracer‑100 · kit lontano IR",bands:[[240,5000]],source:ftirSpecs,parts:"Per sfruttare l’estensione verso il lontano IR servono anche finestre della cella compatibili."},
    nir:{label:"IRTracer‑100 · kit vicino IR",bands:[[3800,12500]],source:ftirSpecs,parts:"Le fondamentali di CO e HCl sono sotto il limite nominale. Qui si cercano le bande armoniche."}
  },
  microwave:{
    multi:{label:"Banco multibanda · moduli commerciali",bands:waveguides.map(([,label,min,max])=>[min,max,label]),source:rfSpecs,
      parts:"Le diverse sezioni richiedono il cambio di sorgente, guida d’onda e ricevitore. Il fondo del banco virtuale rappresenta un riferimento acquisito per ogni banda."},
    ...Object.fromEntries(waveguides.map(([key,label,min,max])=>[key,{label,bands:[[min,max,label]],source:waveguideSpecs,
      parts:"Banco di assorbimento con sorgente moltiplicata, guide e rivelatore per la stessa banda."}]))
  }
};

function bandResponse([min,max], x) {
  if (x<min || x>max) return 0;
  const fraction = Math.min(x-min,max-x)/(max-min);
  return 0.12+0.88*Math.min(1,fraction/0.055);
}

function spectralPass(profile, x) {
  return profile.bands.reduce((response,band)=>Math.max(response,bandResponse(band,x)),0);
}

function waveguideAt(profile, x) {
  let active;
  let response = 0;
  for (const band of profile.bands) {
    const level = bandResponse(band,x);
    if (level>response) {
      active = band;
      response = level;
    }
  }
  return active?.[2];
}

function cellResponse(config, x) {
  const ramp = (start,end)=>Math.max(0,Math.min(1,(x-start)/(end-start)));
  const window = config.window==="caf" ? ramp(1000,1300) : config.window==="fir" ? ramp(220,320) : ramp(325,405);
  const detector = config.detector==="mct" && config.instrument!=="nir" && config.instrument!=="fir" ?
    ramp(650,850) : 1;
  return window*detector;
}

function coveredByMolecularModel(config, x) {
  if (config.gas==="n2") return true;
  const chloride = ["hcl","hcl37","hclmix"].includes(config.gas);
  const intervals = chloride ? [[2450,3230],[5220,6080],[7950,8740]] :
    [[1850,2420],[3890,4560],[6020,6630]];
  return intervals.some(([min,max])=>x>=min && x<=max);
}
