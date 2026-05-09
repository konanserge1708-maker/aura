// =====================================================
// AURA · ORISYNC — VISAGE 3D
// Three.js + GLTFLoader (modèle officiel three.js)
// Wireframe + particules + halo holographique
// Fallback procédural en cas d'échec de chargement
// =====================================================

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const canvas = document.getElementById("auraCanvas");
if (canvas) initAura(canvas);

function initAura(canvas) {
    // -----------------------------------------------------
    // SCÈNE
    // -----------------------------------------------------
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05060a, 0.012);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 1000);
    camera.position.set(0, 0.05, 5.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // -----------------------------------------------------
    // GROUPES
    // -----------------------------------------------------
    const root = new THREE.Group();
    scene.add(root);

    const headGroup = new THREE.Group();
    root.add(headGroup);

    // -----------------------------------------------------
    // LUMIÈRES
    // -----------------------------------------------------
    const ambient = new THREE.AmbientLight(0x223344, 0.6);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0x5ce1e6, 2.5, 30);
    keyLight.position.set(2, 1.2, 3);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff6b1a, 1.4, 30);
    rimLight.position.set(-3, 0.6, -2);
    scene.add(rimLight);

    const topLight = new THREE.DirectionalLight(0xffffff, 0.6);
    topLight.position.set(0, 5, 2);
    scene.add(topLight);

    // -----------------------------------------------------
    // PARTICULES ENVIRONNANTES
    // -----------------------------------------------------
    const particles = createParticleField(2000, 12);
    scene.add(particles);

    // ANNEAU DE PARTICULES (orbite)
    const orbitParticles = createOrbitRing(800, 2.8);
    root.add(orbitParticles);

    // -----------------------------------------------------
    // CHARGEMENT DU MODÈLE
    // -----------------------------------------------------
    let headMesh = null;
    let headPoints = null;
    let headWire = null;
    let isLoaded = false;

    const loader = new GLTFLoader();

    // URL du modèle « LeePerrySmith » officiel Three.js (CDN jsdelivr)
    const MODEL_URLS = [
        "https://threejs.org/examples/models/gltf/LeePerrySmith/LeePerrySmith.glb",
        "https://cdn.jsdelivr.net/gh/mrdoob/three.js@dev/examples/models/gltf/LeePerrySmith/LeePerrySmith.glb",
    ];

    tryLoadModel(MODEL_URLS, 0);

    function tryLoadModel(urls, idx) {
        if (idx >= urls.length) {
            console.warn("[AURA] modèle de tête non chargé — fallback procédural activé");
            buildProceduralHead();
            return;
        }
        loader.load(
            urls[idx],
            (gltf) => onModelLoaded(gltf),
            undefined,
            (err) => {
                console.warn(`[AURA] échec chargement (${urls[idx]}) — tentative suivante`, err);
                tryLoadModel(urls, idx + 1);
            },
        );
    }

    function onModelLoaded(gltf) {
        const root3d = gltf.scene;
        let baseMesh = null;
        root3d.traverse((c) => {
            if (c.isMesh && !baseMesh) baseMesh = c;
        });
        if (!baseMesh) {
            buildProceduralHead();
            return;
        }

        const geometry = baseMesh.geometry.clone();
        geometry.center();
        geometry.computeVertexNormals();

        // Échelle adaptative
        const bb = new THREE.Box3().setFromBufferAttribute(geometry.attributes.position);
        const size = new THREE.Vector3();
        bb.getSize(size);
        const targetHeight = 2.4;
        const scale = targetHeight / size.y;
        geometry.scale(scale, scale, scale);
        geometry.translate(0, 0.05, 0);

        // 1. SHELL TRANSPARENT (donne du volume au visage)
        const shellMat = new THREE.MeshStandardMaterial({
            color: 0x0a141a,
            metalness: 0.95,
            roughness: 0.35,
            transparent: true,
            opacity: 0.55,
            envMapIntensity: 0.6,
        });
        headMesh = new THREE.Mesh(geometry, shellMat);
        headGroup.add(headMesh);

        // 2. WIREFRAME (lignes futuristes)
        const wireMat = new THREE.LineBasicMaterial({
            color: 0x5ce1e6,
            transparent: true,
            opacity: 0.45,
        });
        const wireGeo = new THREE.WireframeGeometry(geometry);
        headWire = new THREE.LineSegments(wireGeo, wireMat);
        headGroup.add(headWire);

        // 3. NUAGE DE POINTS (vertex glow)
        const pointMat = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.012,
            transparent: true,
            opacity: 0.9,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        headPoints = new THREE.Points(geometry, pointMat);
        headGroup.add(headPoints);

        isLoaded = true;
        revealHead();
    }

    // -----------------------------------------------------
    // FALLBACK PROCÉDURAL — icosaèdre déformé
    // -----------------------------------------------------
    function buildProceduralHead() {
        const geometry = new THREE.IcosahedronGeometry(1.1, 6);
        deformGeometry(geometry, 0.18);

        const shellMat = new THREE.MeshStandardMaterial({
            color: 0x0c1418,
            metalness: 0.9,
            roughness: 0.3,
            transparent: true,
            opacity: 0.55,
        });
        headMesh = new THREE.Mesh(geometry, shellMat);
        headGroup.add(headMesh);

        const wireMat = new THREE.LineBasicMaterial({
            color: 0x5ce1e6,
            transparent: true,
            opacity: 0.5,
        });
        const wireGeo = new THREE.WireframeGeometry(geometry);
        headWire = new THREE.LineSegments(wireGeo, wireMat);
        headGroup.add(headWire);

        const pointMat = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.014,
            transparent: true,
            opacity: 0.9,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        headPoints = new THREE.Points(geometry, pointMat);
        headGroup.add(headPoints);

        isLoaded = true;
        revealHead();
    }

    function deformGeometry(geometry, amplitude) {
        const pos = geometry.attributes.position;
        const v = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i);
            const noise = pseudoNoise(v.x * 1.4, v.y * 1.4, v.z * 1.4);
            v.multiplyScalar(1 + noise * amplitude);
            pos.setXYZ(i, v.x, v.y, v.z);
        }
        pos.needsUpdate = true;
        geometry.computeVertexNormals();
    }

    function pseudoNoise(x, y, z) {
        return (
            Math.sin(x * 1.7 + y * 2.1) * 0.4 +
            Math.cos(y * 2.3 + z * 1.9) * 0.3 +
            Math.sin(x * 3.1 + z * 1.4) * 0.3
        );
    }

    function revealHead() {
        headGroup.scale.set(0.001, 0.001, 0.001);
        headGroup.rotation.y = -0.6;
        const start = performance.now();
        const dur = 1800;

        function step(now) {
            const t = Math.min((now - start) / dur, 1);
            const e = 1 - Math.pow(1 - t, 3);
            headGroup.scale.set(e, e, e);
            headGroup.rotation.y = -0.6 + e * 0.6;
            if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // -----------------------------------------------------
    // PARTICULES — champ stellaire
    // -----------------------------------------------------
    function createParticleField(count, radius) {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);

        const c1 = new THREE.Color(0x5ce1e6);
        const c2 = new THREE.Color(0xff6b1a);
        const c3 = new THREE.Color(0xffffff);

        for (let i = 0; i < count; i++) {
            // Distribution sphérique inégale (plus dense près de la tête)
            const r = radius * (0.6 + Math.pow(Math.random(), 2) * 1.4);
            const phi = Math.acos(2 * Math.random() - 1);
            const theta = Math.random() * Math.PI * 2;

            positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
            positions[i * 3 + 2] = r * Math.cos(phi);

            const pick = Math.random();
            const color = pick < 0.6 ? c1 : pick < 0.85 ? c3 : c2;
            colors[i * 3]     = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            sizes[i] = Math.random() * 0.04 + 0.005;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

        const mat = new THREE.PointsMaterial({
            size: 0.025,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        return new THREE.Points(geo, mat);
    }

    // -----------------------------------------------------
    // ANNEAU ORBITAL DE PARTICULES
    // -----------------------------------------------------
    function createOrbitRing(count, radius) {
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const theta = (i / count) * Math.PI * 2;
            const r = radius + (Math.random() - 0.5) * 0.4;
            const tilt = (Math.random() - 0.5) * 0.25;

            positions[i * 3]     = Math.cos(theta) * r;
            positions[i * 3 + 1] = tilt;
            positions[i * 3 + 2] = Math.sin(theta) * r;

            sizes[i] = Math.random() * 0.025 + 0.008;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

        const mat = new THREE.PointsMaterial({
            color: 0x5ce1e6,
            size: 0.022,
            transparent: true,
            opacity: 0.85,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const points = new THREE.Points(geo, mat);
        points.userData.spinSpeed = 0.0018;
        return points;
    }

    // -----------------------------------------------------
    // INPUT — MOUSE / SCROLL
    // -----------------------------------------------------
    const targetRotation = { x: 0, y: 0 };
    const currentRotation = { x: 0, y: 0 };
    let scrollY = 0;

    window.addEventListener("mousemove", (e) => {
        const x = (e.clientX / window.innerWidth) * 2 - 1;
        const y = (e.clientY / window.innerHeight) * 2 - 1;
        targetRotation.y = x * 0.45;
        targetRotation.x = -y * 0.25;
    });

    window.addEventListener(
        "scroll",
        () => {
            scrollY = window.scrollY;
        },
        { passive: true },
    );

    // -----------------------------------------------------
    // RESIZE
    // -----------------------------------------------------
    function resize() {
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || window.innerWidth;
        const h = rect.height || window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // -----------------------------------------------------
    // RENDU / ANIMATION
    // -----------------------------------------------------
    const clock = new THREE.Clock();

    function tick() {
        const dt = clock.getDelta();
        const t = clock.getElapsedTime();

        // Tête : suit la souris avec lissage
        currentRotation.x += (targetRotation.x - currentRotation.x) * 0.06;
        currentRotation.y += (targetRotation.y - currentRotation.y) * 0.06;

        if (isLoaded) {
            headGroup.rotation.x = currentRotation.x;
            headGroup.rotation.y = currentRotation.y + Math.sin(t * 0.4) * 0.04;

            // Réaction au scroll : zoom out + descente
            const sFactor = Math.min(scrollY / window.innerHeight, 1);
            headGroup.position.y = -sFactor * 0.4;
            headGroup.scale.setScalar(Math.max(0.55, 1 - sFactor * 0.45));

            // Subtle vertex pulse
            if (headPoints) {
                headPoints.material.opacity = 0.7 + Math.sin(t * 2.4) * 0.2;
            }
            if (headWire) {
                headWire.material.opacity = 0.32 + Math.sin(t * 0.8) * 0.1;
            }
        }

        // Particules — rotation lente
        particles.rotation.y = t * 0.02;
        particles.rotation.x = t * 0.008;

        if (orbitParticles) {
            orbitParticles.rotation.y += orbitParticles.userData.spinSpeed;
            orbitParticles.rotation.x = Math.sin(t * 0.2) * 0.1;
        }

        // Lights — pulse
        keyLight.intensity = 2.2 + Math.sin(t * 1.2) * 0.4;
        rimLight.intensity = 1.2 + Math.cos(t * 0.9) * 0.3;

        renderer.render(scene, camera);
        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);

    // -----------------------------------------------------
    // EXPOSE — pour effets externes (glitch trigger)
    // -----------------------------------------------------
    window.AURA = {
        triggerGlitch: () => {
            if (!headWire) return;
            const orig = headWire.material.color.getHex();
            headWire.material.color.setHex(0xff6b1a);
            setTimeout(() => headWire.material.color.setHex(0x5ce1e6), 180);
        },
    };
}
