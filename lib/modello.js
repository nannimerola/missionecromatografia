
"use strict";

const formatiCrom = [0, 1, 2, 3, 4, 5].map(maximumFractionDigits =>
    new Intl.NumberFormat("it-IT", {maximumFractionDigits}));

const Crom = {
    levels: {},
    colors: ["#39bdf4", "#f495ab", "#ffcb75", "#80e1aa"],
    clamp: (x, min, max) => Math.min(max, Math.max(min, x)),
    n: (x, digits = 2) => Number.isFinite(x) ? formatiCrom[digits].format(x) : "—",
    choice: (key, label, options, expert = false, when = null) =>
        ({key, label, options, expert, when}),
    range: (key, label, min, max, step, unit, expert = false, when = null) =>
        ({key, label, min, max, step, unit, expert, when}),
    group: (name, controls) => ({name, controls}),
    compound: (name, amount, properties = {}) => ({name, amount, ...properties})
};

Crom.gauss = function (x, center, sigma) {
    return Math.exp(-0.5 * ((x - center) / sigma) ** 2);
};

Crom.peak = function (compound, index, time, plates, response, inputWidth = 0, resolutionWidth = 1, shape = {}) {
    const sigma = Math.hypot(time / Math.sqrt(plates), inputWidth) * resolutionWidth;
    const area = compound.amount * response;
    const before = sigma * (1 + (shape.fronting || 0));
    const after = sigma * (1 + (shape.tailing || 0));
    return {
        ...compound, time, sigma, before, after, area, color: Crom.colors[index % Crom.colors.length],
        halfWidth: Math.sqrt(2 * Math.log(2)) * (before + after),
        height: area / ((before + after) * Math.sqrt(Math.PI / 2))
    };
};

Crom.peakSignal = function (peak, coordinate) {
    const center = peak.volume ?? peak.time;
    const width = coordinate < center ? peak.before : peak.after;
    return Math.abs(coordinate - center) > 6 * width ? 0 : peak.height * Crom.gauss(coordinate, center, width);
};

// The peak sum may reach its maximum between adjacent peak centres.
Crom.signalCeiling = function (peaks, end, weight = () => 1) {
    const points = [0, end];
    const visible = peaks.filter(peak => peak.height > 0);
    for (const peak of visible) {
        const center = peak.volume ?? peak.time;
        for (let i = -16; i <= 16; i++) {
            const point = center + i * (i < 0 ? peak.before : peak.after) / 4;
            if (point > 0 && point < end) points.push(point);
        }
    }
    points.sort((a, b) => a - b);
    const valuesAt = coordinate => visible.map(peak => weight(peak) * Crom.peakSignal(peak, coordinate));
    let previous = valuesAt(points[0]);
    let ceiling = 0;
    for (const point of points.slice(1)) {
        const next = valuesAt(point);
        // Each component is monotonic between points because every centre is included.
        ceiling = Math.max(ceiling, next.reduce((sum, value, i) => sum + Math.max(value, previous[i]), 0));
        previous = next;
    }
    return ceiling;
};

Crom.program = function (points, time) {
    if (time <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
        const [end, value] = points[i];
        if (time > end) continue;
        const [start, previous] = points[i - 1];
        return end === start ? value : previous + (value - previous) * (time - start) / (end - start);
    }
    return points.at(-1)[1];
};

// Integrate at each program segment, then finish at the final constant velocity.
Crom.migrate = function (holdUp, factor, breakpoints) {
    let fraction = 0;
    let start = 0;
    const crossingTime = (time, position) => holdUp * (1 + Math.max(0, factor(time, position)));
    for (const end of breakpoints) {
        if (end <= start) continue;
        const intervals = Math.max(16, Math.ceil((end - start) / 0.06));
        const step = (end - start) / intervals;
        for (let i = 0; i < intervals; i++) {
            const time = start + i * step;
            const estimate = Math.min(1, fraction + step / (2 * crossingTime(time, fraction)));
            const transit = crossingTime(time + step / 2, estimate);
            const advance = step / transit;
            if (fraction + advance >= 1) return time + (1 - fraction) * transit;
            fraction += advance;
        }
        start = end;
    }
    return start + (1 - fraction) * crossingTime(start, fraction);
};

Crom.finishInstrument = function (run) {
    run.peaks.sort((a, b) => a.time - b.time);
    run.lastElution = Math.max(...run.peaks.map(p => p.time + 4.5 * p.after));
    run.end = Math.max(0.1, Math.ceil(Math.max(run.lastElution, run.programEnd || 0, run.equilibrationEnd || 0) * 10) / 10);
    run.detected = run.peaks.filter(p => p.area > 0);
    run.resolutions = run.detected.slice(1).map((peak, i) => {
        const first = run.detected[i];
        return {first, peak, value: 1.18 * (peak.time - first.time) / (peak.halfWidth + first.halfWidth)};
    });
    run.critical = Math.min(...run.resolutions.map(r => r.value));
    return run;
};

Crom.compatibility = function (run) {
    if (run.error) return run.error;
    if (run.detected.length < run.peaks.length) {
        return "Eluizione completata. Alcuni componenti hanno una risposta nulla o insufficiente per il rivelatore impostato.";
    }
    if (run.critical < 1.5) return "C’è almeno una coppia critica. Cambia una sola impostazione e confronta le corse.";
    return "Picchi distinguibili nel modello. Controlla la coppia critica e completa la missione.";
};

Crom.compareText = function (run) {
    if (run.error) return run.error;
    if (run.kind === "paper") return run.immersed ? "Deposito immerso"
        : "Qualità " + run.quality + "/100 · separazione minima " + Crom.n(run.critical);
    if (run.kind === "column") return run.detected.length + "/" + run.peaks.length + " bande complete"
        + (Number.isFinite(run.critical) ? " · Rs min " + Crom.n(run.critical) : "")
        + " · carico " + Crom.n(run.loadRatio * 100, 0) + "%";
    const pressure = run.pressure ? " · " + Crom.n(run.maxPressure, 0) + " bar" : "";
    const resolution = Number.isFinite(run.critical) ? " · Rs min " + Crom.n(run.critical) : "";
    return run.detected.length + " picchi" + resolution + pressure;
};
