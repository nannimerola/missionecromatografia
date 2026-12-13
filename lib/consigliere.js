
"use strict";

{
    const C = Crom;
    const knobs = {
        carta: {eluent: null, blend: [10,25,40,55,70,85], load: [1,2,3], level: [0.5]},
        colonna: {phase: null, eluent: null, strength: [0,5,10,15,20,25,30,40,50,65],
            flow: [0.8,1.2,1.4,1.8,2.4], length: [16,20,24,28,30,32], diameter: [0.8,0.9,1,1.1],
            grain: null, load: [5,7,10,14,20,30], window: null, temperature: [22,26,30]},
        gc: {column: null, phase: null, detector: null, velocity: [15,25,32,40,50,60],
            temp: [40,55,70,85,100,125,155], oven: null, hold: [0,0.4,0.8,1.4,2],
            ramp: [4,8,12,16,24,34], duration1: [1,2,3,4,5,6.5,8,10,14], duration2: [1,2,3,4,5,6.5,8,10], middle: [85,110,135,160,190],
            hold2: [0,0.4,0.8,1.4], ramp2: [6,12,18,24,32,40], final: [120,140,160,190,210,230], length: [1,2,3,4,5,6,10,20,25,30,40,50], film: [0.2,0.25,0.5],
            inlet: null, injection: [0.5,1,1.5], split: [10,20,40], inletTemp: [190,220,240]},
        hplc: {column: null, solvent: null, detector: null, gradient: null, start: [5,10,15,20,28,35,45,55],
            middle: [16,22,35,45,60,70], finish: [25,38,55,65,75,80],
            hold: [0,0.4,0.8,1.2], knot: [2,2.6,3.4,4.4,5.6,6.6], stop: [5,5.6,6.6,7.8,9,10.6,12], flow: [0.4,0.65,0.85,1,1.2,1.5],
            grain: null, length: [70,100,150,180,210,250,300], temp: [25,30,35,45],
            ph: [3,4,5,7,9], injection: [5,10,15,20], loop: null}
    };

    C.instrumentQuality = function (run) {
        if (run.error || run.detected.length < 2) return null;
        const peaks = run.detected;
        const spacing = Math.min(...peaks.slice(1).map((next, i) =>
            2 * (next.time - peaks[i].time) / (next.time + peaks[i].time)));
        return {
            spacing,
            width: Math.max(...peaks.map(peak => peak.halfWidth / peak.time))
        };
    };

    function rank(run, reference, current, retentionFloor) {
        if (run.error) return [-1];
        const rewards = C.reward(run);
        if (run.kind === "paper") {
            if (run.immersed) return [0];
            return [1, Number(run.improved), rewards.earned.length, run.quality, Math.min(7, run.critical), -run.deformation];
        }
        const detected = run.detected.length;
        const target = run.sample?.targetsByDetector?.[run.settings.detector] ?? run.peaks.length;
        const suitable = !run.sample?.expected || run.sample.expected.includes(run.settings.detector);
        const complete = detected >= target;
        const critical = Number.isFinite(run.critical) ? run.critical : 0;
        const stars = rewards.earned?.length || 0;
        const merit = Math.min(critical, 3) - 0.18 * Math.log1p(run.end);
        if (!["gc", "hplc"].includes(run.kind)) {
            return [1, Number(complete && suitable), Number(suitable), Math.min(1, detected / target),
                Number(critical >= 1.5), stars, merit, -run.end];
        }
        const quality = C.instrumentQuality(run);
        if (reference) {
            const protectedQuality = quality && detected >= reference.detected
                && critical >= Math.max(1.5, reference.critical - 0.10)
                && quality.spacing >= reference.quality.spacing * 0.90
                && quality.width <= reference.quality.width * 1.10;
            if (!protectedQuality) return [0];
        }
        const resolved = critical >= 1.5;
        const first = run.detected[0];
        const awayFromVoid = retentionFloor === 0 || (first && first.time >= (1 + retentionFloor) * run.holdUp);
        // A small resolution margin helps when the starting method is still unresolved.
        const margin = critical >= 1.65;
        const setup = run.kind === "gc"
            ? ["column", "phase", "length", "diameter", "film", "inlet", "detector"]
            : ["column", "solvent", "length", "diameter", "grain", "detector"];
        const sameSetup = setup.every(key => run.settings[key] === current[key]);
        return [1, Number(complete && suitable), Number(suitable), Math.min(1, detected / target),
            Number(resolved), Number(awayFromVoid), reference ? 0 : Number(margin), Number(resolved && sameSetup),
            resolved ? -run.end : merit, stars, resolved ? critical : -run.end];
    }

    function compare(a, b) {
        for (let i = 0; i < Math.min(a.length, b.length); i++) {
            if (Math.abs(a[i] - b[i]) > 1e-8) return a[i] - b[i];
        }
        return 0;
    }

    C.suggestMethod = function (id, current, sample) {
        const level = C.levels[id];
        const varied = knobs[id];
        const preset = id === "gc" ? C.gcMatchRampModes(sample.settings, current) : sample.settings;
        const fields = level.groups.flatMap(group => group.controls).filter(f => f.key in varied);
        const gasSample = id === "gc" && (sample === level.samples.gas || sample === level.samples.light);
        const validInlets = gasSample ? ["valve", "headspace"] : ["split", "splitless", "oncolumn", "ptv", "headspace"];
        const validGC = s => validInlets.includes(s.inlet)
            && (["packed", "micro"].includes(s.column) ? s.length <= 6 : s.length >= 10);
        const seen = new Set();
        const baseline = level.simulate({...current}, sample);
        const validBaseline = id !== "gc" || validGC(current);
        const quality = ["gc", "hplc"].includes(id) && C.instrumentQuality(baseline);
        const target = sample.targetsByDetector?.[current.detector] ?? sample.compounds?.length;
        const reference = validBaseline && quality && baseline.critical >= 1.5
            && baseline.detected.length >= target && sample.expected.includes(current.detector)
            ? {quality, critical: baseline.critical, detected: baseline.detected.length} : null;
        const first = baseline.detected?.[0];
        // SEC intentionally elutes close to the void time; the other instrumental modes benefit from retention.
        const retentionFloor = ["gc", "hplc"].includes(id) && current.mode !== "sec"
            ? C.clamp(first ? 0.9 * (first.time / baseline.holdUp - 1) : 0.7, 0, 0.7) : 0;
        const before = {run: baseline, score: validBaseline ? rank(baseline, reference, current, retentionFloor) : [0], settings: {...current}};
        let best = before;
        const programmed = s => id === "gc" ? s.oven === "ramp" :
            id === "hplc" && s.mode !== "sec" && s.gradient !== "iso";
        let bestProgram = programmed(current) && !baseline.error && validBaseline ? before : null;
        let checked = 0;
        let seed = 937421;
        const rand = () => {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        };
        function options(field, s) {
            if (field.when && !field.when(s)) return [];
            if (id === "hplc" && field.key === "hold" && s.gradient === "step") return [];
            const opts = field.options;
            const values = opts ? (typeof opts === "function" ? opts(s) : opts).map(([v]) => v) : varied[field.key];
            if (id === "gc" && field.key === "inlet") return values.filter(v => validInlets.includes(v));
            if (id === "gc" && field.key === "length") {
                return values.filter(v => ["packed", "micro"].includes(s.column) ? v <= 6 : v >= 10);
            }
            return values;
        }
        function change(s, field, value) {
            s[field.key] = value;
            level.update?.(s, field.key);
        }
        function evaluate(s) {
            if ((id === "gc" && (s.technique !== current.technique || !validGC(s))) ||
                (id === "hplc" && (s.mode !== current.mode || s.injectionMode !== current.injectionMode)) ||
                (id === "carta" && s.support !== current.support)) return;
            if (id === "gc" && C.gcOvenProgram(s).error) return;
            if (id === "hplc" && s.gradient !== "iso" &&
                (s.hold >= s.knot || s.knot >= s.stop)) return;
            if (id === "hplc" && programmed(s)) {
                s.flush = current.flush;
                s.equil = current.equil;
            }
            const key = JSON.stringify(Object.values(s));
            if (seen.has(key)) return;
            seen.add(key);
            checked++;
            const run = level.simulate(s, sample);
            const score = rank(run, reference, current, retentionFloor);
            const candidate = {run, score, settings: s};
            if (compare(score, best.score) > 0) best = candidate;
            if (programmed(s) && score[0] === 1 && (!bestProgram || compare(score, bestProgram.score) > 0)) {
                bestProgram = candidate;
            }
        }
        evaluate({...current});
        evaluate(id === "carta" ? {...preset, support: current.support} : {...preset});
        if (id === "carta") {
            const field = fields.find(f => f.key === "eluent");
            for (const eluent of options(field, current)) {
                for (const blend of varied.blend) {
                    for (const load of varied.load) evaluate({...current, eluent, blend, load, level: Math.min(0.9, current.level)});
                }
            }
        }
        if (id === "colonna") {
            const f = fields.find(field => field.key === "eluent");
            for (const phase of ["silica", "alumina", "c18"]) {
                const defaults = {...current, phase, grain:65, length:30, diameter:0.9, flow:1.4, load:7, window:24};
                for (const eluent of options(f, defaults)) {
                    for (const strength of varied.strength) evaluate({...defaults, eluent, strength});
                }
            }
        }
        const rounds = id === "carta" ? 0 : id === "colonna" ? 140 : 270;
        for (let i = 0; i < rounds; i++) {
            const origin = i % 4 === 1 ? preset : i % 4 === 2 ? best.settings : current;
            const s = {...origin};
            if (id === "gc" && s.technique !== current.technique) Object.assign(s, current);
            if (id === "hplc" && (s.mode !== current.mode || s.injectionMode !== current.injectionMode)) Object.assign(s, current);
            for (const field of fields) {
                if (rand() > (i % 6 === 0 ? 0.78 : 0.42)) continue;
                let values = options(field, s);
                if (field.key === "detector" && sample.expected) values = values.filter(v => sample.expected.includes(v));
                if (!values.length) continue;
                change(s, field, values[Math.floor(rand() * values.length)]);
            }
            evaluate(s);
        }
        if (["gc", "hplc"].includes(id)) {
            // Search whole programs as well as single parameters so the two stages can change together.
            for (const origin of new Set([current, best.settings, bestProgram?.settings].filter(Boolean))) {
                if (id === "gc" && origin.oven === "ramp") {
                    const first = !origin.rampMode || origin.rampMode === "targetRate" ? "ramp" : "duration1";
                    const second = !origin.rampMode2 || origin.rampMode2 === "targetRate" ? "ramp2" : "duration2";
                    for (const a of varied[first]) {
                        for (const b of varied[second]) {
                            for (const hold2 of [0, origin.hold2]) evaluate({...origin, [first]: a, [second]: b, hold2});
                        }
                    }
                }
                if (id === "hplc" && origin.gradient !== "iso") {
                    for (const knot of varied.knot) {
                        for (const stop of varied.stop) {
                            for (const middle of [origin.middle, ...varied.middle]) {
                                evaluate({...origin, knot, stop, middle});
                            }
                        }
                    }
                }
            }
        }
        for (let pass = 0; pass < 3; pass++) {
            const previous = best;
            for (const field of fields) {
                const origin = best.settings;
                for (const value of options(field, origin)) {
                    if (value === origin[field.key]) continue;
                    const s = {...origin};
                    change(s, field, value);
                    evaluate(s);
                }
            }
            if (best === previous) break;
        }
        return {before, best, bestProgram, checked, improves: compare(best.score, before.score) > 0};
    };
}
