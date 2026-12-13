"use strict";

{
    const C = Crom;
    const source = {
        cozzi: ["Zanichelli · estensioni della stessa edizione", "https://online.scuola.zanichelli.it/analisichimicastrumentale/analisichimicastrumentale-home-tecniche-di-analisi-per-chimica-e-materiali/i-tuoi-contenuti/analisichimicastrumentale-home-tecniche-di-analisi-per-chimica-e-materiali-contenuti-aggiuntivi-chimica-dei-materiali-0/"],
        indice: ["Cozzi, Protti, Ruaro · indice del volume Zanichelli", "https://staticmy.zanichelli.it/catalogo/assets/9788808520722_02_IND.pdf#page=6"],
        gold: ["IUPAC · nomenclatura della cromatografia", "https://doi.org/10.1351/pac199365040819"],
        rf: ["IUPAC Gold Book · fattore di ritardo Rꜰ", "https://goldbook.iupac.org/terms/view/R05353"],
        ri: ["IUPAC Gold Book · indice di ritenzione", "https://goldbook.iupac.org/terms/view/R05360"],
        epa: ["US EPA 300.1 · tabella 1A e figura 1", "https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=30003OG4.TXT"],
        agilent: ["Agilent 5994-7523EN · tabella 1 e cromatogrammi comparativi", "https://www.agilent.com/cs/library/applications/application-allergens-cosmetics-8890-gc-7000e-gc-tq-5994-7523en-agilent.pdf"],
        tablet: ["D. C. Harris · analisi HPLC di compresse analgesiche, ospitato da Colorado State University", "https://diverdi.colostate.edu/C431/experiments/high%20pressure%20liquid%20chromatography/references/analgesic_tablets_by_HPLC.pdf"],
        tabletPlot: ["Agilent · cromatogramma applicativo indipendente, con un altro metodo C18", "https://www.agilent.com/cs/library/catalogs/public/5991-1059EN%20LC_Applications.pdf#page=71"],
        cs12: ["Thermo Scientific · manuale IonPac CS12A, pp. 67–68", "https://tools.thermofisher.com/content/sfs/manuals/4340-Man-031132-09-IonPac-CS12A-May10.pdf#page=69"],
        as11: ["Thermo Scientific · manuale IonPac AS11-HC, sezione 5.6", "https://www.thermofisher.com/TFS-Assets/CMD/manuals/man-031333-ionpac-as11-hc-columns-man031333-en.pdf#page=29"],
        metro: ["Metrohm · nota C-190, colonna Metrosep C 4", "https://www.metrohm.com/content/dam/metrohm/shared/application-files/AN-C-190.pdf#page=2"],
        as9: ["Thermo Scientific · scheda IonPac AS9-HC", "https://assets.thermofisher.com/TFS-Assets/CMD/Specification-Sheets/PS-71068-IC-AS9-SC-HC-PS71068-EN.pdf"]
    };
    const epaTimes = [["Fluoruro", 2.53], ["Cloruro", 4.67], ["Nitrito", 6.01], ["Dicloroacetato (surrogato)", 7.03],
        ["Bromuro", 8.21], ["Nitrato", 9.84], ["Ortofosfato", 11.98], ["Solfato", 13.49]];
    const methods = {
        cations: {
            reference: "Manuale IonPac CS12A · separazione dei cationi inorganici",
            conditions: [["Colonna", "Scambio cationico tipo CS12A · 250 × 2,0 mm"],
                ["Eluente iniziale", "Acido metansolfonico 20 mmol/L, isocratico"], ["Rivelatore", "Conducibilità"]],
            limits: "Il manuale riporta anche un metodo precedente con acido solforico. Il simulatore riprende quattro cationi e usa tempi e risposte didattici.",
            links: [source.cs12, source.metro]
        },
        anionsOH: {
            reference: "Manuale IonPac AS11-HC · colonna anionica per KOH",
            conditions: [["Colonna", "Scambio anionico di tipo AS11-HC"], ["Eluente", "KOH, 15 mmol/L nella corsa virtuale"]],
            limits: "Il manuale presenta anche un gradiente in KOH. Questa corsa è isocratica per isolare l’effetto della concentrazione; i suoi tempi sono simulati.",
            links: [source.as11]
        },
        enantiomers: {
            reference: "Caso originale sulla separazione chirale · cap. 22, pp. 424–425",
            conditions: [["Selettore", "Polisaccaride derivatizzato"], ["Confronto", "Stesso campione su fase achirale"]],
            limits: "Il modello assegna selettività alla fase chirale e la azzera in condizioni achirali. L’ordine R/S è didattico e non è una previsione per selettori commerciali.",
            links: [source.indice]
        },
        foodTLC: {
            reference: "Cozzi, Protti, Ruaro · cap. 19, laboratorio 1, pp. 341–345",
            conditions: [["Supporti", "Cellulosa e gel di silice a confronto"],
                ["Strategia", "Confronto di più eluenti con le soluzioni di riferimento"]],
            limits: "Il simulatore usa tre coloranti e un insieme limitato di eluenti didattici. Le mobilità sono simulate.",
            links: [source.indice]
        },
        saffron: {
            reference: "Cozzi, Protti, Ruaro · cap. 19, laboratorio 3, pp. 347–349",
            conditions: [["Analisi didattica", "Ricerca di un colorante estraneo mediante confronto con i riferimenti"]],
            limits: "La corsa virtuale rappresenta un solo ramo del laboratorio. I controlli sul saccarosio e la determinazione semiquantitativa non sono riprodotti in questo campione.",
            links: [source.indice]
        },
        alcohols: {
            reference: "Cozzi, Protti, Ruaro · cap. 21, laboratorio 1, pp. 398–399",
            conditions: [["Colonna", "Acciaio impaccata con Porapak Q, 2 m × 2 mm, 80–100 mesh"],
                ["Carrier", "Elio, 25 mL/min nella fonte"], ["Forno e detector", "180 °C isoterma; HWD a 220 °C"],
                ["Calcolo", "Normalizzazione delle aree corrette con fattori relativi all’etanolo"]],
            limits: "Il rivelatore a filo caldo è rappresentato dal TCD del simulatore. La velocità lineare e i fattori di risposta sono valori didattici. L’iniettore del modello è un’approssimazione dell’introduzione del campione.",
            links: [source.indice]
        },
        parabens: {
            reference: "Cozzi, Protti, Ruaro · cap. 22, laboratorio 2, pp. 447–449",
            conditions: [["Colonna", "RP-C18, 100 × 4,6 mm, particelle da 5 µm e precolonna C18"],
                ["Fase mobile", "Acetonitrile/acqua"], ["Rivelatore", "UV a 254 nm"],
                ["Analiti", "Metil-, etil-, propil- e butilparabene"]],
            limits: "La geometria, il tipo di fase e la rivelazione seguono la fonte. La composizione iniziale è un’impostazione virtuale da ottimizzare. Il modello non include la precolonna come corpo separato.",
            links: [source.indice]
        },
        coffee: {
            reference: "Cozzi, Protti, Ruaro · cap. 22, laboratorio 1, pp. 444–446",
            conditions: [["Eluente", "Metanolo/acqua 20:80 v/v"], ["Rivelazione", "UV a 274 nm"],
                ["Analisi", "Taratura esterna e diluizione del campione"]],
            limits: "La pendenza della retta, i componenti di matrice e la concentrazione della bevanda virtuale sono fittizi. Il compito riprende la logica della taratura documentata.",
            links: [source.indice]
        },
        wineSugars: {
            reference: "Cozzi, Protti, Ruaro · cap. 19, laboratorio 4",
            conditions: [["Supporto", "TLC di gel di silice G, strato da 0,20 mm"],
                ["Eluente", "Acetato di etile / 2-propanolo / acqua · 65:30:5 v/v/v"],
                ["Rivelazione", "Trattamento con reagente contenente anisaldeide"]],
            limits: "Il simulatore riprende supporto e composizione. Le macchie e gli Rꜰ sono ricalcolati con valori didattici. Un Rꜰ compatibile va confrontato con gli standard corsi sulla stessa lastrina.",
            links: [source.cozzi]
        },
        aspartame: {
            reference: "Cozzi, Protti, Ruaro · cap. 19, laboratorio 5, variante su silice",
            conditions: [["Supporto", "Gel di silice G"],
                ["Eluente", "1-butanolo / acido acetico / acqua · 60:20:20 v/v/v"],
                ["Rivelazione", "Ninidrina"]],
            limits: "La miscela virtuale contiene aspartame, fenilalanina e acido aspartico. Le tinte servono a mostrare le macchie dopo rivelazione; l’identificazione si discute con gli standard, non con il solo colore.",
            links: [source.cozzi]
        },
        acids: {
            reference: "Cozzi, Protti, Ruaro · cap. 19, laboratorio 6",
            conditions: [["Supporto", "Carta di cellulosa"], ["Eluente", "1-butanolo / soluzione ammoniacale 1,5 N · 60:40 v/v"],
                ["Rivelazione", "Blu di bromofenolo"]],
            limits: "Il modello rappresenta il sottoinsieme acetato, butanoato ed esanoato. Confronta Rꜰ e numero di carboni per questa miscela e queste condizioni.",
            links: [source.cozzi]
        },
        tswett: {
            reference: "Cozzi, Protti, Ruaro · cap. 18, pp. 288–289",
            conditions: [["Fase stazionaria", "Carbonato di calcio in colonna di vetro"],
                ["Fase mobile storica", "Etere di petrolio"], ["Osservazione", "Migrazione e separazione delle bande colorate"]],
            limits: "Il simulatore ricostruisce il principio dell’esperimento. La composizione dell’estratto virtuale, la geometria, i tempi e la larghezza delle bande sono assunzioni didattiche.",
            links: [source.indice]
        },
        pigmentPair: {
            reference: "Caso originale · principi del cap. 20 di Cozzi, Protti, Ruaro",
            conditions: [["Letto", "Silice, adsorbimento"], ["Miscela iniziale", "Eptano / acetato di etile"],
                ["Obiettivo", "Riunire le frazioni ricche di luteina"]],
            limits: "Le impostazioni e le larghezze delle bande sono modellate. La presenza dei gruppi –OH della luteina aumenta la possibilità di interazioni con la silice; la miscela eluente e la superficie determinano la selettività effettiva.",
            links: [source.cozzi]
        },
        benzoates: {
            reference: "Caso originale · principi del cap. 20 di Cozzi, Protti, Ruaro",
            conditions: [["Letto", "Silice a bassa pressione"], ["Miscela iniziale", "Eptano / acetato di etile"],
                ["Variabile", "Forza dell’eluente"]],
            limits: "La superficie e lo stato di ionizzazione possono cambiare la ritenzione dell’acido benzoico. I coefficienti permettono di studiare l’effetto dell’eluente senza attribuire al modello la risposta di una colonna commerciale.",
            links: [source.cozzi]
        },
        methanol: {
            reference: "Cozzi, Protti, Ruaro · cap. 21, laboratorio 3",
            conditions: [["Colonna", "Supelcowax 10 (PEG) · 30 m × 0,53 mm × 2 µm"],
                ["Gas e rivelatore", "Azoto e FID"], ["Forno", "60 °C per 12 min → 200 °C a 10 °C/min → 10 min a 200 °C"],
                ["Iniettore / FID", "230 / 260 °C"]],
            limits: "Geometria, fase, gas, rivelatore e programma termico sono ripresi nella simulazione. La velocità lineare e l’iniezione virtuali sono adattamenti. I rapporti di area illustrano la taratura relativa MeOH/EtOH.",
            links: [source.cozzi]
        },
        fragrance: {
            reference: "Agilent 5994-7523EN · separazione di sostanze di fragranza",
            conditions: [["Colonna", "DB-5ms Ultra Inert, poco polare · 20 m × 0,18 mm × 0,18 µm"],
                ["Iniezione", "1 µL · split 10:1"], ["Portata documentata", "1,0 mL/min"],
                ["Forno", "50 °C per 0,5 min → 200 °C a 7 °C/min → 240 °C a 25 °C/min → 10 min a 240 °C"],
                ["Rivelazione documentata", "Triplo quadrupolo, MRM/Scan"]],
            limits: "Il modello mostra α-pinene, limonene e linalolo. Rappresenta la rivelazione con un MS generico e la portata con una velocità lineare approssimata. La nota applicativa mostra anche il confronto sperimentale con una DB-WAX.",
            links: [source.agilent]
        },
        epa300: {
            reference: "US EPA 300.1 · anioni comuni in acqua",
            conditions: [["Colonna", "Dionex AG9-HC / AS9-HC · analitica 250 × 2,0 mm"],
                ["Eluente", "Carbonato di sodio 9,0 mmol/L, isocratico"], ["Portata e loop", "0,40 mL/min · 10 µL"],
                ["Rivelazione", "Conducibilità soppressa"], ["Durata raccomandata", "25 min"]],
            limits: "La simulazione rappresenta cloruro, nitrato e solfato; i loro tempi nominali sono tarati su tre valori della tabella EPA. Ampiezze, pressione e risposta del soppressore non sono ricostruite dai dati pubblicati. Il tracciato sperimentale è nella figura 1 della fonte.",
            measured: epaTimes,
            links: [source.epa, source.as9]
        },
        medsReference: {
            reference: "Harris · esperimento HPLC su compresse analgesiche",
            conditions: [["Colonna", "C18 · 100 × 2,1 mm · particelle di 5 µm"],
                ["Fase mobile", "Acqua e acetonitrile 5,5% v/v, con trietilammina e acido acetico"],
                ["Portata e iniezione", "1,5 mL/min · 10 µL"], ["Rivelazione", "UV a 254 nm"],
                ["Tempo di corsa indicato", "4 min"]],
            limits: "Il modello imposta la geometria, la portata, la percentuale di acetonitrile e la lunghezza d’onda del metodo. La fase acquosa e il pH sono semplificati; la pressione e i 420 bar impostati come limite della pompa appartengono solo al modello. Il cromatogramma Agilent è un confronto con una seconda applicazione.",
            links: [source.tablet, source.tabletPlot]
        }
    };
    const interpretation = {
        foodTLC: [
            "Tartrazina (E102), giallo di chinolina (E104) e giallo tramonto (E110). Deposita ogni soluzione nella sua corsia, accanto alla miscela, e sviluppale insieme.",
            "Scegli l’eluente che dà tre macchie distinguibili e confrontabili con gli standard. Una corsa molto rapida serve a poco se due coloranti si sovrappongono."
        ],
        saffron: [
            "Tre corsie di riferimento nella prova virtuale: estratto di zafferano autentico per le crocine, soluzione di giallo tramonto (E110) e soluzione di tartrazina (E102). Deposita l’estratto incognito accanto ai riferimenti sulla stessa lastrina e confronta posizione e colore delle macchie.",
            "Nel campione virtuale una macchia è compatibile con le crocine. Una seconda macchia ha lo stesso Rf del giallo tramonto (E110) ed è distinta sia dalle crocine sia dalla tartrazina (E102). Questo è un indizio di aggiunta di E110. Sostanze diverse possono avere lo stesso Rf: un secondo eluente o una tecnica indipendente può rafforzare l’identificazione. Se manca una macchia all’altezza di uno standard, quel colorante non è stato rilevato nelle condizioni della prova. Per valutare il saccarosio o stimare la quantità di colorante occorrono le rispettive prove del laboratorio."
        ],
        wineSugars: [
            "Glucosio, fruttosio e saccarosio in soluzioni distinte. Sviluppa gli standard insieme al campione e applica a tutti lo stesso reagente di rivelazione.",
            "Le macchie nella corsia del vino si assegnano per confronto con gli Rf degli standard. L’intensità, senza taratura, non fornisce la concentrazione."
        ],
        aspartame: [
            "Soluzioni distinte di aspartame, fenilalanina e acido aspartico. Confronta tutte le corsie dopo la rivelazione con ninidrina.",
            "Le macchie compatibili con fenilalanina e acido aspartico sono coerenti con l’idrolisi. Una macchia compatibile con l’aspartame indica aspartame residuo nel campione virtuale."
        ],
        acids: [
            "Acetato, butanoato ed esanoato come sali di ammonio. Confronta le soluzioni singole con la miscela.",
            "La serie mostra mobilità diverse al variare della lunghezza della catena. Il confronto degli Rf con gli standard permette di assegnare le macchie per l’eluente scelto."
        ],
        alcohols: [
            "Metanolo, etanolo, 2-propanolo e 2-metil-1-propanolo. Usa una miscela di composizione nota per determinare i fattori di risposta relativi all’etanolo.",
            "Le percentuali ottenute dalle aree grezze possono differire da quelle corrette perché a parità di quantità i quattro alcoli danno risposte diverse."
        ],
        methanol: [
            "Serie a rapporto metanolo/etanolo noto. L’etanolo, già presente nel campione, funge da riferimento relativo. Confronta i rapporti delle aree con quelli delle quantità.",
            "Un picco compatibile con il metanolo dà un’indicazione qualitativa. Per stimarne la quantità usa la taratura relativa e tieni conto della composizione e delle diluizioni della matrice."
        ],
        parabens: [
            "Metil-, etil-, propil- e butilparabene. Confronta i tempi di una miscela nota. Per il dosaggio usa livelli a concentrazione nota per ciascun composto.",
            "Con la colonna C18 i parabeni a catena più lunga tendono a essere trattenuti più a lungo. Prima del dosaggio verifica che i picchi adiacenti siano sufficientemente risolti."
        ],
        coffee: [
            "Caffeina. Prepara una soluzione madre a concentrazione nota e, per diluizione, più standard che coprano il segnale del campione. Costruisci la retta area–concentrazione.",
            "Dalla retta ottieni la concentrazione nel campione diluito. Moltiplicala per 10 per risalire alla bevanda virtuale e controlla che il segnale ricada nell’intervallo di taratura."
        ],
        cations: [
            "Soluzioni acquose di litio, sodio, ammonio e potassio. Usa una miscela nota nelle stesse condizioni di eluizione e rivelazione.",
            "Nel modello l’aumento della concentrazione dell’eluente acido accorcia i tempi: gli ioni H⁺ competono con i cationi per la fase stazionaria."
        ],
        anionsOH: [
            "Soluzioni acquose di cloruro, nitrato e solfato. Usa una miscela nota per il confronto alla stessa concentrazione di KOH.",
            "Confronta tempi di ritenzione e separazione della coppia più vicina: cambiando la concentrazione di KOH cambiano i tempi."
        ],
        epa300: [
            "Nel modello: cloruro, nitrato e solfato. Una miscela acquosa nota consente di confrontare i tempi. Più livelli di concentrazione permettono di tarare la risposta.",
            "Il confronto con la tabella riguarda questi tre anioni alle condizioni nominali. In un’acqua reale, la quantificazione richiede la taratura e la verifica di eventuali interferenze."
        ],
        medsReference: [
            "Soluzioni di riferimento di paracetamolo, caffeina e acido acetilsalicilico. Per quantificare usa una taratura per ciascun principio attivo.",
            "Verifica i tempi di ritenzione e la risoluzione della coppia critica. Le aree di picchi sufficientemente separati, riferite alla rispettiva taratura, danno una stima delle quantità."
        ],
        enantiomers: [
            "(R)- e (S)-1-feniletanolo, prima in riferimenti singoli e poi come miscela racemica.",
            "Nel modello la fase chirale dà due tempi distinti, mentre sulla fase achirale gli enantiomeri coeluiscono. I riferimenti singoli permettono di attribuire ciascun picco."
        ],
        fragrance: [
            "α-Pinene, limonene e linalolo. Registra i tempi e il segnale di massa della miscela nota nelle stesse condizioni del campione.",
            "Confronta selettività e risoluzione sulle due fasi. Per assegnare un picco, confronta anche gli ioni diagnostici con lo standard."
        ],
        tswett: [
            "Osserva le bande dell’estratto. Per assegnare i pigmenti si possono cromatografare riferimenti di identità nota nelle stesse condizioni.",
            "Le bande mostrano che l’estratto contiene componenti con diversa ritenzione. Il colore fornisce un indizio per l’identificazione."
        ],
        pigmentPair: [
            "Luteina di riferimento per riconoscere il composto bersaglio e confrontare le frazioni raccolte.",
            "Riunire poche frazioni centrali può aumentare la purezza della luteina. Includere anche le frazioni di margine può aumentare il recupero a scapito della purezza se le bande si sovrappongono."
        ],
        benzoates: [
            "Riferimenti dei singoli componenti della miscela da confrontare con le frazioni raccolte.",
            "Confronta separazione e volume di eluizione prima di scegliere la miscela di solventi. Aumentare la forza eluente riduce in genere i volumi, mentre la risoluzione dipende anche dalla selettività."
        ]
    };
    const concept = {
        carta: {
            flow: ["Camera satura di vapori", "Deposito sopra l’eluente", "Fronte che risale", "Macchie e standard"],
            sections: [
                ["Meccanismo", "L’eluente risale per capillarità. Sulla carta la cellulosa e l’acqua associata concorrono alla ritenzione, con contributi di ripartizione e interazioni superficiali. Su silice o allumina in fase normale contano soprattutto le interazioni con la superficie e la competizione del solvente per i siti."],
                ["Misura", "Rꜰ = distanza origine–centro della macchia / distanza origine–fronte. Si marca il fronte a fine sviluppo. Nel limite di migrazione ideale, un fattore di ritenzione apparente si può stimare come (1 − Rꜰ)/Rꜰ. Confronta analita e standard sulla stessa lastrina: umidità, composizione, supporto e carico modificano il risultato."],
                ["Visibilità e qualità", "Un composto incolore può richiedere UV o un reagente di rivelazione. La distanza fra apici e la larghezza delle macchie pesano entrambe nella separazione. Nel grafico virtuale le intensità sono relative, non concentrazioni."]
            ], links: [source.rf, source.cozzi]
        },
        colonna: {
            flow: ["Serbatoio", "Deposito sul letto", "Migrazione differenziale", "Raccolta in provette"],
            sections: [
                ["Equilibri e geometria", "Su silice o allumina la ritenzione dipende dalle interazioni con la superficie. In fase inversa C18, per molti soluti neutri, le specie più idrofobiche sono trattenute più a lungo. Il modello non descrive in modo quantitativo i cambiamenti di ionizzazione. Il volume morto Vₘ corrisponde a un tracciante non trattenuto, al netto dei volumi extracolonna se si vuole descrivere il solo letto."],
                ["Ritenzione e separazione", "Con portata e composizione costanti k = (Vᵣ − Vₘ) / Vₘ e α = k₂ / k₁ per la coppia ordinata, con k₁ > 0. A parità di selettività, l’allargamento di banda peggiora Rs. Le particelle più fini possono ridurre alcuni contributi all’allargamento, ma aumentano la resistenza al flusso."],
                ["Bilancio di massa", "Purezza = massa del composto bersaglio / massa totale nelle provette scelte. Recupero = massa del bersaglio raccolta / massa del bersaglio caricata. Il profilo virtuale rappresenta concentrazioni previste, e l’integrazione nelle provette dà le masse previste."]
            ], links: [source.gold, source.cozzi]
        },
        gc: {
            flow: ["Gas di trasporto", "Iniettore o valvola", "Colonna nel forno", "FID, TCD, ECD o MS"],
            sections: [
                ["Ritenzione e colonna", "In GLC il soluto si ripartisce tra gas e film immobilizzato; in GSC adsorbimento e desorbimento avvengono sulla superficie solida. Una WCOT ha un film sulla parete e può essere stretta, standard o wide-bore. Una PLOT porta uno strato poroso e mantiene aperto il canale. Una colonna impaccata contiene particelle: Porapak Q è un adsorbente poroso, mentre in GLC le particelle possono sostenere un film. Temperatura, volatilità e interazioni con la fase agiscono insieme. In GLC, nel campo lineare, k = K × Vₛ/Vₘ, dove K è il rapporto tra le concentrazioni di equilibrio nel film e nel gas. A parità di K un film più spesso aumenta k; la temperatura può cambiare K in modo diverso per ciascun composto."],
                ["Introduzione del campione", "Lo split divide il flusso dopo la vaporizzazione, riducendo la massa che entra in colonna. Con un campione gassoso una valvola carica un loop e lo commuta nel flusso del carrier. L’headspace campiona il vapore sopra una matrice: temperatura, equilibrio e composizione della matrice influenzano la risposta."],
                ["Rivelazione", "Il FID misura la corrente di ioni prodotti in fiamma e ha fattori di risposta diversi per classi di organici. Il TCD misura il contrasto di conducibilità termica col carrier. L’ECD è selettivo verso specie che catturano elettroni; l’MS registra ioni per m/z e può dare conferma tramite ioni diagnostici o spettri."],
                ["Efficienza e indice", "Per una capillare aperta il termine dei cammini multipli del letto impaccato è assente nella forma semplificata di Golay. In isoterma si può confrontare I di Kováts da tempi corretti di alcani delimitanti. Con temperatura programmata si usa la forma lineare di van den Dool–Kratz. Un indice compatibile rafforza l’identificazione, ma non basta a confermarla."]
            ], links: [source.gold, source.ri, source.cozzi]
        },
        hplc: {
            flow: ["Solventi", "Pompa e miscelazione", "Loop o autocampionatore", "Colonna", "Rivelatore"],
            sections: [
                ["Meccanismi", "La fase normale sfrutta soprattutto le interazioni con una superficie polare. In RP la ritenzione dei composti ionizzabili dipende anche dal pH e dalla frazione neutra. In HILIC contribuiscono ripartizione in uno strato ricco d’acqua e interazioni specifiche. Nello scambio anionico la fase positiva trattiene anioni; gli eluenti compatibili del banco sono carbonato/bicarbonato oppure KOH, secondo il tipo di colonna. Nello scambio cationico la fase negativa trattiene cationi; il banco propone soluzioni acide appropriate alla colonna. Aumentare la concentrazione del controione tende ad anticipare l’eluizione nel modello. In SEC le molecole che accedono meno ai pori escono prima. La chimica di fase (C18, fenile, bifenile, ciano, ammino, diolo) si sceglie in funzione del meccanismo e dell’eluente. Un selettore chirale può dare interazioni diverse con i due enantiomeri. L’impaccamento è una scelta distinta: particelle a nucleo pieno e guscio poroso accorciano il percorso di diffusione rispetto alle totalmente porose. Il parametro del modello non rappresenta una colonna commerciale specifica."],
                ["Programma e pressione", "Il gradiente arriva all’ingresso della colonna con un ritardo t = Vd/F. Nel modello la composizione si propaga lungo il letto alla velocità della fase mobile, trascurando la dispersione assiale del solvente. Il ritorno alla composizione iniziale richiede riequilibrio. In prima approssimazione la caduta di pressione cresce con viscosità, lunghezza e velocità, e aumenta con particelle più piccole. La pressione virtuale usa la composizione all’ingresso come approssimazione della viscosità media lungo il letto."],
                ["Rivelatori", "UV/DAD: assorbanza e spettro dipendono dalla lunghezza d’onda. Fluorescenza: si selezionano eccitazione ed emissione. RI: la variazione della composizione altera la linea di base. In cromatografia ionica la soppressione può ridurre la conducibilità di fondo. Il modello non simula fisicamente il soppressore."],
                ["Lettura del cromatogramma", "Rs ≈ 1,18 Δtᵣ / (w½,₁ + w½,₂) usa le larghezze a metà altezza. Rs ≈ 1,5 è un riferimento per due picchi quasi gaussiani simili. In gradiente non si assegna a un picco un singolo k di equilibrio dai soli tempi. L’area diventa concentrazione mediante taratura e controllo delle interferenze."]
            ], links: [source.gold, source.epa, source.tablet]
        }
    };
    function element(parent, tag, text) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        parent.append(node);
        return node;
    }
    function links(host, entries) {
        const list = element(host, "ul");
        list.className = "fonti-metodo";
        for (const [label, url] of entries) {
            const a = element(element(list, "li"), "a", label);
            a.href = url;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
        }
    }
    function markerPlot(host, measurements) {
        const figure = element(host, "figure");
        figure.className = "riferimento-tempi";
        element(figure, "figcaption", "Tempi di ritenzione pubblicati · marcatori sull’asse del tempo");
        const plot = element(figure, "div");
        plot.className = "marcatori-tempi";
        plot.setAttribute("aria-hidden", "true");
        const end = 15;
        measurements.forEach(([name, time], i) => {
            const pin = element(plot, "span", String(i + 1));
            pin.style.left = 100 * time / end + "%";
            pin.title = name + " · " + C.n(time, 2) + " min";
        });
        const scale = element(figure, "div");
        scale.className = "asse-tempi";
        element(scale, "span", "0 min");
        element(scale, "span", "15 min");
        const list = element(figure, "ol");
        measurements.forEach(([name, time]) => element(list, "li", name + " · " + C.n(time, 2) + " min"));
    }

    C.retentionIndex = function (mode, carbon, dead, low, unknown, high) {
        if (![carbon, dead, low, unknown, high].every(Number.isFinite) || !Number.isInteger(carbon) ||
            carbon < 1 || dead < 0 || !(dead < low && low < unknown && unknown < high)) return NaN;
        const fraction = mode === "linear" ? (unknown - low) / (high - low)
            : Math.log((unknown - dead) / (low - dead)) / Math.log((high - dead) / (low - dead));
        return 100 * (carbon + fraction);
    };

    function calculator(host) {
        const detail = element(host, "details");
        detail.className = "indice-ritenzione";
        element(detail, "summary", "Calcola l’indice di ritenzione con due n-alcani");
        const form = element(detail, "form");
        const selector = element(element(form, "label", "Programma GC"), "select");
        element(selector, "option", "Isoterma · Kováts").value = "iso";
        element(selector, "option", "Temperatura programmata · van den Dool–Kratz").value = "linear";
        const values = [["Carboni dell’alcano precedente", 8], ["Tempo morto (min)", 1],
            ["Alcano precedente (min)", 4], ["Analita (min)", 5], ["Alcano successivo (min)", 6]];
        const fields = values.map(([label, initial], index) => {
            const field = element(element(form, "label", label), "input");
            field.type = "number";
            field.step = index ? "any" : "1";
            field.min = index ? "0" : "1";
            field.value = initial;
            field.required = true;
            return field;
        });
        const submit = element(form, "button", "Calcola");
        submit.type = "submit";
        const output = element(detail, "output");
        output.setAttribute("aria-live", "polite");
        function value() {
            const index = C.retentionIndex(selector.value, ...fields.map(field => field.valueAsNumber));
            output.textContent = Number.isFinite(index) ? "Indice = " + C.n(index, 1)
                : "Controlla l’ordine: tempo morto < alcano precedente < analita < alcano successivo.";
        }
        form.addEventListener("submit", event => { event.preventDefault(); value(); });
        value();
    }

    C.showMethod = function (kind, key) {
        const panel = document.getElementById("scheda-metodo");
        const content = document.getElementById("dati-metodo");
        const theory = document.getElementById("teoria-corpo");
        const entry = key === "fragranceWax" ? {
            ...methods.fragrance,
            conditions: [["Colonna", "DB-WAX Ultra Inert, PEG · 20 m × 0,18 mm × 0,18 µm"],
                ...methods.fragrance.conditions.slice(1)],
            limits: "Il modello rappresenta tre terpeni con uno spettrometro generico. Nel confronto A/B verifica l’effetto della fase PEG sulla selettività, tenendo fisse geometria e programmazione termica."
        } : methods[key];
        panel.hidden = !entry;
        content.replaceChildren();
        if (entry) {
            element(content, "p", entry.reference);
            const list = element(content, "dl");
            for (const [field, value] of entry.conditions) {
                element(list, "dt", field);
                element(list, "dd", value);
            }
            element(content, "p", entry.limits);
            if (entry.measured) markerPlot(content, entry.measured);
            const [standards, conclusion] = interpretation[key === "fragranceWax" ? "fragrance" : key];
            element(content, "h4", "Sostanze e soluzioni di riferimento");
            element(content, "p", standards);
            const interpretationPanel = element(content, "details");
            element(interpretationPanel, "summary", "Conclusioni guidate");
            element(interpretationPanel, "p", conclusion);
            const sources = [...entry.links];
            if (key === "saffron") sources.push(["Libro bianco sullo zafferano – confronto TLC con coloranti di riferimento", "https://www.agenzialaore.it/documenti/14_43_20241001100818.pdf#page=167"]);
            links(content, sources);
        }
        const section = concept[kind];
        theory.replaceChildren();
        const flow = element(theory, "ol");
        flow.className = "percorso-metodo";
        flow.setAttribute("aria-label", "Percorso del campione");
        flow.append(...section.flow.map(stage => {
            const step = document.createElement("li");
            step.textContent = stage;
            return step;
        }));
        element(theory, "h4", "Che cosa separa i componenti");
        element(theory, "p", "La fase mobile trasporta il campione. Ciascun analita trascorre una frazione diversa del tempo nella fase stazionaria. In una colonna a condizioni costanti, k = (tᵣ − tₘ)/tₘ misura la ritenzione rispetto a un marcatore non trattenuto, mentre α confronta i k di due analiti. L’efficienza descrive l’allargamento di banda e la risoluzione combina distanza e larghezza dei picchi. In un sistema a ripartizione lineare il coefficiente di distribuzione K è un rapporto fra concentrazioni di equilibrio; il fattore k è invece il rapporto fra le quantità di analita presenti nelle due fasi e dipende anche dalla quantità di fase stazionaria.");
        for (const [heading, paragraph] of section.sections) {
            element(theory, "h4", heading);
            element(theory, "p", paragraph);
        }
        if (kind === "gc") calculator(theory);
        links(theory, [...section.links, source.indice]);
    };
}
