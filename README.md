# AURA — Orisync Industries

> Landing page pour **AURA**, la première AGI signée **Orisync** : un humanoïde 10× plus rapide, plus intelligent et plus fort qu'un humain.

Une expérience immersive (pas un site classique) :

- séquence de **boot** terminal
- visage robotique en **3D** (Three.js, wireframe + particules + halo holographique)
- HUD permanent type cockpit (coordonnées, télémétrie, scrollbar custom)
- storytelling **scroll-driven** (GSAP / ScrollTrigger)
- console à onglets pour les capacités, terminal interactif pour la demande d'accès
- effets : grain, scanlines, glitch, chromatic aberration, néons

## Stack

- **HTML / CSS / JS** vanilla — aucun framework
- **Three.js** v0.160 (chargé en module via CDN jsdelivr)
- **GSAP + ScrollTrigger** v3.12 (CDN jsdelivr)
- **Google Fonts** — Syncopate · Space Grotesk · JetBrains Mono
- **Pexels / Pixabay** — vidéos & images de décor (chargées via CDN public, fallback gracieux)

## Lancement

C'est un site statique, pas de build à faire. Trois options :

### A. WAMP (le projet est déjà dans `c:\wamp64\www\aura`)

Lancer WAMP puis ouvrir :

```
http://localhost/aura/
```

### B. Serveur local Python (n'importe où)

```bash
cd c:\wamp64\www\aura
python -m http.server 8000
```

Puis : `http://localhost:8000/`

### C. Serveur local Node

```bash
npx serve c:\wamp64\www\aura
```

> ⚠️ Ne pas double-cliquer `index.html` : Three.js est chargé via `import` ES-modules, ce qui exige le protocole `http://` (pas `file://`).

## Arborescence

```
aura/
├── index.html              # structure narrative (sections 00 → 07)
├── css/
│   ├── style.css           # palette, layout, sections, HUD
│   └── effects.css         # grain, scanlines, glitch, vignette
├── js/
│   ├── aura.js             # scène Three.js (visage 3D + particules)
│   └── main.js             # boot, GSAP, curseur, terminal, etc.
└── README.md
```

## Sections (rupture avec le schéma classique)

| # | Section | Idée |
|---|---|---|
| boot | Séquence de démarrage | Terminal de boot (12 étapes) avant accès au site |
| 00 | Identity | Visage 3D + titre AURA + 3 KPI vitaux |
| 01 | Manifesto | Texte qui se révèle ligne par ligne au scroll |
| 02 | Vital Signs | 6 cartes type moniteur médical (EKG, dial, ticker, dial, grille émotion) |
| 03 | Capabilities | Console à 7 onglets type IDE |
| 04 | Genesis | Timeline 2021 → 2026 |
| 05 | Vision | Citation pleine page sur fond vidéo |
| 06 | Access | Terminal interactif pour demande d'accès |
| 07 | Footer | ASCII + signal live |

## Personnalisation rapide

- **Palette** : variables CSS dans `:root` de `css/style.css` (`--cyan`, `--orange`, `--bg`)
- **Modèle 3D** : remplacer les URLs `MODEL_URLS` dans `js/aura.js` (par défaut, modèle officiel three.js)
- **Vidéo de la section Vision** : `<source src="…">` dans `index.html` (Pixabay)
- **Logs de boot** : tableau `bootLines` dans `js/main.js`
- **Capacités** : panneaux `<article class="cap-panel">` dans `index.html`

## Compatibilité

- Chrome / Edge / Firefox / Safari récents
- Mobile (responsive) — le visage 3D reste rendu, particules et HUD se simplifient
- Curseur custom désactivé sur écrans tactiles
- `prefers-reduced-motion` respecté (effets décoratifs coupés)

## Crédits & ressources

- Modèle 3D : *Lee Perry-Smith* (three.js examples, libre)
- Vidéo Vision : Pixabay (libre)
- Photos Capabilities : Pexels (libre)
- Polices : Google Fonts

---

© 2026 — Concept fictif réalisé pour la marque imaginaire **Orisync Industries**.
