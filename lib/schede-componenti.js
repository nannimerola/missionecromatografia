"use strict";

{
    const C = Crom;
    const book = "https://staticmy.zanichelli.it/catalogo/assets/9788808520722_02_IND.pdf";
    const source = (chapter, page) => ({
        title: "Cozzi, Protti, Ruaro · cap. " + chapter + ", " + page,
        url: book + "#page=" + (chapter === 22 ? 7 : 6)
    });
    const data = (spec, principle, signal, check, limit) => ({
        spec,
        facts: [["Principio", principle], ["Che cosa misura", signal], ["Che cosa controllare", check], ["Nel simulatore", limit]]
    });
    const detectors = {
        fid: data(source(21, "pp. 388–391"),
            "Nella fiamma di idrogeno e aria molti composti organici producono specie cariche. Un campo elettrico guida le cariche al collettore.",
            "Corrente di ionizzazione. La risposta è legata al flusso di massa dei composti e alla loro struttura. Il rivelatore è distruttivo.",
            "Gas permanenti, acqua e anidride carbonica danno risposte nulle o deboli. Confronta le aree soltanto usando fattori di risposta o una taratura.",
            "La risposta è relativa. Il parametro del gas ausiliario modifica il segnale virtuale e non rappresenta una regolazione separata di idrogeno e aria."),
        tcd: data(source(21, "pp. 385–388"),
            "Il filamento nel canale del campione scambia calore con il gas. Il canale di riferimento riceve il solo carrier. Il confronto delle resistenze può essere realizzato con un ponte elettrico.",
            "Differenza di conducibilità termica tra effluente e carrier. La polarità del segnale può cambiare. Il TCD è in generale non distruttivo.",
            "La risposta dipende dalla coppia analita–carrier e dalla stabilità di flusso e temperatura. Scegli un gas che dia contrasto con i composti da misurare.",
            "Il TCD e l’HWD del laboratorio Porapak sono rappresentati con picchi positivi. Il modello non simula l’intero ponte né l’inversione del segnale."),
        ecd: data(source(21, "pp. 385–391"),
            "Nella cella si forma una corrente elettronica di fondo. Le molecole con affinità elettronica possono catturare parte degli elettroni e perturbare il segnale.",
            "Diminuzione della corrente o, negli strumenti a impulsi, variazione della frequenza necessaria per mantenerla. Elevata sensibilità verso molti composti alogenati.",
            "La risposta dipende molto dalla struttura e dalla purezza del gas. Un picco ECD, da solo, non identifica una molecola.",
            "Il grafico mostra positivamente l’entità della perturbazione. Non rappresenta la corrente fisica assoluta né il circuito a impulsi."),
        "gc-ms": data(source(21, "pp. 385–391"),
            "L’effluente gassoso entra nella sorgente. In EI l’impatto elettronico genera ioni, spesso con frammentazione. L’analizzatore li separa per m/z.",
            "Il TIC somma le intensità degli ioni acquisiti. Una traccia per m/z seleziona uno ione; lo spettro confronta i frammenti di un picco.",
            "Usa più informazioni per l’identificazione: frammenti, ordine di eluizione, indice di ritenzione e confronto con uno standard.",
            "Le tracce e gli ioni diagnostici sono simulati. Non sono spettri validati o risultati di libreria."),
        dad: data(source(22, "pp. 434–437"),
            "La luce attraversa una microcella di flusso. Nel DAD la luce trasmessa viene dispersa da un reticolo e letta da una serie di fotodiodi.",
            "Assorbanza A = log₁₀(I₀/I). Se vale Beer–Lambert, A = εbc. Il DAD può fornire sia il cromatogramma a una lunghezza d’onda sia lo spettro a un dato tempo.",
            "Verifica lunghezza d’onda, assorbimento della fase mobile, bolle e volume della cella. Confronta più lunghezze d’onda prima di attribuire un picco.",
            "Le bande UV sono approssimate. L’area dipende dalla risposta alla lunghezza d’onda impostata e dal volume iniettato."),
        fld: data(source(22, "pp. 434–438"),
            "Un fascio eccita il fluoroforo. La luce emessa è raccolta in genere a 90° rispetto al fascio di eccitazione per limitare la luce diffusa.",
            "Intensità emessa a una lunghezza d’onda selezionata. L’emissione è generalmente a lunghezza d’onda maggiore dell’eccitazione.",
            "Un componente può essere presente e dare comunque una risposta trascurabile. Controlla entrambe le lunghezze d’onda, la matrice e il quenching.",
            "La risposta è stimata dalla coppia eccitazione/emissione. Quenching, resa quantica e derivatizzazione non sono calcolati."),
        ri: data(source(22, "pp. 434–438"),
            "Una cella contiene l’effluente; l’altra contiene la fase mobile di riferimento. La differenza fra gli indici di rifrazione devia il fascio.",
            "Differenza di indice di rifrazione, Δn. La risposta dipende dal composto, dalla composizione della fase mobile e dalla temperatura.",
            "Mantieni costanti temperatura e composizione. Il gradiente altera la linea di base perché cambia l’indice di rifrazione del solvente.",
            "Il banco blocca il gradiente con RI. La traccia riporta una risposta relativa e non una misura in unità di indice di rifrazione."),
        cond: data(source(22, "pp. 434–435"),
            "Gli ioni trasportano carica nella cella. Nei metodi ionici con soppressione, un modulo a monte riduce il contributo di fondo dell’eluente.",
            "Conducibilità della soluzione. La risposta dipende da concentrazione, mobilità degli ioni e temperatura.",
            "Nel caso EPA confronta la conducibilità soppressa del metodo reale con il segnale relativo mostrato dal simulatore.",
            "Il soppressore è spiegato nello schema, ma la sua chimica e la conducibilità assoluta non sono calcolate."),
        elsd: data(source(22, "pp. 434–435"),
            "L’effluente è nebulizzato. Evapora la fase mobile e il residuo non volatile forma particelle che diffondono la luce.",
            "Intensità della luce diffusa. La risposta è spesso non lineare con la massa e l’analisi è distruttiva.",
            "Servono eluenti sufficientemente volatili. I sali o i tamponi non volatili possono lasciare un residuo e aumentare il fondo.",
            "Il modello rappresenta la rivelazione delle particelle, ma non calcola una curva di risposta ELSD validata."),
        "hplc-ms": data(source(22, "pp. 434–438"),
            "Nell’elettrospray, goccioline cariche perdono solvente fino alla formazione di ioni in fase gassosa. Segue la separazione per m/z.",
            "Intensità ionica per m/z o una traccia ionica complessiva. La risposta dipende dall’efficienza di ionizzazione.",
            "Valuta matrice e additivi. La soppressione ionica può ridurre un segnale anche quando il composto eluisce correttamente.",
            "Il simulatore assegna ai composti una risposta convenzionale; non modella separatamente gli effetti della matrice e della sorgente.")
    };
    const equipment = {
        gc: {
            "Iniettore": [source(21, "pp. 378–383"),
                ["Liner e trasferimento", "Nell’iniezione a caldo il liquido vaporizza nel liner ed è trasportato dal carrier. Struttura e temperatura del liner influenzano vaporizzazione, adsorbimento e allargamento iniziale."],
                ["Split e splitless", "In split il flusso si divide fra colonna e scarico. In splitless lo scarico viene aperto dopo il tempo di trasferimento. Un inserto, una temperatura o un tempo inadeguati possono discriminare i composti."],
                ["Altri ingressi", "La valvola usa un loop per i gas. Headspace indica il prelievo dalla fase vapore. On-column deposita direttamente all’ingresso della colonna; il PTV programma anche la temperatura dell’iniettore."]],
            "Forno": [source(21, "pp. 383–385"),
                ["Controllo termico", "Sensore, riscaldatore e ricircolo dell’aria mantengono il più uniforme possibile la temperatura intorno alla colonna."],
                ["Isoterma o rampe", "L’isoterma mantiene una temperatura costante. Una temperatura iniziale bassa può favorire la separazione dei volatili; una salita successiva accelera l’uscita dei composti trattenuti."],
                ["Fase stazionaria", "La temperatura utilizzabile dipende dalla colonna. Al crescere della temperatura può aumentare il rilascio di fase, modificando la linea di base. Il modello applica limiti propri e non riproduce il bleeding."]],
            "Colonna": [source(21, "pp. 376–377"),
                ["WCOT, PLOT e impaccata", "Una WCOT ha un film sulla parete. Una PLOT ha uno strato poroso sulla parete e un canale libero. La colonna impaccata contiene particelle che possono costituire il solido attivo o supportare un film liquido."],
                ["Diametro e spessore", "Per un film sottile il rapporto di fase β ≈ dᵢ/(4dᶠ), usando le stesse unità. A parità di distribuzione un film più spesso aumenta la ritenzione. Wide-bore indica una geometria della capillare."],
                ["Efficienza", "In una colonna a canale aperto non ci sono cammini multipli tra granuli. Velocità, diffusione e trasferimento di massa determinano comunque l’allargamento di banda."]],
            "Gas di trasporto": [source(21, "pp. 374–375"),
                ["Linea del carrier", "La linea comprende la sorgente del gas, la riduzione di pressione, i sistemi di purificazione e il controllo pneumatico a monte dell’iniettore."],
                ["Trappole", "Umidità, ossigeno e contaminanti organici possono degradare alcune fasi o far aumentare il fondo. Le trappole sono scelte in base al gas e agli inquinanti da rimuovere."],
                ["Modalità di controllo", "Con una rampa, viscosità e condizioni del gas cambiano. Pressione e portata costanti non sono equivalenti. La scelta del carrier incide sull’efficienza e sulla risposta del TCD."]]
        },
        hplc: {
            "Solventi": [source(22, "pp. 427–429"),
                ["Serbatoi e degasaggio", "Il solvente passa dal serbatoio alla pompa attraverso la linea di aspirazione. Il degasaggio limita la formazione di bolle, che possono disturbare l’erogazione o la lettura ottica."],
                ["Compatibilità", "Miscibilità, pH, assorbimento UV, viscosità e sali sono proprietà distinte. La scelta dipende dalla fase stazionaria e dal rivelatore."],
                ["Composizione", "I valori A–D descrivono i canali impostati. Durante un gradiente la composizione cambia prima al miscelatore e poi all’ingresso della colonna."]],
            "Pompa": [source(22, "pp. 428–431"),
                ["Pistoni e valvole", "Le valvole di non ritorno separano aspirazione e mandata. Due pistoni e un controllo della pulsazione rendono la portata più uniforme."],
                ["Miscelazione", "Nel modello binario i flussi vengono combinati dopo il pompaggio; nel quaternario i canali sono dosati a monte. Sono schemi tipici, non definizioni legate al solo numero dei solventi."],
                ["Ritardo e pressione", "Il volume fra miscelatore e colonna produce un ritardo tᵈ = Vᵈ/F. Particelle piccole, portata elevata e solventi viscosi possono aumentare la contropressione."]],
            "Iniettore": [source(22, "pp. 430–433"),
                ["LOAD", "Nella valvola a sei vie la pompa è in comunicazione con la colonna mentre il campione riempie il loop. L’eventuale eccesso raggiunge lo scarico."],
                ["INJECT", "Ruotando il rotore si inserisce il loop nel circuito della fase mobile. L’eluente spinge il volume dosato verso la colonna."],
                ["Banda iniziale", "Volume iniettato, solvente del campione e raccordi contribuiscono alla dispersione. Un solvente del campione troppo forte può deformare il picco."]],
            "Colonna": [source(22, "pp. 417–425 e 432–433"),
                ["Letto, raccordi e precolonna", "I fritti mantengono le particelle nel tubo. Una precolonna compatibile può trattenere particolato e componenti fortemente ritenuti prima della colonna analitica."],
                ["Fase e pori", "Il rivestimento della particella determina le interazioni; in SEC conta soprattutto il volume di pori accessibile. L’impaccamento e la geometria influenzano efficienza, dispersione e pressione."],
                ["Pressione ed efficienza", "A = cammini multipli, B/u = diffusione longitudinale, C·u = trasferimento di massa. Una particella core-shell ha un nucleo solido e uno strato poroso; la minore distanza di diffusione può ridurre il contributo C."]]
        },
        carta: {
            "Camera": [source(19, "pp. 327–339"),
                ["Camera e fronte", "La camera contiene l’eluente liquido e i suoi vapori. La fase mobile risale per capillarità. La saturazione della camera e l’evaporazione possono cambiare il fronte e la riproducibilità."],
                ["Deposito", "L’origine deve restare sopra il livello dell’eluente. Se è immersa, la miscela può disperdersi prima dello sviluppo."],
                ["Misura", "Si misura la distanza dal deposito al centro della macchia e la si divide per la distanza dal deposito al fronte, nella stessa corsa."]]
        },
        colonna: {
            "Colonna": [source(20, "pp. D169 e seguenti"),
                ["Letto e regolazione", "L’eluente attraversa le particelle per gravità o con una pressione moderata. Rubinetto e portata determinano la velocità di attraversamento."],
                ["A valle", "Si raccoglie in provette successive. Una finestra breve può lasciare parte del composto nella colonna o fuori dalle provette selezionate."],
                ["Coeluizione", "Una banda larga può attraversare più frazioni. Valuta insieme purezza e recupero quando decidi quali provette unire."]],
            "Eluente": [source(20, "pp. D169 e seguenti"),
                ["Composizione isocratica", "In questa sezione la composizione della miscela resta costante durante la corsa. Cambiala tra A e B tenendo fisse le altre condizioni."],
                ["Forza e selettività", "La forza influenza la ritenzione complessiva, mentre il tipo di solvente può cambiare la distanza relativa delle bande. Aumentare la forza può ridurre il tempo ma peggiorare la separazione."],
                ["Portata e volume", "A portata costante V = F·t. Un confronto in volume separa l’effetto della portata sul tempo dall’effetto dell’eluente sulla ritenzione in volume."]]
        }
    };
    const number = (value, units = "", digits = 2) => C.n(value, digits) + (units ? " " + units : "");
    function choice(kind, key, s) {
        const f = C.levels[kind].groups.flatMap(g => g.controls).find(x => x.key === key);
        const options = typeof f?.options === "function" ? f.options(s) : f?.options;
        return options?.find(([key]) => key === s[f.key])?.[1] ?? s[key];
    }
    function settings(kind, name, s, run) {
        if (name === "Rivelatore") {
            const rows = [["Tipo", choice(kind, "detector", s)]];
            if (kind === "gc" && s.detector !== "ms") rows.push(["Temperatura", number(s.detectorTemp, "°C")]);
            if (kind === "gc" && ["fid","ecd"].includes(s.detector)) rows.push(["Gas ausiliario virtuale", number(s.aux, "mL/min")]);
            if (kind === "hplc" && s.detector === "dad") rows.push(["Segnale estratto", number(s.wavelength, "nm")]);
            if (kind === "hplc" && s.detector === "fld") rows.push(["Eccitazione", number(s.excitation, "nm")], ["Emissione", number(s.emission, "nm")]);
            if (kind === "hplc" && ["ri","cond","elsd"].includes(s.detector)) rows.push(["Temperatura", number(s.detectorTemp, "°C")]);
            return rows;
        }
        if (kind === "gc") {
            if (name === "Colonna") {
                const rows = [["Struttura", choice(kind, "column", s)], ["Fase", choice(kind, "phase", s)],
                    ["Geometria", number(s.length, "m") + " × " + number(s.diameter, "mm")]];
                if (s.column === "wcot") rows.push(["Film", number(s.film, "µm")], ["β geometrico", number(1000 * s.diameter / (4 * s.film), "", 1)]);
                if (Number.isFinite(run?.holdUp)) rows.push(["Tempo morto simulato", number(run.holdUp, "min", 3)]);
                return rows;
            }
            if (name === "Forno") {
                const program = C.gcOvenProgram(s);
                const rows = [["Modalità", choice(kind, "oven", s)], ["Temperatura iniziale", number(s.temp, "°C")]];
                if (program.error) rows.push(["Configurazione", program.error]);
                else if (program.stages.length) {
                    program.stages.forEach((stage, i) => rows.push(["Rampa " + (i + 1), number(stage.start, "°C") + " → "
                        + number(stage.target, "°C") + " · " + number(stage.rate, "°C/min") + " · " + number(stage.duration, "min")]));
                    rows.push(["Permanenze iniziale, intermedia, finale", [s.hold, s.hold2, s.holdFinal ?? 0].map(x => number(x, "min")).join(" / ")],
                        ["Fine del programma", number(program.end, "min")]);
                }
                return rows;
            }
            if (name === "Gas di trasporto") return [["Gas", choice(kind, "gas", s)], ["Controllo", choice(kind, "control", s)],
                ["Velocità lineare iniziale", number(s.velocity, "cm/s")]];
            const rows = [["Modalità", choice(kind, "inlet", s)], ["Aliquota virtuale", number(s.injection,
                ["headspace","valve"].includes(s.inlet) ? "mL" : "µL")]];
            if (!["valve","oncolumn"].includes(s.inlet)) rows.push(["Temperatura iniziale", number(s.inletTemp, "°C")]);
            if (["split","ptv"].includes(s.inlet)) rows.push(["Rapporto split", number(s.split, ":1", 0)]);
            if (s.inlet === "splitless") rows.push(["Apertura dello spurgo", number(s.purge, "min")]);
            if (s.inlet === "ptv") rows.push(["Temperatura finale", number(s.inletFinal, "°C")], ["Rampa dell’iniettore", number(s.inletRamp, "°C/min")]);
            return rows;
        }
        if (kind === "hplc") {
            if (name === "Colonna") return [["Meccanismo", choice(kind, "mode", s)], ["Fase", choice(kind, "column", s)],
                ["Impaccamento", choice(kind, "packing", {...s, packing: s.packing ?? "porous"})],
                ["Geometria", number(s.length, "mm") + " × " + number(s.diameter, "mm")], ["Particelle", number(s.grain, "µm")],
                ["Temperatura", number(s.temp, "°C")],
                ...(Number.isFinite(run?.holdUp) ? [["Tempo morto simulato", number(run.holdUp, "min", 3)]] : [])];
            if (name === "Iniettore") return [["Tipo", choice(kind, "injectionMode", s)],
                ["Volume virtuale iniettato", number(C.hplcInjectionVolume(s), "µL")], ["Solvente del campione", choice(kind, "sampleSolvent", s)]];
            if (name === "Pompa") {
                const rows = [["Miscelazione", choice(kind, "pump", s)], ["Portata", number(s.flow, "mL/min")], ["Limite impostato", number(s.limit, "bar")]];
                if (Number.isFinite(run?.maxPressure)) rows.push(["Pressione massima simulata", number(run.maxPressure, "bar", 1)]);
                if (Number.isFinite(run?.dwell) && s.gradient !== "iso" && s.mode !== "sec" && s.mode !== "ion")
                    rows.push(["Volume di ritardo virtuale", number(run.dwell * s.flow, "mL", 3)], ["Ritardo del gradiente", number(run.dwell, "min", 3)]);
                return rows;
            }
            const rows = [["Fase mobile", choice(kind, "solvent", s)]];
            if (["rp","hilic"].includes(s.mode) && s.solvent !== "water") rows.push(["pH della fase acquosa", number(s.ph)]);
            const ion = C.ionEluent(s);
            if (ion) {
                rows.push(["Tipo di eluente", ion.family],
                    ...ion.composition.map(part => [part.name, number(part.value, "mmol/L")]));
            } else if (s.mode !== "sec") {
                rows.push(["Eluizione", choice(kind, "gradient", s)], ["B iniziale", number(s.start, "%")]);
                if (s.gradient !== "iso") rows.push(["B intermedio e finale", number(s.middle, "%") + " / " + number(s.finish, "%")]);
                if (s.pump === "quat" && s.mode === "rp") rows.push(["Canali C e D", number(s.third, "%") + " / " + number(s.fourth, "%")]);
            }
            return rows;
        }
        if (kind === "carta") return [["Supporto", run?.support ?? choice(kind, "support", s)],
            ["Miscela", run?.mix ?? choice(kind, "eluent", s)], ["Eluente dal fondo", number(s.level, "cm")]];
        return name === "Colonna" ? [["Fase", choice(kind, "phase", s)],
            ["Letto e diametro interno", number(s.length, "cm") + " × " + number(s.diameter, "cm")], ["Particelle", number(s.grain, "µm")],
            ["Raccolta", number(s.window, "provette", 0) + " × " + number(run?.tubeVolume ?? 3, "mL")]]
            : [["Miscela", run?.mix ?? choice(kind, "eluent", s)], ["Portata", number(s.flow, "mL/min")]];
    }

    C.componentFacts = function (kind, name, config, run) {
        const setup = settings(kind, name, config, run);
        if (name === "Rivelatore") {
            const key = config.detector === "ms" ? kind + "-ms" : config.detector;
            return {...detectors[key], setup};
        }
        const [spec, ...facts] = equipment[kind][name];
        return {setup, facts, spec};
    };
}
