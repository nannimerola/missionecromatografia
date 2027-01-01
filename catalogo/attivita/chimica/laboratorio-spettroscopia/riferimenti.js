"use strict";

const referenceSources = {
  rot:{
    label:"East Asian Observatory · Frequenze di CO e ¹³CO",
    url:"https://www.eaobservatory.org/~j.wouterloot/molecules.html",
    digits:6
  },
  coIR:{
    label:"Tabella 11 · Righe di riferimento della fondamentale del CO",
    url:"https://d-nb.info/137718319X/34#page=45",
    digits:3
  },
  hclIR:{
    label:"Rinsland et al. (1993) · Tabelle II e III",
    url:"https://diverdi.colostate.edu/C372/experiments/ro-vib%20spectra%20of%201HCl%20and%202HCl/references/j_mol_spect_1993_v159_p1274.pdf",
    digits:6
  },
  plyler:{
    label:"Plyler et al. (1955) · Tabella 2",
    url:"https://nvlpubs.nist.gov/nistpubs/jres/55/jresv55n4p183_A1b.pdf",
    digits:2
  }
};

const referenceData = {
  rot:{
    co:[["rot",0,115.2712051],["rot",1,230.5380016],["rot",2,345.7959906]],
    isotope:[["rot",0,110.2013541],["rot",1,220.3986765],["rot",2,330.5879601]]
  },
  ir:{
    co:{
      source:"coIR", rows:[["P",2,2135.550],["P",1,2139.430],["R",0,2147.080],["R",1,2150.860]]
    },
    isotope:{
      source:"plyler", rows:[["P",2,2088.68],["P",1,2092.40],["R",0,2099.69],["R",3,2110.43]]
    },
    hcl:{
      source:"hclIR", rows:[["P",2,2843.624158],["P",1,2865.097721],["R",0,2906.246352],["R",1,2925.896078],["R",2,2944.913000],["R",5,2998.045986]]
    },
    hcl37:{
      source:"hclIR", rows:[["P",2,2841.588218],["P",1,2863.023094],["R",0,2904.110379],["R",1,2923.731539],["R",2,2942.721325],["R",5,2995.782022]]
    }
  }
};

function referenceRows(infrared, gasKeys, hotBand) {
  const rows = gasKeys.flatMap(gas => {
    const data = infrared ? referenceData.ir[gas] : referenceData.rot[gas];
    if (!data) return [];
    const source = infrared ? data.source : "rot";
    return (infrared ? data.rows : data).map(([branch,J,x])=>({gas,branch,J,x,source}));
  });
  if (infrared && hotBand && gasKeys.includes("co")) {
    for (const [J,x] of [[5,2097.36],[7,2089.36],[8,2085.31]]) {
      rows.push({gas:"co",branch:"P",J,x,source:"plyler",hot:true});
    }
  }
  return rows;
}
