
"use strict";

{
    const C = Crom;
    const c = C.compound;
    const phases = {
        nonpolar: ["Polisilossano poco polare · 5% fenile", "glc", ["wcot", "packed", "micro"]],
        dimethyl: ["Dimetilpolisilossano · apolare", "glc", ["wcot", "packed", "micro"]],
        polar: ["Film polare · PEG", "glc", ["wcot", "packed", "micro"]],
        sieve: ["Setaccio molecolare", "gsc", ["plot", "packed", "micro"]],
        porous: ["Polimero poroso", "gsc", ["plot", "packed", "micro"]],
        porapak: ["Porapak Q · polimero poroso impaccato", "gsc", ["packed", "micro"]],
        alumina: ["Allumina", "gsc", ["plot", "packed", "micro"]]
    };
    const dimensions = {wcot: [30, 0.25], plot: [25, 0.53], packed: [3, 2], micro: [2, 0.8]};
    const bases = {
        technique: "glc", column: "wcot", phase: "nonpolar", length: 30, diameter: 0.25, film: 0.25,
        gas: "he", control: "flow", velocity: 32, inlet: "split", inletTemp: 230, injection: 1,
        split: 20, purge: 0.7, detector: "fid", detectorTemp: 260, aux: 30,
        oven: "ramp", temp: 65, hold: 0.6, ramp: 12, middle: 145, hold2: 0.2, ramp2: 15, final: 190, holdFinal: 0,
        inletFinal: 260, inletRamp: 120
    };
    const samples = {
        citrus: {
            name: "Essenza agrumata", note: "α-Pinene, limonene e linalolo. Ottimizza il metodo per separare i tre picchi.",
            compounds: [c("α-Pinene", 0.8, {k: 9, f: 1, polarity: 0.1, ions: [93, 91, 77]}),
                c("Limonene", 1.65, {k: 16, f: 1, polarity: 0.2, ions: [68, 93, 136]}),
                c("Linalolo", 0.72, {k: 18, f: 0.82, polarity: 0.85, ions: [71, 93, 121]})],
            settings: bases, expected: ["fid", "ms"]
        },
        gas: {
            name: "Gas permanenti e metano", note: "Azoto, ossigeno e metano. Confronta TCD e FID nelle stesse condizioni.",
            compounds: [c("Ossigeno", 1, {k: 1.25, f: 0, polarity: 0.18, ions: [32]}),
                c("Azoto", 1.5, {k: 2.3, f: 0, polarity: 0.35, ions: [28]}),
                c("Metano", 0.85, {k: 3.5, f: 1, polarity: 0.6, ions: [16, 15]})],
            settings: {...bases, technique: "gsc", column: "plot", phase: "sieve", length: 25,
                diameter: 0.53, inlet: "valve", detector: "tcd", oven: "iso", temp: 40},
            expected: ["tcd", "ms"]
        },
        light: {
            name: "Idrocarburi leggeri", note: "Propano, isobutano e n-butano. Confronta le fasi porose.",
            compounds: [c("Propano", 1, {k: 4, f: 0.88, polarity: 0.16, ions: [29, 44]}),
                c("Isobutano", 0.8, {k: 6.1, f: 1, polarity: 0.47, ions: [43, 58]}),
                c("n-Butano", 1.2, {k: 6.6, f: 1, polarity: 0.69, ions: [43, 41, 58]})],
            settings: {...bases, technique: "gsc", column: "micro", phase: "alumina",
                length: 2, diameter: 0.8, inlet: "valve", oven: "iso", temp: 40},
            expected: ["fid", "tcd", "ms"]
        },
        solvent: {
            name: "Miscela di solventi", note: "Acetone, etanolo ed etil acetato. Confronta una fase polare e una poco polare.",
            compounds: [c("Acetone", 1.1, {k: 2.8, f: 0.68, polarity: 0.48, ions: [43, 58]}),
                c("Etanolo", 1.3, {k: 3.4, f: 0.62, polarity: 0.96, ions: [31, 45, 46]}),
                c("Etil acetato", 0.8, {k: 4.8, f: 0.76, polarity: 0.42, ions: [43, 61, 88]})],
            settings: {...bases, phase: "polar", inlet: "headspace", oven: "iso", temp: 55},
            expected: ["fid", "ms"]
        },
        halo: {
            name: "Tracce di alogenati", note: "Cloroformio e tricloroetilene con un interferente organico. Cerca la risposta selettiva.",
            compounds: [c("Cloroformio", 0.25, {k: 4.6, f: 0.2, ec: 1.2, polarity: 0.3, ions: [83, 85, 47]}),
                c("Tricloroetilene", 0.20, {k: 7.3, f: 0.28, ec: 1.5, polarity: 0.34, ions: [130, 132, 95]}),
                c("Eptano", 1.1, {k: 6, f: 1, polarity: 0.02, ions: [43, 57, 71]})],
            settings: {...bases, detector: "ecd", inlet: "splitless", oven: "iso", temp: 57},
            targetsByDetector: {ecd: 2},
            expected: ["ecd", "ms"]
        },
        methanol: {
            name: "Metanolo ed etanolo · GC-FID su PEG",
            note: "Confronta le aree di metanolo ed etanolo. L'etanolo è il riferimento già presente nella matrice; la quantificazione richiede una taratura sperimentale.",
            compounds: [c("Metanolo", 0.045, {k: 1.8, f: 0.38, polarity: 0.79, ions: [31, 32]}),
                c("Etanolo", 1.1, {k: 3.2, f: 0.62, polarity: 0.96, ions: [31, 45, 46]}),
                c("1-Propanolo", 0.18, {k: 5.3, f: 0.80, polarity: 0.79, ions: [31, 42, 60]})],
            settings: {...bases, phase: "polar", diameter: 0.53, film: 2, gas: "n2", velocity: 20,
                inletTemp: 230, detectorTemp: 260, temp: 60, hold: 12, middle: 200, ramp: 10,
                hold2: 0, final: 200, holdFinal: 10},
            expected: ["fid"]
        },
        fragrance: {
            name: "Terpeni di fragranza · GC-MS su 5% fenile",
            note: "Sottoinsieme di tre composti di una miscela di allergeni. Confronta la fase poco polare con il PEG, osservando l'ordine di eluizione.",
            compounds: [c("α-Pinene", 0.8, {k: 17, f: 1, polarity: 0.1, ions: [93, 91, 77]}),
                c("Limonene", 1.0, {k: 28, f: 1, polarity: 0.2, ions: [68, 93, 136]}),
                c("Linalolo", 0.72, {k: 41, f: 0.82, polarity: 0.85, ions: [71, 93, 121]})],
            settings: {...bases, detector: "ms", length: 20, diameter: 0.18, film: 0.18, velocity: 65,
                split: 10, temp: 50, hold: 0.5, middle: 200, ramp: 7, hold2: 0, final: 240, ramp2: 25, holdFinal: 10},
            expected: ["ms"]
        }
    };
    samples.fragranceWax = {
        ...samples.fragrance,
        name: "Terpeni di fragranza · GC-MS su PEG",
        note: "Stessa miscela e stesso forno del caso su 5% fenile. Cambia la fase stazionaria e confronta i tempi dei tre terpeni.",
        settings: {...samples.fragrance.settings, phase: "polar"}
    };
    samples.alcohols = {
        name: "Quattro alcoli · Porapak Q e fattori di risposta",
        note: "Confronta le percentuali delle aree con quelle corrette usando fattori di risposta relativi all’etanolo.",
        compounds: [c("Metanolo", 1, {k: 16, f: 0.38, tcd: 0.47, polarity: 0.79}),
            c("Etanolo", 2, {k: 35, f: 0.62, tcd: 0.64, polarity: 0.96}),
            c("2-Propanolo", 3, {k: 65, f: 0.79, tcd: 0.78, polarity: 0.73}),
            c("2-Metil-1-propanolo", 3, {k: 110, f: 0.93, tcd: 0.91, polarity: 0.70})],
        settings: {...bases, technique: "gsc", column: "packed", phase: "porapak", length: 2, diameter: 2,
            velocity: 13, inlet: "oncolumn", injection: 1.5, inletTemp: 220, detector: "tcd", detectorTemp: 220,
            oven: "iso", temp: 180},
        expected: ["tcd", "fid"]
    };
    const limits = {sieve: 280, porous: 240, porapak: 240, alumina: 220, polar: 245, nonpolar: 300, dimethyl: 300};
    const split = s => s.inlet === "split" || s.inlet === "ptv";
    const heated = s => ["split", "splitless", "ptv", "headspace"].includes(s.inlet);
    const ramp = s => s.oven === "ramp";
    const stages = [
        {mode: "rampMode", rate: "ramp", target: "middle", duration: "duration1", max: 40},
        {mode: "rampMode2", rate: "ramp2", target: "final", duration: "duration2", max: 45}
    ];
    const modes = [["targetRate", "Temperatura e velocità"], ["rateTime", "Velocità e tempo"],
        ["targetTime", "Temperatura e tempo"]];
    const isMode = (s, stage, mode) => (s[stage.mode] || "targetRate") === mode;
    const number = (key, label, min, max, unit, when = null) =>
        ({...C.range(key, label, min, max, "any", unit, false, when), numeric: true});
    function stageFields(stage, index) {
        const mode = C.choice(stage.mode, "Parametri da impostare", modes, false, ramp);
        mode.default = "targetRate";
        mode.heading = index === 0 ? "Prima rampa" : "Seconda rampa";
        return [
            mode,
            number(stage.target, index === 0 ? "Temperatura intermedia" : "Temperatura finale", 30, 300, "°C",
                s => ramp(s) && !isMode(s, stage, "rateTime")),
            number(stage.rate, "Velocità di salita", 0, stage.max, "°C/min",
                s => ramp(s) && !isMode(s, stage, "targetTime")),
            number(stage.duration, "Tempo di salita", 0, 135, "min",
                s => ramp(s) && !isMode(s, stage, "targetRate"))
        ];
    }

    C.gcOvenProgram = function (s) {
        const points = [[0, s.temp]];
        const limit = limits[s.phase];
        if (!ramp(s)) return {points, stages: [], end: 0,
            error: s.temp > limit ? "Il forno supera il limite termico della fase simulata (" + limit + " °C)." : undefined};
        const segments = [];
        let time = 0;
        let start = s.temp;
        let error;
        for (const [i, stage] of stages.entries()) {
            const hold = i === 0 ? s.hold : s.hold2;
            let target = s[stage.target];
            let rate = s[stage.rate];
            let duration = s[stage.duration];
            if (isMode(s, stage, "rateTime")) target = start + rate * duration;
            else if (isMode(s, stage, "targetTime")) rate = target === start && duration === 0 ? 0 : (target - start) / duration;
            else duration = target === start ? 0 : (target - start) / rate;
            const label = i === 0 ? "Prima rampa" : "Seconda rampa";
            if (!error && target < start) error = label + ". La temperatura di arrivo deve essere almeno pari a quella di partenza.";
            if (!error && (![target, rate, duration].every(Number.isFinite) || rate < 0 || duration < 0)) {
                error = label + ". Per aumentare la temperatura, imposta un tempo e una velocità di salita maggiori di zero.";
            }
            if (!error && rate > stage.max + 1e-8) error = label + ". La salita massima nel simulatore è " + stage.max + " °C/min.";
            segments.push({start, target, rate, duration});
            if (hold > 0) points.push([time + hold, start]);
            time += hold + duration;
            if (duration > 0) points.push([time, target]);
            start = target;
        }
        if (s.holdFinal > 0) {
            time += s.holdFinal;
            points.push([time, start]);
        }
        if (!error && start > limit + 1e-8) error = "Il forno supera il limite termico della fase simulata (" + limit + " °C).";
        return {points, stages: segments, end: time, error};
    };

    function copyStage(s, stage, values) {
        if (Number.isFinite(values.target)) s[stage.target] = values.target;
        if (Number.isFinite(values.rate) && values.rate >= 0) s[stage.rate] = values.rate;
        if (Number.isFinite(values.duration) && values.duration >= 0) s[stage.duration] = values.duration;
        s[stage.duration] ??= 1;
    }

    C.gcMatchRampModes = function (settings, reference) {
        const prepared = {...settings};
        const program = C.gcOvenProgram(prepared);
        if (!ramp(prepared) || program.error) return prepared;
        stages.forEach((stage, i) => {
            copyStage(prepared, stage, program.stages[i]);
            prepared[stage.mode] = reference[stage.mode] || "targetRate";
        });
        return prepared;
    };

    const ptv = s => s.inlet === "ptv";
    const gasDetector = s => s.detector !== "ms";

    C.levels.gc = {
        label: "GC", context: "Livello 3 · Analisi strumentale", title: "Sviluppa il tuo metodo GC",
        mission: "Scegli una colonna e un rivelatore adatti al campione. Ottieni picchi distinti e interpreta la risposta.",
        apparatus: "Gascromatografo in sezione", graphic: "Cromatogramma GC",
        samples,
        parts: [["Gas", 0.125, 0.81, "Gas di trasporto"], ["Iniettore", 0.33, 0.81, "Iniettore"],
            ["Forno", 0.53, 0.81, "Forno"], ["Colonna", 0.69, 0.81, "Colonna"], ["Rivelatore", 0.87, 0.81, "Rivelatore"]],
        groups: [
            C.group("Gas di trasporto", [
                C.choice("gas", "Gas di trasporto", [["he", "Elio"], ["h2", "Idrogeno"], ["n2", "Azoto"]], true),
                C.choice("control", "Controllo pneumatico", [["flow", "Flusso costante"], ["pressure", "Pressione costante"]], true),
                C.range("velocity", "Velocità lineare iniziale", 8, 75, 1, "cm/s")
            ]),
            C.group("Iniettore", [
                C.choice("inlet", "Introduzione del campione", [["split", "Split"], ["splitless", "Splitless"], ["oncolumn", "On-column"],
                    ["ptv", "PTV"], ["headspace", "Headspace"], ["valve", "Valvola gas"]], true),
                C.range("inletTemp", "Temperatura iniziale", 45, 300, 5, "°C", true, heated),
                C.range("inletFinal", "Temperatura finale PTV", 150, 320, 5, "°C", true, ptv),
                C.range("inletRamp", "Rampa PTV", 10, 300, 10, "°C/min", true, ptv),
                C.range("injection", "Volume (µL liquido / mL gas)", 0.1, 5, 0.1, "", true),
                C.range("split", "Rapporto split", 1, 100, 1, ":1", true, split),
                C.range("purge", "Apertura dello spurgo", 0.1, 2, 0.1, "min", true, s => s.inlet === "splitless")
            ]),
            C.group("Forno", [
                C.choice("oven", "Programma", [["iso", "Isoterma"], ["ramp", "Programma a due rampe"]]),
                number("temp", "Temperatura iniziale", 30, 250, "°C"),
                number("hold", "Permanenza iniziale", 0, 15, "min", ramp),
                ...stageFields(stages[0], 0),
                number("hold2", "Permanenza intermedia", 0, 3, "min", ramp),
                ...stageFields(stages[1], 1),
                {...number("holdFinal", "Permanenza finale", 0, 15, "min", ramp), heading: "Fine programma"}
            ]),
            C.group("Colonna", [
                C.choice("technique", "Tecnica di separazione", [["glc", "GLC · ripartizione"], ["gsc", "GSC · adsorbimento"]]),
                C.choice("column", "Struttura", s => [["wcot", "Capillare WCOT"], ["plot", "Capillare PLOT"],
                    ["packed", "Impaccata"], ["micro", "Microimpaccata"]]
                    .filter(([key]) => key !== (s.technique === "glc" ? "plot" : "wcot"))),
                C.choice("phase", "Fase stazionaria", s => Object.entries(phases)
                    .filter(([, p]) => p[1] === s.technique && p[2].includes(s.column)).map(([key, p]) => [key, p[0]])),
                C.range("length", "Lunghezza", 1, 60, 1, "m", true),
                C.range("diameter", "Diametro interno", 0.1, 3, 0.01, "mm", true),
                C.range("film", "Spessore del film WCOT", 0.1, 2, 0.01, "µm", true, s => s.column === "wcot")
            ]),
            C.group("Rivelatore", [
                C.choice("detector", "Rivelatore", [["fid", "FID"], ["tcd", "TCD"], ["ecd", "ECD"], ["ms", "MS"]]),
                C.range("detectorTemp", "Temperatura rivelatore", 100, 330, 5, "°C", true, gasDetector),
                C.range("aux", "Gas ausiliario (modello)", 5, 60, 1, "mL/min", true, s => ["fid","ecd"].includes(s.detector))
            ])
        ],
        update(s, key, previous) {
            const stageIndex = stages.findIndex(stage => stage.mode === key);
            if (stageIndex >= 0) {
                const earlier = C.gcOvenProgram({...s, [key]: previous});
                copyStage(s, stages[stageIndex], earlier.stages[stageIndex]);
            }
            if (key === "technique") {
                if (s.technique === "gsc" && s.column === "wcot") s.column = "plot";
                if (s.technique === "glc" && s.column === "plot") s.column = "wcot";
                [s.length, s.diameter] = dimensions[s.column];
            }
            if (key === "column") {
                [s.length, s.diameter] = dimensions[s.column];
                if (s.column === "wcot") s.technique = "glc";
                if (s.column === "plot") s.technique = "gsc";
            }
            if (key === "phase") s.technique = phases[s.phase][1];
            if (phases[s.phase][1] !== s.technique || !phases[s.phase][2].includes(s.column)) {
                if (key !== "phase") s.phase = s.technique === "glc" ? "nonpolar" : "sieve";
            }
        },
        simulate(s, sample) {
            const phase = phases[s.phase];
            const base = {kind: "gc", end: 1, settings: s, sample, peaks: [], series: []};
            if (phase[1] !== s.technique || !phase[2].includes(s.column)) {
                return {...base, error: "Fase e colonna non sono compatibili. Controlla la struttura della colonna."};
            }
            const ovenProgram = C.gcOvenProgram(s);
            if (ovenProgram.error) return {...base, error: ovenProgram.error};
            const ovenAt = time => C.program(ovenProgram.points, time);
            const programTimes = ovenProgram.points.map(([time]) => time);
            const open = ["wcot", "plot"].includes(s.column);
            const length = s.length * 1000;
            const holdUp = s.length * 100 / s.velocity / 60;
            const gas = {he: [5.8, 0.0065], h2: [8.2, 0.0040], n2: [2.4, 0.0105]}[s.gas];
            const efficiency = {
                a: open ? 0 : (s.column === "micro" ? 0.35 : 0.6),
                b: gas[0],
                c: gas[1] * (open ? (s.diameter / 0.25) ** 1.45 * (s.column === "wcot" ? 0.85 + s.film * 0.6 : 1.12) : 1.6),
                u: s.velocity, max: 85, uUnit: "cm/s", hUnit: "mm", length,
                mode: open ? "Golay semplificata" : "Van Deemter", valid: s.oven === "iso"
            };
            const theoretical = efficiency.a + efficiency.b / efficiency.u + efficiency.c * efficiency.u;
            const plates = length / theoretical;
            const gasSample = sample === samples.gas || sample === samples.light;
            const inletLoss = split(s) ? 21 / (1 + s.split) : 1.2;
            const suitability = gasSample && s.inlet !== "valve" && s.inlet !== "headspace" ? 0.4 : 1;
            const inletTemp = ptv(s) ? Math.min(s.inletFinal, s.inletTemp + s.inletRamp * 0.6) : s.inletTemp;
            const vapour = gasSample || !heated(s) ? 1 : C.clamp((inletTemp - 50) / 145, 0.18, 1);
            const inletWidth = s.inlet === "oncolumn" ? 0.005 : 0.011 + 0.012 * Math.max(0, s.injection - 1)
                + (s.inlet === "splitless" ? 0.012 * s.purge : 0) + (ptv(s) ? 0.9 / s.inletRamp : 0);
            const peaks = sample.compounds.map((compound, i) => {
                let selectivity = 1;
                if (s.phase === "polar") selectivity = (0.65 + compound.polarity * 1.35);
                if (s.phase === "dimethyl") selectivity = 1.04 - 0.18 * compound.polarity;
                if (s.phase === "porous" || s.phase === "porapak") selectivity = 0.77 + (1 - compound.polarity) * 0.65;
                if (s.phase === "alumina") selectivity = 1 + compound.polarity * 0.65;
                if (gasSample !== (s.technique === "gsc")) selectivity *= gasSample ? 0.035 : 2.2;
                if (s.phase === "sieve" && sample === samples.light) selectivity *= 2.8;
                // Thin-film phase ratio, relative to the 0.25 mm / 0.25 µm reference capillary.
                if (s.column === "wcot") selectivity *= (s.film / 0.25) / (s.diameter / 0.25);
                const kAt = time => compound.k * selectivity * Math.exp((55 - ovenAt(time)) / 33);
                const time = s.oven === "iso" ? holdUp * (1 + kAt(0)) :
                    C.migrate(holdUp, t => {
                        const pneumatic = s.control === "pressure" ? 1 + (ovenAt(t) - s.temp) * 0.0025 : 1;
                        return (1 + kAt(t)) * pneumatic - 1;
                    }, programTimes);
                const temperatureResponse = gasDetector(s) ? C.clamp((s.detectorTemp - 70) / 140, 0.15, 1) : 1;
                const response = {
                    fid: compound.f * s.aux / (s.aux + 4), tcd: compound.tcd ?? 0.64,
                    ecd: (compound.ec || 0) * s.aux / (s.aux + 4), ms: 0.8
                }[s.detector] * suitability * vapour * temperatureResponse * inletLoss * s.injection;
                const load = Math.max(0, s.injection * suitability * inletLoss - (open ? 1.5 : 3.3));
                const fronting = Math.min(1.7, load * 0.39);
                const tailing = gasSample ? 0 : (1 - vapour) * (0.62 + compound.polarity * 0.55);
                return C.peak(compound, i, time, plates, response, inletWidth, 1 + load * 0.65, {fronting, tailing});
            });
            const run = C.finishInstrument({...base, peaks, efficiency, holdUp, ovenAt, open,
                programEnd: ovenProgram.end, ovenProgram,
                series: [{label: "Forno · °C", color: "#b04e1d", value: ovenAt, max: 300}],
                finish: ""});
            run.finish = C.compatibility(run);
            return run;
        },
        task(run, ui, sample) {
            const a = ui.root;
            if (!run?.detected) {
                ui.say(a, "Completa una corsa e scegli quale componente del metodo cambiare per risolvere la miscela.");
                return;
            }
            const target = sample === samples.halo ? 2 : sample.compounds.length;
            const passed = run.detected.length >= target && run.critical >= 1.5 && sample.expected.includes(run.settings.detector);
            ui.say(a, "Obiettivo · almeno " + target + " picchi utili, Rs minimo ≥ 1,5 e un rivelatore adatto alla miscela.");
            if (sample === samples.methanol && run.settings.detector === "fid") {
                const meoh = run.detected.find(peak => peak.name === "Metanolo");
                const etoh = run.detected.find(peak => peak.name === "Etanolo");
                if (meoh && etoh) ui.say(a, "Rapporto di aree MeOH/EtOH del modello = "
                    + C.n(meoh.area / etoh.area, 4) + ". Per tradurlo in concentrazione occorre la curva di taratura.");
            }
            if (sample === samples.alcohols && passed) {
                const relative = run.settings.detector === "tcd" ? "tcd" : "f";
                const ref = run.detected.find(peak => peak.name === "Etanolo");
                const rawTotal = run.detected.reduce((sum, peak) => sum + peak.area, 0);
                const corrected = run.detected.map(peak => peak.area / (peak[relative] / ref[relative]));
                const total = corrected.reduce((sum, value) => sum + value, 0);
                const table = ui.add(a, "table");
                const header = ui.add(ui.add(table, "thead"), "tr");
                ["Alcol", "% area grezza", "Risposta relativa", "% corretta"].forEach(x => ui.add(header, "th", x));
                const body = ui.add(table, "tbody");
                run.detected.forEach((peak, i) => {
                    const row = ui.add(body, "tr");
                    [peak.name, C.n(100 * peak.area / rawTotal), C.n(peak[relative] / ref[relative], 3),
                        C.n(100 * corrected[i] / total)].forEach(x => ui.add(row, "td", x));
                });
                ui.say(a, "Dividi ogni area per il fattore di risposta relativo prima di normalizzare. Le risposte sono simulate.");
            }
            ui.button(a, "Valuta il metodo", () => ui.feedback(passed
                ? "Missione completata. Il metodo risolve i picchi utili. Salva la corsa e confronta una seconda configurazione."
                : "Controlla quali composti arrivano al rivelatore e quale coppia limita la separazione. Prova a cambiare un solo parametro."));
        }
    };
}
