
"use strict";

{
    const C = Crom;
    const rect = (x, y, w, h, style = "corpo") =>
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" class="' + style + '"/>';
    const path = (d, style = "flusso") => '<path d="' + d + '" class="' + style + '"/>';
    const circle = (x, y, r, style = "punto") => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + style + '"/>';
    const text = (x, y, label) => '<text x="' + x + '" y="' + y + '">' + label + '</text>';
    const arrow = d => path(d, "freccia-cmp");
    const plate = (x, label) => rect(x, 101, 80, 46) + text(x + 40, 128, label);

    function gcInlet(s) {
        const split = ["split","ptv"].includes(s.inlet);
        const gas = s.inlet === "valve";
        if (gas) return plate(26, "Loop gas") + plate(160, "Valvola") + plate(294, "Colonna")
            + arrow("M106 124H156") + arrow("M240 124H290") + text(200, 66, "Introduzione di un volume di gas");
        return rect(156, 50, 90, 118, "caldo") + rect(186, 66, 30, 78, "corpo")
            + path("M201 19V100", "campione") + circle(201, 108, 4, "molecola") + text(201, 12, "Siringa")
            + arrow("M29 94H178") + text(76, 80, "Gas") + arrow("M201 125V206")
            + text(204, 229, "Colonna") + (split ? arrow("M227 124H366") + text(322, 108, "Scarico split") : "");
    }

    function gcDetector(s) {
        const fid = s.detector === "fid";
        const tcd = s.detector === "tcd";
        let center = rect(131, 57, 138, 119);
        if (fid) center += path("M200 148c-28-15-12-34 2-55 1 11 15 14 15 31 0 15-6 21-17 24Z", "fiamma")
            + path("M159 86H244", "campione") + text(202, 44, "FID · fiamma e collettore");
        else if (tcd) center += path("M149 122h13l10-17 12 33 12-29 12 26 10-17h33", "campione")
            + text(200, 44, "TCD · filamento riscaldato");
        else center += text(200, 120, s.detector === "ms" ? "Interfaccia MS" : "Cella ECD");
        return center + arrow("M20 122H126") + arrow("M273 122H382") + text(61, 105, "Effluente")
            + text(329, 105, "Segnale") + text(200, 204, "Risposta del rivelatore");
    }

    function gcOven() {
        return rect(68, 34, 262, 158, "caldo") + rect(92, 54, 213, 116)
            + path("M112 110H139c5-56 106-54 106 0s-92 53-92 0 73-43 73 0-51 26-51 0 25-16 25 0h83")
            + circle(293, 72, 7, "molecola") + text(201, 23, "Vano termostatato")
            + text(205, 217, "Colonna avvolta · sensore di temperatura");
    }

    function gcColumn(s) {
        const capillary = ["wcot","plot"].includes(s.column);
        const header = s.column === "plot" ? "Strato poroso sulla parete" : capillary
            ? "Film di fase stazionaria" : "Particelle di fase stazionaria";
        const fill = capillary ? rect(46, 89, 306, 12, "fase") + rect(46, 143, 306, 12, "fase")
            : Array.from({length: 24}, (_, i) =>
                circle(59 + i % 12 * 25, i < 12 ? 106 : 139, 7.7, "fase")).join("");
        return rect(37, 80, 324, 84) + fill + arrow("M60 121H339")
            + circle(126, 117, 5, "molecola") + circle(208, 126, 5, "molecola")
            + text(200, 49, header) + text(200, 197, capillary ? "Canale aperto · flusso del gas" : "Flusso tra le particelle");
    }

    function gcGas() {
        return rect(31, 51, 53, 145) + rect(46, 24, 23, 30) + rect(150, 73, 91, 83)
            + circle(195, 110, 22) + path("M195 111l10-13", "campione")
            + arrow("M68 38h38v73h38") + arrow("M245 110H371")
            + text(57, 219, "Bombola") + text(194, 179, "Controllo pneumatico") + text(324, 94, "Verso iniettore");
    }

    function lcBottles(s) {
        const bottles = s.pump === "binary" ? [[106, "A"], [179, "B"]]
            : [[46, "A"], [105, "B"], [164, "C"], [223, "D"]];
        return bottles.map(([x, label]) => rect(x, 47, 42, 71) + rect(x + 11, 33, 20, 16)
            + path("M" + (x + 20) + " 38V21H" + (x + 30) + "V143", "tubo")
            + rect(x + 4, 88, 34, 24, "fase") + text(x + 21, 76, label)).join("")
            + rect(37, 140, 275, 34) + text(169, 162, "Degasatore")
            + arrow("M316 158H378") + text(333, 188, "Pompa");
    }

    function lcPump() {
        return rect(106, 65, 188, 96) + rect(124, 92, 77, 42, "fase") + rect(202, 99, 72, 29)
            + path("M214 111H282M253 101V121", "campione") + arrow("M19 113H101")
            + arrow("M299 113H380") + text(57, 97, "Eluente") + text(340, 97, "Colonna")
            + text(200, 47, "Cilindro e pistone") + text(201, 187, "Valvole di non ritorno ai lati");
    }

    function lcInjector() {
        return circle(199, 110, 53, "corpo") + path("M162 81l25 24m25 11 24 22", "campione")
            + path("M163 139v31c0 41 74 40 74 0v-31", "flusso")
            + arrow("M17 81H153") + arrow("M245 140H380")
            + path("M200 21V56", "campione") + text(200, 12, "Campione")
            + text(64, 64, "Dalla pompa") + text(328, 126, "Alla colonna") + text(201, 221, "Loop a volume definito");
    }

    function lcColumn() {
        return rect(29, 68, 341, 102) + rect(49, 86, 302, 65, "fase")
            + Array.from({length: 30}, (_, i) =>
                circle(64 + i % 10 * 30 + (i >= 10 && i < 20 ? 5 : 0), 96 + Math.floor(i / 10) * 21, 6, "granulo")).join("")
            + arrow("M10 118H387") + circle(125, 115, 5, "molecola") + circle(220, 121, 5, "molecola")
            + text(200, 46, "Letto di particelle") + text(200, 190, "Fase mobile tra le particelle");
    }

    function lcDetector(s) {
        const optical = ["dad", "fld"].includes(s.detector);
        const cell = rect(157, 83, 87, 64, "fase");
        return cell + arrow("M20 118H154") + arrow("M249 118H379")
            + text(70, 99, "Effluente") + text(331, 99, "Uscita")
            + (optical
                ? rect(161, 17, 78, 27, "caldo") + text(200, 35, "Sorgente") + path("M200 46V174", "campione")
                    + rect(161, 175, 78, 29) + text(200, 193, "Sensore")
                : text(200, 65, s.detector === "ms" ? "Interfaccia al MS" : "Cella di misura") + text(200, 181, "Risposta al passaggio dell’analita"));
    }

    const drawings = {
        gc: [gcInlet, gcDetector, gcOven, gcColumn, gcGas],
        hplc: [lcBottles, lcPump, lcInjector, lcColumn, lcDetector]
    };
    C.componentDrawing = (kind, index, config) =>
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" aria-hidden="true">'
        + '<defs><marker id="punta-cmp" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto" markerUnits="strokeWidth">'
        + '<path d="M0 0l6 3-6 3Z" fill="#08786e"/></marker></defs>'
        + drawings[kind][index](config) + '</svg>';
}
