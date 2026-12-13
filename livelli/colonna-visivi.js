
"use strict";

{
    const C = Crom;
    const {line, box, ball, text, axes, context} = C.drawing;
    const colors = ["#9a650f", "#b74727", "#08786c", "#7056b4", "#a93d83"];
    const ink = "#36515f";
    const mint = "#8ee4ce";

    C.columnScene = function (g, r, elapsed) {
        const center = 375;
        const width = 50 + r.settings.diameter * 27;
        const top = 63;
        const length = 111 + 2.4 * r.settings.length;
        const bottom = top + length;
        const volume = elapsed * r.settings.flow;
        const bedColor = {silica: "#eadbb6", alumina: "#f0e2d4", c18: "#c6d9d4"}[r.settings.phase];
        box(g, center - 61, 32, 122, 34, "#1c586a", "#77b7bc");
        box(g, center - width / 2, top, width, length, bedColor, "#92b9bf", 6);
        for (let y = top + 8; y < bottom - 4; y += 9) {
            for (let i = 0; i < 10; i++) {
                const x = center - width / 2 + 5 + i * (width - 10) / 9;
                ball(g, x + Math.sin(i + y) * 2, y, 1.1 + r.settings.grain / 200, 1.1, "#afaa98");
            }
        }
        g.save();
        g.beginPath();
        g.rect(center - width / 2 + 1, top, width - 2, length);
        g.clip();
        r.peaks.forEach((peak, i) => {
            const position = volume / peak.volume;
            const y = top + C.clamp(position, 0.035, 1.3) * length;
            const spread = Math.max(4, Math.min(20, 2.7 * peak.halfWidth));
            ball(g, center, y + i * (elapsed < 0.1 ? 2 : 0), width * 0.47, spread, peak.color + "da");
        });
        g.restore();
        line(g, [[center, bottom], [center, 270]], "#95bfbf", 5);
        if (volume > 0 && volume < r.endVolume) ball(g, center, 272 + ((elapsed * 38) % 12), 3, 5, "#63ced1");
        text(g, C.n(volume, 1) + " mL eluiti", 598, 121, mint, 19);
        text(g, C.n(r.speed, 1) + " cm/min nel letto", 598, 147, "#e7f2ef", 13);
        text(g, "Carico " + C.n(r.settings.load, 0) + " mg", 601, 178, "#e7f2ef", 14);
        text(g, "Capacità indicativa " + C.n(r.capacity, 0) + " mg", 601, 200, mint, 13);
        const chunk = 536 / r.fractions.length;
        const tube = Math.min(21, chunk * 0.62);
        r.fractions.forEach((row, i) => {
            const x = 112 + (i + 0.5) * chunk - tube / 2;
            const fill = C.clamp((volume - r.tubeVolume * i) / r.tubeVolume, 0, 1);
            box(g, x, 286, tube, 25, "#234d5b", "#80a3ae", 3);
            if (fill) {
                const masses = row.map((fraction, j) => fraction * r.peaks[j].mass);
                const greatest = Math.max(...masses);
                const color = greatest > 0.015 ? r.peaks[masses.indexOf(greatest)].color : "#5b9ab2";
                box(g, x + 2, 309 - fill * 19, tube - 4, fill * 19, color, null, 2);
            }
            text(g, String(i + 1), x + tube / 2, 321, "#e7f2ef", 11);
        });
    };

    const maxCache = new WeakMap();
    function signal(run, volume) {
        return run.peaks.reduce((sum, p) => sum + p.mass * C.peakSignal(p, volume), 0);
    }

    function maxSignal(run) {
        if (maxCache.has(run.peaks)) return maxCache.get(run.peaks);
        const found = Math.max(0.05, C.signalCeiling(run.peaks, run.endVolume, p => p.mass));
        maxCache.set(run.peaks, found);
        return found;
    }

    C.columnGraph = function (view, run, elapsed, comparison) {
        const {g} = view;
        const byTime = run.plotAxis === "time";
        const coord = (r, volume) => byTime ? volume / r.settings.flow : volume;
        const rows = comparison || [run];
        const maxX = Math.max(...rows.map(r => coord(r, r.endVolume)));
        const maxY = Math.max(...rows.map(maxSignal)) * 1.28;
        const a = axes(view, maxX, maxY, byTime ? "Tempo di corsa (min)" : "Volume di eluizione (mL)", "Segnale totale simulato (mg/mL)");
        const accent = ["#146da0", "#b22a63"];
        g.save();
        g.beginPath();
        g.rect(a.left, a.top, a.right - a.left, a.bottom - a.top + 1);
        g.clip();
        rows.forEach((r, i) => {
            const until = comparison ? r.endVolume : Math.min(r.endVolume, Math.max(0, elapsed * r.settings.flow));
            const xDead = a.x(coord(r, r.holdUp));
            line(g, [[xDead, a.top], [xDead, a.bottom]], "#799487", 1.1, [4, 4]);
            if (!comparison) text(g, byTime ? "tM" : "VM", xDead + 11, a.top + 10, ink, 11);
            if (until <= 0) return;
            const values = Array.from({length: 321}, (_, j) => until * j / 320);
            for (const peak of r.peaks) {
                for (let i = -10; i <= 10; i++) {
                    const volume = peak.volume + 0.4 * i * (i < 0 ? peak.before : peak.after);
                    if (volume > 0 && volume < until) values.push(volume);
                }
            }
            values.sort((a, b) => a - b);
            if (!comparison) r.peaks.forEach(p => {
                const color = colors[p.originalIndex];
                line(g, values.map(v => [a.x(coord(r, v)), a.y(p.mass * C.peakSignal(p, v))]), color, 1.4, [4, 3]);
            });
            line(g, values.map(v => [a.x(coord(r, v)), a.y(signal(r, v))]), accent[i], 2.2, i ? [6, 3] : []);
            if (!comparison && elapsed >= r.end) r.detected.forEach((p, index) => {
                const x = a.x(coord(r, p.volume));
                const y = Math.max(a.top + 10, a.y(signal(r, p.volume)) - 10 - 8 * (index % 2));
                text(g, String(index + 1), x, y, colors[p.originalIndex], 12);
            });
        });
        g.restore();
        if (comparison) text(g, "A ━   B ┄", a.right - 43, 11, ink, 11);
    };

    C.columnFractionGraph = function (canvas, run, elapsed, comparison) {
        const view = context(canvas);
        if (!view) return;
        const {g} = view;
        const rows = comparison || [run];
        const count = Math.max(...rows.map(r => r.fractions.length));
        const max = Math.max(0.5, ...rows.flatMap(r =>
            r.fractions.map(row => row.reduce((sum, share, j) => sum + share * r.peaks[j].mass, 0))));
        const a = axes(view, count, max, "Numero della provetta · 3 mL ciascuna", "Massa raccolta (mg)");
        const finished = Math.floor(elapsed * run.settings.flow / run.tubeVolume + 1e-6);
        rows.forEach((r, i) => {
            const chunk = (a.right - a.left) / count;
            const bar = chunk * (comparison ? 0.32 : 0.65);
            r.fractions.forEach((row, index) => {
                if (!comparison && index >= finished) return;
                const x = a.left + (index + 0.5) * chunk - bar / 2 + (comparison ? (i - 0.5) * bar : 0);
                let stacked = 0;
                row.forEach((share, j) => {
                    const mass = share * r.peaks[j].mass;
                    g.fillStyle = comparison ? (i ? "#b22a63" : "#146da0") : colors[r.peaks[j].originalIndex];
                    g.fillRect(x, a.y(stacked + mass), bar, a.y(stacked) - a.y(stacked + mass));
                    stacked += mass;
                });
            });
        });
        if (comparison) text(g, "A ┃ B", a.right - 20, 11, ink, 11);
    };
}
