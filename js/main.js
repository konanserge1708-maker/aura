/* =====================================================
   AURA · ORISYNC — SCRIPT PRINCIPAL
   Boot sequence · Scroll storytelling (GSAP) · Curseur
   Terminal · Compteurs · HUD · Navigation
   ===================================================== */

(() => {
    "use strict";

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    // GSAP est chargé via CDN
    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    // =====================================================
    // 1. SÉQUENCE DE BOOT
    // =====================================================
    const bootLines = [
        { t: "[OK] ", c: "ok", s: "POWER_RAIL_3.7V — stable" },
        { t: "[OK] ", c: "ok", s: "MEMORY_HOLO_CRYSTAL — 12.4 PB online" },
        { t: "[..] ", c: "dim", s: "calibrating NEUROSYNC Δ-12 cores ........ 4096/4096" },
        { t: "[OK] ", c: "ok", s: "OPTICAL_SENSORS — RGB·IR·LIDAR·NEUTRINO" },
        { t: "[OK] ", c: "ok", s: "TACTILE MESH — 1.2M sensors, 100% coverage" },
        { t: "[..] ", c: "dim", s: "loading 194 language models" },
        { t: "[OK] ", c: "ok", s: "MOTOR_FRAME — 412 actuators armed" },
        { t: "[!!] ", c: "warn", s: "ETHICS_CORE — handshake required (passed)" },
        { t: "[OK] ", c: "ok", s: "EMOTIONAL_ENGINE — 1284 affective states loaded" },
        { t: "[OK] ", c: "ok", s: "MIRROR++ self-recognition — confirmed" },
        { t: "[..] ", c: "dim", s: "consciousness handshake .................." },
        { t: "[", c: "key", s: "AURA" },
    ];

    function runBoot() {
        const log = $("#bootLog");
        const fill = $("#bootProgress");
        const label = $("#bootLabel");
        const boot = $("#boot");
        const frame = $(".boot__frame");

        document.body.classList.add("is-locked");

        if (!log) {
            document.body.classList.remove("is-locked");
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            let i = 0;
            const total = bootLines.length;
            let progress = 0;

            function step() {
                if (i >= total) {
                    log.innerHTML += `\n<span class="key">[ AURA — handshake complete. welcome. ]</span>`;
                    fill.style.width = "100%";
                    label.textContent = "100%";
                    if (frame) frame.classList.add("is-shaking");
                    setTimeout(() => {
                        boot.classList.add("is-done");
                        document.body.classList.remove("is-locked");
                        setTimeout(() => {
                            boot.style.display = "none";
                            resolve();
                        }, 800);
                    }, 700);
                    return;
                }

                const line = bootLines[i];
                if (line.t === "[") {
                    log.innerHTML += `\n<span class="${line.c}">[ ${line.s} ]</span>`;
                } else {
                    log.innerHTML += `\n<span class="${line.c}">${line.t}</span><span>${line.s}</span>`;
                }

                log.scrollTop = log.scrollHeight;

                progress = Math.min(100, Math.round(((i + 1) / total) * 100));
                fill.style.width = progress + "%";
                label.textContent = progress + "%";

                i++;
                const delay = line.c === "dim" ? 380 : 180 + Math.random() * 90;
                setTimeout(step, delay);
            }

            step();
        });
    }

    // =====================================================
    // 2. CURSEUR PERSONNALISÉ
    // =====================================================
    function initCursor() {
        const cursor = $("#cursor");
        if (!cursor) return;
        const ring = $(".cursor__ring", cursor);
        const dot = $(".cursor__dot", cursor);
        if (!ring || !dot) return;

        let mx = window.innerWidth / 2;
        let my = window.innerHeight / 2;
        let rx = mx, ry = my;

        window.addEventListener("mousemove", (e) => {
            mx = e.clientX;
            my = e.clientY;
            dot.style.transform = `translate(${mx - 2.5}px, ${my - 2.5}px)`;
        });

        function animate() {
            rx += (mx - rx) * 0.18;
            ry += (my - ry) * 0.18;
            ring.style.transform = `translate(${rx - 19}px, ${ry - 19}px)`;
            requestAnimationFrame(animate);
        }
        animate();

        // Hover sur les éléments interactifs
        const hoverables = "a, button, input, select, textarea, [data-magnet], .vital, .cap-tab, .t-step";
        document.addEventListener("mouseover", (e) => {
            if (e.target.closest(hoverables)) cursor.classList.add("is-hover");
        });
        document.addEventListener("mouseout", (e) => {
            if (e.target.closest(hoverables)) cursor.classList.remove("is-hover");
        });
    }

    // =====================================================
    // 3. HUD GLOBAL — TIME + SCROLL %
    // =====================================================
    function initHud() {
        const time = $("#hudTime");
        const dot = $("#scrollDot");
        const pct = $("#scrollPct");
        const rail = $(".scroll-rail__line");

        function tickTime() {
            const d = new Date();
            const pad = (n) => String(n).padStart(2, "0");
            if (time) time.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} UTC+9`;
        }
        tickTime();
        setInterval(tickTime, 1000);

        function tickScroll() {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? window.scrollY / max : 0;
            const railH = rail ? rail.offsetHeight : 200;
            if (dot) dot.style.transform = `translate(-50%, ${p * railH}px)`;
            if (pct) pct.textContent = String(Math.round(p * 100)).padStart(2, "0");
        }
        tickScroll();
        window.addEventListener("scroll", tickScroll, { passive: true });
    }

    // =====================================================
    // 4. NAVIGATION — section active
    // =====================================================
    function initNav() {
        const links = $$(".nav__menu a[data-link]");
        const sections = links
            .map((a) => $(a.getAttribute("href")))
            .filter(Boolean);

        function update() {
            let activeIndex = 0;
            const triggerY = window.innerHeight * 0.4;
            sections.forEach((s, i) => {
                const r = s.getBoundingClientRect();
                if (r.top < triggerY) activeIndex = i;
            });
            links.forEach((l, i) => l.classList.toggle("is-active", i === activeIndex));
        }
        window.addEventListener("scroll", update, { passive: true });
        update();
    }

    // =====================================================
    // 5. COMPTEURS ANIMÉS (KPI / VITAL)
    // =====================================================
    function initCounters() {
        const items = $$("[data-count]");
        const obs = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    if (el._counted) return;
                    el._counted = true;
                    const target = parseFloat(el.dataset.count);
                    const decimals = parseInt(el.dataset.decimals || "0", 10);
                    const suffix = el.dataset.suffix || "";
                    const dur = 1800;
                    const start = performance.now();

                    function step(now) {
                        const t = Math.min((now - start) / dur, 1);
                        const e = 1 - Math.pow(1 - t, 3);
                        const v = target * e;
                        el.textContent = (decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString("fr-FR")) + suffix;
                        if (t < 1) requestAnimationFrame(step);
                    }
                    requestAnimationFrame(step);
                });
            },
            { threshold: 0.4 },
        );
        items.forEach((it) => obs.observe(it));
    }

    // =====================================================
    // 6. RÉVÉLATIONS AU SCROLL [data-reveal]
    // =====================================================
    function initReveals() {
        const items = $$("[data-reveal]");
        const obs = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry, idx) => {
                    if (entry.isIntersecting) {
                        const el = entry.target;
                        const delay = (idx % 6) * 80;
                        setTimeout(() => el.classList.add("is-revealed"), delay);
                        obs.unobserve(el);
                    }
                });
            },
            { threshold: 0.2, rootMargin: "0px 0px -10% 0px" },
        );
        items.forEach((it) => obs.observe(it));
    }

    // =====================================================
    // 7. CAPABILITIES — TABS
    // =====================================================
    function initCapabilities() {
        const tabs = $$(".cap-tab");
        const panels = $$(".cap-panel");

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                const id = tab.dataset.cap;
                tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
                panels.forEach((p) => p.classList.toggle("is-active", p.dataset.capPanel === id));
                if (window.AURA?.triggerGlitch) window.AURA.triggerGlitch();
            });
        });

        // Auto-rotation toutes les 7s
        let auto = setInterval(rotate, 7000);
        function rotate() {
            const idx = tabs.findIndex((t) => t.classList.contains("is-active"));
            const next = tabs[(idx + 1) % tabs.length];
            if (next) next.click();
        }
        // Stop auto au premier hover
        const console_ = $(".console");
        console_?.addEventListener("mouseenter", () => clearInterval(auto), { once: true });
    }

    // =====================================================
    // 8. TITRE HERO — GLITCH ALÉATOIRE
    // =====================================================
    function initHeroGlitch() {
        const title = $(".identity__title");
        if (!title) return;

        // Inject data-word for ::before/::after
        $$(".word", title).forEach((w) => {
            w.setAttribute("data-word", w.textContent);
        });

        function glitch() {
            title.classList.add("is-glitching");
            setTimeout(() => title.classList.remove("is-glitching"), 280);
        }

        setInterval(() => {
            if (Math.random() > 0.5) glitch();
        }, 3000);
    }

    // =====================================================
    // 9. TERMINAL — accès interactif
    // =====================================================
    function initTerminal() {
        const form = $("#accessForm");
        const out = $("#terminalOutput");
        if (!form || !out) return;

        function print(text, cls = "") {
            const span = cls ? `<span class="${cls}">${text}</span>` : text;
            out.innerHTML += span + "\n";
        }

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            out.innerHTML = "";

            const data = Object.fromEntries(new FormData(form));
            const required = ["name", "email", "org", "field"];
            const missing = required.filter((k) => !data[k]);

            print(`[orisync$] aura --request-access`, "key");
            await wait(220);

            if (missing.length) {
                print(`[err] missing fields: ${missing.join(", ")}`, "err");
                return;
            }

            print(`[..] encrypting payload (post-quantum, lattice-based) ............ ok`);
            await wait(700);
            print(`[..] routing through ORS-04 · TOKYO ............................ ok`);
            await wait(500);
            print(`[..] AURA evaluates request .................................... ok`);
            await wait(900);

            const tickets = ["A4-K9", "X7-M2", "Q1-T8", "R6-N5", "Z3-D9"];
            const tk = tickets[Math.floor(Math.random() * tickets.length)] + "-" + Math.floor(1000 + Math.random() * 9000);

            print(``, "");
            print(`Welcome, ${data.name}.`, "key");
            print(`Cohort: 04 · Status: queued · Ticket: ${tk}`);
            print(`A human collaborator from Orisync will reach you within 72h on ${data.email}.`);
            print(``);
            print(`[end] connection closed by AURA. // echo: « j'ai hâte de vous lire. »`, "key");

            form.reset();
        });

        function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
    }

    // =====================================================
    // 10. CARTE VITAL — effet glow suivant la souris
    // =====================================================
    function initVitalGlow() {
        $$(".vital").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const r = card.getBoundingClientRect();
                const x = ((e.clientX - r.left) / r.width) * 100;
                const y = ((e.clientY - r.top) / r.height) * 100;
                card.style.setProperty("--mx", x + "%");
                card.style.setProperty("--my", y + "%");
            });
        });
    }

    // =====================================================
    // 11. SCROLL STORYTELLING (GSAP / ScrollTrigger)
    // =====================================================
    function initScrollStory() {
        if (!window.gsap || !window.ScrollTrigger) return;

        // 11.1 — Identité : titre se sépare au scroll
        gsap.to(".identity__title .word", {
            scrollTrigger: {
                trigger: ".identity",
                start: "top top",
                end: "bottom top",
                scrub: 1.2,
            },
            letterSpacing: ".4em",
            opacity: 0.15,
            ease: "none",
        });

        gsap.to(".identity__lead", {
            scrollTrigger: {
                trigger: ".identity",
                start: "top top",
                end: "bottom top",
                scrub: 1,
            },
            y: -40,
            opacity: 0,
        });

        // 11.2 — Manifesto : chaque ligne se révèle (scroll-driven)
        $$(".manifesto__line").forEach((line) => {
            gsap.fromTo(
                line,
                { opacity: 0.12, y: 30 },
                {
                    scrollTrigger: {
                        trigger: line,
                        start: "top 85%",
                        end: "top 50%",
                        scrub: 0.6,
                    },
                    opacity: 1,
                    y: 0,
                    ease: "none",
                },
            );
        });

        // 11.3 — Vital cards : entrée décalée
        gsap.utils.toArray(".vital").forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: "top 90%",
                    toggleActions: "play none none none",
                },
                y: 40,
                opacity: 0,
                duration: 0.9,
                delay: (i % 3) * 0.1,
                ease: "power3.out",
            });
        });

        // 11.4 — Timeline : steps
        gsap.utils.toArray(".t-step").forEach((step, i) => {
            gsap.from(step, {
                scrollTrigger: {
                    trigger: step,
                    start: "top 88%",
                    toggleActions: "play none none none",
                },
                x: -30,
                opacity: 0,
                duration: 0.7,
                delay: i * 0.05,
                ease: "power2.out",
            });
        });

        // 11.5 — Vision : zoom subtil sur la vidéo bg
        gsap.to(".vision__bg", {
            scrollTrigger: {
                trigger: ".vision",
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
            },
            scale: 1.1,
            ease: "none",
        });

        // 11.6 — Section heads
        gsap.utils.toArray(".section-head").forEach((head) => {
            gsap.from(head.children, {
                scrollTrigger: {
                    trigger: head,
                    start: "top 85%",
                    toggleActions: "play none none none",
                },
                y: 30,
                opacity: 0,
                duration: 0.9,
                stagger: 0.1,
                ease: "power3.out",
            });
        });
    }

    // =====================================================
    // INIT
    // =====================================================
    async function init() {
        initCursor();
        initHud();

        // Boot bloque l'expérience puis libère
        await runBoot();

        initNav();
        initCounters();
        initReveals();
        initCapabilities();
        initHeroGlitch();
        initTerminal();
        initVitalGlow();
        initScrollStory();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
