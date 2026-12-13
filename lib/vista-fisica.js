
"use strict";

{
    const C = Crom;
    const models = {
        gc: [
            {name: "Agilent 8890", tile: [0, 0],
                url: "https://www.agilent.com/en/product/gas-chromatography/gc-systems/8890-gc-system",
                oven: [24, 38, 53, 50],
                points: [[36, 20], [57, 19], [47, 62], [65, 72], [89, 39]]},
            {name: "Shimadzu Nexis GC-2030", tile: [1, 0],
                url: "https://www.shimadzu.it/products/gas-chromatography/gas-chromatograph/nexis-gc-2030/index.html",
                oven: [23, 45, 57, 40],
                points: [[30, 18], [50, 16], [46, 65], [63, 76], [89, 40]]},
            {name: "Shimadzu GC-2014", tile: [0, 0], classic: true,
                url: "https://www.shimadzu.com/an/products/gas-chromatography/gas-chromatograph/gc-2014/index.html",
                oven: [18, 29, 46, 63],
                points: [[45, 10], [57, 14], [39, 57], [54, 74], [88, 26]]},
            {name: "Agilent 6850", tile: [1, 0], classic: true,
                url: "https://www.agilent.com/Library/usermanuals/Public/G3430-94038.pdf",
                oven: [30, 30, 31.5, 58],
                points: [[43, 9], [57, 15], [44, 55], [54, 75], [79, 24]]}
        ],
        hplc: [
            {name: "Agilent 1260 Infinity II", tile: [0, 1],
                url: "https://www.agilent.com/about/sustainable-lab-solutions/en/act-1260-Infinity-II-LC.html",
                points: [[48, 15], [47, 43], [43, 59], [69, 64], [48, 86]]},
            {name: "Shimadzu Nexera XR (serie LC-40)", tile: [1, 1],
                url: "https://www.shimadzu.co.kr/products/liquid-chromatography/hplcuhplc/nexera-series/spec.html",
                points: [[50, 14], [43, 42], [58, 57], [45, 70], [60, 86]]},
            {name: "Agilent 1100 Series", tile: [0, 1], classic: true,
                url: "https://www.agilent.com/cs/library/brochures/5980-1798E.pdf",
                points: [[48, 14], [44, 44], [55, 57], [63, 72], [45, 87]]},
            {name: "Shimadzu Prominence LC-20", tile: [1, 1], classic: true,
                url: "https://www.shimadzu.it/150-years/hplc.html",
                points: [[50, 14], [43, 43], [58, 57], [45, 72], [58, 86]]}
        ]
    };
    const equipment = {
        gc: [
            ["Iniettore", "Il campione entra nella corrente di gas. Nella modalità split, una parte va allo scarico.",
                s => "Modalità " + s.inlet + (["valve", "oncolumn"].includes(s.inlet)
                    ? "." : " · temperatura impostata " + s.inletTemp + " °C.")],
            ["Rivelatore", "Riceve i composti dalla colonna e genera il segnale. La posizione effettiva dipende dalla configurazione.",
                s => "Rivelatore selezionato: " + s.detector.toUpperCase() + "."],
            ["Forno", "Il vano termostatato ospita la colonna. La porta consente di accedere alla colonna quando lo strumento è in condizioni appropriate.",
                s => (s.oven === "iso" ? "Isoterma" : "Programma a rampe") + " · temperatura iniziale " + s.temp + " °C."],
            ["Colonna", "La colonna si trova dentro il forno. La sua fase stazionaria modifica la ritenzione dei componenti.",
                s => ({wcot:"WCOT",plot:"PLOT",packed:"impaccata",micro:"microimpaccata"}[s.column])
                    + " · " + C.n(s.length, 1) + " m · diametro interno " + C.n(s.diameter) + " mm."],
            ["Gas di trasporto", "Il gas arriva da una linea esterna al cromatografo. Il controllo pneumatico regola il flusso verso l’iniettore.",
                s => ({he:"Elio",h2:"Idrogeno",n2:"Azoto"}[s.gas]) + " · velocità iniziale " + s.velocity + " cm/s."]
        ],
        hplc: [
            ["Solventi", "I serbatoi contengono le fasi mobili. Le linee scendono verso il degasatore e il sistema di pompaggio.",
                s => C.n(s.start, 0) + "% del canale B all’inizio della corsa."],
            ["Pompa", "La pompa spinge la fase mobile attraverso il sistema. La pressione dipende anche da portata, solvente e colonna.",
                s => (s.pump === "binary" ? "Pompa binaria" : "Pompa quaternaria") + " · " + C.n(s.flow) + " mL/min."],
            ["Iniettore", "Il sistema introduce un volume definito di campione. Con la valvola manuale a sei vie, il loop si riempie in LOAD ed entra nel circuito in INJECT.",
                s => (s.injectionMode === "manual" ? "Valvola a sei vie · loop pieno " : "Autocampionatore · volume iniettato ")
                    + C.n(C.hplcInjectionVolume(s), 0) + " µL."],
            ["Colonna", "Il vano termostatato contiene la colonna. La forma o la posizione del vano varia con i moduli montati.",
                s => "Colonna " + s.column.toUpperCase() + " · " + s.length + " mm · " + s.temp + " °C."],
            ["Rivelatore", "Dopo la colonna, il rivelatore misura la risposta dei componenti che eluiscono.",
                s => "Rivelatore " + s.detector.toUpperCase() + (s.detector === "dad" ? " · " + s.wavelength + " nm." : ".")]
        ]
    };

    C.physicalView = function ({getSettings, getRun, openGroup, redraw}) {
        const get = id => document.getElementById(id);
        const selector = get("modello-fisico");
        const image = get("foto-strumento");
        const panel = get("scena-fisica");
        const control = get("vai-controllo-fisico");
        const layout = get("cornice-strumento");
        const points = get("punti-strumento");
        const list = get("elenco-componenti");
        const detail = get("scheda-componente");
        const dialog = get("dettaglio-componente");
        const drawing = get("disegno-componente");
        const player = C.mechanismPlayer({
            host: drawing, controls: get("controlli-meccanismo"), play: get("avvia-meccanismo"),
            next: get("passo-meccanismo"), caption: get("fase-meccanismo")
        });
        const oven = get("vano-forno-gc");
        const closeOven = get("chiudi-forno-gc");
        const normal = get("scena-schema");
        const states = {
            gc: {model: 0, selected: 0, active: false, ovenOpen: false},
            hplc: {model: 0, selected: 0, active: false}
        };
        let kind = "";
        let defaultTitle = "";
        let inspectionDelay = 0;
        let activeSection = "";

        function node(tag, label, parent) {
            const item = document.createElement(tag);
            if (label) item.textContent = label;
            parent.append(item);
            return item;
        }

        function inspect(index, fromPhoto) {
            clearTimeout(inspectionDelay);
            states[kind].selected = index;
            const opening = fromPhoto && kind === "gc" && (index === 2 || index === 3) && !states.gc.ovenOpen;
            if (opening) {
                void oven.offsetWidth;
                setOven(true);
            }
            update();
            if (!fromPhoto) return;
            if (opening && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
                inspectionDelay = setTimeout(showDetail, 320);
            } else {
                showDetail();
            }
        }

        function setOven(open) {
            states.gc.ovenOpen = open;
            oven.classList.toggle("aperto", open);
            closeOven.hidden = !open || kind !== "gc";
        }

        function definitionList(parent, list) {
            const dl = node("dl", null, parent);
            for (const [label, value] of list) {
                node("dt", label, dl);
                node("dd", value, dl);
            }
            return dl;
        }

        function showDetail(section) {
            if (dialog.open) return;
            const config = getSettings();
            const instrument = states[kind];
            const index = instrument
                ? (section ? equipment[kind].findIndex(item => item[0] === section) : instrument.selected)
                : C.levels[kind].parts.findIndex(part => part[3] === section);
            if (index < 0) return;
            const [name, description] = instrument ? equipment[kind][index]
                : [section, kind === "carta" ? "Camera di sviluppo planare." : "Colonna liquida a bassa pressione."];
            if (instrument) instrument.selected = index;
            activeSection = name;
            const facts = C.componentFacts(kind, name, config, getRun());
            const card = get("scheda-tecnica");
            card.replaceChildren();
            get("titolo-dettaglio-componente").textContent = name;
            get("descrizione-dettaglio").textContent = description;
            node("h4", "Impostazioni della simulazione", card);
            definitionList(card, facts.setup).className = "impostazioni-componente";
            node("h4", "Funzionamento e interpretazione", card);
            definitionList(card, facts.facts);
            const ref = node("a", facts.spec.title + " · indice dell’edizione", card);
            ref.href = facts.spec.url;
            ref.target = "_blank";
            ref.rel = "noopener noreferrer";
            const mechanism = C.mechanism(kind, index, config);
            player.load(mechanism);
            if (!mechanism && instrument) drawing.innerHTML = C.componentDrawing(kind, index, config);
            drawing.setAttribute("aria-label", "Schema di dettaglio: " + name);
            dialog.showModal();
            get("chiudi-dettaglio").focus();
        }

        function renderModel() {
            const state = states[kind];
            const model = models[kind][state.model];
            const asset = model.classic ? "assets/cromatografi-classici.jpg" : "assets/cromatografi.jpg";
            if (image.getAttribute("src") !== asset) image.src = asset;
            image.alt = "Vista illustrativa del modello " + model.name;
            layout.style.setProperty("--foto-x", model.tile[0] ? "-100%" : "0%");
            layout.style.setProperty("--foto-y", model.tile[1] ? "-100%" : "0%");
            get("scheda-produttore").href = model.url;
            oven.hidden = !model.oven;
            if (model.oven) {
                ["left", "top", "width", "height"].forEach((key, i) => oven.style[key] = model.oven[i] + "%");
                oven.dataset.front = model.classic ? "classico" : state.model === 1 ? "chiaro" : "scuro";
                setOven(state.ovenOpen);
            } else {
                closeOven.hidden = true;
            }
            points.replaceChildren();
            list.replaceChildren();
            equipment[kind].forEach(([name], i) => {
                const [x, y] = model.points[i];
                const point = node("button", String(i + 1), points);
                point.type = "button";
                point.style.left = x + "%";
                point.style.top = y + "%";
                point.setAttribute("aria-label", "Ispeziona " + name);
                point.title = name;
                point.addEventListener("click", () => inspect(i, true));
                const caption = node("button", name, list);
                caption.type = "button";
                caption.addEventListener("click", () => inspect(i, false));
            });
            update();
        }

        function update() {
            if (panel.hidden || !states[kind]) return;
            const index = states[kind].selected;
            const [name, description, values] = equipment[kind][index];
            const config = getSettings();
            const manual = kind === "hplc" && config.injectionMode === "manual";
            get("valvola-banco").hidden = !manual;
            if (kind === "hplc") {
                const [x, y] = manual ? [86, 51] : models[kind][states[kind].model].points[2];
                points.children[2].style.left = x + "%";
                points.children[2].style.top = y + "%";
            }
            [points, list].forEach(group => [...group.children].forEach((item, i) =>
                item.setAttribute("aria-pressed", i === index)));
            detail.replaceChildren();
            node("h4", name, detail);
            node("p", description, detail);
            const summary = C.componentFacts(kind, name, config, getRun()).setup.slice(0, 3)
                .map(([key, value]) => key + " · " + value).join("  |  ");
            node("p", summary || values(config), detail).className = "micro";
            control.textContent = "Vai ai comandi · " + name;
        }

        function display() {
            clearTimeout(inspectionDelay);
            const state = states[kind];
            get("viste-strumento").hidden = !state;
            const active = Boolean(state?.active);
            normal.hidden = active;
            panel.hidden = !active;
            get("vista-schema").setAttribute("aria-pressed", !active);
            get("vista-fisica").setAttribute("aria-pressed", active);
            get("strumento-titolo").textContent = active
                ? (kind === "gc" ? "Gascromatografo" : "Cromatografo liquido") + " · vista fisica" : defaultTitle;
            if (active) renderModel();
        }

        get("vista-schema").addEventListener("click", () => {
            states[kind].active = false;
            display();
            redraw();
        });
        get("vista-fisica").addEventListener("click", () => {
            states[kind].active = true;
            display();
            redraw();
        });
        selector.addEventListener("change", () => {
            clearTimeout(inspectionDelay);
            states[kind].model = Number(selector.value);
            if (kind === "gc") setOven(false);
            renderModel();
        });
        closeOven.addEventListener("click", () => {
            clearTimeout(inspectionDelay);
            setOven(false);
            list.children[states.gc.selected]?.focus();
        });
        get("apri-dettaglio-fisico").addEventListener("click", () => showDetail());
        get("chiudi-dettaglio").addEventListener("click", () => dialog.close());
        dialog.addEventListener("close", player.stop);
        get("vai-controllo-dettaglio").addEventListener("click", () => {
            dialog.close();
            openGroup(activeSection);
        });
        control.addEventListener("click", () => openGroup(equipment[kind][states[kind].selected][0]));
        return {
            inspectScheme: section => showDetail(section),
            select(next, title) {
                kind = next;
                defaultTitle = title;
                selector.replaceChildren();
                if (models[kind]) [false, true].forEach(classic => {
                    const group = node("optgroup", null, selector);
                    group.label = classic ? "Modelli classici" : "Modelli recenti";
                    models[kind].forEach((model, i) => {
                        if (Boolean(model.classic) === classic) node("option", model.name, group).value = i;
                    });
                });
                if (states[kind]) selector.value = states[kind].model;
                display();
            },
            update
        };
    };
}
