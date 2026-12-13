
"use strict";

{
    const C = Crom;
    const rect = (x, y, w, h, style = "corpo") =>
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" class="' + style + '"/>';
    const path = (d, style = "flusso") => '<path d="' + d + '" class="' + style + '"/>';
    const circle = (x, y, r, style = "molecola") =>
        '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + style + '"/>';
    const label = (x, y, text) => '<text x="' + x + '" y="' + y + '">' + text + '</text>';
    const arrow = d => path(d, "freccia-cmp");
    const stage = (title, explain, drawing, ...routes) => ({title, explain, drawing, routes});
    const symbols = (points, glyph) => points.map(([x, y]) => label(x, y, glyph)).join("");

    function gcColumn(s) {
        const open = ["wcot", "plot"].includes(s.column);
        const glc = open ? s.column === "wcot" : s.technique === "glc";
        const modeMatches = glc === (s.technique === "glc");
        const material = modeMatches ? {nonpolar: "Polisilossano poco polare", dimethyl: "Dimetilpolisilossano",
            polar: "PEG", sieve: "Setaccio molecolare", porous: "Polimero poroso", porapak: "Porapak Q", alumina: "Allumina"}[s.phase] : "Fase tipica della colonna";
        const coating = glc ? "Film liquido immobilizzato" : "Fase solida adsorbente";
        const tube = rect(23, 63, 354, 124);
        const packed = [[63,92],[128,93],[192,89],[257,92],[320,91],[84,159],[151,158],[218,161],[285,158],[342,157]];
        const dust = (x,y) => [[-8,-4],[2,-8],[9,0],[-4,7],[6,9]].map(([dx,dy]) =>
            circle(x+dx,y+dy,1.8,"microforo")).join("");
        const structure = open
            ? rect(27,65,346,26,"fase") + rect(27,158,346,26,"fase")
                + (glc ? "" : Array.from({length: 13}, (_, i) =>
                    circle(44+26*i,79,2,"microforo") + circle(44+26*i,172,2,"microforo")).join(""))
            : packed.map(([x,y]) => circle(x,y,21,"fase")
                + (glc ? circle(x,y,15,"nucleo") : dust(x,y))).join("");
        const location = open ? "sulla parete interna" : glc ? "riveste ogni particella di supporto" : "costituita dalle particelle";
        const frame = label(200,24,coating + " · " + material) + label(200,46,location)
            + tube + structure + arrow("M33 123H366") + label(200,216,"Mobile: gas di trasporto");
        const touch = open ? "M38 123H115Q160 123 172 " + (glc ? "76" : "91") + "H229Q257 103 274 123H359"
            : glc ? "M38 123H90Q115 123 129 111Q149 105 165 123H359"
            : "M38 123H95L114 108H142L155 123H359";
        return [
            stage("Trasporto", "Il gas attraversa " + (open ? "il canale aperto della capillare." : "gli spazi tra le particelle dell’impaccamento."),
                frame,"M38 123H360"),
            stage(glc ? "Ripartizione gas–liquido" : "Adsorbimento gas–solido",
                glc ? "Le molecole si distribuiscono tra gas e film. Il film " + (open ? "riveste il capillare." : "riveste il supporto solido.")
                    : "Le molecole possono aderire alla superficie e poi desorbirsi. La fase stazionaria è solida.",
                frame,touch),
            stage("Velocità diverse", "Il composto che trascorre più tempo nella fase stazionaria migra più lentamente.",
                frame,"M28 115L99 115Q171 111 195 94T241 95Q272 114 297 115", "M38 132H363")
        ];
    }

    function lcColumn(s) {
        const phases = {
            c18: ["C18 · catene alchiliche legate alla silice", "Le catene C18 sono legate alla superficie. Gli analiti più affini alla fase idrofobica tendono a trattenersi di più."],
            c8: ["C8 · catene alchiliche legate alla silice", "I gruppi C8 sono catene alchiliche più corte delle C18. Si vede la superficie funzionalizzata a contatto con l’eluente."],
            phenyl: ["Fenile · gruppi aromatici legati", "I gruppi fenile cambiano la selettività della superficie. Per soluti aromatici possono contribuire interazioni con i gruppi aromatici della fase."],
            biphenyl: ["Bifenile", "Due anelli aromatici collegati cambiano la selettività per i soluti aromatici."],
            cyanoRP: ["Ciano in fase inversa", "Lo stesso gruppo nitrile può operare in fase inversa con una fase mobile acquosa."],
            cyano: ["Ciano in fase normale", "I gruppi nitrile creano una superficie polare legata alla silice."],
            diol: ["Diolo in fase normale", "La superficie funzionalizzata porta gruppi ossidrilici."],
            diolHilic: ["Diolo in HILIC", "Lo strato ricco di acqua facilita la ritenzione di alcuni soluti polari."],
            amino: ["Amminopropile", "Gruppi amminici legati alla silice. La loro protonazione modifica le interazioni."],
            aminoHilic: ["Amminopropile in HILIC", "Ai contributi idrofili si possono sommare interazioni ioniche."],
            chiralPolymer: ["Selettore a polisaccaride", "Gli enantiomeri formano interazioni transitorie di diversa stabilità con la fase chirale."],
            secPolymer: ["SEC su polimero reticolato", "I pori del polimero definiscono quali dimensioni possono accedere al volume interno."],
            silica: ["Silice · gruppi silanolo", "I gruppi polari superficiali, tra cui Si–OH, interagiscono con gli analiti. La fase mobile compete per i siti."],
            amide: ["HILIC · superficie ammidica", "La superficie polare trattiene uno strato arricchito in acqua. La ripartizione contribuisce alla ritenzione dei soluti polari."],
            zwit: ["HILIC · superficie zwitterionica", "I gruppi con cariche opposte favoriscono la formazione di uno strato ricco d’acqua. Possono contribuire anche interazioni elettrostatiche."],
            anion: ["Scambio anionico · siti positivi", "Gli anioni interagiscono con i siti positivi e competono con gli ioni presenti nell’eluente."],
            anionOH: ["Scambio anionico · eluente idrossido", "Gli anioni competono con gli ioni idrossido per i siti positivi."],
            cationC4: ["Scambio cationico · fase tipo C 4", "I cationi competono per i siti negativi. Nel metodo di riferimento l’acido dipicolinico agisce anche da complessante."],
            cation: ["Scambio cationico · siti negativi", "I cationi interagiscono con i siti negativi e competono con gli ioni presenti nell’eluente."],
            sec: ["SEC · particelle con pori", "Le molecole piccole accedono a una parte maggiore del volume dei pori. Le grandi percorrono soprattutto gli spazi esterni e tendono a uscire prima."]
        };
        const [heading, description] = phases[s.column] || phases.c18;
        const liquid = rect(22,56,356,126) + arrow("M34 79H363");
        const particles = [[70,147],[145,143],[223,144],[302,145],[353,157]];
        const reduced = particles.map(([x,y]) => circle(x,y,26,"fase")
            + (s.packing === "shell" || s.packing === "pellicular" ? circle(x,y,s.packing === "shell" ? 16 : 21,"nucleo") : "")
            + (s.mode === "sec" ? [[-8,-9],[7,-3],[3,12]].map(([dx,dy]) =>
                circle(x+dx,y+dy,4,"microforo")).join("") : "")).join("");
        const anchors = [71,116,161,205,250,295,340];
        const plate = rect(35,145,329,25,"nucleo");
        let surface = plate;
        if (s.mode === "rp" && s.column === "cyanoRP") surface += symbols(anchors.map(x=>[x,132]), "C≡N");
        else if (s.mode === "rp") surface += anchors.map(x =>
            path("M"+x+" 146v-9l7-7-7-7 7-7" + (s.column === "c8" ? "" : "-7-7 7-7"),"flusso")
            + (["phenyl","biphenyl"].includes(s.column) ? path("M"+(x+7)+" 105l8-5 8 5v9l-8 5-8-5Z","campione") : "")
            + (s.column === "biphenyl" ? path("M"+(x+7)+" 86l8-5 8 5v9l-8 5-8-5Z","campione") : "")).join("");
        else if (s.mode === "hilic") surface += rect(38,105,323,38,"fase")
            + symbols(anchors.map(x=>[x,132]), ({amide:"CONH₂", diolHilic:"OH", aminoHilic:"NH₂", zwit:"±"})[s.column]);
        else if (s.mode === "chiral") surface += symbols(anchors.map(x=>[x,132]), "✧");
        else if (s.mode === "ion") surface += symbols(anchors.map(x=>[x,134]), C.hplcIonColumnCharge(s.column) < 0 ? "+" : "−");
        else if (s.mode === "np") surface += symbols(anchors.map(x=>[x,136]),
            ({silica:"Si–OH", cyano:"C≡N", diol:"OH", amino:"NH₂"})[s.column]);
        else surface = reduced;
        const main = label(200,28,heading) + liquid + reduced + label(200,215,"Eluente liquido tra le particelle");
        const zoom = label(200,28,heading) + liquid + surface
            + label(200,214,s.mode === "sec" ? "Scambio di volume tra flusso e pori" : "Ingrandimento della superficie");
        const interactionRoute = s.mode === "sec" ? "M34 85Q67 96 66 137Q78 162 89 130T140 87H350"
            : "M34 89Q93 78 128 120H240Q278 112 326 89H362";
        return [
            stage("Letto impaccato", "La pompa spinge l’eluente tra le particelle. Il materiale della colonna determina come le molecole interagiscono con il letto.",main,"M35 79H361"),
            stage("Interazione o accesso ai pori",description,zoom,interactionRoute),
            stage("Separazione delle bande","Le traiettorie illustrano perché i composti possono uscire dalla colonna in tempi diversi.",zoom,
                interactionRoute,"M39 88H364")
        ];
    }

    function gcInlet(s) {
        const direct = s.inlet === "oncolumn";
        const gas = ["valve","headspace"].includes(s.inlet);
        const split = s.inlet === "split" || s.inlet === "ptv";
        const name = {split:"Split",splitless:"Splitless",oncolumn:"On-column",ptv:"PTV",headspace:"Headspace",valve:"Valvola gas"}[s.inlet];
        const feed = {valve:"Loop gas",headspace:"Vapore dal vial"}[s.inlet] || "Siringa";
        const head = s.inlet === "headspace" ? rect(144,31,43,50) + rect(147,62,37,15,"fase")
            + path("M166 45V36H200V110","campione") + label(91,49,feed)
            : s.inlet === "valve" ? rect(141,34,52,36) + path("M148 60V44h28v12h24v53","campione") + label(108,43,feed)
                : path("M200 47V109","campione") + label(200,43,feed);
        const device = label(200,19,name) + rect(154,58,93,130,direct || gas ? "corpo" : "caldo")
            + rect(185,74,30,85,"corpo") + head
            + arrow("M20 111H180") + label(55,97,"Gas carrier") + arrow("M200 139V203") + label(200,226,"Colonna");
        const vent = arrow("M221 126H372") + label(315,111,"Scarico split");
        const start = s.inlet === "headspace" ? "M166 45V36H200V111"
            : s.inlet === "valve" ? "M148 60V44h28v12h24v55" : "M200 49V111";
        const column = "M201 113V201";
        return [
            stage("Ingresso del campione",gas ? "Nella colonna entra un’aliquota gassosa: " + (s.inlet === "valve" ? "la valvola usa un loop." : "si preleva il gas sopra il campione nel vial.")
                : direct ? "La siringa deposita il campione direttamente all’imbocco della colonna."
                    : "La siringa deposita un’aliquota nel liner dell’iniettore.",device,start),
            stage(direct ? "Ingresso nella colonna" : gas ? "Trasferimento con il gas" : "Vaporizzazione",
                direct ? "Il campione liquido evapora in colonna con il riscaldamento." : gas ? "Il gas di trasporto convoglia l’aliquota verso la colonna."
                    : s.inlet === "ptv" ? "Il liner segue un programma di temperatura. Il campione viene trasferito durante il riscaldamento."
                        : "Il liner caldo favorisce la vaporizzazione. Il gas trasporta i vapori.",
                device + circle(194,118,4) + circle(207,122,4) + circle(201,129,4),column),
            stage(split ? "Biforcazione del flusso" : s.inlet === "splitless" ? "Splitless e spurgo" : "Trasferimento",
                split ? "Una frazione del vapore entra in colonna. Il resto esce dallo scarico, secondo il rapporto impostato."
                    : s.inlet === "splitless" ? "Durante il trasferimento iniziale lo split è chiuso. Lo spurgo viene aperto dopo il tempo impostato."
                        : "Il gas carrier porta i componenti nel primo tratto della colonna, dove inizia la separazione.",
                device + (split || s.inlet === "splitless" ? vent : ""),column,
                ...(split ? ["M202 119H368","M204 126H372","M204 134H350"] : s.inlet === "splitless" ? ["M218 126H373"] : []))
        ];
    }

    function lcInlet(s) {
        const manual = s.injectionMode === "manual";
        const base = circle(200,118,54,"corpo")
            + (manual ? [[149,99],[248,99],[164,152],[236,152],[204,65],[156,148]].map(([x,y]) =>
                circle(x,y,3.8,"microforo")).join("") : "")
            + path("M164 151v29q0 26 36 26t36-26v-29") + label(200,229,"Loop a volume definito")
            + label(59,83,"Pompa") + label(334,85,"Colonna") + label(205,24,"Campione") + label(68,177,"Scarico");
        const loadMobile = arrow("M17 99H174Q200 87 226 99H380");
        const loadSample = arrow("M204 32V62Q226 82 236 151V180Q236 207 200 207T164 180V151L119 160H36");
        const inject = arrow("M17 99H153L164 151V180Q164 206 200 206T236 180V151L254 99H383");
        return [
            stage("Posizione di carico · LOAD", "La fase mobile passa direttamente alla colonna. "
                + (manual ? "La siringa riempie il loop da " + C.hplcInjectionVolume(s) + " µL; l’eccesso va allo scarico."
                    : "L’autocampionatore carica il campione nel circuito separato."),
                base+loadMobile+loadSample,"M23 99H174Q200 87 226 99H374","M204 33V62Q226 82 236 151V180Q236 207 200 207T164 180"),
            stage("Posizione di iniezione · INJECT","La valvola commuta. Il loop entra nel circuito tra la pompa e la colonna.",
                base+inject,"M22 99H153L164 151V180Q164 206 200 206T236 180V151L254 99H378"),
            stage("Arrivo del campione","L’eluente spinge il volume caricato verso la colonna come una banda iniziale.",
                base+inject,"M199 205Q236 206 236 180V151L254 99H378")
        ];
    }

    const readouts = {
        fid: ["Flame Ionization Detector","Flusso in fiamma H₂/aria","Nella fiamma, molti composti organici producono ioni ed elettroni.",
            "Corrente in aumento","Un collettore misura la corrente di ionizzazione. Il picco segue l’arrivo degli analiti."],
        tcd: ["Thermal Conductivity Detector","Scambio di calore","La miscela in uscita modifica la dispersione del calore dal filamento rispetto al solo gas di trasporto.",
            "Resistenza del filamento","La temperatura del filamento cambia. Il circuito misura la variazione di resistenza rispetto al riferimento."],
        ecd: ["Electron Capture Detector","Cattura di elettroni","La sorgente mantiene una popolazione di elettroni. Composti elettronegativi possono catturarne una parte.",
            "Corrente elettronica perturbata","La cattura riduce la corrente elettronica disponibile. Il rivelatore misura la perturbazione rispetto alla linea di base."],
        gcms: ["GC–MS · sorgente EI","Ionizzazione elettronica","Un fascio di elettroni ionizza le molecole gassose. Alcuni ioni si frammentano.",
            "Separazione per m/z","L’analizzatore separa gli ioni secondo il rapporto massa/carica. Il rivelatore registra il segnale dei singoli ioni."],
        dad: ["UV–Vis · DAD","Assorbimento nella cella","L’analita assorbe parte della luce a determinate lunghezze d’onda. La luce trasmessa diminuisce.",
            "Spettro e cromatogramma","Il reticolo separa le lunghezze d’onda e la matrice di fotodiodi ne misura le intensità. Si può estrarre il segnale a una lunghezza d’onda."],
        fld: ["Rivelatore a fluorescenza","Eccitazione ed emissione","La molecola assorbe luce di eccitazione e, se fluorescente, ne riemette una parte a lunghezze d’onda generalmente maggiori.",
            "Raccolta della fluorescenza","Il sensore misura l’emissione, spesso a 90° rispetto al fascio di eccitazione."],
        ri: ["Rivelatore a indice di rifrazione","Cella campione e riferimento","La banda cromatografica cambia l’indice di rifrazione della soluzione rispetto alla fase mobile di riferimento.",
            "Deviazione del raggio","La differenza tra i due indici sposta il fascio sul sensore e genera un segnale differenziale."],
        cond: ["Rivelatore conduttimetrico","Trasporto della carica","Gli ioni nella cella trasportano carica nel campo elettrico alternato applicato agli elettrodi.",
            "Variazione di conducibilità","Il circuito misura la variazione di conducibilità rispetto all’eluente."],
        elsd: ["Evaporative Light Scattering Detector","Nebulizzazione ed evaporazione","L’eluente viene nebulizzato. Nella camera di evaporazione il solvente evapora e resta il residuo non volatile.",
            "Luce diffusa","Il residuo particellare diffonde il fascio luminoso. Un sensore raccoglie la luce diffusa."],
        lcms: ["LC–MS · sorgente ESI","Gocce cariche e ioni","L’elettrospray forma goccioline cariche. La desolvatazione porta alla formazione di ioni in fase gassosa.",
            "Separazione per m/z","L’analizzatore separa gli ioni secondo il rapporto massa/carica e il rivelatore ne misura il segnale."]
    };

    function detectorPicture(type, active) {
        const sample = arrow("M23 122H132") + label(69,102,"Effluente");
        const output = arrow("M265 122H371") + label(321,103,"Segnale");
        const chamber = rect(137,59,122,120);
        const illustrations = {
            fid: path("M198 153c-28-15-9-33 1-59 4 14 15 16 15 35 0 12-6 19-16 24Z","fiamma")
                + path("M152 85H244","campione") + path("M178 174V154M219 174V154")
                + label(151,205,"H₂") + label(244,205,"Aria") + label(198,70,"Collettore"),
            tcd: rect(145,91,107,28,"corpo") + rect(145,138,107,28,"corpo")
                + path("M152 106h11l7-7 9 14 9-14 9 14 9-14 9 14 9-7h19","campione")
                + path("M152 151h11l7-7 9 14 9-14 9 14 9-14 9 14 9-7h19","campione")
                + arrow("M25 151H140") + label(69,175,"Carrier puro")
                + path("M227 78H282V163H247","tubo") + label(232,67,"Ponte")
                + label(198,202,"Due filamenti da confrontare"),
            ecd: symbols([[158,95],[180,116],[207,89],[209,130],[231,107],[173,147]].slice(active ? 2 : 0),"e⁻")
                + label(198,199,"Cella di cattura"),
            gcms: path("M194 76v88","campione") + symbols([[168,123],[205,108],[225,143]],"+") + label(198,199,"Ionizzazione EI"),
            lcms: [[160,113,8],[182,132,6],[207,112,4],[231,103,2]].map(([x,y,r]) => circle(x,y,r,"fase")).join("")
                + symbols([[182,105],[214,146],[237,132]],"+") + label(198,199,"Elettrospray"),
            dad: rect(175,96,44,59,"fase") + path("M146 132H250","tubo")
                + path("M185 79L212 159L235 164M212 159L241 156M212 159L245 147","campione")
                + circle(185,78,6,"caldo") + rect(236,143,12,24,"corpo")
                + label(193,66,"Luce UV-Vis") + label(200,201,"Cella → reticolo → diodi"),
            fld: rect(169,94,59,54,"fase") + path("M139 119H198V164","campione") + label(198,199,"Emissione a 90°"),
            ri: rect(158,84,38,77,"fase") + rect(200,84,38,77,"corpo") + path(active ? "M140 123H193L250 145" : "M140 123H250","campione")
                + label(198,199,"Campione e riferimento"),
            cond: path("M160 87H229M160 149H229","campione") + symbols([[164,119],[190,127],[216,117]],"±")
                + label(198,199,"Elettrodi"),
            elsd: [[159,116,7],[181,103,5],[199,134,3],[224,118,3]].map(([x,y,r]) => circle(x,y,r,"fase")).join("")
                + path("M244 83L213 122l32 24","campione") + label(198,199,"Particelle e luce diffusa")
        };
        const trace = active ? path("M282 154h15q9 0 15-24 6-14 12 0 9 23 23 24h18","campione") : "";
        return label(200,29,readouts[type][0]) + sample + chamber + illustrations[type] + output + trace;
    }

    function detection(s, kind) {
        const key = s.detector === "ms" ? (kind === "gc" ? "gcms" : "lcms") : s.detector;
        const [, interaction, mechanism, signal, readout] = readouts[key];
        const charged = ["fid","ecd","gcms","lcms","cond"].includes(key);
        return [
            stage("Arrivo dell’analita","I componenti eluiscono uno dopo l’altro. Qui si vede una banda entrare nella zona di misura.",
                detectorPicture(key, false),"M30 122H170"),
            stage(interaction,mechanism,detectorPicture(key,true),charged ? "M166 141Q209 94 231 115" : "M142 122H249"),
            stage(signal,readout,detectorPicture(key,true),"M260 122H369")
        ];
    }

    function carrier(s) {
        const gas = {he:"Elio",h2:"Idrogeno",n2:"Azoto"}[s.gas];
        const drawing = rect(28,78,64,100) + rect(45,53,30,26,"fase")
            + rect(111,97,74,65) + circle(149,120,14,"nucleo") + path("M149 120l7-9","campione")
            + rect(206,98,63,64,"fase") + rect(293,98,79,64)
            + arrow("M76 67H102V130H109") + arrow("M185 130H204") + arrow("M269 130H291")
            + label(60,43,gas) + label(149,184,"Riduzione") + label(236,184,"Trappole") + label(331,184,"Controllo");
        return [
            stage("Sorgente e riduzione", "Il riduttore adatta la pressione della sorgente alla linea dello strumento.",
                drawing,"M56 157V67H101V130H145"),
            stage("Purificazione del carrier", "Le trappole trattengono impurità come acqua e ossigeno quando previste dalla configurazione.",
                drawing + symbols([[223,113],[238,120],[253,114]],"×"),"M151 130H267"),
            stage("Controllo a monte della colonna", s.control === "flow"
                ? "Il controllo pneumatico cerca di mantenere la portata impostata mentre il forno si scalda."
                : "Il controllo mantiene la pressione; durante il riscaldamento la portata può variare.",
                drawing,"M246 130H365")
        ];
    }

    function oven(s) {
        const program = C.gcOvenProgram(s);
        const box = rect(20,62,165,118,"caldo") + rect(35,76,135,88)
            + path("M47 125H72c0-45 74-44 74-4s-56 39-56 0 39-26 39 0h37")
            + circle(154,88,5,"molecola") + label(102,202,"Colonna nel forno");
        const pts = program.error ? [[0, s.temp]] : program.points;
        const end = Math.max(1,pts.at(-1)[0]);
        const chartPoints = pts.map(([t,v])=>[212+t*158/end,164-v*0.32]);
        if (chartPoints.length === 1) chartPoints.push([370,chartPoints[0][1]]);
        const chartRoute = "M" + chartPoints.map(point=>point.join(" ")).join("L");
        const chart = path("M212 56V165H376","tubo") + path(chartRoute,"campione")
            + label(289,47,"Temperatura del forno") + label(294,190,"Tempo");
        return [
            stage("Sensore e ricircolo", "Il sensore misura la temperatura del vano; il riscaldamento controllato uniforma la temperatura intorno alla colonna.",box + chart,"M50 128H151"),
            stage(s.oven === "iso" ? "Isoterma" : "Programma termico", program.error ||
                (s.oven === "iso" ? "La temperatura viene mantenuta a " + C.n(s.temp) + " °C."
                : "La curva segue le permanenze e le rampe impostate. Il programma termina a " + C.n(program.end,2) + " min."),
                box + chart,chartRoute)
        ];
    }

    function solvents(s) {
        const labels = s.pump === "binary" ? ["A","B"] : ["A","B","C","D"];
        const bottles = labels.map((name,i) => {
            const x=35+i*86;
            return rect(x,48,59,63,"corpo") + rect(x+7,80,45,24,"fase") + label(x+30,70,name)
                + path("M"+(x+30)+" 102V127");
        }).join("");
        const frame = label(200,27,"Serbatoi e degasatore") + bottles + rect(29,125,342,59)
            + path("M40 151H355","tubo") + arrow("M310 151H379") + label(224,206,"Verso il gruppo di pompaggio");
        return [
            stage("Prelievo dai serbatoi", "I tubi pescano negli eluenti. Ogni canale contribuisce secondo la composizione impostata.",
                frame,"M65 98V151H305"),
            stage("Rimozione del gas disciolto", "Il degasatore limita le bolle che possono causare perdita di adescamento o disturbi nel rivelatore.",
                frame + [107,139,168].map((x,i)=>circle(x,142-i*4,5-i,"microforo")).join(""),
                "M56 152H351","M113 145Q138 121 164 113")
        ];
    }

    function pump(s) {
        const dual = s.pump === "binary";
        const line = rect(117,64,137,45) + rect(117,125,137,45)
            + rect(189,72,48,28,"nucleo") + rect(159,133,48,28,"nucleo")
            + arrow("M22 86H111") + arrow("M22 149H111")
            + arrow("M255 86H282V118H304") + arrow("M255 148H282V118H304")
            + rect(306,98,65,41,"fase") + label(184,52,"Cilindri e pistoni") + label(338,159,"Uscita")
            + label(69,198,dual?"Linee A e B":"Canali selezionati") + label(267,198,"Valvole di non ritorno");
        return [
            stage("Aspirazione e mandata", "La valvola d’ingresso apre in aspirazione; quella d’uscita apre in mandata. I pistoni lavorano in sequenza per attenuare la pulsazione.",
                line,"M30 86H183","M180 149H272V118H354"),
            stage(dual ? "Miscelazione ad alta pressione" : "Miscelazione a bassa pressione",
                dual ? "Nel modello binario i due flussi vengono dosati dalle pompe e uniti a valle."
                    : "Nel modello quaternario una valvola proporzionale dosa i solventi prima del pompaggio.",
                line,dual?"M237 86H282V118H354":"M28 148H145"),
            stage("Volume di ritardo", "L’eluente attraversa miscelatore, raccordi e circuito. Nel gradiente questo volume ritarda il cambiamento di composizione all’ingresso della colonna.",
                line + circle(330,118,6,"molecola"),"M281 118H368")
        ];
    }

    function planar(s) {
        const level = Math.min(179,198-20*s.level);
        const frame = (front) => rect(83,48,234,162) + rect(117,62,167,134,"corpo")
            + rect(87,level,225,199-level,"fase") + path("M120 176H282","tubo")
            + circle(201,176,6,"campione") + label(201,36,"Camera chiusa")
            + (front ? path("M122 91H280","campione") + label(201,84,"Fronte dell’eluente") : "")
            + label(205,230,"Origine comune per campione e standard");
        return [
            stage("Deposito e immersione", s.level < 1.1 ? "Il livello del liquido è sotto il deposito."
                : "Il livello del liquido raggiunge il deposito: parte della miscela può disperdersi.",
                frame(false),"M201 172V176"),
            stage("Sviluppo", "L’eluente risale. Le molecole percorrono distanze diverse perché interagiscono in modo diverso con supporto ed eluente.",
                frame(true),"M201 176V114","M201 176V139"),
            stage("Misura di Rf", "Misura entrambe le distanze dalla stessa origine: al centro della macchia e al fronte dell’eluente.",
                frame(true) + circle(201,114,5,"molecola") + arrow("M302 176V91"),"M302 176V91")
        ];
    }

    function preparative(eluente) {
        const frame = rect(156,49,88,158,"corpo") + rect(161,69,78,111,"fase")
            + path("M182 207h36m-18 0v17","tubo") + arrow("M199 53V67")
            + label(198,34,eluente?"Eluente isocratico":"Letto e frazioni") + label(292,143,"Letto impaccato")
            + label(294,204,"Rubinetto");
        return [
            stage(eluente ? "Alimentazione" : "Deposito", eluente ? "La composizione resta costante durante la corsa isocratica."
                : "Il campione parte da una banda iniziale in testa al letto.",frame,"M199 50V80"),
            stage("Migrazione delle bande", "Le bande avanzano a velocità diverse per effetto della diversa ritenzione.",
                frame + rect(162,122,76,8,"campione") + rect(162,146,76,8,"granulo"),"M199 80V145","M204 80V118"),
            stage("Raccolta", "La stessa banda può distribuirsi in più provette. Riunire più frazioni accresce il recupero, ma può diminuire la purezza.",
                frame + rect(177,218,46,16,"fase"),"M197 157V228")
        ];
    }

    C.mechanism = function (kind, index, s) {
        if (kind === "gc") {
            if (index === 0) return gcInlet(s);
            if (index === 1) return detection(s,kind);
            if (index === 2) return oven(s);
            if (index === 3) return gcColumn(s);
            if (index === 4) return carrier(s);
        } else if (kind === "hplc") {
            if (index === 0) return solvents(s);
            if (index === 1) return pump(s);
            if (index === 2) return lcInlet(s);
            if (index === 3) return lcColumn(s);
            if (index === 4) return detection(s,kind);
        }
        if (kind === "carta") return planar(s);
        if (kind === "colonna") return preparative(index === 1);
        return null;
    };
}
