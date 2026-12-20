"use strict";

{
    const C = Crom;
    const gcGuide = "https://www.agilent.com/cs/library/usermanuals/public/7890B_Troubleshooting.pdf#page=50";
    const hplcGuide = "https://www.merckmillipore.com/deepweb/assets/sigmaaldrich/product/documents/247/496/030649-merc150234-hplc-troubleshooting-guide-online-mk.pdf#page=20";
    const scenarios = {
        bleed: {
            label: "Bleeding della colonna GC", techniques: ["gc"],
            observation: "La linea di base sale quando il forno si scalda e può restare elevata durante l’ultimo plateau. Il fenomeno può essere visibile anche nel bianco.",
            diagnosis: "Il rilascio di prodotti dalla fase stazionaria aumenta alle temperature più alte. Per verificare, ripeti il programma senza iniezione, confronta il fondo con un bianco storico e controlla i limiti termici della colonna e possibili ingressi di ossigeno. Una salita del fondo può avere più cause.",
            source: gcGuide
        },
        carryover: {
            label: "Carryover · picco fantasma", techniques: ["gc", "hplc"],
            observation: "Compare un picco aggiuntivo, anche nel bianco. Nel modello rappresenta un residuo della corsa precedente.",
            diagnosis: "In laboratorio, inietta un bianco subito dopo un campione molto concentrato e confronta il tempo di ritenzione. Se il picco diminuisce nei bianchi successivi, controlla il lavaggio dell’ago e il percorso d’iniezione. In GC considera anche la contaminazione dell’iniettore e composti rimasti in colonna.",
            source: "https://www.agilent.com/cs/library/support/documents/a16039.pdf"
        },
        bubble: {
            label: "Bolle nella cella del rivelatore HPLC", techniques: ["hplc"],
            observation: "Il segnale presenta impulsi brevi e irregolari, visibili anche nel bianco.",
            diagnosis: "Una bolla nella cella può perturbare la misura. In laboratorio, confronta un bianco dopo il degasaggio della fase mobile e lo spurgo secondo le indicazioni del costruttore. Anche un disturbo elettrico può produrre impulsi.",
            source: hplcGuide
        },
        drift: {
            label: "Deriva della linea di base in gradiente UV", techniques: ["hplc"],
            observation: "La linea di base segue la variazione della composizione che arriva al rivelatore. La deriva compare anche nel bianco.",
            diagnosis: "A una certa lunghezza d’onda i solventi o gli additivi possono contribuire diversamente all’assorbanza. Esegui lo stesso gradiente con un bianco e confronta il profilo con una seconda lunghezza d’onda adatta agli analiti. Il simulatore rappresenta una deriva positiva.",
            source: hplcGuide
        },
        clipping: {
            label: "Saturazione del segnale · apice piatto", techniques: ["gc", "hplc"],
            observation: "I picchi più grandi raggiungono lo stesso limite e presentano un apice piatto. Nel bianco il segnale resta piatto vicino a zero.",
            diagnosis: "Il segnale supera il campo di misura. Ripeti con campione diluito o con una quantità iniettata minore e verifica il ritorno alla risposta lineare prima di usare le aree.",
            source: null
        }
    };

    C.scenarioChoices = kind => Object.entries(scenarios).filter(([, scenario]) => scenario.techniques.includes(kind));

    C.withScenario = function (run, key, blank) {
        if (run.error || !["gc", "hplc"].includes(run.kind) || (!key && !blank)) return run;
        const scenario = scenarios[key];
        const reference = Math.max(0.1, C.signalCeiling(run.peaks, run.end));
        const pulse = (time, position, width) => C.gauss(time, position * run.end, Math.max(0.008, width * run.end));
        let response = (_, signal) => signal;
        let limitation = "";

        if (key === "bleed") {
            if (run.settings.technique === "gsc") {
                limitation = "Scegli GLC per osservare il bleeding del film stazionario.";
            } else {
                const initial = run.ovenAt(0);
                const bleed = temperature => Math.exp((Math.min(temperature, 360) - 260) / 46);
                response = (time, signal) => signal + 0.72 * reference * Math.max(0, bleed(run.ovenAt(time)) - bleed(initial));
                if (run.ovenProgram.points.every(([, temperature]) => temperature === initial)) {
                    limitation = "La corsa isoterma mostra un fondo costante nel modello. Prova un programma del forno con una rampa.";
                }
            }
        } else if (key === "carryover") {
            response = (time, signal) => signal + 0.44 * reference * pulse(time, 0.62, 0.013);
        } else if (key === "bubble") {
            response = (time, signal) => signal + reference * (
                0.64 * pulse(time, 0.23, 0.003) + 0.37 * pulse(time, 0.49, 0.005) + 0.52 * pulse(time, 0.76, 0.003));
        } else if (key === "drift") {
            const delay = run.holdUp;
            const initial = run.deliveredAt(0);
            const varied = Array.from({length: 101}, (_, i) => run.deliveredAt(run.end * i / 100))
                .some(value => Math.abs(value - initial) > 0.001);
            if (run.settings.detector !== "dad" || !varied) {
                limitation = "Imposta un rivelatore UV/DAD e un gradiente che cambi la composizione durante la corsa.";
            } else {
                response = (time, signal) => signal + 0.9 * reference *
                    Math.abs(run.deliveredAt(Math.max(0, time - delay)) - initial) / 100;
            }
        } else if (key === "clipping") {
            response = (_, signal) => Math.min(signal, 0.52 * reference);
        }

        return {...run, peaks: blank ? [] : run.peaks, detected: blank ? [] : run.detected,
            blank, scenario, limitation, response, reference, diagnostic: true,
            finish: blank ? "Bianco completato. Osserva il segnale e confrontalo con la corsa del campione."
                : "Corsa diagnostica completata. Osserva il cromatogramma e apri la scheda di verifica."};
    };
}
