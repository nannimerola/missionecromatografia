
"use strict";

{
    const C = Crom;
    const dark = "#102a38";
    const grid = "#244653";
    const aqua = "#8ee4ce";
    const white = "#e7f2ef";
    const ink = "#36515f";
    const blue = "#146da0";
    const red = "#b22a63";
    const timeCache = new WeakMap();

    function context(canvas) {
        const {width, height} = canvas.getBoundingClientRect();
        if (width < 2 || height < 2) return null;
        const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
        const w = Math.round(width * pixelRatio);
        const h = Math.round(height * pixelRatio);
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        const g = canvas.getContext("2d");
        g.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        g.clearRect(0, 0, width, height);
        return {g, width, height};
    }

    function line(g, points, color = aqua, width = 2, dash = []) {
        g.beginPath();
        g.strokeStyle = color;
        g.lineWidth = width;
        g.setLineDash(dash);
        points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.stroke();
        g.setLineDash([]);
    }

    function box(g, x, y, w, h, fill, border = null, radius = 7) {
        g.beginPath();
        g.roundRect(x, y, w, h, radius);
        g.fillStyle = fill;
        g.fill();
        if (border) {
            g.lineWidth = 2;
            g.strokeStyle = border;
            g.stroke();
        }
    }

    function ball(g, x, y, rx, ry, fill) {
        g.beginPath();
        g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 2 * Math.PI);
        g.fillStyle = fill;
        g.fill();
    }

    function text(g, label, x, y, color = white, size = 14, align = "center") {
        g.fillStyle = color;
        g.font = size + "px system-ui, sans-serif";
        g.textAlign = align;
        g.textBaseline = "middle";
        g.fillText(label, x, y);
    }

    function architecture(canvas) {
        const view = context(canvas);
        if (!view) return null;
        const {g, width, height} = view;
        g.scale(width / 760, height / 330);
        g.fillStyle = dark;
        g.fillRect(0, 0, 760, 330);
        g.lineWidth = 1;
        g.beginPath();
        g.strokeStyle = grid;
        for (let x = 20; x < 760; x += 24) for (let y = 16; y < 330; y += 24) {
            g.moveTo(x, y);
            g.lineTo(x + 1.4, y);
        }
        g.stroke();
        return g;
    }

    function pulse(g, path, position, color) {
        const index = Math.floor(C.clamp(position, 0, 0.99999) * (path.length - 1));
        const remain = C.clamp(position, 0, 0.99999) * (path.length - 1) - index;
        const from = path[index];
        const to = path[index + 1];
        const x = from[0] + (to[0] - from[0]) * remain;
        const y = from[1] + (to[1] - from[1]) * remain;
        ball(g, x, y, 8, 8, color + "40");
        ball(g, x, y, 4, 4, color);
    }

    function section(g, r, x, y) {
        box(g, x - 49, y - 28, 98, 56, "#102e40", "#4d7281", 5);
        if (r.kind === "gc") {
            const closed = ["packed", "micro"].includes(r.settings.column);
            ball(g, x, y, 23, 21, "#83a9b0");
            ball(g, x, y, 19, 17, r.settings.column === "plot" ? "#d19d6b" : "#79ceba");
            if (!closed) ball(g, x, y, 14, 12, dark);
            if (r.settings.column === "plot" || closed) {
                for (let i = 0; i < 19; i++) {
                    const a = i * 2.4, distance = closed ? Math.sqrt(i / 19) * 17 : 16;
                    ball(g, x + Math.cos(a) * distance, y + Math.sin(a) * distance, 1.4, 1.2, "#f6d4aa");
                }
            }
        } else {
            for (let i = 0; i < 18; i++) {
                const x1 = x - 34 + (i % 6) * 13 + (i >= 6 && i < 12 ? 4 : 0);
                const y1 = y - 16 + Math.floor(i / 6) * 15;
                ball(g, x1, y1, 5.2, 5, "#9fb6bf");
                if (r.settings.mode === "sec") ball(g, x1 + 1, y1, 2, 2, dark);
                if (r.settings.mode === "rp") line(g, [[x1, y1 - 4], [x1 + 3, y1 - 8]], aqua, 1);
            }
        }
    }

    function gcScene(g, r, t) {
        const path = [[106, 154], [169, 154], [242, 154], [294, 154], [327, 154], [366, 119], [404, 154],
            [440, 187], [477, 151], [519, 118], [553, 154], [591, 154], [660, 154]];
        box(g, 55, 85, 72, 143, "#296678", "#78afba", 24);
        box(g, 78, 71, 27, 21, "#76a6b0", null, 3);
        text(g, r.settings.gas.toUpperCase(), 91, 157, white, 20);
        box(g, 135, 125, 64, 57, "#244d5c", "#6395a1");
        text(g, "EPC", 167, 112, aqua, 13);
        box(g, 217, 96, 51, 117, "#2a5666", "#74a7b3");
        line(g, [[242, 65], [242, 146]], "#d4e5e5", 3);
        box(g, 227, 66, 30, 21, "#23596b", "#7bb0be", 3);
        box(g, 298, 77, 302, 151, "#173d4a", "#578794");
        section(g, r, 499, 207);
        text(g, (r.ovenAt ? C.n(r.ovenAt(t), 0) : r.settings.temp) + " °C", 342, 95, aqua, 17);
        line(g, path, "#77b8bf", 4);
        const split = ["split", "ptv"].includes(r.settings.inlet);
        if (split) {
            line(g, [[242, 154], [242, 203], [210, 224]], "#a38d68", 2, [4, 4]);
            if (t > 0 && t < 0.5) pulse(g, [[242, 154], [242, 203], [210, 224]], t * 2, "#ffd486");
        }
        text(g, split ? "Scarico split" : r.settings.inlet, 210, 237, "#b3c9ce", 12);
        box(g, 624, 107, 73, 100, "#2a5666", "#78afba");
        text(g, r.settings.detector.toUpperCase(), 660, 171, white, 18);
        if (t > 0) {
            r.peaks.forEach((p, i) => {
                if (t <= p.time + p.sigma * 2) pulse(g, path, 0.11 + 0.89 * t / p.time, p.color);
                if (p.area && Math.abs(t - p.time) < 2 * p.sigma) ball(g, 660, 131 + i * 4, 10, 11, p.color);
            });
        }
        text(g, r.settings.column.toUpperCase() + " · " + r.settings.technique.toUpperCase(), 481, 61, white, 16);
    }

    function hplcScene(g, r, t) {
        const path = [[104, 144], [150, 144], [177, 154], [227, 154], [272, 154], [344, 154], [437, 154],
            [502, 154], [563, 154], [655, 154]];
        const bottleColors = ["#5fcad1", "#e7af75", "#aadfcc", "#bdb9ec"];
        const size = r.settings.pump === "quat" && r.settings.mode === "rp" ? 4 : 2;
        for (let i = 0; i < size; i++) {
            const x = 35 + (i % 2) * 52, y = 66 + Math.floor(i / 2) * 76;
            box(g, x, y, 38, 57, "#244b5a", "#82aab1", 6);
            box(g, x + 5, y + 26, 28, 26, bottleColors[i], null, 3);
            text(g, "ABCD"[i], x + 19, y + 13, white, 13);
            line(g, [[x + 19, y + 4], [x + 19, y - 5], [142, y - 5], [142, 144]], "#70a9b3", 1.2);
        }
        box(g, 151, 129, 43, 45, "#336174", "#7cb2b8");
        text(g, "Degas.", 172, 190, white, 12);
        box(g, 199, 110, 63, 94, "#336174", "#7cb2b8");
        text(g, r.pressure ? C.n(r.pressure(t), 0) + " bar" : "Pompa", 230, 129, aqua, 15);
        box(g, 305, 100, 79, 109, "#2b5968", "#72a8af");
        g.beginPath();
        g.strokeStyle = "#b4e1d8";
        g.lineWidth = 3;
        g.arc(344, 134, 19, 0.1, Math.PI * 1.88);
        g.stroke();
        const manual = r.settings.injectionMode === "manual";
        if (manual) {
            for (let i = 0; i < 6; i++) {
                ball(g, 344 + 16 * Math.cos(i * Math.PI / 3), 134 + 16 * Math.sin(i * Math.PI / 3), 2.8, 2.8, aqua);
            }
            text(g, "Loop " + r.settings.loop + " µL", 344, 114, aqua, 12);
        }
        text(g, manual ? (t > 0 ? "INJECT" : "LOAD") : t > 0 ? "Iniezione" : "Caricamento", 344, 180, white, 12);
        box(g, 409, 86, 165, 133, "#1d4554", "#6a97a0");
        text(g, r.settings.temp + " °C", 438, 105, aqua, 15);
        box(g, 419, 141, 146, 25, "#84a9ae", "#bad2cd", 6);
        section(g, r, 508, 202);
        box(g, 608, 109, 91, 95, "#345b69", "#83aeb8");
        line(g, path, "#77b8bf", 4);
        line(g, [[655, 154], [702, 164], [702, 205]], "#6097a2", 3);
        text(g, r.settings.detector.toUpperCase(), 655, 174, white, 17);
        if (r.deliveredAt) {
            text(g, C.n(r.deliveredAt(t), 0) + "% B in colonna", 500, 60, aqua, 16);
            const color = r.deliveredAt(t) > 40 ? "#edb274" : "#73d2cf";
            line(g, path.slice(6, 9), color, 3);
        }
        if (t > 0) r.peaks.forEach((p, i) => {
            if (t < p.time + 2 * p.sigma) pulse(g, path.slice(5), t / p.time, p.color);
            if (p.area && Math.abs(t - p.time) < p.sigma * 2) ball(g, 652, 128 + i * 3, 10, 10, p.color);
        });
        if (r.error) text(g, "Metodo in attesa di correzione", 381, 41, "#ffd4a2", 17);
    }

    C.scene = function (canvas, run, t) {
        const g = architecture(canvas);
        if (!g || !run) return;
        if (run.kind === "paper") C.planarScene(g, run, t);
        else if (run.kind === "column") C.columnScene(g, run, t);
        else if (run.kind === "gc") gcScene(g, run, t);
        else hplcScene(g, run, t);
    };

    function axes(view, end, max, xlabel, ylabel, left = 51, origin = 0) {
        const {g, width, height} = view;
        const w = width - left - 17, h = height - 60;
        const bottom = height - 37, top = bottom - h;
        const x = time => left + time * w / end;
        const y = value => bottom - value * h / max;
        for (let i = 0; i <= 5; i++) {
            const time = i * end / 5;
            line(g, [[x(time), top], [x(time), bottom]], "#e1e9e9", 1);
            text(g, C.n(origin + time, 1), x(time), bottom + 12, ink, 11);
        }
        for (let i = 0; i <= 4; i++) {
            const value = i * max / 4;
            line(g, [[left, y(value)], [width - 17, y(value)]], "#e1e9e9", 1);
            text(g, C.n(value, 1), left - 5, y(value), ink, 11, "right");
        }
        line(g, [[left, top], [left, bottom], [width - 17, bottom]], "#8ca2a9", 1);
        text(g, xlabel, left + w / 2, height - 7, ink, 11);
        text(g, ylabel, left, 11, ink, 11, "left");
        return {x, y, top, bottom, left, right: width - 17};
    }

    function signal(run, time) {
        const analytical = run.blank ? 0 : run.peaks.reduce((sum, peak) => sum + C.peakSignal(peak, time), 0);
        return run.response ? run.response(time, analytical) : analytical;
    }

    function timesFor(run, end, width) {
        const count = Math.min(720, Math.max(180, Math.floor(width)));
        const cached = timeCache.get(run);
        if (cached?.end === end && cached.count === count) return cached.times;
        const ts = Array.from({length: count + 1}, (_, i) => end * i / count);
        run.peaks.forEach(p => {
            if (!p.area) return;
            for (let i = -10; i <= 10; i++) {
                const t = p.time + 0.4 * i * (i < 0 ? p.before : p.after);
                if (t > 0 && t < end) ts.push(t);
            }
        });
        ts.sort((a, b) => a - b);
        timeCache.set(run, {end, count, times: ts});
        return ts;
    }

    const signalScales = new WeakMap();
    const diagnosticScales = new WeakMap();
    function instrumentScale(run) {
        if (run.error) return 0;
        if (run.diagnostic) {
            if (!diagnosticScales.has(run)) {
                const times = timesFor(run, run.end, 720);
                diagnosticScales.set(run, Math.max(run.reference, ...times.map(time => signal(run, time))));
            }
            return diagnosticScales.get(run);
        }
        if (!signalScales.has(run.peaks)) {
            signalScales.set(run.peaks, C.signalCeiling(run.peaks, run.end));
        }
        const standard = run.standardPeak;
        const standardHeight = standard ? C.signalCeiling([standard], run.end) : 0;
        return Math.max(signalScales.get(run.peaks), standardHeight);
    }

    function chromatogram(view, run, t, snapshots) {
        const all = snapshots || [run];
        const end = Math.max(...all.map(r => r.end));
        const {g, width} = view;
        const max = Math.max(0.1, ...all.map(instrumentScale)) * 1.28;
        const a = axes(view, end, max, "Tempo di corsa (min)", "Risposta relativa del rivelatore");
        g.save();
        g.beginPath();
        g.rect(a.left, a.top, a.right - a.left, a.bottom - a.top + 1);
        g.clip();
        all.forEach((r, i) => {
            if (r.error) return;
            const until = snapshots ? r.end : t;
            const data = timesFor(r, end, width).filter(time => time <= until);
            if (until > 0) data.push(until);
            line(g, data.map(time => [a.x(time), a.y(signal(r, time))]), i ? red : blue, 2, i ? [6, 3] : []);
        });
        if (!snapshots && run.standardPeak) {
            const p = run.standardPeak;
            const data = Array.from({length: 61}, (_, i) => p.time + (i - 30) * (i < 30 ? p.before : p.after) / 5)
                .filter(time => time >= 0);
            line(g, data.map(time => [a.x(time), a.y(C.peakSignal(p, time))]), "#957021", 2, [5, 3]);
            text(g, "Standard ┄", a.right - 36, a.top + 10, "#826218", 11);
        }
        if (!snapshots && t < end) line(g, [[a.x(t), a.top], [a.x(t), a.bottom]], "#61947f", 1.2, [3, 4]);
        g.restore();
        if (snapshots) {
            text(g, "A ━", width - 96, 11, blue, 12);
            text(g, "B ┄", width - 49, 11, red, 12);
        } else if (t >= end && !run.diagnostic) {
            run.detected?.forEach((peak, i) => {
                const x = C.clamp(a.x(peak.time), a.left + 5, a.right - 5);
                const y = Math.max(a.top + 8, a.y(signal(run, peak.time)) - 11 - (i % 2) * 8);
                text(g, String(i + 1), x, y, blue, 12);
            });
        }
    }

    C.drawing = {line, box, ball, text, axes, context};

    C.graph = function (canvas, run, t, snapshots) {
        const view = context(canvas);
        if (!view || !run) return;
        if (run.kind === "paper") C.planarPlot(view, run, t, snapshots);
        else if (run.kind === "column") C.columnGraph(view, run, t, snapshots);
        else chromatogram(view, run, t, snapshots);
    };

    C.programGraph = function (canvas, run, t) {
        const view = context(canvas);
        if (!view || !run.series?.length) return;
        const {g, height} = view;
        const panels = run.kind === "gc" ? [run.series] : [[run.series[0]], run.series.slice(1)];
        const h = height / panels.length;
        panels.forEach((group, i) => {
            g.save();
            g.translate(0, h * i);
            const a = axes({...view, height: h}, run.end, group[0].max, "Tempo (min)", group[0].label);
            for (const [j, series] of group.entries()) {
                const until = Math.min(run.end, t);
                const times = run.ovenProgram
                    ? [...run.ovenProgram.points.map(([time]) => time).filter(time => time < until), until]
                    : Array.from({length: 161}, (_, step) => until * step / 160);
                const data = times.map(time => [a.x(time), a.y(series.value(time))]);
                line(g, data, series.color, 2, j ? [5, 3] : []);
                if (j) text(g, "Al miscelatore ┄", a.right, 11, series.color, 11, "right");
            }
            g.restore();
        });
    };

    C.efficiencyGraph = function (canvas, efficiency) {
        const view = context(canvas);
        if (!view || !efficiency) return;
        const {g} = view;
        const {a, b, c, max, u, hUnit, uUnit} = efficiency;
        const h = v => a + b / v + c * v;
        const optimum = Math.sqrt(b / c);
        const start = max / 35;
        const cap = Math.max(h(max), Math.min(h(start), 5 * h(optimum)), h(u)) * 1.18;
        const axis = axes(view, max, cap, "Velocità lineare (" + uUnit + ")", "H (" + hUnit + ")");
        g.save();
        g.beginPath();
        g.rect(axis.left, axis.top, axis.right - axis.left, axis.bottom - axis.top);
        g.clip();
        const velocities = Array.from({length: 95}, (_, i) => start + (max - start) * i / 94);
        line(g, velocities.map(v => [axis.x(v), axis.y(h(v))]), "#08795f", 2.5);
        line(g, velocities.map(v => [axis.x(v), axis.y(b / v)]), "#146da0", 1.2, [4, 3]);
        line(g, velocities.map(v => [axis.x(v), axis.y(c * v)]), "#ad5421", 1.2, [4, 3]);
        if (a) line(g, [[axis.x(0), axis.y(a)], [axis.x(max), axis.y(a)]], "#6e518a", 1.2, [3, 3]);
        ball(g, axis.x(Math.min(u, max)), axis.y(h(u)), 5, 5, red);
        g.restore();
    };

    C.spectrum = function (canvas, peak, detector) {
        const view = context(canvas);
        if (!view) return;
        const {g} = view;
        if (detector === "ms") {
            const a = axes(view, 450, 1, "m/z", "Intensità relativa · spettro modello");
            peak.ions?.forEach((ion, i) => {
                const amplitude = [1, 0.6, 0.39][i] || 0.18;
                line(g, [[a.x(ion), a.bottom], [a.x(ion), a.y(amplitude)]], blue, 2);
                text(g, String(ion), a.x(ion), Math.max(a.top + 7, a.y(amplitude) - 7), ink, 10);
            });
        } else {
            const a = axes(view, 190, 1, "λ (nm)", "Assorbanza relativa · spettro modello", 51, 200);
            const data = Array.from({length: 160}, (_, i) => i * 190 / 159);
            line(g, data.map(x => [a.x(x), a.y(C.gauss(200 + x, peak.uv, 24))]), blue, 2);
        }
    };
}
