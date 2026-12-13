
"use strict";

{
    const C = Crom;
    const names = ["Selettività", "Efficienza", "Simmetria"];
    const half = Math.sqrt(2 * Math.log(2));
    const limit = (metric, value, goal, unit = "", lower = false) => ({
        metric, value: C.n(value, 3) + unit, target: (lower ? "≤ " : "≥ ") + C.n(goal, 3) + unit,
        won: Number.isFinite(value) && (lower ? value <= goal : value >= goal)
    });
    const adjacent = (peaks, metric) => Math.min(...peaks.slice(1).map((next, i) => metric(peaks[i], next)));

    function symmetry(peaks) {
        const ratios = peaks.map(p => p.after / p.before);
        const lo = Math.min(...ratios);
        const hi = Math.max(...ratios);
        return {
            metric: "Rapporto coda/fronte a metà altezza",
            value: C.n(lo, 2) + (hi - lo > 0.005 ? "–" + C.n(hi, 2) : ""),
            target: "0,80–1,25 per ogni picco",
            won: lo >= 0.8 && hi <= 1.25
        };
    }

    function planar(run) {
        if (run.immersed) return {reason: "Il deposito è immerso. Abbassa il solvente per ottenere una traccia misurabile."};
        const gap = adjacent(run.peaks, (a, b) => b.rf - a.rf);
        const maxWidth = Math.max(...run.peaks.map(p => half * (p.before + p.after) * run.frontDistance));
        return {
            criteria: [
                limit("ΔRf minimo tra macchie vicine", gap, 0.12),
                limit("Larghezza massima a metà altezza", maxWidth, run.settings.support === "paper" ? 0.70 : 0.56, " cm", true),
                symmetry(run.peaks)
            ],
            resolved: run.improved,
            advice: ["Cambia la fase stazionaria o la miscela eluente.",
                "Riduci il carico per ottenere macchie più strette.",
                "Riduci il sovraccarico o prova un eluente che lasci meno coda."]
        };
    }

    function column(run) {
        if (run.early) return {reason: "Completa l’eluizione di tutte le bande per valutare la separazione complessiva."};
        const width = Math.max(...run.peaks.map(p => 100 * half * (p.before + p.after) / p.volume));
        return {
            criteria: [
                limit("α minimo, dai volumi di ritenzione corretti", run.minAlpha, 1.12),
                limit("Larghezza relativa massima al volume di eluizione", width, 22, "%", true),
                symmetry(run.peaks)
            ],
            resolved: run.critical >= 1.5,
            advice: ["Confronta silice e allumina o modifica l’eluente.",
                "Prova una velocità moderata o cambia granulometria.",
                "Controlla il carico rispetto alla capacità e prova una velocità moderata."]
        };
    }

    function instrument(run) {
        const target = run.sample?.targetsByDetector?.[run.settings.detector] ?? run.peaks.length;
        if (run.detected.length < target || run.detected.length < 2) {
            return {reason: "Per valutare il metodo devono comparire interamente tutti i picchi attesi per il campione e il rivelatore."};
        }
        const {detected: peaks, efficiency, holdUp} = run;
        const capillary = run.kind === "gc" && run.open;
        const constant = efficiency.valid;
        const selected = constant
            ? limit("α minimo, dai tempi di ritenzione corretti",
                adjacent(peaks, (a, b) => (b.time - holdUp) / (a.time - holdUp)), 1.08)
            : limit("Distanza relativa minima tra apici",
                100 * adjacent(peaks, (a, b) => 2 * (b.time - a.time) / (b.time + a.time)), 4, "%");
        const shape = symmetry(peaks);
        const plates = Math.min(...peaks.map(p => 5.545 * (p.time / p.halfWidth) ** 2));
        const width = Math.max(...peaks.map(p => 100 * p.halfWidth / p.time));
        const efficient = constant && shape.won
            ? limit("N minimo stimato dai picchi quasi simmetrici", Math.round(plates),
                run.kind === "hplc" ? 5000 : capillary ? 4000 : 1000)
            : limit("Larghezza relativa massima al tempo di ritenzione",
                width, run.kind === "hplc" ? 3.4 : capillary ? 4 : 7.5, "%", true);
        return {
            criteria: [selected, efficient, shape],
            resolved: run.critical >= 1.5,
            advice: ["Cambia fase stazionaria o modifica il programma di eluizione.",
                "Prova una velocità vicina al minimo della curva H–u e riduci l’allargamento in iniezione.",
                "Controlla il volume iniettato e, se presente, il solvente del campione o il rapporto di split."]
        };
    }

    C.reward = function (run) {
        if (run.error) return {reason: run.error};
        const result = run.kind === "paper" ? planar(run) : run.kind === "column" ? column(run) : instrument(run);
        if (!result.criteria) return result;
        result.criteria.forEach((criterion, i) => {
            criterion.name = names[i];
            criterion.advice = result.advice[i];
        });
        result.earned = result.criteria.filter(c => c.won);
        result.balanced = result.earned.length === 3 && result.resolved;
        return result;
    };
}
