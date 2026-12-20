
"use strict";

{
    const C = Crom;
    const get = id => document.getElementById(id);
    const nav = get("livelli");
    const controls = get("impostazioni");
    const apparatus = get("strumento");
    const chart = get("grafico");
    const columnAxis = get("asse-colonna");
    const curve = get("curva");
    const samples = get("campione");
    const instrument = get("componenti");
    const data = get("dati");
    const feedback = get("esito");
    const playback = get("velocita");
    const rates = [1, 2, 5, 10, 20, 30, 45, 60, 75, 90, 120, 180, 240, 360, 480, 600];
    const program = document.createElement("canvas");
    program.id = "programma";
    program.setAttribute("role", "img");
    program.setAttribute("aria-label", "Condizioni strumentali durante la corsa");
    get("grafico-wrap").after(program);
    const session = {};
    const columnRecords = new Map();
    let id = "carta";
    let expert = false;
    let lastFrame = 0;
    let raf = 0;
    let advisorVersion = 0;
    const physical = C.physicalView({
        getSettings: () => current().settings, getRun: () => current().preview, openGroup, redraw: draw
    });

    function add(parent, tag, content = null, className = "") {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (content !== null) node.textContent = content;
        parent.append(node);
        return node;
    }

    function button(parent, caption, click) {
        const node = add(parent, "button", caption);
        node.type = "button";
        node.addEventListener("click", click);
        return node;
    }

    function form(parent, fields, caption) {
        const node = add(parent, "form", null, "misure");
        fields.forEach(([key, title]) => {
            const label = add(node, "label", title);
            const input = add(label, "input");
            input.name = key;
            input.type = "number";
            input.step = "any";
            input.min = "0";
            input.inputMode = "decimal";
            input.required = true;
        });
        const submit = add(node, "button", caption);
        submit.type = "submit";
        return node;
    }

    function level() {
        return C.levels[id];
    }

    function current() {
        return session[id];
    }

    function sample() {
        return level().samples[current().key];
    }

    function simulation() {
        return level().simulate({...current().settings}, sample());
    }

    function table(parent, heads, rows) {
        const wrapper = add(parent, "div", null, "tabella");
        const grid = add(wrapper, "table");
        const header = add(add(grid, "thead"), "tr");
        heads.forEach(title => {
            const cell = add(header, "th", title);
            cell.scope = "col";
        });
        const tbody = add(grid, "tbody");
        rows.forEach(row => {
            const tr = add(tbody, "tr");
            row.forEach(value => add(tr, "td", value));
        });
        return grid;
    }

    function newState(key, specimen) {
        return {
            key, settings: {...specimen.settings}, result: null, preview: null, elapsed: 0, status: "idle",
            a: null, b: null, compare: false, standard: null, pending: false,
            planarTrack: "mix", planarCursor: null, showCamera: false, scenario: ""
        };
    }

    for (const [key, spec] of Object.entries(C.levels)) {
        const first = Object.keys(spec.samples)[0];
        session[key] = newState(first, spec.samples[first]);
        const label = button(nav, "", () => selectLevel(key));
        label.dataset.level = key;
        add(label, "span", String(nav.children.length).padStart(2, "0"));
        label.append(spec.label);
    }

    function setStatus(message) {
        get("stato").textContent = message;
    }

    const terminology = {
        carta: "La fase mobile risale per capillarità. Carta, silice e allumina trattengono i coloranti in misura diversa. Il rapporto tra le distanze è Rf.",
        colonna: "La banda più trattenuta impiega più tempo a raggiungere l’uscita. Il volume di raccolta resta 3 mL per frazione.",
        gc: "Il gas è la fase mobile. Temperatura del forno e fase stazionaria modificano la ritenzione. Iniettore e rivelatore agiscono in punti diversi della corsa.",
        hplc: "La pompa spinge la fase mobile attraverso il letto. Il rivelatore misura la risposta dei componenti quando escono dalla colonna."
    };

    function option(select, value, caption) {
        const node = add(select, "option", caption);
        node.value = value;
    }

    function settings() {
        const s = current().settings;
        const previousManual = controls.querySelector("details[data-manual-column]");
        const manualOpen = previousManual?.dataset.manualColumn === id ? previousManual.open : false;
        controls.replaceChildren();
        const active = current().status === "running" || current().status === "paused";
        samples.disabled = active;
        for (const group of level().groups) {
            const hasProfiles = group.name === "Colonna" && C.columnProfiles[id];
            const geometry = ["length", "diameter", "film", "grain"];
            const fields = group.controls.filter(field =>
                (!field.expert || expert || (hasProfiles && geometry.includes(field.key)))
                && (!field.when || field.when(s)));
            if (!fields.length) continue;
            const fieldset = add(controls, "fieldset");
            fieldset.id = "gruppo-" + group.name.replaceAll(" ", "-");
            add(fieldset, "legend", group.name);
            let section = fieldset;
            const columnChooser = hasProfiles;
            const mechanismKey = id === "gc" ? "technique" : "mode";
            if (columnChooser) {
                const mechanism = fields.find(field => field.key === mechanismKey);
                const first = add(fieldset, "label", "1. Meccanismo di separazione");
                const mechanismSelect = add(first, "select");
                mechanismSelect.dataset.control = mechanismKey;
                mechanism.options.forEach(([key, caption]) => option(mechanismSelect, key, caption));
                mechanismSelect.value = s[mechanismKey];
                mechanismSelect.disabled = active;
                mechanismSelect.addEventListener("change", () => {
                    if (C.selectColumnMechanism(id, s, mechanismSelect.value)) edited(true, mechanismKey);
                });
                if (id === "hplc" && s.mode === "ion") {
                    const exchange = add(add(fieldset, "label", "Tipo di scambio ionico"), "select");
                    exchange.dataset.control = "tipo-scambio";
                    option(exchange, -1, "Anionico · trattiene anioni");
                    option(exchange, 1, "Cationico · trattiene cationi");
                    exchange.value = C.hplcIonColumnCharge(s.column);
                    exchange.disabled = active;
                    exchange.addEventListener("change", () => {
                        if (C.selectIonExchange(s, Number(exchange.value))) edited(true, "tipo-scambio");
                    });
                }
                const label = add(fieldset, "label", "2. Colonna compatibile");
                const select = add(label, "select");
                select.dataset.control = "profilo-colonna";
                option(select, "manual", "Configurazione personalizzata");
                const profiles = C.compatibleColumns(id, s);
                profiles.forEach(([caption], index) => option(select, index, caption));
                select.disabled = active;
                select.addEventListener("change", () => {
                    if (select.value === "manual") {
                        section.open = true;
                        updateColumnSummary();
                        return;
                    }
                    if (C.applyColumnProfile(id, s, profiles[Number(select.value)]?.[1])) edited(true, "profilo-colonna");
                });
                const hint = add(fieldset, "p", id === "gc"
                    ? "GLC parte da una WCOT con film liquido. GSC parte da una PLOT con strato adsorbente. Il menu mostra le colonne del meccanismo selezionato."
                    : "Il meccanismo determina la famiglia di colonne, l’eluente iniziale e la portata di partenza. I profili nel menu appartengono alla famiglia selezionata.", "micro");
                hint.id = "nota-profilo-colonna";
                select.setAttribute("aria-describedby", hint.id);
                add(fieldset, "p", null, "colonna-attiva").id = "colonna-attiva";
                section = add(fieldset, "details", null, "specifiche-colonna");
                section.dataset.manualColumn = id;
                section.open = manualOpen;
                add(section, "summary", "Regola fase e geometria");
            }
            for (const field of fields) {
                if (columnChooser && field.key === mechanismKey) continue;
                if (field.heading) {
                    section = add(fieldset, "fieldset", null, "rampa-forno");
                    add(section, "legend", field.heading);
                }
                const label = add(section, "label");
                let input;
                if (field.options) {
                    label.append(field.label);
                    input = add(label, "select");
                    const options = typeof field.options === "function" ? field.options(s) : field.options;
                    options.forEach(([value, name]) => option(input, value, name));
                    input.value = s[field.key] ?? field.default;
                    input.addEventListener("change", () => {
                        const val = options.find(([value]) => String(value) === input.value);
                        if (!val) return;
                        const previous = s[field.key];
                        s[field.key] = val[0];
                        level().update?.(s, field.key, previous);
                        edited(true, field.key);
                    });
                } else if (field.numeric) {
                    label.append(field.label + " (" + field.unit + ")");
                    input = add(label, "input");
                    input.type = "number";
                    input.min = field.min;
                    input.max = field.max;
                    input.step = field.step;
                    const display = () => Number((s[field.key] ?? 0).toFixed(9));
                    input.value = display();
                    input.addEventListener("input", () => {
                        if (input.validity.valid && Number.isFinite(input.valueAsNumber)) {
                            s[field.key] = input.valueAsNumber;
                            edited(false);
                        }
                    });
                    input.addEventListener("change", () => { input.value = display(); });
                } else {
                    const caption = add(label, "span", null, "contatore");
                    add(caption, "span", field.label);
                    const valueText = add(caption, "output", formatControl(s[field.key], field.unit));
                    input = add(label, "input");
                    input.type = "range";
                    input.min = field.min;
                    input.max = field.max;
                    input.step = field.step;
                    input.value = s[field.key];
                    input.addEventListener("input", () => {
                        s[field.key] = input.valueAsNumber;
                        valueText.textContent = formatControl(s[field.key], field.unit);
                        edited(false);
                    });
                }
                input.dataset.control = field.key;
                input.disabled = active;
            }
            if (id === "hplc" && s.mode === "ion" && group.name === "Solventi") {
                add(fieldset, "p", null, "colonna-attiva").id = "eluente-ionico";
            }
            if (id === "gc" && group.name === "Forno" && s.oven === "ramp") {
                add(fieldset, "div", null, "riepilogo-forno").id = "riepilogo-forno";
                ovenSummary();
            }
            if (id === "carta" && group.name === "Eluente") {
                const mix = add(fieldset, "p", current().preview?.mix || "", "micro");
                mix.id = "miscela-planare";
            }
            if (id === "colonna" && group.name === "Eluente") {
                add(fieldset, "p", current().preview?.mix || "", "micro").id = "miscela-colonna";
            }
            if (id === "colonna" && group.name === "Campione e raccolta") {
                add(fieldset, "p", capacitySummary(current().preview), "micro").id = "carico-colonna";
            }
        }
        updateColumnSummary();
        get("ripristina").disabled = active;
    }

    function updateColumnSummary() {
        const panel = get("colonna-attiva");
        if (!panel) return;
        const s = current().settings;
        const profiles = C.compatibleColumns(id, s);
        const match = C.currentColumnProfile(id, s, profiles);
        controls.querySelector('[data-control="profilo-colonna"]').value = match < 0 ? "manual" : String(match);
        const setup = C.componentFacts(id, "Colonna", s, current().preview).setup;
        const names = id === "gc" ? ["Struttura", "Fase", "Geometria", "Film"] : ["Fase", "Impaccamento", "Geometria", "Particelle"];
        const specs = setup.filter(([key]) => names.includes(key)).map(([, value]) => value);
        if (id === "hplc") specs.push(C.n(s.flow, 2) + " mL/min");
        panel.textContent = "In uso · " + specs.join(" · ");
        if (id === "hplc" && s.mode === "ion") {
            const ion = C.ionEluent(s);
            const eluent = get("eluente-ionico");
            if (ion) {
                const mix = ion.composition.map(part => part.name + " " + C.n(part.value, 2) + " mmol/L").join(" + ");
                panel.textContent += " · " + mix;
                if (eluent) eluent.textContent = ion.family + " · " + mix;
            }
        }
    }

    function ovenSummary() {
        const panel = get("riepilogo-forno");
        if (!panel) return;
        const program = C.gcOvenProgram(current().settings);
        panel.replaceChildren();
        const temperature = value => formatControl(value, "°C");
        program.stages.forEach((stage, i) => {
            if (![stage.start, stage.target, stage.rate, stage.duration].every(Number.isFinite)) return;
            add(panel, "p", "Rampa " + (i + 1) + " · " + temperature(stage.start) + " → "
                + temperature(stage.target) + " · " + formatControl(stage.rate, "°C/min")
                + " · " + formatControl(stage.duration, "min"));
        });
        if (program.error) add(panel, "p", program.error);
        else add(panel, "strong", "Temperatura finale " + temperature(program.stages.at(-1).target)
            + " dopo " + formatControl(program.end, "min"));
    }

    function formatControl(value, unit) {
        return C.n(value, 2) + (unit === "%" || unit === ":1" ? unit : unit ? " " + unit : "");
    }

    function edited(rebuild, restoreFocus = null) {
        clearAdvisor();
        const state = current();
        state.preview = simulation();
        state.pending = Boolean(state.result);
        if (rebuild) {
            settings();
            if (restoreFocus) controls.querySelector('[data-control="' + restoreFocus + '"]')?.focus({preventScroll: true});
        }
        if (state.preview.error) setStatus(state.preview.error);
        else if (state.pending) setStatus("Impostazioni modificate. Avvia la prossima corsa per confrontare i risultati.");
        else setStatus(terminology[id]);
        if (!rebuild) updateColumnSummary();
        if (id === "gc" && !rebuild) ovenSummary();
        if (id === "carta") get("miscela-planare").textContent = state.preview.mix;
        if (id === "colonna") {
            get("miscela-colonna").textContent = state.preview.mix;
            get("carico-colonna").textContent = capacitySummary(state.preview);
        }
        draw();
        formulaPanel();
        cameraInfo();
        physical.update();
    }

    function selectLevel(key) {
        clearAdvisor();
        if (key !== id) {
            stopFrame();
            if (current().status === "running") current().status = "paused";
        }
        id = key;
        const spec = level();
        const state = current();
        [...nav.children].forEach(b => b.setAttribute("aria-pressed", b.dataset.level === id));
        ["contesto", "titolo", "missione", "strumento-titolo", "grafico-titolo"].forEach((target, i) => {
            get(target).textContent = [spec.context, spec.title, spec.mission, spec.apparatus, spec.graphic][i];
        });
        apparatus.setAttribute("aria-label", spec.apparatus);
        chart.setAttribute("aria-label", spec.graphic);
        curve.setAttribute("aria-label", "Altezza del piatto in funzione della velocità lineare");
        samples.replaceChildren();
        Object.entries(spec.samples).forEach(([value, item]) => option(samples, value, item.name));
        samples.value = state.key;
        const scenarioSelect = get("scenario-corsa");
        const scenarioChoices = C.scenarioChoices(id);
        get("imprevisti").hidden = !scenarioChoices.length;
        scenarioSelect.replaceChildren();
        option(scenarioSelect, "", "Nessuno");
        scenarioChoices.forEach(([key, scenario]) => option(scenarioSelect, key, scenario.label));
        scenarioSelect.value = state.scenario;
        get("campione-nota").textContent = sample().note;
        C.showMethod(id, state.key);
        instrument.replaceChildren();
        spec.parts.forEach(([name, x, y, section]) => {
            const control = button(instrument, name, () => {
                if (id === "carta" && section === "Camera") {
                    state.showCamera = !state.showCamera;
                    cameraInfo();
                    draw();
                    return;
                }
                physical.inspectScheme(section);
            });
            if (id === "carta" && section === "Camera") {
                control.id = "camera-toggle";
                control.setAttribute("aria-controls", "camera-info");
            }
            control.style.left = 100 * x + "%";
            control.style.top = 100 * y + "%";
        });
        state.preview ||= simulation();
        const run = state.result;
        if (state.pending) setStatus("Impostazioni modificate. Avvia la prossima corsa per confrontare i risultati.");
        else if (state.status === "paused") setStatus("Corsa in pausa. Puoi riprendere o avanzare di un passo.");
        else setStatus(run?.finish || state.preview.error || terminology[id]);
        feedback.textContent = "";
        settings();
        physical.select(id, spec.apparatus);
        refresh();
    }

    function openGroup(section) {
        const key = "gruppo-" + section.replaceAll(" ", "-");
        let fieldset = get(key);
        if (!fieldset && !expert) {
            toggleMode(true);
            fieldset = get(key);
        }
        const target = fieldset?.querySelector("input:not(:disabled), select:not(:disabled)");
        if (target) target.focus({preventScroll: true});
        if (fieldset) fieldset.scrollIntoView({block: "nearest"});
        else get("pannello").focus();
    }

    function toggleMode(value) {
        expert = value;
        get("guidata").setAttribute("aria-pressed", !expert);
        get("esperta").setAttribute("aria-pressed", expert);
        settings();
    }

    function changeSample() {
        const state = current();
        const next = samples.value;
        const replacement = newState(next, level().samples[next]);
        replacement.a = state.a;
        replacement.b = state.b;
        replacement.scenario = state.scenario;
        session[id] = replacement;
        selectLevel(id);
    }

    function stopFrame() {
        cancelAnimationFrame(raf);
        raf = 0;
        lastFrame = 0;
    }

    function begin(blank = false) {
        clearAdvisor();
        stopFrame();
        const state = current();
        state.result = C.withScenario(simulation(), state.scenario, blank);
        state.preview = state.result;
        state.elapsed = 0;
        state.pending = false;
        state.compare = false;
        state.standard = null;
        feedback.textContent = "";
        if (state.result.error) {
            state.status = "error";
            setStatus(state.result.error);
        } else {
            state.status = "running";
            setStatus("Corsa in corso. Osserva le bande e il segnale.");
            raf = requestAnimationFrame(frame);
        }
        settings();
        refresh();
    }

    function finish() {
        const state = current();
        stopFrame();
        state.elapsed = state.result.end;
        state.status = "finished";
        const run = state.result;
        if (run.kind === "column" && !run.early) {
            const previous = columnRecords.get(run.sample);
            run.newRecord = previous === undefined || run.critical > previous + 0.00005;
            if (run.newRecord) columnRecords.set(run.sample, run.critical);
        }
        setStatus(state.result.finish);
        settings();
        refresh();
    }

    function resetRun() {
        const state = current();
        if (!state.result) return;
        stopFrame();
        Object.assign(state, {
            result: null, preview: simulation(), status: "idle", elapsed: 0, pending: false,
            compare: false, standard: null, planarTrack: "mix", planarCursor: null
        });
        feedback.textContent = "";
        setStatus("Corsa azzerata. Puoi modificare il metodo o avviare una nuova simulazione.");
        settings();
        refresh();
        get("avvia").focus({preventScroll: true});
    }

    function frame(stamp) {
        const state = current();
        if (state.status !== "running") return;
        const delta = lastFrame ? Math.min(60, stamp - lastFrame) : 0;
        lastFrame = stamp;
        const run = state.result;
        state.elapsed = Math.min(run.end, state.elapsed + delta * rates[Number(playback.value)] / 60000);
        if (state.elapsed >= run.end) {
            finish();
            return;
        }
        draw();
        raf = requestAnimationFrame(frame);
    }

    function pause() {
        const state = current();
        if (state.status === "running") {
            stopFrame();
            state.status = "paused";
            setStatus("Corsa in pausa. Puoi riprendere o avanzare di un passo.");
        } else if (state.status === "paused") {
            state.status = "running";
            setStatus("Corsa in corso. Osserva le bande e il segnale.");
            raf = requestAnimationFrame(frame);
        }
        refresh();
    }

    function step() {
        const state = current();
        if (state.status !== "paused") return;
        state.elapsed += state.result.end / 24;
        if (state.elapsed >= state.result.end) finish();
        else draw();
    }

    function actionState() {
        const s = current();
        const active = s.status === "running" || s.status === "paused";
        get("avvia").textContent = active ? "↻ Riavvia corsa" : "▶ Avvia corsa";
        get("pausa").disabled = !active;
        get("pausa").textContent = s.status === "paused" ? "Riprendi" : "Pausa";
        get("passo").disabled = s.status !== "paused";
        get("reset-corsa").disabled = !s.result;
        get("cerca-metodo").disabled = active;
        get("salva-a").disabled = s.status !== "finished";
        get("salva-b").disabled = s.status !== "finished";
        get("salva-a").textContent = s.a ? "Aggiorna A" : "Salva A";
        get("salva-b").textContent = s.b ? "Aggiorna B" : "Salva B";
        get("confronta").disabled = !s.a || !s.b || active;
        get("confronta").setAttribute("aria-pressed", s.compare);
    }

    function cameraInfo() {
        const panel = get("camera-info");
        const state = current();
        const visible = id === "carta" && state.showCamera;
        panel.hidden = !visible;
        get("camera-toggle")?.setAttribute("aria-expanded", visible);
        if (!visible) return;
        const run = state.pending ? state.preview : state.result || state.preview;
        panel.replaceChildren();
        add(panel, "strong", "Camera di sviluppo");
        add(panel, "p", run.support + " · Eluente " + run.mix + ".");
        const difference = 1.1 - run.settings.level;
        add(panel, "p", "Deposito a 1,1 cm dal fondo. Livello del solvente a " + C.n(run.settings.level, 1)
            + " cm. " + (difference > 0 ? "Il liquido è " + C.n(difference, 1) + " cm sotto il deposito."
                : "Il liquido raggiunge il deposito: il campione può disperdersi."));
        button(panel, "Apri schema e scheda tecnica", () => physical.inspectScheme("Camera"));
        const adjust = button(panel, "Regola il livello nell’impostazione Camera", () => {
            const slider = controls.querySelector('[data-control="level"]');
            slider?.focus();
        });
        adjust.disabled = ["running", "paused"].includes(state.status);
    }

    function playbackInfo(run) {
        const rate = rates[Number(playback.value)];
        const output = get("fattore-tempo");
        const caption = rate + "× rispetto al reale";
        const seconds = run.end * 60 / rate;
        const rounded = Math.round(seconds);
        const real = seconds < 60 ? C.n(seconds, 1) + " s"
            : Math.floor(rounded / 60) + " min " + rounded % 60 + " s";
        const estimate = C.n(run.end, 1) + " min simulati ≈ " + real + " di riproduzione";
        if (output.textContent !== caption) output.textContent = caption;
        if (get("stima-tempo").textContent !== estimate) get("stima-tempo").textContent = estimate;
        if (playback.getAttribute("aria-valuetext") !== caption) playback.setAttribute("aria-valuetext", caption);
    }

    function draw() {
        const state = current();
        const run = state.result || state.preview;
        const t = state.elapsed;
        const visual = run.kind === "paper" ? {...run, planarTrack: state.planarTrack,
            planarCursor: state.planarCursor, showCamera: state.showCamera}
            : run.kind === "column" ? {...run, plotAxis: columnAxis.value} : run;
        const pending = state.preview.kind === "paper" ? {...state.preview,
            planarTrack: state.planarTrack, showCamera: state.showCamera} : state.preview;
        C.scene(apparatus, state.pending ? pending : visual, state.pending ? 0 : t);
        const comparisons = state.compare ? [state.a, state.b] : null;
        C.graph(chart, state.standard && !comparisons ? {...run, standardPeak: state.standard} : visual, t, comparisons);
        if (run.kind === "column") C.columnFractionGraph(program, run, t, comparisons);
        else if (id === "gc") {
            const previewing = state.pending || !state.result;
            const conditions = previewing ? state.preview : run;
            program.hidden = !conditions.series?.length;
            if (!program.hidden) C.programGraph(program, conditions, previewing ? conditions.end : t);
        } else if (!program.hidden) C.programGraph(program, run, t);
        if (get("efficienza").open) C.efficiencyGraph(curve, (state.pending ? state.preview : run)?.efficiency);
        const live = t > 0 ? C.n(t, 1) + " min / " + C.n(run.end, 1) : "Pronto";
        if (get("tempo").textContent !== live) get("tempo").textContent = live;
        playbackInfo(state.pending ? state.preview : run);
    }

    function formulaPanel() {
        const state = current();
        const run = state.pending ? state.preview : state.result || state.preview;
        const detail = get("efficienza");
        const host = get("formule");
        detail.hidden = run.diagnostic || !["gc","hplc"].includes(run.kind);
        host.replaceChildren();
        const efficiency = run.efficiency;
        if (!efficiency) {
            if (!detail.hidden) add(host, "p", run.error || "Seleziona un metodo valido.");
            return;
        }
        const {a, b, c, u, hUnit, uUnit, length, mode, valid} = efficiency;
        const predicted = a + b / u + c * u;
        const terms = a ? "A + B/u + C·u" : "B/u + C·u";
        add(host, "p", mode + " · H = " + terms);
        add(host, "p", "A = " + C.n(a, 2) + " " + hUnit + " · B = " + C.n(b, 3) + " " + hUnit + "·" + uUnit
            + " · C = " + C.n(c, 4) + " " + hUnit + "/(" + uUnit + ")", "micro");
        add(host, "p", "u = " + C.n(u, 2) + " " + uUnit + " · H attesa = " + C.n(predicted, 3) + " " + hUnit
            + " · N atteso = " + C.n(length / predicted, 0));
        add(host, "p", "Verde: H totale. Blu: diffusione longitudinale. Arancio: trasferimento di massa. Viola, quando presente: percorsi multipli.", "micro");
        add(host, "p", "Rs ≈ 1,18·ΔtR/(w½,₁ + w½,₂), dalle larghezze a metà altezza.");
        if (valid) add(host, "p", "N ≈ 5,545·(tR/w½)² per picchi quasi gaussiani · H = L/N · k = (tR − tM)/tM.");
        if (!valid) {
            add(host, "p", "Il punto H–u è un riferimento iniziale. Con il programma attivo il pannello riporta larghezze e risoluzione dei picchi simulati.", "micro");
            return;
        }
        if (state.status !== "finished" || state.pending || !run.detected.length) return;
        const label = add(host, "label", "Scegli il picco per il calcolo");
        const choices = add(label, "select");
        run.detected.forEach((p, i) => option(choices, i, p.name));
        const calculation = add(host, "p");
        function update() {
            const peak = run.detected[Number(choices.value)];
            const ratio = peak.after / peak.before;
            if (ratio < 0.8 || ratio > 1.25) {
                calculation.textContent = "Il picco è asimmetrico (coda/fronte " + C.n(ratio) + "). "
                    + "Per N e H seleziona un picco quasi simmetrico.";
                return;
            }
            const n = 5.545 * (peak.time / peak.halfWidth) ** 2;
            calculation.textContent = "tM " + C.n(run.holdUp, 3) + " min · N = 5,545 × (" + C.n(peak.time, 3) + " / "
                + C.n(peak.halfWidth, 3) + ")² = " + C.n(n, 0) + " · H = " + C.n(length / n, 3)
                + " " + hUnit + " · k = " + C.n((peak.time - run.holdUp) / run.holdUp);
        }
        choices.addEventListener("change", update);
        update();
    }

    function diagnosticLabel(run) {
        return (run.blank ? "Bianco" : "Campione") + (run.scenario ? " · " + run.scenario.label : "");
    }

    function results() {
        const state = current();
        const r = state.result;
        data.replaceChildren();
        if (state.compare) {
            if ([state.a, state.b].some(run => run.diagnostic)) {
                table(data, ["Corsa", "Traccia", "Metodo"], [state.a, state.b].map((run, i) => [
                    i ? "B" : "A", diagnosticLabel(run), differences(run, i ? state.a : state.b)
                ]));
                return;
            }
            table(data, ["Corsa", "Campione", "Risultato", "Impostazioni diverse"], [
                ["A", state.a.sample?.name || sample().name, C.compareText(state.a), differences(state.a, state.b)],
                ["B", state.b.sample?.name || sample().name, C.compareText(state.b), differences(state.b, state.a)]
            ]);
            if (state.a.kind === "paper" && state.a.sample === state.b.sample) {
                const delta = state.b.quality - state.a.quality;
                add(data, "p", delta > 0 ? "Qualità della corsa B: +" + delta + " punti rispetto ad A."
                    : delta < 0 ? "Qualità della corsa B: " + delta + " punti rispetto ad A."
                        : "Le due corse hanno lo stesso punteggio di qualità.", "micro");
            }
            if (state.a.kind === "column" && state.a.sample === state.b.sample && !state.a.early && !state.b.early) {
                const delta = state.b.critical - state.a.critical;
                add(data, "p", "Variazione di Rs minimo (B − A): " + (delta > 0 ? "+" : "") + C.n(delta, 3) + ".", "micro");
            }
            return;
        }
        if (!r || state.status === "running" || state.status === "paused") return;
        if (r.error) {
            add(data, "p", r.error);
            return;
        }
        if (r.diagnostic) {
            add(data, "p", diagnosticLabel(r));
            if (r.limitation) add(data, "p", r.limitation);
            else if (r.scenario) {
                const diagnosis = add(data, "details", null, "scheda-metodo");
                add(diagnosis, "summary", "Verifica dell’ipotesi");
                add(diagnosis, "p", r.scenario.observation);
                add(diagnosis, "p", r.scenario.diagnosis);
                if (r.scenario.source) {
                    const source = add(diagnosis, "a", "Guida tecnica");
                    source.href = r.scenario.source;
                    source.target = "_blank";
                    source.rel = "noopener noreferrer";
                }
            } else add(data, "p", "Bianco con lo stesso metodo, senza analiti. La linea di base ideale del modello è a zero.");
            return;
        }
        if (r.kind === "paper") {
            planarResults(r, state);
            return;
        }
        if (r.kind === "column") {
            columnResults(r);
            return;
        }
        add(data, "p", "Ultima banda eluita a " + C.n(r.lastElution, 2) + " min · fine corsa a " + C.n(r.end, 1)
            + " min · " + r.detected.length + "/" + r.peaks.length + " composti rilevati.");
        if (r.kind === "hplc") add(data, "p", (r.settings.injectionMode === "manual" ? "Valvola a sei vie · loop pieno " : "Autocampionatore · iniezione ")
            + C.n(r.injectionVolume, 0) + " µL.", "micro");
        if (!r.detected.length) {
            add(data, "p", "Il rivelatore impostato non fornisce un segnale sufficiente per questa miscela.");
        } else {
            const summary = r.kind === "gc"
                ? "Tempo morto del modello " + C.n(r.holdUp, 3) + " min."
                : "Pressione massima " + C.n(r.maxPressure, 0) + " bar · ritardo di miscelazione " + C.n(r.dwell, 2) + " min.";
            add(data, "p", summary);
            if (r.extra) add(data, "p", "Canale C " + r.extra.third + "% di " + r.extra.solvent
                + " · Canale D " + r.extra.fourth + "% di tampone concentrato.", "micro");
            table(data, ["Picco", "Composto modello", "tR (min)", "w½ (min)", "Area", "Rs dal precedente", "Coda/fronte"],
                r.detected.map((p, i) => [
                    String(i + 1), p.name, C.n(p.time, 3), C.n(p.halfWidth, 3), C.n(p.area, 4),
                    i ? C.n(r.resolutions[i - 1].value, 2) : "—", C.n(p.after / p.before, 2)
                ]));
        }
        if (r.kind === "gc" && r.detected.length) {
            const label = add(data, "label", "Sovrapponi lo standard simulato", "standard");
            const select = add(label, "select");
            option(select, "", "Nessuno");
            r.detected.forEach((p, i) => option(select, i, p.name));
            if (state.standard) select.value = String(r.detected.indexOf(state.standard));
            select.addEventListener("change", () => {
                state.standard = select.value === "" ? null : r.detected[Number(select.value)];
                draw();
            });
        }
        if (["dad", "ms"].includes(r.settings.detector)) {
            const candidates = r.detected.filter(p => r.settings.detector === "dad" ? p.uv : p.ions?.length);
            if (!candidates.length) return;
            const section = add(data, "details");
            add(section, "summary", "Spettro del picco");
            const label = add(section, "label", "Picco da visualizzare");
            const select = add(label, "select");
            candidates.forEach((p, i) => option(select, i, p.name));
            const canvas = add(section, "canvas", null, "spettro");
            canvas.setAttribute("role", "img");
            canvas.setAttribute("aria-label", "Spettro simulato");
            const drawSpectrum = () => C.spectrum(canvas, candidates[Number(select.value)], r.settings.detector);
            section.addEventListener("toggle", () => requestAnimationFrame(drawSpectrum));
            select.addEventListener("change", drawSpectrum);
        }
    }

    function capacitySummary(run) {
        return "Carico " + C.n(run.settings.load, 0) + " mg / capacità indicativa " + C.n(run.capacity, 1)
            + " mg · " + C.n(run.loadRatio * 100, 0) + "%";
    }

    function columnResults(run) {
        const {detected, peaks, settings} = run;
        add(data, "p", run.mix + " · portata " + C.n(settings.flow, 1) + " mL/min · velocità lineare "
            + C.n(run.speed, 1) + " cm/min · volume raccolto " + C.n(run.endVolume, 0) + " mL.");
        add(data, "p", "Resistenza relativa al flusso " + C.n(run.resistance, 2) + ".", "micro");
        const capacity = add(data, "div", null, "colonna-capacita" + (run.loadRatio > 1 ? " sovraccarico" : ""));
        add(capacity, "strong", capacitySummary(run));
        const gauge = add(capacity, "progress");
        gauge.max = 100;
        gauge.value = Math.min(100, run.loadRatio * 100);
        gauge.setAttribute("aria-label", "Carico rispetto alla capacità indicativa");
        add(capacity, "p", C.n(run.stationaryMass, 2) + " g di fase stazionaria nel modello. "
            + (run.loadRatio > 1 ? "Sovraccarico: controlla l’allargamento e il fronting." : "Carico entro la capacità indicativa."), "micro");
        add(data, "p", "Marcatore non trattenuto · tM = " + C.n(run.holdUp / settings.flow, 3) + " min · VM = "
            + C.n(run.holdUp, 3) + " mL. Volume stazionario di riferimento VS = " + C.n(run.phaseVolume, 3) + " mL.");
        const legend = add(data, "div", null, "legenda-colonna");
        peaks.forEach(p => add(legend, "span", p.name).style.setProperty("--composto", p.color));
        const measurements = detected.map((p, i) => {
            const shape = p.after / p.before;
            const symmetric = shape >= 0.8 && shape <= 1.25;
            const plates = symmetric ? 5.545 * (p.volume / p.halfWidth) ** 2 : NaN;
            return [String(i + 1), p.name, C.n(p.time, 3), C.n(p.volume, 3),
                C.n(p.correctedTime, 3), C.n(p.correctedVolume, 3), C.n(p.k, 3), C.n(p.distribution, 3),
                C.n(p.halfWidth, 3), C.n(shape, 3), C.n(plates, 0), C.n(settings.length / plates, 3),
                i ? C.n(run.pairs[i - 1].alpha, 3) : "—", i ? C.n(run.pairs[i - 1].value, 3) : "—"];
        });
        if (measurements.length) table(data,
            ["Picco", "Composto", "tR (min)", "VR (mL)", "t′R (min)", "V′R (mL)", "k", "KC app.", "w½ (mL)",
                "Coda/fronte", "N stimato", "H (cm)", "α dal precedente", "Rs dal precedente"], measurements);
        if (run.early) add(data, "p", "Bande non ancora raccolte completamente: "
            + peaks.filter(p => !detected.includes(p)).map(p => p.name).join(", ") + ".", "micro");
        const formulas = add(data, "details", null, "colonna-formule");
        add(formulas, "summary", "Definizioni e formule per la colonna liquida");
        add(formulas, "p", "Ritenzione totale. tR si misura all’apice dal caricamento. VR = Q × tR con Q costante.");
        add(formulas, "p", "Tempo e volume morto. tM è il tempo del marcatore non trattenuto e VM = Q × tM.");
        add(formulas, "p", "Ritenzione corretta. t′R = tR − tM e V′R = VR − VM. Fattore di ritenzione k = t′R/tM = V′R/VM.");
        add(formulas, "p", "Costante di distribuzione KC = cS/cM all’equilibrio. Nel modello lineare k = KC × VS/VM. "
            + "Per i solidi si usa un volume stazionario efficace e si riporta KC apparente, specialmente sotto sovraccarico.");
        add(formulas, "p", "Selettività α = k₂/k₁. Risoluzione stimata Rs = 1,18 × (VR₂ − VR₁)/(w½,₁ + w½,₂). "
            + "w½ è la larghezza del picco a metà altezza, nelle stesse unità di VR.");
        add(formulas, "p", "Efficienza: N ≈ 5,545 × (VR/w½)² per picchi quasi simmetrici, H = L/N. "
            + "Rapporto coda/fronte a metà altezza: valori sopra 1 indicano una coda più larga, valori sotto 1 un fronte più largo.");
        const list = add(data, "details");
        add(list, "summary", "Composizione delle singole provette (mg)");
        table(list, ["Provetta", "Intervallo (mL)", ...peaks.map(p => p.name)], run.fractions.map((row, i) => [
            String(i + 1), (i * run.tubeVolume) + "–" + ((i + 1) * run.tubeVolume),
            ...row.map((fraction, j) => C.n(fraction * peaks[j].mass, 2))
        ]));
    }

    function planarResults(run, state) {
        add(data, "p", run.support + " · " + run.mix + " · fronte " + C.n(run.frontDistance, 1)
            + " cm · qualità " + run.quality + "/100.");
        if (run.immersed) {
            add(data, "p", run.finish);
            return;
        }
        const read = add(data, "div", null, "lettura-planare");
        const lane = add(read, "label", "Scansiona la traccia");
        const select = add(lane, "select");
        option(select, "mix", "Campione");
        run.references.forEach(ref => option(select, ref.label, "Riferimento " + ref.label + " · " + ref.dye.name));
        select.value = state.planarTrack;
        const distance = add(read, "label", "Cursore dalla linea di deposito");
        const cursor = add(distance, "input");
        cursor.type = "range";
        cursor.min = 0;
        cursor.max = run.frontDistance;
        cursor.step = 0.05;
        cursor.value = state.planarCursor ?? 0;
        const where = add(read, "output", state.planarCursor === null ? "— cm" : C.n(state.planarCursor) + " cm");
        cursor.addEventListener("input", () => {
            state.planarCursor = cursor.valueAsNumber;
            where.textContent = C.n(state.planarCursor) + " cm";
            draw();
        });
        const measurements = add(data, "div");
        const describe = () => {
            const peaks = select.value === "mix" ? run.peaks : [run.references.find(ref => ref.label === select.value).peak];
            measurements.replaceChildren();
            table(measurements, ["Picco", "Distanza apice (cm)", "Larghezza a metà altezza (cm)", "Forma"],
                peaks.map((p, i) => [
                    i + 1, C.n(p.rf * run.frontDistance, 2),
                    C.n(1.1774 * (p.before + p.after) * run.frontDistance, 2), C.planarShape(p)
                ]));
        };
        select.addEventListener("change", () => {
            state.planarTrack = select.value;
            describe();
            draw();
        });
        describe();
        add(data, "p", "Il profilo simula una scansione ottica della traccia. Fronting: allargamento verso il fronte. Tailing: coda verso il deposito.", "micro");
        add(data, "p", "Il punteggio didattico premia macchie risolte, simmetriche e lontane dagli estremi. Vicino a una sovrapposizione, le distanze sono stime del modello.", "micro");
    }

    function rewards() {
        const state = current();
        const panel = get("premi");
        const host = get("dettaglio-premi");
        const badge = get("stelle-corsa");
        const diagnostic = state.compare ? state.a.diagnostic || state.b.diagnostic : state.result?.diagnostic;
        panel.hidden = diagnostic || (!state.compare && state.status !== "finished");
        host.replaceChildren();
        badge.textContent = "";
        if (panel.hidden) return;
        if (state.compare) {
            const runs = [state.a, state.b].map(C.reward);
            const summary = r => r.earned ? r.earned.length + "/3 stelle" + (r.balanced ? " · Metodo equilibrato" : "") : "—";
            table(host, ["Premio", "Corsa A", "Corsa B"], [
                ["Totale", ...runs.map(summary)],
                ...["Selettività", "Efficienza", "Simmetria"].map((name, i) => [
                    name,
                    ...runs.map(r => {
                        const c = r.criteria?.[i];
                        return c ? (c.won ? "★ Ottenuta" : "Non ottenuta") + " · " + c.metric + " " + c.value : r.reason;
                    })
                ])
            ]);
            if (state.a.kind === "column") table(host, ["Risoluzione", "Corsa A", "Corsa B"], [[
                "Premio «Separazione completa»", ...[state.a, state.b].map(r =>
                    !r.early && r.critical >= 1.5 ? "Ottenuto · Rs min " + C.n(r.critical) : "Da ottenere")
            ]]);
            return;
        }
        const result = C.reward(state.result);
        if (result.reason) {
            add(host, "p", result.reason);
            return;
        }
        badge.textContent = "★ " + result.earned.length + "/3";
        const list = add(host, "ul", null, "obiettivi-corsa");
        result.criteria.forEach(criterion => {
            const item = add(list, "li", null, criterion.won ? "ottenuto" : "");
            add(item, "strong", criterion.name);
            add(item, "span", criterion.won ? "★ Stella ottenuta" : "Stella da ottenere");
            add(item, "p", criterion.metric + ": " + criterion.value + " · obiettivo " + criterion.target, "prestazione");
            if (!criterion.won) add(item, "p", criterion.advice, "micro");
        });
        if (result.balanced) {
            add(host, "p", "Premio «Metodo equilibrato» · tre stelle e separazione riuscita.", "metodo-equilibrato");
        } else if (result.earned.length === 3) {
            add(host, "p", "Per il premio «Metodo equilibrato» completa anche la separazione richiesta.", "micro");
        }
        if (state.result.kind === "column") {
            const run = state.result;
            add(host, "p", (run.critical >= 1.5 ? "Premio «Separazione completa» ottenuto. "
                : "Premio «Separazione completa» da ottenere. ")
                + "Rs minimo " + C.n(run.critical, 3) + " · obiettivo ≥ 1,5 per tutte le coppie.", "metodo-equilibrato");
            const record = columnRecords.get(run.sample);
            if (Number.isFinite(record)) add(host, "p", (run.newRecord ? "Nuovo record per questo campione. " : "")
                + "Miglior Rs minimo nella sessione: " + C.n(record, 3) + ".", "micro");
        }
        add(host, "p", "Le soglie delle stelle sono criteri didattici del gioco.", "micro");
    }

    function changes(a, b) {
        const fields = level().groups.flatMap(group => group.controls);
        const changed = fields.filter(f => a.settings[f.key] !== b.settings[f.key] && (!f.when || f.when(a.settings)));
        return changed.map(f => {
            const choices = typeof f.options === "function" ? f.options(a.settings) : f.options;
            const choice = choices?.find(([key]) => key === a.settings[f.key]);
            return f.label + " " + (choice?.[1] || formatControl(a.settings[f.key], f.unit));
        });
    }

    function differences(a, b) {
        return changes(a, b).join(" · ") || "Stesse impostazioni";
    }

    function clearAdvisor() {
        advisorVersion++;
        get("proposta-metodo").replaceChildren();
        get("cerca-metodo").disabled = ["running", "paused"].includes(current().status);
    }

    function estimateText(run) {
        if (run.error) return run.error;
        const time = run.kind === "paper" ? "" : " · " + C.n(run.end, 1) + " min";
        const medals = C.reward(run).earned;
        const quality = ["gc", "hplc"].includes(run.kind) ? C.instrumentQuality(run) : null;
        const metrics = quality ? " · Distanza relativa minima " + C.n(100 * quality.spacing, 2)
            + "% · Larghezza relativa massima " + C.n(100 * quality.width, 2) + "%" : "";
        return C.compareText(run) + time + (medals ? " · " + medals.length + "/3 stelle" : "") + metrics;
    }

    function advise() {
        clearAdvisor();
        const token = advisorVersion;
        const host = get("proposta-metodo");
        const trigger = get("cerca-metodo");
        const state = current();
        const kind = id;
        const specimen = sample();
        trigger.disabled = true;
        add(host, "p", "Confronto i metodi per " + specimen.name.toLowerCase() + "…");
        setTimeout(() => {
            if (token !== advisorVersion) return;
            const result = C.suggestMethod(kind, state.settings, specimen);
            trigger.disabled = false;
            host.replaceChildren();
            if (result.best.run.error) {
                add(host, "p", "Tra le " + result.checked + " configurazioni provate nessuna ha prodotto una corsa valida.");
                return;
            }
            add(host, "strong", result.improves ? "Metodo consigliato" : "Il metodo attuale è il migliore tra quelli provati");
            add(host, "p", "Attuale: " + estimateText(result.before.run));
            function showProposal(candidate, label, action) {
                add(host, "p", label + " · " + estimateText(candidate.run));
                if (!C.reward(candidate.run).resolved) {
                    add(host, "p", "La proposta richiede ancora ottimizzazione per raggiungere il traguardo di separazione.", "micro");
                }
                const detail = add(host, "details");
                detail.open = candidate === result.best;
                add(detail, "summary", "Parametri da cambiare");
                const list = add(detail, "ul");
                changes(candidate, result.before).forEach(item => add(list, "li", item));
                button(host, action, () => {
                    if (token !== advisorVersion) return;
                    state.settings = {...candidate.settings};
                    edited(true);
                    setStatus("Metodo consigliato applicato. Avvia la corsa per verificare la previsione.");
                    get("avvia").focus({preventScroll: true});
                });
            }
            if (result.improves) showProposal(result.best, "Proposta", "Applica metodo");
            const program = result.bestProgram;
            if (program && program !== result.best && program !== result.before && C.reward(program.run).resolved) {
                showProposal(program, kind === "gc" ? "Alternativa con programma del forno" : "Alternativa in gradiente", "Applica programma");
            }
            add(host, "p", result.checked + " configurazioni nel modello didattico.", "micro");
            if (kind === "gc" || kind === "hplc") {
                add(host, "p", "Tra le corse ben risolte si favoriscono la configurazione strumentale attuale e il tempo totale, compresi il programma del forno in GC e il riequilibrio in HPLC. Se il metodo attuale è già idoneo, la proposta deve conservare i picchi attesi e un Rs di almeno 1,5, con variazioni contenute della risoluzione, della distanza tra gli apici e della larghezza dei picchi.", "micro");
            } else if (kind === "colonna") {
                add(host, "p", "Priorità ai componenti attesi, alla separazione e alle stelle. Fra metodi ben risolti conta anche la durata.", "micro");
            }
        }, 25);
    }

    function task() {
        const root = get("prova");
        const state = current();
        root.replaceChildren();
        if (state.status === "running" || state.status === "paused") {
            add(root, "p", "Completa la corsa per accedere ai risultati della missione.");
            return;
        }
        if (state.result?.diagnostic) {
            add(root, "p", "Confronta il campione con il bianco o con una corsa senza imprevisti. Quali segnali si ripresentano?");
            return;
        }
        const ui = {
            root, add, button, form,
            say: (node, text) => add(node, "p", text),
            feedback: message => feedback.textContent = message
        };
        level().task(state.status === "finished" ? state.result : null, ui, sample());
    }

    function refresh() {
        const state = current();
        const run = state.result || state.preview;
        actionState();
        program.hidden = !run.series?.length && run.kind !== "column";
        program.classList.toggle("singolo", run.kind === "gc");
        program.classList.toggle("provette", run.kind === "column");
        program.setAttribute("aria-label", run.kind === "column" ? "Massa raccolta nelle singole provette" : "Condizioni strumentali durante la corsa");
        get("asse-colonna-wrap").hidden = run.kind !== "column";
        results();
        rewards();
        task();
        formulaPanel();
        cameraInfo();
        physical.update();
        draw();
    }

    function snapshot(letter) {
        const state = current();
        if (state.status !== "finished") return;
        state[letter] = state.result;
        actionState();
        setStatus("Corsa salvata come " + letter.toUpperCase() + ". "
            + (state.result.diagnostic ? diagnosticLabel(state.result) : C.compareText(state.result)) + ".");
        if (state.compare) {
            results();
            rewards();
            draw();
        }
    }

    get("guidata").addEventListener("click", () => toggleMode(false));
    get("esperta").addEventListener("click", () => toggleMode(true));
    get("avvia").addEventListener("click", () => begin());
    get("avvia-bianco").addEventListener("click", () => begin(true));
    get("scenario-corsa").addEventListener("change", event => {
        current().scenario = event.target.value;
        setStatus("Imprevisto impostato per la prossima corsa.");
    });
    get("pausa").addEventListener("click", pause);
    get("cerca-metodo").addEventListener("click", advise);
    get("passo").addEventListener("click", step);
    get("reset-corsa").addEventListener("click", resetRun);
    playback.addEventListener("input", draw);
    columnAxis.addEventListener("change", draw);
    get("salva-a").addEventListener("click", () => snapshot("a"));
    get("salva-b").addEventListener("click", () => snapshot("b"));
    get("confronta").addEventListener("click", () => {
        current().compare = !current().compare;
        actionState();
        results();
        rewards();
        draw();
    });
    get("ripristina").addEventListener("click", () => {
        current().settings = {...sample().settings};
        edited(true);
    });
    get("efficienza").addEventListener("toggle", () => requestAnimationFrame(draw));
    samples.addEventListener("change", changeSample);
    window.addEventListener("resize", draw);
    selectLevel(id);
}
