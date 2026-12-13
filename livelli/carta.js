
"use strict";

{
    const C = Crom;
    const supports = {
        paper: {name: "Carta · cellulosa", time: 12, strength: [0.74, 0.9, 0.6, 0.34]},
        silica: {name: "TLC · silice", time: 9, strength: [1.32, 0.83, 0.51, 0.16]},
        alumina: {name: "TLC · allumina", time: 10, strength: [1.43, 0.79, 0.49, 0.13]}
    };
    const solvents = ["Acqua", "Alcol etilico", "Acetone", "Acetato di etile"];
    const eluents = {
        water: [0], ethanol: [1], acetone: [2], acetate: [3],
        etWater: [1, 0], acWater: [2, 0], etAc: [1, 2], acetateEt: [3, 1], acetateAc: [3, 2]
    };
    const dyes = {
        y: {name: "Giallo", color: "#b1630b", k: [-0.73, -0.57, -0.34], affinity: 0.18, bias: [0.10, 0.15, 0.26, 0.28], amount: 0.9},
        o: {name: "Arancio", color: "#c44320", k: [-0.36, -0.16, 0.29], affinity: 0.35, bias: [0.28, 0.15, 0.07, 0.19], amount: 0.94},
        r: {name: "Rosso", color: "#ac2539", k: [0.18, 0.31, 0.69], affinity: 0.42, bias: [0.11, 0.12, -0.02, 0.10], amount: 1.05},
        m: {name: "Magenta", color: "#a61d6a", k: [0.37, 0.80, 1.17], affinity: 0.56, bias: [0.42, 0.02, -0.22, -0.08], amount: 1},
        b: {name: "Blu", color: "#234f9e", k: [0.86, 1.35, 0.62], affinity: 0.7, bias: [0.16, -0.12, 0.04, -0.13], amount: 1.15},
        v: {name: "Viola", color: "#532485", k: [1.16, 1.55, 1.46], affinity: 0.83, bias: [0.26, -0.1, -0.19, -0.28], amount: 0.92},
        g: {name: "Verde", color: "#176658", k: [0.54, 0.51, 0.05], affinity: 0.48, bias: [0.03, -0.08, 0.24, 0.05], amount: 0.8}
    };
    const setup = {support: "paper", eluent: "etWater", blend: 30, level: 0.5, load: 5};
    const specimen = (name, color, contents, references) => ({
        name: "Inchiostro " + name,
        color,
        contents,
        references,
        note: "Confronta l’incognito al centro con gli standard. La linea di deposizione è a 1,1 cm.",
        settings: setup
    });
    const samples = {
        purple: specimen("viola", "#673e87", ["m", "b"], ["b", "m", "r"]),
        orange: specimen("arancione", "#b25220", ["y", "r"], ["y", "o", "r"]),
        magenta: specimen("porpora", "#832857", ["m", "v"], ["o", "m", "v"]),
        brown: specimen("marrone", "#724026", ["y", "r", "v"], ["y", "r", "v"]),
        green: specimen("verde", "#326760", ["y", "b"], ["y", "g", "b"]),
        black: specimen("nero", "#34304c", ["o", "g", "v"], ["o", "g", "v"])
    };

    function compoundPeak(dye, support, strengths, i, load) {
        const {solvency, bias} = strengths;
        const logRetention = dye.k[i] - (solvency - 0.69) * 2.45
            - bias.reduce((sum, amount, index) => sum + amount * dye.bias[index], 0);
        const rf = C.clamp(1 / (1 + Math.exp(logRetention)), 0.035, 0.965);
        const spread = (support === "paper" ? 0.018 : 0.0135) + 0.0045 * load;
        const adsorption = support === "paper" ? 0.55 : support === "silica" ? 1 : 1.16;
        const tailing = C.clamp((0.71 - solvency) * 2.4 * dye.affinity * adsorption
            + Math.max(0, 0.32 - rf) * 1.65 * adsorption, 0, 1.6);
        const fronting = Math.max(0, load - 2) * dye.amount * 0.19
            + Math.max(0, rf - 0.83) * 2.4;
        return {
            dye, rf, spread, tailing, fronting,
            before: spread * (1 + tailing),
            after: spread * (1 + fronting),
            height: Math.sqrt(load) * dye.amount / Math.sqrt(1 + tailing + fronting)
        };
    }

    C.planarBand = (peak, coordinate) =>
        peak.height * C.gauss(coordinate, peak.rf, coordinate < peak.rf ? peak.before : peak.after);

    C.planarShape = function (peak) {
        const ratio = (1 + peak.fronting) / (1 + peak.tailing);
        if (peak.fronting > 0.32 && peak.tailing > 0.32) return "Allargata · fronting e tailing";
        if (ratio > 1.25) return "Fronting · verso il fronte";
        if (ratio < 0.8) return "Tailing · verso l’origine";
        return "Quasi simmetrica";
    };

    C.levels.carta = {
        label: "Carta / TLC",
        context: "Livello 1 · Cromatografia planare",
        title: "L’inchiostro sotto esame",
        mission: "Sviluppa una striscia o una lastrina TLC. Migliora il cromatogramma e usa i riferimenti per individuare i coloranti compatibili.",
        apparatus: "Camera di sviluppo e tracce sul supporto",
        graphic: "Striscia sviluppata e cromatogramma",
        groups: [
            C.group("Supporto", [
                C.choice("support", "Tecnica e fase stazionaria", Object.entries(supports).map(([key, x]) => [key, x.name]))
            ]),
            C.group("Eluente", [
                C.choice("eluent", "Solvente o miscela", Object.entries(eluents).map(([key, x]) =>
                    [key, x.map(i => solvents[i]).join(" + ")])),
                C.range("blend", "Secondo solvente della miscela", 5, 95, 5, "% v/v", false, s => eluents[s.eluent].length > 1)
            ]),
            C.group("Camera", [
                C.range("level", "Altezza del solvente", 0.1, 2, 0.1, "cm"),
                C.range("load", "Campione depositato", 1, 8, 1, "unità")
            ])
        ],
        parts: [["Camera ℹ", 0.82, 0.74, "Camera"]],
        samples,
        simulate(s, sample) {
            const support = supports[s.support];
            const pair = eluents[s.eluent];
            const bias = [0, 0, 0, 0];
            bias[pair[0]] = pair.length > 1 ? 1 - s.blend / 100 : 1;
            if (pair.length > 1) bias[pair[1]] = s.blend / 100;
            const solvency = support.strength.reduce((sum, value, i) => sum + value * bias[i], 0);
            const strengths = {solvency, bias};
            const index = Object.keys(supports).indexOf(s.support);
            const peak = (key, load) => compoundPeak(dyes[key], s.support, strengths, index, load);
            const peaks = sample.contents.map(key => peak(key, s.load)).sort((a, b) => a.rf - b.rf);
            const references = sample.references.map((key, i) => ({
                label: "ABC"[i], peak: peak(key, 1), dye: dyes[key]
            }));
            const critical = Math.min(...peaks.slice(1).map((next, i) => {
                const previous = peaks[i];
                return (next.rf - previous.rf) / (1.25 * (previous.after + next.before));
            }));
            const deformation = Math.max(...peaks.map(p => p.tailing + p.fronting));
            const limit = Math.min(...peaks.map(p => Math.min(p.rf - 1.5 * p.before, 1 - p.rf - 1.5 * p.after)));
            const immersed = s.level >= 1.1;
            const separated = !immersed && critical >= 1.05;
            const improved = separated && deformation <= 0.49 && limit >= 0.025;
            const mix = bias.map((value, i) => value > 0 ? Math.round(value * 100) + "% " + solvents[i].toLowerCase() : "").filter(Boolean).join(" + ");
            const quality = immersed ? 0 : Math.round(C.clamp(
                62 * Math.min(1, critical / 1.65) + 38 * Math.max(0, 1 - deformation / 1.6) + Math.min(0, (limit - 0.025) * 90), 0, 100));
            const advice = immersed ? "La linea di deposizione è immersa. Abbassa il solvente sotto 1,1 cm."
                : deformation > 0.49 ? "Una o più macchie sono deformate. Controlla il carico e prova un altro eluente."
                : !separated ? "La coppia più vicina si sovrappone. Cambia la composizione o il supporto."
                : limit < 0.025 ? "Una macchia è troppo vicina all’origine o al fronte. Prova un eluente diverso."
                : "Macchie ben separate e poco deformate. Misura gli apici e confronta gli standard.";
            return {
                kind: "paper", end: support.time, frontDistance: 8, peaks, references, sample, support: support.name, mix,
                settings: s, immersed, critical, deformation, improved, separated, quality, finish: advice
            };
        },
        task(run, ui) {
            const host = ui.root;
            if (!run) {
                ui.say(host, "Esegui una prima corsa, salva A e prova a migliorare la separazione riducendo sovrapposizione e deformazione.");
                return;
            }
            if (!run.improved) {
                ui.say(host, "Sfida di ottimizzazione · ottieni macchie distinguibili, abbastanza simmetriche e lontane da origine e fronte.");
                ui.say(host, run.finish);
                return;
            }
            const labels = run.peaks.map((_, i) => ["rf" + i, "Rf del picco " + (i + 1)]);
            ui.say(host, "Ora calcola gli Rf in ordine di distanza dall’origine. Individua poi gli standard compatibili nel profilo sotto la striscia.");
            const form = ui.form(host, labels, "Verifica Rf");
            form.addEventListener("submit", event => {
                event.preventDefault();
                const values = [...form.querySelectorAll("input")].map(node => node.valueAsNumber);
                if (values.every((value, i) => Math.abs(value - run.peaks[i].rf) <= 0.025)) {
                    const matches = run.peaks.map(p => run.references.find(ref => ref.dye === p.dye)?.label);
                    ui.feedback("Missione completata. Standard compatibili, nell’ordine dei picchi: " + matches.join(", ") + ".");
                    return;
                }
                ui.feedback("Usa la distanza dell’apice dall’origine divisa per quella del fronte. Ordina i valori dal più piccolo al più grande.");
            });
        }
    };
}
