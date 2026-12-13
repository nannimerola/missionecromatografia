
"use strict";

{
    const C = Crom;
    const tubeVolume = 3;
    const stationary = {
        silica: {label: "Silice", pore: 0.43, density: 0.56, capacity: 4.1},
        alumina: {label: "Allumina", pore: 0.40, density: 0.68, capacity: 4.7},
        c18: {label: "C18 · fase inversa", pore: 0.45, density: 0.53, capacity: 5.2},
        carbonate: {label: "Carbonato di calcio", pore: 0.43, density: 0.65, capacity: 4.0}
    };
    const mobile = {
        petroleum: {names: ["Etere di petrolio", "Acetato di etile"], ref: 0, force: 0.10,
            viscosity: 0.84, selectivity: [-0.02, -0.07, 0.09, 0, 0]},
        etoac: {names: ["Eptano", "Acetato di etile"], ref: 10, force: 0, viscosity: 1, selectivity: [0, 0, 0, 0, 0]},
        acetone: {names: ["Eptano", "Acetone"], ref: 10, force: 0.08, viscosity: 0.91, selectivity: [0.04, -0.07, 0.08, -0.12, -0.06]},
        ipa: {names: ["Eptano", "Isopropanolo"], ref: 10, force: 0.17, viscosity: 1.24, selectivity: [0.12, 0.08, -0.10, 0.045, -0.09]},
        ethanol: {names: ["Acqua", "Alcol etilico"], ref: 28, force: 0.1, viscosity: 1.43, selectivity: [0.065, -0.035, 0.095, 0.075, -0.04]},
        methanol: {names: ["Acqua", "Metanolo"], ref: 28, force: -0.06, viscosity: 1.17, selectivity: [0.02, 0.10, -0.06, 0.035, 0.10]},
        acn: {names: ["Acqua", "Acetonitrile"], ref: 28, force: 0, viscosity: 0.82, selectivity: [0, 0, 0, 0, 0]}
    };
    const colors = ["#ffd364", "#f39266", "#57c7bc", "#a99cf4", "#e4a4dc"];
    const defaults = {phase: "silica", eluent: "etoac", length: 20, diameter: 1, grain: 110,
        temperature: 22, strength: 10, flow: 1.8, load: 12, window: 12};
    const c = (name, amount, retention) => ({name, amount, retention});
    const samples = {
        fc: {
            name: "Ferrocene + acetilferrocene",
            note: "Miscela di riferimento con due composti. Prova a raccogliere il ferrocene giallo.",
            settings: defaults, target: 0,
            compounds: [c("Ferrocene", 1, [0.695, 0.966, 2.4]), c("Acetilferrocene", 1, [3.05, 2.44, 1.35])]
        },
        pigments: {
            name: "Pigmenti vegetali · 4 composti",
            note: "Miscela modello con β-carotene, licopene, luteina e zeaxantina. Le tinte delle bande servono a seguirle nel simulatore.",
            settings: {...defaults, load: 19, window: 16}, target: 2,
            eluentResponse: {methanol: [-0.23, 0.36, -0.61, -0.05]},
            compounds: [c("β-Carotene", 1.4, [0.55, 0.72, 2.65]), c("Licopene", 1.05, [0.91, 1.03, 3.27]),
                c("Luteina", 0.9, [1.73, 1.56, 1.21]), c("Zeaxantina", 0.65, [1.98, 1.62, 1.49])]
        },
        food: {
            name: "Coloranti alimentari · 5 composti",
            note: "Miscela modello di tartrazina, giallo tramonto, rosso allura, carmoisina e blu brillante. Parti da C18 e confronta gli eluenti.",
            settings: {...defaults, phase: "c18", eluent: "acn", strength: 28, load: 22, window: 18}, target: 4,
            eluentResponse: {ethanol: [-0.50, 0.11, 0.46, 0.44, 0.68]},
            compounds: [c("Tartrazina", 1.4, [1.75, 1.48, 0.58]), c("Giallo tramonto", 0.8, [2.4, 1.55, 0.92]),
                c("Rosso allura", 1.25, [2.55, 2.34, 1.16]), c("Carmoisina", 1.0, [3.72, 3.28, 1.95]),
                c("Blu brillante", 0.9, [5.1, 4.51, 2.8])]
        },
        aromatic: {
            name: "Aromatici e fenoli · 5 composti",
            note: "Miscela modello di toluene, benzoato di metile, acetofenone, fenolo e vanillina. Confronta fase normale e inversa.",
            settings: {...defaults, load: 20, window: 18}, target: 3,
            eluentResponse: {acetone: [-0.39, -0.01, 0.21, 0.31, 0.57]},
            compounds: [c("Toluene", 1, [0.57, 0.67, 2.57]), c("Benzoato di metile", 1.05, [1.05, 1.16, 1.68]),
                c("Acetofenone", 0.9, [1.37, 1.43, 1.28]), c("Fenolo", 1.0, [2.13, 2.52, 0.91]),
                c("Vanillina", 0.8, [3.42, 3.02, 0.59])]
        },
        pigmentPair: {
            name: "β-carotene e luteina · frazionamento su silice",
            note: "Confronta un carotene idrocarburico e una xantofilla con due gruppi –OH. La composizione dell’eluente cambia ritenzione e purezza delle frazioni.",
            settings: {...defaults, load: 10, flow: 1.2, grain: 85, window: 12}, target: 1,
            compounds: [c("β-Carotene", 1.2, [0.48, 0.71, 2.62]), c("Luteina", 1, [1.84, 1.57, 1.26])]
        },
        benzoates: {
            name: "Benzoati e acido benzoico · adsorbimento",
            note: "Miscela modello: confronta esteri e acido carbossilico. Osserva gli effetti sulla raccolta quando rinforzi l’eluente.",
            settings: {...defaults, length: 28, load: 9, flow: 1.2, window: 18}, target: 1,
            compounds: [c("Benzoato di etile", 1.1, [0.88, 1.06, 1.95]), c("Benzoato di metile", 0.95, [1.25, 1.34, 1.62]),
                c("Acido benzoico", 0.90, [3.05, 3.48, 0.68])]
        }
    };
    samples.tswett = {
        name: "Esperimento di Tswett · pigmenti su carbonato di calcio",
        note: "Caso storico, dal capitolo 18. Segui una banda gialla e due verdi attraverso il carbonato di calcio.",
        settings: {...defaults, phase: "carbonate", eluent: "petroleum", strength: 0,
            length: 22, flow: 1.4, grain: 85, load: 9, window: 17}, target: 1,
        compounds: [
            {...c("β-Carotene", 0.85, [0.55, 0.75, 2.45, 0.48]), color: "#f3ab33"},
            {...c("Clorofilla a", 1.2, [1.73, 1.85, 2.14, 1.91]), color: "#1d9169"},
            {...c("Clorofilla b", 0.8, [2.77, 3.10, 1.76, 3.35]), color: "#789930"}
        ]
    };
    const compatibleEluents = {
        silica: ["etoac", "acetone", "ipa"], alumina: ["etoac", "acetone", "ipa"],
        c18: ["acn", "ethanol", "methanol"], carbonate: ["petroleum", "etoac"]
    };
    const solventsFor = s => compatibleEluents[s.phase]
        .map(key => [key, mobile[key].names.join(" + ")]);
    const half = Math.sqrt(2 * Math.log(2));

    function collect(run, ui, specimen) {
        const {root} = ui;
        if (!run) {
            ui.say(root, "Avvia la colonna per raccogliere le frazioni.");
            return;
        }
        ui.say(root, "Scegli un composto e riunisci le provette. Obiettivo: almeno 90% di purezza e 80% di recupero.");
        const label = ui.add(root, "label", "Composto da recuperare");
        const target = ui.add(label, "select");
        run.peaks.forEach((p, index) => {
            const option = ui.add(target, "option", p.name);
            option.value = index;
            if (p.originalIndex === specimen.target) target.value = index;
        });
        const rack = ui.add(root, "div", null, "frazioni");
        const readout = ui.say(root, "Purezza — · Recupero —");
        const selected = new Set();

        function score() {
            const chosen = Number(target.value);
            let product = 0, mixture = 0;
            selected.forEach(index => {
                const row = run.fractions[index];
                product += row[chosen] * run.peaks[chosen].mass;
                mixture += row.reduce((sum, share, j) => sum + share * run.peaks[j].mass, 0);
            });
            const recovery = product / run.peaks[chosen].mass;
            const purity = mixture > 1e-6 ? product / mixture : 0;
            const passed = purity >= 0.9 && recovery >= 0.8;
            readout.textContent = "Purezza " + C.n(100 * purity, 1) + "% · Recupero " + C.n(100 * recovery, 1)
                + "% · Quantità del composto " + C.n(product, 2) + " mg";
            ui.feedback(passed ? "Missione completata. La raccolta raggiunge entrambi gli obiettivi."
                : "Confronta quantità raccolta e contaminazione delle provette.");
        }

        run.fractions.forEach((row, i) => {
            const button = ui.button(rack, String(i + 1), () => {
                if (selected.has(i)) selected.delete(i);
                else selected.add(i);
                button.setAttribute("aria-pressed", selected.has(i));
                score();
            });
            button.setAttribute("aria-pressed", "false");
            button.title = "Frazione " + (i + 1) + " · " + row.map((fraction, j) =>
                run.peaks[j].name + " " + C.n(fraction * run.peaks[j].mass, 2) + " mg").join(" · ");
        });
        target.addEventListener("change", score);
    }

    C.levels.colonna = {
        label: "Colonna liquida",
        context: "Livello 2 · Preparativa",
        title: "Dalle bande alle provette",
        mission: "Scegli campione, fase stazionaria e miscela eluente. Ottimizza il cromatogramma e raccogli il composto con la purezza e il recupero richiesti.",
        apparatus: "Colonna liquida e raccolta delle frazioni",
        graphic: "Cromatogramma e composizione delle frazioni",
        groups: [
            C.group("Colonna", [
                C.choice("phase", "Fase stazionaria", Object.entries(stationary).map(([key, p]) => [key, p.label])),
                C.range("length", "Altezza del letto", 12, 32, 2, "cm", true),
                C.range("diameter", "Diametro interno", 0.7, 1.5, 0.1, "cm", true),
                C.choice("grain", "Granulometria", [[180, "180 µm · grossolana"], [110, "110 µm · media"], [65, "65 µm · fine"]], true),
                C.range("temperature", "Temperatura", 16, 38, 2, "°C", true)
            ]),
            C.group("Campione e raccolta", [
                C.range("load", "Massa totale caricata", 1, 150, 1, "mg"),
                C.choice("window", "Finestra di raccolta (3 mL per provetta)",
                    [[12,"12 provette · 36 mL"], [16,"16 provette · 48 mL"], [18,"18 provette · 54 mL"], [24,"24 provette · 72 mL"]], true)
            ]),
            C.group("Eluente", [
                C.choice("eluent", "Miscela isocratica", solventsFor),
                C.range("strength", "Percentuale del secondo solvente", 0, 100, 1, "% v/v"),
                C.range("flow", "Portata", 0.6, 3.6, 0.2, "mL/min")
            ])
        ],
        parts: [["Colonna", 0.18, 0.46, "Colonna"], ["Eluente", 0.65, 0.23, "Eluente"]],
        samples,
        update(s, key) {
            if (key !== "phase" || solventsFor(s).some(([option]) => option === s.eluent)) return;
            s.eluent = compatibleEluents[s.phase][0];
            s.strength = mobile[s.eluent].ref;
        },
        simulate(s, sample) {
            const phase = stationary[s.phase];
            const solvent = mobile[s.eluent];
            const phaseIndex = Object.keys(stationary).indexOf(s.phase);
            const endVolume = s.window * tubeVolume;
            const area = Math.PI * (s.diameter / 2) ** 2;
            const bed = area * s.length;
            const holdUp = phase.pore * bed;
            const phaseVolume = (1 - phase.pore) * bed;
            const stationaryMass = phase.density * bed;
            const capacity = stationaryMass * phase.capacity * (110 / s.grain) ** 0.12;
            const loadRatio = s.load / capacity;
            const excess = Math.max(0, loadRatio - 0.78);
            const speed = s.flow / (phase.pore * area);
            const temperature = Math.exp(-(s.temperature - 22) * 0.015);
            const modifierShare = Math.min(1, s.strength / Math.max(1, solvent.ref));
            const baseViscosity = s.phase === "c18" ? 1.1 : 0.88;
            const viscosity = baseViscosity + (solvent.viscosity - baseViscosity) * modifierShare;
            const resistance = (s.length / 20) * (speed / 5.3) * (110 / s.grain) ** 2 * temperature * viscosity;
            const amount = sample.compounds.reduce((sum, p) => sum + p.amount, 0);
            const inputSpread = 0.22 + 0.46 * Math.sqrt(Math.min(1.5, loadRatio / 0.33));
            const peaks = sample.compounds.map((compound, i) => {
                const relativeMass = compound.amount / amount;
                const strength = (s.strength - solvent.ref) * (0.024 + Math.min(i, 4) * 0.0025) + solvent.force * modifierShare;
                const specific = sample.eluentResponse?.[s.eluent]?.[i] || 0;
                const solventEffect = (specific + solvent.selectivity[i]) * modifierShare;
                // For the older model mixtures, the carbonate uses the silica parameters as a fallback.
                const retention = compound.retention[phaseIndex] ?? compound.retention[0];
                const linearK = retention * Math.exp(-strength + solventEffect) * temperature;
                const k = linearK / (1 + excess * (0.23 + relativeMass * 0.25));
                const volume = holdUp * (1 + k);
                const width = Math.hypot(inputSpread, volume * 0.065 * (s.grain / 110) ** 0.95
                    * Math.sqrt(20 / s.length) * (1 + 0.015 * (speed - 5.3) ** 2)) * (1 + excess * 0.28);
                const before = width * (1 + Math.max(0, speed - 7) * 0.035
                    + excess * (0.45 + Math.sqrt(relativeMass) * 0.48));
                const after = width * (1 + Math.max(0, 3.2 - speed) * 0.11
                    + Math.max(0, 0.1 - strength) * Math.min(1, linearK / 3) * 0.5);
                const halfWidth = half * (before + after);
                const height = 1 / ((before + after) * Math.sqrt(Math.PI / 2));
                return {name: compound.name, originalIndex: i, volume, time: volume / s.flow,
                    correctedVolume: volume - holdUp, correctedTime: (volume - holdUp) / s.flow,
                    width, before, after, height, halfWidth, k, distribution: k * holdUp / phaseVolume,
                    mass: s.load * relativeMass, color: compound.color ?? colors[i]};
            }).sort((a, b) => a.volume - b.volume);
            const detected = peaks.filter(p => p.volume + 2.2 * p.after <= endVolume);
            const pairs = detected.slice(1).map((peak, i) => {
                const previous = detected[i];
                return {alpha: peak.k / previous.k, value: 1.18 * (peak.volume - previous.volume) / (peak.halfWidth + previous.halfWidth)};
            });
            const fractions = Array.from({length: s.window}, (_, index) =>
                peaks.map(peak => {
                    let total = 0;
                    for (let step = 0; step < 24; step++) {
                        const volume = index * tubeVolume + (step + 0.5) / 8;
                        total += C.peakSignal(peak, volume) / 8;
                    }
                    return total;
                }));
            const early = detected.length < peaks.length;
            const critical = pairs.length ? Math.min(...pairs.map(pair => pair.value)) : null;
            const mix = [100 - s.strength, s.strength].map((share, i) =>
                share ? share + "% " + solvent.names[i].toLowerCase() : "").filter(Boolean).join(" + ");
            return {
                kind: "column", end: endVolume / s.flow, endVolume, tubeVolume, peaks, detected, pairs, critical,
                fractions, early, speed, resistance, holdUp, phaseVolume, stationaryMass, capacity, loadRatio, mix,
                sample, settings: s, minAlpha: pairs.length ? Math.min(...pairs.map(pair => pair.alpha)) : null,
                finish: early ? "La finestra di raccolta termina prima dell’eluizione completa. Modifica l’eluente o aumenta il numero di provette."
                    : excess > 0.2 ? "Il carico supera la capacità indicativa. Confronta con una quantità minore e osserva il fronting."
                        : "Esamina la coppia critica e seleziona le provette da riunire."
            };
        },
        task: collect
    };
}
