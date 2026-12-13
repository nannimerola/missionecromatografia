"use strict";

{
    const C = Crom;
    C.columnProfiles = {
        gc: [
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
            ["Amminopropile HILIC · 150 × 4,6 mm · 5 µm", {mode: "hilic", column: "aminoHilic", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Diolo HILIC · 150 × 4,6 mm · 5 µm", {mode: "hilic", column: "diolHilic", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 1}],
            ["Scambio anionico AS9-HC · 250 × 2,0 mm · 9 µm", {mode: "ion", column: "anion", packing: "porous", length: 250, diameter: 2, grain: 9, flow: 0.40, solvent: "carbonateFixed", carbonateMm: 9, gradient: "iso"}],
            ["Fase chirale su polisaccaride · 150 × 4,6 mm · 5 µm", {mode: "chiral", column: "chiralPolymer", packing: "porous", length: 150, diameter: 4.6, grain: 5, flow: 0.8}],
            ["SEC su silice diolica · 250 × 4,6 mm · 5 µm", {mode: "sec", column: "sec", packing: "porous", length: 250, diameter: 4.6, grain: 5, flow: 0.6}],
            ["SEC su polimero poroso · 250 × 4,6 mm · 5 µm", {mode: "sec", column: "secPolymer", packing: "porous", length: 250, diameter: 4.6, grain: 5, flow: 0.6}]
        ]
    };
    C.applyColumnProfile = function (id, settings, column) {
        if (id === "hplc" && settings.mode !== column.mode) {
            settings.mode = column.mode;
            C.levels.hplc.update(settings, "mode");
        }
        Object.assign(settings, column);
    };
}
