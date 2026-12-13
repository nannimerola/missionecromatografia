
"use strict";

{
    const C = Crom;
    const {line, box, ball, text, axes} = C.drawing;

    function track(run, key) {
        if (key === "mix") return run.peaks;
        const reference = run.references.find(ref => ref.label === key);
        return reference ? [reference.peak] : run.peaks;
    }

    function ink(g, peaks, x, toY, front, span) {
        peaks.forEach(peak => {
            const start = Math.max(0, peak.rf - 3.2 * peak.before);
            const end = Math.min(1, peak.rf + 3.2 * peak.after);
            for (let i = 0; i <= 49; i++) {
                const f = start + (end - start) * i / 49;
                const intensity = C.planarBand(peak, f) / peak.height;
                g.globalAlpha = 0.21 * intensity;
                const width = span * (0.32 + Math.sqrt(intensity) * 0.68);
                box(g, x - width / 2, toY(f * front) - 0.8, width, 2.8, peak.dye.color, null, 1);
            }
        });
        g.globalAlpha = 1;
    }

    C.planarScene = function (g, run, elapsed) {
        const x = 225, width = 300, top = 29, origin = 255, scale = 23.2;
        const front = Math.sqrt(C.clamp(elapsed / run.end, 0, 1)) * run.frontDistance;
        const toY = cm => origin - cm * scale;
        const supportColor = {paper: "#f7efdb", silica: "#f2f6f5", alumina: "#f1ebda"}[run.settings.support];
        box(g, 201, 20, 349, 280, "#183a48", run.showCamera ? "#9de8d4" : "#5794a1", 16);
        box(g, x, top, width, 254, supportColor, "#dce6da", 3);
        if (front) box(g, x + 1, toY(front), width - 2, front * scale, "#a9d8c835", null, 0);
        const solvent = toY(run.settings.level - 1.1);
        box(g, 204, solvent, 343, 297 - solvent, "#34799688", null, 2);
        line(g, [[x, origin], [x + width, origin]], "#667a7b", 1.3, [7, 4]);
        if (front) line(g, [[x, toY(front)], [x + width, toY(front)]], "#1d7d67", 2);
        for (let cm = 0; cm <= run.frontDistance; cm++) {
            const y = toY(cm);
            line(g, [[551, y], [cm % 2 ? 559 : 564, y]], "#d5e8e7", 1);
            text(g, String(cm), 575, y, "#e7f2ef", 12);
        }
        text(g, "cm", 575, 51, "#e7f2ef", 12);
        const lanes = [[271, "A"], [350, "mix"], [429, "B"], [483, "C"]];
        lanes.forEach(([laneX, label]) => {
            const selected = (run.planarTrack || "mix") === label;
            if (selected) box(g, laneX - (label === "mix" ? 36 : 20), 35, label === "mix" ? 72 : 40,
                241, "#fffdf436", "#408f8550", 3);
            text(g, label === "mix" ? "Campione" : label, laneX, 48, "#36515f", 13);
            const peaks = track(run, label);
            if (front === 0) ball(g, laneX, origin, 7, 4, label === "mix" ? run.sample.color : peaks[0].dye.color);
            else if (!run.immersed) ink(g, peaks, laneX, toY, front, label === "mix" ? 32 : 22);
        });
        if (run.immersed && front) ball(g, 365, solvent + 12, Math.min(145, 16 + 17 * elapsed), 9, run.sample.color + "85");
        if (Number.isFinite(run.planarCursor) && elapsed >= run.end && !run.immersed) {
            line(g, [[x, toY(run.planarCursor)], [x + width, toY(run.planarCursor)]], "#2c4d64", 1.5, [3, 5]);
        }
        const color = "#82e0c9";
        text(g, C.n(front, 1) + " cm", 105, 78, color, 29);
        text(g, "Fronte dal deposito", 105, 106, "#d0e6e4", 14);
        text(g, "− −  linea di deposito", 103, 255, "#d0e6e4", 13);
        text(g, C.n(run.settings.level, 1) + " cm solvente", 660, 281, "#d0e6e4", 12);
    };

    function profile(run, key) {
        const peaks = track(run, key);
        const coords = Array.from({length: 321}, (_, i) => run.frontDistance * i / 320);
        return coords.map(cm => [cm, peaks.reduce(
            (sum, p) => sum + C.planarBand(p, cm / run.frontDistance), 0)]);
    }

    C.planarPlot = function (view, run, elapsed, comparison) {
        const {g, width, height} = view;
        const traces = comparison || [run];
        const scans = comparison ? "mix" : run.planarTrack || "mix";
        const profiles = elapsed >= run.end || comparison
            ? traces.map(r => r.immersed ? [] : profile(r, scans)) : [];
        const max = Math.max(1.2, ...profiles.flatMap(row => row.map(([, value]) => value * 1.16)));
        const a = axes(view, run.frontDistance, max, "Distanza dalla linea di deposito (cm)", "Intensità ottica relativa");
        if (!comparison && elapsed < run.end) {
            text(g, "Il profilo compare al termine dello sviluppo.", (a.left + a.right) / 2, height / 2, "#36515f", 12);
            return;
        }
        if (!comparison && run.immersed) {
            text(g, "Profilo non misurabile: il deposito era immerso.", (a.left + a.right) / 2, height / 2, "#36515f", 12);
            return;
        }
        g.save();
        g.beginPath();
        g.rect(a.left, a.top, a.right - a.left, a.bottom - a.top + 1);
        g.clip();
        profiles.forEach((row, i) => {
            line(g, row.map(([cm, value]) => [a.x(cm), a.y(value)]), i ? "#a5265c" : "#146da0", 2.2, i ? [6, 3] : []);
        });
        if (!comparison) {
            track(run, scans).forEach((peak, i) => {
                const x = a.x(peak.rf * run.frontDistance);
                const y = Math.max(a.top + 8, a.y(peak.height) - 12 - (i % 2) * 9);
                text(g, String(i + 1), x, y, "#30556a", 12);
            });
            if (Number.isFinite(run.planarCursor)) {
                const x = a.x(run.planarCursor);
                line(g, [[x, a.top], [x, a.bottom]], "#52756d", 1.2, [4, 3]);
            }
        }
        g.restore();
        if (comparison) text(g, "A ━   B ┄", width - 53, 12, "#36515f", 12);
    };
}
