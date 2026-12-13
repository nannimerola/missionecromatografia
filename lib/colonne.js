"use strict";

{
    const C = Crom;
    const mechanismKey = {gc: "technique", hplc: "mode"};
    const choiceKeys = {gc: ["column", "phase", "length", "diameter"], hplc: ["column", "packing", "length", "diameter", "grain"]};
    C.columnProfiles = {
        gc: [
            ["WCOT standard · 5% fenile · 30 m × 0,25 mm", {technique: "glc", column: "wcot", phase: "nonpolar", length: 30, diameter: 0.25, film: 0.25}],
            ["WCOT stretta · 20 m × 0,18 mm", {technique: "glc", column: "wcot", phase: "nonpolar", length: 20, diameter: 0.18, film: 0.18}],
            ["WCOT standard · 30 m × 0,25 mm", {technique: "glc", column: "wcot", phase: "dimethyl", length: 30, diameter: 0.25, film: 0.25}],
            ["WCOT wide-bore su PEG · 30 m × 0,53 mm", {technique: "glc", column: "wcot", phase: "polar", length: 30, diameter: 0.53, film: 2}],
            ["PLOT a setaccio molecolare · 25 m × 0,53 mm", {technique: "gsc", column: "plot", phase: "sieve", length: 25, diameter: 0.53}],
            ["PLOT a polimero poroso · 30 m × 0,32 mm", {technique: "gsc", column: "plot", phase: "porous", length: 30, diameter: 0.32}],
            ["Colonna impaccata su Porapak Q · 2 m × 2 mm", {technique: "gsc", column: "packed", phase: "porapak", length: 2, diameter: 2}],
            ["Colonna impaccata con fase liquida · 3 m × 2 mm", {technique: "glc", column: "packed", phase: "polar", length: 3, diameter: 2}],
            ["Colonna microimpaccata ad allumina · 2 m × 0,8 mm", {technique: "gsc", column: "micro", phase: "alumina", length: 2, diameter: 0.8}]
        ],
        hplc: [
            ["C18 analitica · 150 × 4,6 mm · 5 µm", {mode: "rp", column: "c18", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["C18 stretta core-shell · 100 × 2,1 mm · 2,7 µm", {mode: "rp", column: "c18", packing: "shell", length: 100, diameter: 2.1, grain: 2.7, flow: 0.20}],
            ["C8 · 150 × 4,6 mm · 5 µm", {mode: "rp", column: "c8", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Bifenile · 100 × 4,6 mm · 3 µm", {mode: "rp", column: "biphenyl", packing: "porous", length: 100, diameter: 4.6, grain: 3, flow: 0.8}],
            ["Silice in fase normale · 150 × 4,6 mm · 5 µm", {mode: "np", column: "silica", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Ciano in fase normale · 150 × 4,6 mm · 5 µm", {mode: "np", column: "cyano", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Ammide HILIC · 150 × 4,6 mm · 5 µm", {mode: "hilic", column: "amide", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Amminopropile HILIC · 150 × 4,6 mm · 5 µm", {mode: "hilic", column: "aminoHilic", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Diolo HILIC · 150 × 4,6 mm · 5 µm", {mode: "hilic", column: "diolHilic", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Scambio anionico AS9-HC · 250 × 2,0 mm · 9 µm", {mode: "ion", column: "anion", packing: "porous", length: 250, diameter: 2, grain: 9, flow: 0.40, solvent: "carbonateFixed", carbonateMm: 9, gradient: "iso"}],
            ["Scambio anionico per KOH · 250 × 4,0 mm · 9 µm", {mode: "ion", column: "anionOH", packing: "porous", length: 250, diameter: 4, grain: 9, flow: 1, solvent: "hydroxideK", ionicMm: 15, gradient: "iso"}],
            ["Scambio cationico tipo CS12A · 250 × 2,0 mm · 8 µm", {mode: "ion", column: "cation", packing: "porous", length: 250, diameter: 2, grain: 8, flow: 0.25, solvent: "msa", ionicMm: 20, gradient: "iso"}],
            ["Scambio cationico tipo C 4 · 250 × 4,0 mm · 5 µm", {mode: "ion", column: "cationC4", packing: "porous", length: 250, diameter: 4, grain: 5, flow: 0.9, solvent: "nitricDpa", ionicMm: 1.7, dpaMm: 0.4, gradient: "iso"}],
            ["Fase chirale su polisaccaride · 150 × 4,6 mm · 5 µm", {mode: "chiral", column: "chiralPolymer", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 0.8}],
            ["SEC su silice diolica · 250 × 4,6 mm · 5 µm", {mode: "sec", column: "sec", packing: "porous", length: 250, diameter: 4.6, grain: 5, flow: 0.6}],
            ["SEC su polimero poroso · 250 × 4,6 mm · 5 µm", {mode: "sec", column: "secPolymer", packing: "porous", length: 250, diameter: 4.6, grain: 5, flow: 0.6}]
        ]
    };
    const defaults = {
        gc: {
            glc: column => column.column === "wcot" && column.phase === "nonpolar" && column.diameter === 0.25,
            gsc: column => column.column === "plot" && column.phase === "sieve"
        },
        hplc: {
            rp: column => column.column === "c18" && column.packing === "porous",
            np: column => column.column === "silica",
            hilic: column => column.column === "amide",
            ion: column => column.column === "anion",
            sec: column => column.column === "sec",
            chiral: column => column.column === "chiralPolymer"
        }
    };
    C.compatibleColumns = (id, settings) => C.columnProfiles[id].filter(([, column]) =>
        column[mechanismKey[id]] === settings[mechanismKey[id]] && (id !== "hplc" || settings.mode !== "ion"
            || C.hplcIonColumnCharge(column.column) === C.hplcIonColumnCharge(settings.column)));
    C.currentColumnProfile = function (id, settings, options = C.compatibleColumns(id, settings)) {
        return options.findIndex(([, column]) => choiceKeys[id].every(key =>
            (key === "packing" ? settings[key] ?? "porous" : settings[key]) === column[key])
            && (id !== "gc" || column.column !== "wcot" || settings.film === column.film));
    };

    C.applyColumnProfile = function (id, settings, column) {
        if (!column || column[mechanismKey[id]] !== settings[mechanismKey[id]]) return false;
        Object.assign(settings, column);
        if (id === "hplc" && settings.mode === "ion") C.levels.hplc.update(settings, "column");
        return true;
    };

    C.selectIonExchange = function (settings, charge) {
        if (settings.mode !== "ion" || C.hplcIonColumnCharge(settings.column) === charge) return false;
        const key = charge === 1 ? "cation" : "anion";
        const preset = C.columnProfiles.hplc.find(([, column]) => column.column === key);
        return C.applyColumnProfile("hplc", settings, preset?.[1]);
    };

    C.selectColumnMechanism = function (id, settings, mechanism) {
        const key = mechanismKey[id];
        if (settings[key] === mechanism) return false;
        const candidate = C.columnProfiles[id].find(([, column]) =>
            column[key] === mechanism && defaults[id][mechanism](column));
        if (!candidate) return false;
        settings[key] = mechanism;
        C.levels[id].update(settings, key);
        return C.applyColumnProfile(id, settings, candidate[1]);
    };
}
