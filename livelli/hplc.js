
"use strict";

{
    const C = Crom;
    const c = C.compound;
    const chemistries = {
        c18: ["C18", "rp", [1, 1, 1]], c8: ["C8", "rp", [0.83, 0.75, 0.61]],
        phenyl: ["Fenile", "rp", [0.81, 1.15, 0.94]],
        biphenyl: ["Bifenile", "rp", [0.78, 1.33, 1.06, 1.20]],
        cyanoRP: ["Ciano · fase inversa", "rp", [0.64, 0.84, 0.71, 0.68]],
        silica: ["Silice", "np", [1, 1, 1]],
        cyano: ["Ciano · fase normale", "np", [0.82, 0.94, 1.12]],
        diol: ["Diolo · fase normale", "np", [0.78, 1.10, 0.93]],
        amino: ["Amminopropile · fase normale", "np", [0.72, 0.94, 1.25]],
        amide: ["Amide", "hilic", [1, 1, 1]],
        diolHilic: ["Diolo · HILIC", "hilic", [0.79, 0.97, 0.91]],
        aminoHilic: ["Amminopropile · HILIC", "hilic", [1.12, 0.99, 1.28]], zwit: ["Zwitterionica", "hilic", [1.12, 0.78, 1.1]],
        anion: ["Scambio anionico · colonna per carbonati", "ion", [1, 1, 1]],
        anionOH: ["Scambio anionico · colonna per idrossido", "ion", [0.88, 1.05, 1.22]],
        cation: ["Scambio cationico · colonna tipo CS12A", "ion", [1, 1, 1]],
        cationC4: ["Scambio cationico · colonna tipo C 4", "ion", [0.94, 1.11, 0.98]],
        chiralPolymer: ["Polisaccaride derivatizzato · fase chirale", "chiral", [1, 1, 1]],
        sec: ["SEC · silice porosa diolica", "sec", [1, 1, 1]],
        secPolymer: ["SEC · polimero poroso reticolato", "sec", [1.2, 1.08, 0.9]]
    };
    const packing = {
        porous: {label: "Particelle totalmente porose", void: 0.66, paths: 1, transfer: 1},
        shell: {label: "Particelle superficiali porose (core-shell)", void: 0.58, paths: 0.86, transfer: 0.61},
        pellicular: {label: "Microparticelle pellicolari classiche", void: 0.47, paths: 1.08, transfer: 0.58}
    };
    const modeNames = {rp: "Fase inversa", np: "Fase normale", hilic: "HILIC", ion: "Scambio ionico", sec: "Esclusione dimensionale", chiral: "Separazione chirale"};
    const defaultColumn = {rp: "c18", np: "silica", hilic: "amide", ion: "anion", sec: "sec", chiral: "chiralPolymer"};
    const solvents = {
        rp: [["acn", "Tampone acquoso + acetonitrile"], ["meoh", "Tampone acquoso + metanolo"], ["water", "Acqua + acetonitrile"]],
        np: [["etoac", "Eptano + acetato di etile"], ["ipa", "Eptano + isopropanolo"]],
        hilic: [["hacn", "Acetonitrile + tampone acquoso"], ["hwater", "Acetonitrile + acqua"]],
        sec: [["secBuffer", "Tampone acquoso SEC"]],
        chiral: [["ipa", "Eptano + isopropanolo"]]
    };
    const ionicEluents = {
        carbonateFixed: {name: "Carbonato di sodio (Na₂CO₃)", family: "Basico", strength: 9, factor: 1.03,
            parts: [["carbonateMm", "Carbonato di sodio", 9, 3, 18, 0.1, 1]]},
        carbonateBuffer: {name: "Tampone carbonato / bicarbonato", family: "Tampone alcalino", strength: 3.2, factor: 1.03,
            parts: [["carbonateMm", "Carbonato di sodio", 2.7, 0.5, 12, 0.1, 1], ["bicarbonateMm", "Bicarbonato di sodio", 1, 0.2, 8, 0.1, 0.5]]},
        hydroxideK: {name: "Idrossido di potassio (KOH)", family: "Base forte", strength: 15, factor: 1.02,
            parts: [["ionicMm", "Idrossido di potassio", 15, 1, 60, 1, 1]]},
        msa: {name: "Acido metansolfonico (MSA)", family: "Acido forte", strength: 20, factor: 1.03,
            parts: [["ionicMm", "Acido metansolfonico", 20, 2, 40, 0.5, 1]]},
        sulfuric: {name: "Acido solforico (H₂SO₄)", family: "Eluente acido", strength: 22, factor: 1.04,
            parts: [["ionicMm", "Acido solforico", 11, 1, 20, 0.5, 2]]},
        nitricDpa: {name: "Acido nitrico + acido dipicolinico", family: "Miscela acida con complessante", strength: 1.9, factor: 1.10,
            parts: [["ionicMm", "Acido nitrico", 1.7, 0.5, 4, 0.1, 1], ["dpaMm", "Acido dipicolinico", 0.4, 0.1, 2, 0.1, 0.5]]}
    };
    const ionColumns = {
        anion: {charge: -1, eluents: ["carbonateFixed", "carbonateBuffer"]},
        anionOH: {charge: -1, eluents: ["hydroxideK"]},
        cation: {charge: 1, eluents: ["msa", "sulfuric"]},
        cationC4: {charge: 1, eluents: ["nitricDpa"]}
    };
    const getSolvents = s => s.mode === "ion" ? (ionColumns[s.column]?.eluents ?? []).map(key => [key, ionicEluents[key].name])
        : solvents[s.mode];

    C.hplcIonColumnCharge = column => ionColumns[column]?.charge;

    C.ionEluent = function (s) {
        const spec = s.mode === "ion" && ionicEluents[s.solvent];
        if (!spec || !ionColumns[s.column]?.eluents.includes(s.solvent)) return null;
        return {...spec, charge: ionColumns[s.column].charge, composition: spec.parts.map(([key, name, initial, , , , weight]) =>
            ({name, value: s[key] ?? initial, weight}))};
    };
    const resetEluent = s => {
        if (s.mode !== "ion") return;
        const eluent = C.ionEluent(s);
        if (!eluent) return;
        eluent.parts.forEach(([key, , initial]) => { s[key] = initial; });
        s.gradient = "iso";
    };

    const compositions = {rp: [20, 42, 75], np: [12, 35, 70], hilic: [12, 22, 38], ion: [18, 38, 70], sec: [0, 0, 0], chiral: [10, 25, 50]};
    const bases = {
        mode: "rp", column: "c18", solvent: "acn", pump: "binary", gradient: "iso",
        start: 20, middle: 42, finish: 75, hold: 0.6, knot: 4, stop: 7, flush: 0.5, equil: 2,
        third: 0, fourth: 0, flow: 1, ph: 3, length: 150, diameter: 4.6, grain: 5, temp: 30,
        detector: "dad", wavelength: 254, excitation: 280, emission: 340, detectorTemp: 35,
        injectionMode: "autosampler", injection: 10, loop: 20, sampleSolvent: "matched", limit: 280
    };
    const samples = {
        meds: {
            name: "Analgesico modello", note: "Paracetamolo, caffeina e acido acetilsalicilico. Cerca la coppia critica e quantifica la caffeina.",
            compounds: [c("Paracetamolo", 1.2, {k: 2.45, uv: 245, strength: 0.94, ions: [152, 110]}),
                c("Caffeina", 1, {k: 2.57, uv: 273, strength: 1.05, ions: [195, 138]}),
                c("Acido acetilsalicilico", 1.3, {k: 5.2, uv: 235, strength: 0.8, pka: 3.5, ions: [179, 137]})],
            settings: bases, expected: ["dad", "ms"]
        },
        ferro: {
            name: "Ferrocene e acetilferrocene", note: "Prova il passaggio da silice a fase inversa e confronta l’ordine di eluzione.",
            compounds: [c("Ferrocene", 1.1, {k: 2.2, rp: 5.1, uv: 272, strength: 0.76, ions: [186]}),
                c("Acetilferrocene", 1, {k: 5.2, rp: 3.15, uv: 272, strength: 0.9, ions: [228, 185]})],
            settings: {...bases, mode: "np", column: "silica", solvent: "etoac", start: 12, middle: 35, finish: 70},
            expected: ["dad"]
        },
        sugar: {
            name: "Zuccheri di una bevanda", note: "Glucosio, fruttosio e saccarosio. Verifica gli effetti del rivelatore e del modo di eluizione.",
            compounds: [c("Fruttosio", 1.2, {k: 3.1, uv: 0, strength: 0, ions: [179]}),
                c("Glucosio", 1.4, {k: 3.65, uv: 0, strength: 0, ions: [179]}),
                c("Saccarosio", 1.2, {k: 5.8, uv: 0, strength: 0, ions: [341]})],
            settings: {...bases, mode: "hilic", column: "amide", solvent: "hacn", start: 12, middle: 22,
                finish: 38, detector: "ri", ph: 5},
            expected: ["ri", "elsd", "ms"]
        },
        ions: {
            name: "Anioni in acqua", note: "Cloruro, nitrato e solfato. Imposta lo scambio anionico con rivelazione conduttimetrica.",
            compounds: [c("Cloruro", 1, {k: 1.4, uv: 0, strength: 0, cond: 0.85, ionicCharge: -1, ions: [35, 37]}),
                c("Nitrato", 0.8, {k: 3.65, uv: 210, strength: 0.46, cond: 0.86, ionicCharge: -1, ions: [62]}),
                c("Solfato", 1.2, {k: 6.1, uv: 0, strength: 0, cond: 1.08, ionicCharge: -2, ions: [97]})],
            settings: {...bases, mode: "ion", column: "anion", solvent: "carbonateBuffer",
                carbonateMm: 2.7, bicarbonateMm: 1, detector: "cond"},
            expected: ["cond"]
        },
        protein: {
            name: "Standard proteici", note: "Albumina, ovalbumina e lisozima. In SEC osserva la relazione tra dimensione e ordine di uscita.",
            compounds: [c("Albumina", 1.15, {k: 0.15, uv: 280, strength: 1}),
                c("Ovalbumina", 1, {k: 0.34, uv: 280, strength: 0.95}),
                c("Lisozima", 1.2, {k: 0.65, uv: 280, strength: 1.05})],
            settings: {...bases, mode: "sec", column: "sec", solvent: "secBuffer",
                start: 0, middle: 0, finish: 0, length: 250, wavelength: 280, ph: 7},
            expected: ["dad"]
        },
        aromatic: {
            name: "Aromatici fluorescenti", note: "Naftalene, fluorene e antracene. Confronta il DAD con la fluorescenza.",
            compounds: [c("Naftalene", 0.8, {k: 2.3, uv: 220, strength: 1, fl: [275, 330]}),
                c("Fluorene", 0.9, {k: 3.55, uv: 260, strength: 0.9, fl: [265, 315]}),
                c("Antracene", 0.62, {k: 5.7, uv: 253, strength: 1.2, fl: [250, 400]})],
            settings: {...bases, start: 32, detector: "fld", excitation: 265, emission: 340},
            expected: ["fld", "dad"]
        },
        epa300: {
            name: "Anioni nell’acqua · EPA 300.1 (tre analiti)",
            note: "Confronta i tempi di cloruro, nitrato e solfato con la tabella sperimentale. Il caso virtuale comprende tre degli otto picchi del riferimento.",
            compounds: [c("Cloruro", 1.05, {k: 2.604, uv: 0, strength: 0, cond: 0.85, ionicCharge: -1, ions: [35, 37]}),
                c("Nitrato", 0.92, {k: 6.593, uv: 210, strength: 0.46, cond: 0.86, ionicCharge: -1, ions: [62]}),
                c("Solfato", 1.2, {k: 9.410, uv: 0, strength: 0, cond: 1.08, ionicCharge: -2, ions: [97]})],
            settings: {...bases, mode: "ion", column: "anion", solvent: "carbonateFixed", carbonateMm: 9,
                length: 250, diameter: 2, grain: 9, flow: 0.4, injectionMode: "manual", loop: 10, detector: "cond"},
            expected: ["cond"]
        },
        medsReference: {
            name: "Paracetamolo, caffeina e aspirina · metodo C18/UV",
            note: "Metodo isocratico con poco acetonitrile. Confronta il modello con le condizioni pubblicate e valuta la coppia critica.",
            compounds: [c("Paracetamolo", 1.2, {k: 4.9, uv: 245, strength: 0.94, ions: [152, 110]}),
                c("Caffeina", 1, {k: 7.8, uv: 273, strength: 1.05, ions: [195, 138]}),
                c("Acido acetilsalicilico", 1.3, {k: 55, uv: 235, strength: 0.8, pka: 3.5, ionRetention: 0.13, ions: [179, 137]})],
            settings: {...bases, diameter: 2.1, length: 100, grain: 5, flow: 1.5, ph: 4.65, start: 5.5,
                injection: 10, wavelength: 254, limit: 420},
            expected: ["dad"]
        }
    };
    samples.parabens = {
        name: "Quattro parabeni nelle creme · C18 / UV",
        note: "Serie omologa di conservanti. Confronta la lunghezza della catena alchilica e l’effetto dell’acetonitrile sulla ritenzione.",
        compounds: [["Metilparabene", 2.3], ["Etilparabene", 3.8], ["Propilparabene", 6.4], ["Butilparabene", 10.1]]
            .map(([name, k]) => c(name, 1, {k, uv: 254, strength: 0.91})),
        settings: {...bases, length: 100, diameter: 4.6, grain: 5, flow: 1, wavelength: 254, start: 40},
        expected: ["dad"]
    };
    samples.coffee = {
        name: "Caffeina nelle bevande · curva di taratura",
        note: "Quantifica la caffeina del campione diluito dieci volte. Usa la retta virtuale e riporta il risultato nella bevanda.",
        compounds: [c("Componente di matrice A", 0.7, {k: 0.9, uv: 247, strength: 0.38}),
            c("Caffeina", 1, {k: 3.8, uv: 274, strength: 1.0}),
            c("Componente di matrice B", 0.55, {k: 6.2, uv: 263, strength: 0.48})],
        settings: {...bases, solvent: "meoh", start: 20, wavelength: 274},
        expected: ["dad"]
    };
    samples.enantiomers = {
        name: "Racemo di 1-feniletanolo · fase chirale",
        note: "Confronta i due enantiomeri. In un sistema achirale hanno la stessa ritenzione nel modello.",
        compounds: [c("(R)-1-Feniletanolo", 1, {k: 1.7, chiral: 1, uv: 258, strength: 0.8}),
            c("(S)-1-Feniletanolo", 1, {k: 1.7, chiral: 1.38, uv: 258, strength: 0.8})],
        settings: {...bases, mode: "chiral", column: "chiralPolymer", solvent: "ipa", start: 10,
            flow: 0.8, length: 150, wavelength: 258},
        expected: ["dad"]
    };
    samples.cations = {
        name: "Cationi in acqua · CS12A con eluente acido",
        note: "Confronta litio, sodio, ammonio e potassio in scambio cationico. Variando la concentrazione dell’acido cambia la ritenzione.",
        compounds: [c("Litio", 0.70, {k: 1.9, uv: 0, strength: 0, cond: 0.75, ionicCharge: 1}),
            c("Sodio", 1.0, {k: 2.45, uv: 0, strength: 0, cond: 0.85, ionicCharge: 1}),
            c("Ammonio", 0.85, {k: 3.0, uv: 0, strength: 0, cond: 0.89, ionicCharge: 1}),
            c("Potassio", 0.9, {k: 4.1, uv: 0, strength: 0, cond: 0.94, ionicCharge: 1})],
        settings: {...bases, mode: "ion", column: "cation", solvent: "msa", ionicMm: 20,
            diameter: 2, length: 250, grain: 8, flow: 0.25, injectionMode: "manual", loop: 10, detector: "cond"},
        expected: ["cond"]
    };
    samples.anionsOH = {
        ...samples.ions,
        name: "Anioni in acqua · colonna per KOH",
        note: "Variante isocratica didattica. Confronta il KOH con il metodo al carbonato; le due configurazioni usano colonne differenti.",
        settings: {...samples.ions.settings, column: "anionOH", solvent: "hydroxideK", ionicMm: 15,
            diameter: 4, length: 250, grain: 9, flow: 1}
    };
    const gradient = s => s.gradient !== "iso" && bActive(s);
    const bActive = s => s.mode !== "sec" && s.mode !== "ion";
    const additionalSolvents = s => s.pump === "quat" && s.mode === "rp";
    C.hplcInjectionVolume = s => s.injectionMode === "manual" ? s.loop : s.injection;
    const range = C.range;
    const choice = C.choice;

    C.levels.hplc = {
        label: "HPLC", context: "Livello 4 · Metodo e quantificazione", title: "Sviluppa il tuo metodo HPLC",
        mission: "Scegli fasi e rivelatore, separa i picchi e rispetta il limite di pressione dello strumento.",
        apparatus: "Cromatografo liquido in sezione", graphic: "Cromatogramma HPLC",
        samples,
        parts: [["Solventi", 0.12, 0.81, "Solventi"], ["Pompa", 0.30, 0.81, "Pompa"],
            ["Iniettore", 0.46, 0.81, "Iniettore"], ["Colonna", 0.65, 0.81, "Colonna"], ["Rivelatore", 0.86, 0.81, "Rivelatore"]],
        groups: [
            C.group("Solventi", [
                choice("solvent", "Canali A e B", getSolvents, false, s => s.mode !== "ion"),
                choice("solvent", "Eluente per la colonna ionica", getSolvents, false, s => s.mode === "ion"),
                range("ph", "pH della componente acquosa", 2, 10, 0.05, "", true, s => ["rp", "hilic"].includes(s.mode) && s.solvent !== "water"),
                ...Object.entries(ionicEluents).flatMap(([solvent, spec]) =>
                    spec.parts.map(([key, name, initial, min, max, step]) =>
                        ({...range(key, name, min, max, step, "mmol/L", false, s => s.mode === "ion" && s.solvent === solvent), default: initial})))
            ]),
            C.group("Pompa", [
                choice("pump", "Miscelazione", [["binary", "Binaria · alta pressione"], ["quat", "Quaternaria · bassa pressione"]], true),
                range("third", "Canale C · secondo modificatore organico", 0, 20, 2, "%", true, additionalSolvents),
                range("fourth", "Canale D · tampone più concentrato", 0, 20, 2, "%", true, additionalSolvents),
                choice("gradient", "Eluizione", [["iso", "Isocratica"], ["linear", "Gradiente a due rampe"], ["step", "Gradiente a gradini"]], false, bActive),
                range("start", "Canale B iniziale", 0, 95, 0.5, "%", false, bActive),
                range("middle", "Canale B intermedio", 0, 95, 1, "%", true, gradient),
                range("finish", "Canale B finale", 0, 95, 1, "%", false, gradient),
                range("hold", "Permanenza iniziale", 0, 2, 0.2, "min", true, gradient),
                range("knot", "Punto intermedio", 2, 7, 0.2, "min", true, gradient),
                range("stop", "Fine del gradiente", 5, 12, 0.2, "min", true, gradient),
                range("flush", "Permanenza finale", 0, 3, 0.1, "min", true, gradient),
                range("equil", "Riequilibrio", 0, 5, 0.2, "min", true, gradient),
                range("flow", "Portata", 0.2, 2, 0.05, "mL/min"),
                range("limit", "Limite della pompa", 120, 420, 10, "bar", true)
            ]),
            C.group("Iniettore", [
                choice("injectionMode", "Tipo di iniettore", [["autosampler", "Autocampionatore"], ["manual", "Valvola manuale a sei vie · loop"]]),
                choice("loop", "Volume del loop (riempimento completo)", [[5, "5 µL"], [10, "10 µL"], [20, "20 µL"], [50, "50 µL"], [100, "100 µL"]], false,
                    s => s.injectionMode === "manual"),
                range("injection", "Volume iniettato", 1, 70, 1, "µL", true, s => s.injectionMode !== "manual"),
                choice("sampleSolvent", "Solvente del campione", [["matched", "Compatibile con la miscela iniziale"], ["strong", "Più forte della miscela iniziale"]], true)
            ]),
            C.group("Colonna", [
                choice("mode", "Meccanismo", Object.entries(modeNames)),
                choice("column", "Fase stazionaria", s => Object.entries(chemistries).filter(([key, p]) => p[1] === s.mode &&
                    (s.mode !== "ion" || ionColumns[key].charge === ionColumns[s.column].charge)).map(([k, p]) => [k, p[0]])),
                {...choice("packing", "Struttura dell’impaccamento", s => Object.entries(packing)
                    .filter(([key]) => s.mode !== "sec" || key === "porous").map(([key, spec]) => [key, spec.label])), default: "porous"},
                range("length", "Lunghezza", 50, 300, 10, "mm", true),
                range("diameter", "Diametro interno", 2, 4.6, 0.1, "mm", true),
                choice("grain", "Particelle", s => ({
                    porous: [10, 9, 8, 5, 3, 2.7, 1.7], shell: [5, 3, 2.7], pellicular: [40, 25, 10]
                })[s.packing ?? "porous"].map(d => [d, String(d).replace(".", ",") + " µm"]), true),
                range("temp", "Temperatura", 20, 60, 1, "°C", true)
            ]),
            C.group("Rivelatore", [
                choice("detector", "Rivelatore", [["dad", "UV-Vis / DAD"], ["fld", "Fluorescenza"], ["ri", "Indice di rifrazione"],
                    ["cond", "Conducibilità"], ["elsd","ELSD"], ["ms", "MS"]]),
                range("wavelength", "Lunghezza d’onda", 205, 380, 1, "nm", true, s => s.detector === "dad"),
                range("excitation", "Eccitazione", 220, 380, 5, "nm", true, s => s.detector === "fld"),
                range("emission", "Emissione", 270, 550, 5, "nm", true, s => s.detector === "fld"),
                range("detectorTemp", "Temperatura del rivelatore", 25, 55, 1, "°C", true, s => ["ri", "cond", "elsd"].includes(s.detector))
            ])
        ],
        update(s, key) {
            if (key === "solvent") resetEluent(s);
            if (key === "column" && s.mode === "ion" && !C.ionEluent(s)) {
                s.solvent = getSolvents(s)[0][0];
                resetEluent(s);
            }
            if (key === "packing") s.grain = {porous: 5, shell: 2.7, pellicular: 25}[s.packing];
            if (key !== "mode") return;
            s.column = defaultColumn[s.mode];
            s.solvent = getSolvents(s)[0][0];
            resetEluent(s);
            [s.start, s.middle, s.finish] = compositions[s.mode];
            if (s.mode === "sec") {
                s.gradient = "iso";
                if (s.packing && s.packing !== "porous") s.grain = 5;
                s.packing = "porous";
            }
        },
        simulate(s, sample) {
            const base = {kind: "hplc", end: 1, settings: s, sample, peaks: [], series: []};
            const ion = C.ionEluent(s);
            if (s.mode === "ion" && !ion) return {...base, error: "Seleziona un eluente compatibile con la colonna ionica."};
            if (gradient(s) && (s.hold >= s.knot || s.knot >= s.stop)) {
                return {...base, error: "Ordina i tempi del programma: fine della sosta, punto intermedio, fine gradiente."};
            }
            if (s.detector === "ri" && gradient(s)) {
                return {...base, error: "Il gradiente altera la linea di base del rivelatore a indice di rifrazione. Imposta un’isocratica o cambia rivelatore."};
            }
            const organic = bActive(s) ? s.start : 0;
            const programmedAt = time => {
                if (!gradient(s)) return organic;
                if (time >= s.stop + s.flush) return organic;
                if (s.gradient === "step") return time < s.knot ? s.start : time < s.stop ? s.middle : s.finish;
                return C.program([[0, s.start], [s.hold, s.start], [s.knot, s.middle], [s.stop, s.finish]], time);
            };
            const totalB = Math.max(s.start, gradient(s) ? s.middle : 0, gradient(s) ? s.finish : 0);
            const third = additionalSolvents(s) ? s.third : 0;
            const fourth = additionalSolvents(s) ? s.fourth : 0;
            if (totalB + third + fourth > 100) {
                return {...base, error: "La somma delle percentuali dei canali B, C e D supera il 100% in un punto del metodo."};
            }
            const dwell = (s.pump === "binary" ? 0.28 : 0.78) / s.flow;
            const deliveredAt = time => programmedAt(Math.max(0, time - dwell));
            const programTimes = gradient(s)
                ? [dwell, dwell + s.hold, dwell + s.knot, dwell + s.stop, dwell + s.stop + s.flush] : [];
            const programEnd = programTimes.at(-1) || 0;
            const injectionVolume = C.hplcInjectionVolume(s);
            const support = packing[s.packing ?? "porous"];
            const section = Math.PI * (s.diameter / 2) ** 2 * support.void;
            const u = s.flow * 1000 / (60 * section);
            const holdUp = s.length / u / 60;
            const solventFactor = {acn: 1, meoh: 1.34, water: 1, etoac: 0.66, ipa: 1.12,
                hacn: 0.75, hwater: 0.68, secBuffer: 1.1}[s.solvent] ?? ion?.factor;
            const ratio = s.grain / 5;
            const efficiency = {
                a: 10 * ratio * support.paths, b: 4.5 / solventFactor, c: 1.35 * ratio ** 2 * solventFactor * support.transfer,
                u, max: Math.max(7, u * 1.12), uUnit: "mm/s", hUnit: "µm", length: s.length * 1000,
                mode: "Van Deemter", valid: !gradient(s)
            };
            const theoretical = efficiency.a + efficiency.b / u + efficiency.c * u;
            const plates = efficiency.length / theoretical;
            const viscosity = time => solventFactor * Math.exp(-0.027 * (s.temp - 30))
                * (1 + 0.24 * Math.sin((deliveredAt(time) + third) / 100 * Math.PI) + fourth / 600);
            const pressure = time => 82 * (s.length / 150) * (u / 1.52) * (5 / s.grain) ** 2 * viscosity(time);
            const maxPressure = Math.max(...Array.from({length: 100}, (_, i) => pressure(i * programEnd / 99)));
            const series = [
                {label: "Pressione · bar", color: "#995027", value: pressure, max: Math.max(s.limit, maxPressure) * 1.08},
                ...(ion ? ion.composition.map((part, i) => ({
                    label: part.name + " · mmol/L", color: i ? "#5353a0" : "#17745e", value: () => part.value,
                    max: Math.max(...ion.composition.map(item => item.value)) * 1.25
                })) : [{label: "Canale B all’ingresso della colonna · %", color: "#17745e", value: deliveredAt, max: 100}])
            ];
            if (gradient(s)) series.push({label: "Canale B al miscelatore · %", color: "#5353a0", value: programmedAt, max: 100});
            const extra = additionalSolvents(s) ? {third, fourth, solvent: s.solvent === "meoh" ? "acetonitrile" : "metanolo"} : null;
            const common = {...base, pressure, maxPressure, series, holdUp, deliveredAt, dwell, efficiency, extra,
                injectionVolume, equilibrationEnd: gradient(s) ? programEnd + s.equil : 0};
            if (maxPressure > s.limit) {
                return {...common, error: "Pressione prevista " + C.n(maxPressure, 0) + " bar. Il metodo supera il limite impostato di " + s.limit + " bar."};
            }
            const ionicStrength = ion?.composition.reduce((sum, part) => sum + part.value * part.weight, 0);
            const expectedMode = sample.settings.mode;
            const scale = chemistries[s.column][2];
            const responseAt = compound => {
                if (s.detector === "dad") return compound.strength * C.gauss(s.wavelength, compound.uv, 24);
                if (s.detector === "fld") return compound.fl ? C.gauss(s.excitation, compound.fl[0], 24) * C.gauss(s.emission, compound.fl[1], 48) : 0;
                if (s.detector === "cond") return (compound.cond || 0) * (1 + 0.016 * (s.detectorTemp - 35));
                if (s.detector === "ri") return Math.max(0.35, 0.72 - Math.abs(s.detectorTemp - 35) * 0.013);
                if (s.detector === "elsd") return Math.max(0.2, 0.92 - Math.abs(s.detectorTemp - 43) * 0.03);
                return compound.ions ? 0.88 : 0.22;
            };
            const peaks = sample.compounds.map((compound, i) => {
                const kAt = (time, position = 0) => {
                    let k = s.mode === "rp" && compound.rp ? compound.rp : compound.k;
                    if (ion) {
                        if (Math.sign(compound.ionicCharge ?? 0) !== ion.charge) return 0.055;
                        const exponent = s.solvent === "carbonateFixed" ? 0.814 : 0.80 + 0.08 * (Math.abs(compound.ionicCharge) - 1);
                        return k * (scale[i] ?? scale.at(-1)) * (ion.strength / ionicStrength) ** exponent
                            * Math.exp(-0.014 * (s.temp - 30));
                    }
                    if (s.mode === "sec") return expectedMode === "sec" ? k * (scale[i] ?? scale.at(-1)) : 0.68 + 0.018 * (compound.chiral ? 0 : i);
                    if (s.mode !== expectedMode && !(s.mode === "rp" && sample === samples.ferro)) k = 0.24 + (compound.chiral ? 0 : i) * 0.024;
                    if (compound.chiral) k *= s.mode === "chiral" ? compound.chiral : 1;
                    if (compound.pka && s.mode === "rp") {
                        const neutral = 1 / (1 + 10 ** (s.ph - compound.pka));
                        const ionicRetention = compound.ionRetention ?? 0.26;
                        k *= neutral + (1 - neutral) * ionicRetention;
                    }
                    const affinityIndex = compound.chiral ? 0 : i;
                    const modifier = {acn: 0, meoh: [-4, 3, -1][affinityIndex], water: 0, etoac: 0, ipa: 6,
                        hacn: 0, hwater: -3}[s.solvent] || 0;
                    const ref = compositions[s.mode][0];
                    const pct = deliveredAt(time - position * holdUp) + modifier + third * (s.solvent === "meoh" ? 1.15 : ([0.83, 1.2, 0.98][affinityIndex] ?? 1));
                    return k * (scale[affinityIndex] ?? scale.at(-1)) * Math.exp(-0.037 * (pct - ref) - 0.014 * (s.temp - 30));
                };
                const time = gradient(s) ? C.migrate(holdUp, kAt, [...programTimes, programEnd + holdUp]) : holdUp * (1 + kAt(0));
                const volume = injectionVolume / 1000 / s.flow;
                const injectionSigma = Math.hypot(0.008, volume * (s.sampleSolvent === "strong" ? 0.78 : 0.33));
                const response = responseAt(compound) * injectionVolume / 10;
                const fronting = Math.max(0, volume - 0.027) * (s.sampleSolvent === "strong" ? 14 : 4.5);
                const tailing = s.sampleSolvent === "strong" ? Math.min(1.6, volume * 18) : 0;
                return C.peak(compound, i, time, plates, response < 0.021 ? 0 : response, injectionSigma, 1, {fronting, tailing});
            });
            const run = C.finishInstrument({...common, peaks});
            run.finish = C.compatibility(run);
            return run;
        },
        task(run, ui, sample) {
            if (!run?.detected) {
                ui.say(ui.root, "Completa un’analisi per valutare la risoluzione e la risposta del rivelatore.");
                return;
            }
            const passed = run.detected.length === sample.compounds.length && run.critical >= 1.5 && sample.expected.includes(run.settings.detector);
            if (!passed) {
                ui.say(ui.root, "Obiettivo · tutti i picchi distinguibili con Rs minimo ≥ 1,5, rivelatore adatto e pressione entro il limite.");
                ui.button(ui.root, "Valuta il metodo", () => ui.feedback("La corsa non raggiunge ancora tutti gli obiettivi. Controlla coppia critica, rivelatore e fase stazionaria."));
                return;
            }
            if (sample === samples.coffee && run.settings.detector === "dad") {
                const peak = run.detected.find(p => p.name === "Caffeina");
                const dilution = 10;
                const sensitivity = peak.strength * C.gauss(run.settings.wavelength, peak.uv, 24) * run.injectionVolume / 120;
                ui.say(ui.root, "Retta del simulatore A = " + C.n(sensitivity, 5) + " × c. Usa l’area in tabella, poi moltiplica c per " + dilution + ".");
                const form = ui.form(ui.root, [["c", "Caffeina nella bevanda (mg/L)"]], "Verifica");
                form.addEventListener("submit", event => {
                    event.preventDefault();
                    const given = form.querySelector("input").valueAsNumber;
                    ui.feedback(Math.abs(given - 120) <= 2 ? "Missione completata. Hai corretto il risultato per la diluizione."
                        : "Dividi l’area per la pendenza, poi applica il fattore di diluizione.");
                });
                return;
            }
            if (sample !== samples.meds || run.settings.detector !== "dad") {
                ui.button(ui.root, "Valuta il metodo", () => ui.feedback("Missione completata. Hai ottenuto la separazione richiesta entro il limite di pressione."));
                return;
            }
            const caffeine = run.detected.find(p => p.name === "Caffeina");
            const calibration = caffeine.strength * C.gauss(run.settings.wavelength, caffeine.uv, 24) * run.injectionVolume / 200;
            ui.say(ui.root, "Metodo idoneo. La calibrazione del modello è A = " + C.n(calibration, 5)
                + " × c. Usa l’area della caffeina in tabella per ricavare c in mg/L.");
            const form = ui.form(ui.root, [["c", "Caffeina (mg/L)"]], "Verifica");
            form.addEventListener("submit", event => {
                event.preventDefault();
                ui.feedback(Math.abs(form.querySelector("input").valueAsNumber - 20) <= 0.65
                    ? "Missione completata. La concentrazione dell’incognito è 20 mg/L."
                    : "Ricava c dividendo l’area del picco della caffeina per la pendenza della retta.");
            });
        }
    };
}
