
"use strict";

{
    const C = Crom;
    const prefix = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" aria-hidden="true">'
        + '<defs><marker id="punta-cmp" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto" markerUnits="strokeWidth">'
        + '<path d="M0 0l6 3-6 3Z" fill="#08786e"/></marker></defs>';

    C.mechanismPlayer = function ({host, controls, play, next, caption}) {
        const duration = 2200;
        let phases = [];
        let index = 0;
        let progress = 0;
        let previous = 0;
        let interval = 0;
        let running = false;
        let tracks = [];

        function freeze() {
            cancelAnimationFrame(interval);
            interval = 0;
            previous = 0;
            running = false;
        }

        function updateButtons() {
            play.textContent = running ? "Pausa animazione"
                : index === phases.length - 1 && progress >= 1 ? "Rivedi animazione"
                    : progress > 0 ? "Riprendi animazione" : "Avvia animazione";
            play.setAttribute("aria-pressed", running);
            next.disabled = index >= phases.length - 1;
        }

        function move() {
            tracks.forEach(({path, dot, length}, i) => {
                const delay = i * 0.13;
                const f = C.clamp((progress - delay) / (1 - delay), 0, 1);
                const point = path.getPointAtLength(f * length);
                dot.setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
                dot.setAttribute("opacity", progress < delay ? "0" : "1");
            });
        }

        function draw() {
            const phase = phases[index];
            host.innerHTML = prefix + phase.drawing + phase.routes.map((d, i) =>
                '<path d="' + d + '" class="traiettoria-cmp" data-route=""/><circle r="' + (i ? 4.5 : 6)
                + '" class="' + (i ? "secondario-cmp" : "tracciante-cmp") + '" data-tracciante=""/>').join("") + '</svg>';
            const dots = [...host.querySelectorAll("[data-tracciante]")];
            tracks = [...host.querySelectorAll("[data-route]")].map((path, i) =>
                ({path, dot: dots[i], length: path.getTotalLength()}));
            caption.textContent = (index + 1) + "/" + phases.length + " · " + phase.title + ". " + phase.explain;
            move();
            updateButtons();
        }

        function frame(time) {
            if (!running) return;
            if (previous) progress += Math.min(65, time - previous) / duration;
            previous = time;
            if (progress >= 1 && index < phases.length - 1) {
                index++;
                progress = 0;
                draw();
            } else if (progress >= 1) {
                progress = 1;
                freeze();
                move();
                updateButtons();
                return;
            }
            move();
            interval = requestAnimationFrame(frame);
        }

        play.addEventListener("click", () => {
            if (!phases.length) return;
            if (running) {
                freeze();
                updateButtons();
                return;
            }
            if (progress >= 1) {
                index = 0;
                progress = 0;
                draw();
            }
            running = true;
            updateButtons();
            interval = requestAnimationFrame(frame);
        });

        next.addEventListener("click", () => {
            if (index >= phases.length - 1) return;
            freeze();
            index++;
            progress = 0;
            draw();
        });

        return {
            load(data) {
                freeze();
                phases = data || [];
                index = 0;
                progress = 0;
                tracks = [];
                controls.hidden = !phases.length;
                if (phases.length) draw();
            },
            stop() {
                freeze();
                if (phases.length) updateButtons();
            }
        };
    };
}
