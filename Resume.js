document.addEventListener('DOMContentLoaded', () => {
    const toast = document.getElementById('toast');
    let toastTimer = null;
    function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
    }

    // 1. Lenis Smooth Scrolling + GSAP Sync
    let lenis = null;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((time) => lenis.raf(time * 1000));
            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = (time) => {
                lenis.raf(time);
                requestAnimationFrame(raf);
            };
            requestAnimationFrame(raf);
        }
    }

    // Smooth anchor links & Back to Top
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const id = link.getAttribute('href');
            if (!id || id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            if (lenis) lenis.scrollTo(target, { offset: -20 });
            else target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            if (lenis) lenis.scrollTo(0);
            else window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Mobile Nav Toggle
    const menuBtn = document.getElementById('menuBtn');
    const studioNav = document.getElementById('studioNav');
    const navItems = document.querySelectorAll('.nav-item');
    if (menuBtn && studioNav) {
        menuBtn.addEventListener('click', () => {
            const open = studioNav.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(open));
        });
        navItems.forEach((item) => {
            item.addEventListener('click', () => {
                studioNav.classList.remove('open');
                menuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // 2. Scroll Progress (T = 0.00 -> 5.00) & Chapter Tracking
    const chapters = document.querySelectorAll('.chapter');
    const floatProgress = document.getElementById('floatProgress');
    const chapterReadout = document.getElementById('chapterReadout');
    const timelineMeterFill = document.getElementById('timelineMeterFill');
    let scrollNorm = 0; // 0..1

    function updateScrollState() {
        const scrollY = window.scrollY;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollNorm = Math.min(1, Math.max(0, scrollY / maxScroll));

        if (floatProgress) floatProgress.textContent = (scrollNorm * 5).toFixed(2);
        if (timelineMeterFill) timelineMeterFill.style.width = `${scrollNorm * 100}%`;

        let activeId = 'chapter-0';
        let activeLabel = '00 / HORIZON';
        chapters.forEach((sec) => {
            if (scrollY >= sec.offsetTop - 220) {
                activeId = sec.getAttribute('id');
                activeLabel = sec.getAttribute('data-chapter') || activeLabel;
            }
        });

        if (chapterReadout) chapterReadout.textContent = activeLabel;
        navItems.forEach((item) => {
            const href = item.getAttribute('href').replace('#', '');
            item.classList.toggle('active', href === activeId);
        });
    }

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    // 3. Lettra-style Three.js 3D Spatial Scene
    const canvas = document.getElementById('webglCanvas');
    let waveAmp = 1.2;
    let isWireframe = true;
    let sceneColors = {
        obsidian: { bg: 0x08090c, wave: 0xd9ff66, mesh: 0x9296a3, particles: 0xf3f1ec },
        paper: { bg: 0xf2efe9, wave: 0x4f46e5, mesh: 0x121316, particles: 0x4f46e5 }
    };

    let threeCtx = null;

    if (canvas && typeof THREE !== 'undefined') {
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(sceneColors.obsidian.bg);
        scene.fog = new THREE.FogExp2(sceneColors.obsidian.bg, 0.042);

        const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
        camera.position.set(0, 4.5, 16);

        // Undulating 3D Terrain Mesh
        const planeGeo = new THREE.PlaneGeometry(54, 54, 48, 48);
        planeGeo.rotateX(-Math.PI / 2);
        const basePositions = Float32Array.from(planeGeo.attributes.position.array);

        const planeMat = new THREE.MeshBasicMaterial({
            color: sceneColors.obsidian.wave,
            wireframe: true,
            transparent: true,
            opacity: 0.24
        });
        const terrain = new THREE.Mesh(planeGeo, planeMat);
        terrain.position.y = -3.2;
        scene.add(terrain);

        // Floating Spatial Polyhedra
        const polyGroup = new THREE.Group();
        const meshMat = new THREE.MeshBasicMaterial({
            color: sceneColors.obsidian.mesh,
            wireframe: true,
            transparent: true,
            opacity: 0.45
        });

        const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), meshMat);
        ico.position.set(5.5, 2.2, 2);

        const torus = new THREE.Mesh(new THREE.TorusKnotGeometry(1.4, 0.35, 96, 16), meshMat);
        torus.position.set(-6.5, 1.5, -10);

        const oct = new THREE.Mesh(new THREE.OctahedronGeometry(1.8, 0), meshMat);
        oct.position.set(6, 2.8, -22);

        polyGroup.add(ico, torus, oct);
        scene.add(polyGroup);

        // Drifting Light Motes
        const moteCount = 360;
        const motePos = new Float32Array(moteCount * 3);
        for (let i = 0; i < moteCount; i++) {
            motePos[i * 3] = (Math.random() - 0.5) * 44;
            motePos[i * 3 + 1] = Math.random() * 18 - 2;
            motePos[i * 3 + 2] = (Math.random() - 0.5) * 52 - 8;
        }
        const moteGeo = new THREE.BufferGeometry();
        moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
        const moteMat = new THREE.PointsMaterial({
            color: sceneColors.obsidian.particles,
            size: 0.08,
            transparent: true,
            opacity: 0.55
        });
        const motes = new THREE.Points(moteGeo, moteMat);
        scene.add(motes);

        // Mouse Parallax
        const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        window.addEventListener('mousemove', (e) => {
            pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
            pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        threeCtx = { scene, planeMat, meshMat, moteMat };

        const clock = new THREE.Clock();
        function animate() {
            const t = clock.getElapsedTime();
            pointer.x += (pointer.tx - pointer.x) * 0.05;
            pointer.y += (pointer.ty - pointer.y) * 0.05;

            // Animate Terrain Waves
            const pos = planeGeo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const bx = basePositions[i * 3];
                const bz = basePositions[i * 3 + 2];
                const wave =
                    Math.sin(bx * 0.22 + t * 0.9) * waveAmp * 0.65 +
                    Math.cos(bz * 0.22 + t * 0.7) * waveAmp * 0.65;
                pos.setY(i, wave);
            }
            pos.needsUpdate = true;

            // Rotate Floating Polyhedra
            ico.rotation.x = t * 0.22;
            ico.rotation.y = t * 0.3;
            torus.rotation.x = t * 0.18;
            torus.rotation.y = -t * 0.25;
            oct.rotation.y = t * 0.35;
            oct.rotation.z = t * 0.15;

            motes.rotation.y = t * 0.02;

            // Scroll-driven Camera Fly-Through (T = 0 -> 5)
            const targetZ = 16 - scrollNorm * 34;
            const targetX = Math.sin(scrollNorm * Math.PI * 1.4) * 3.2 + pointer.x * 1.2;
            const targetY = 4.2 - scrollNorm * 1.4 - pointer.y * 0.8;

            camera.position.x += (targetX - camera.position.x) * 0.06;
            camera.position.y += (targetY - camera.position.y) * 0.06;
            camera.position.z += (targetZ - camera.position.z) * 0.06;
            camera.lookAt(pointer.x * 1.5, 0.5 - scrollNorm * 1.2, camera.position.z - 12);

            renderer.render(scene, camera);
            requestAnimationFrame(animate);
        }
        animate();
    }

    // 4. Live Inspector Panel Controls
    const inspectorToggle = document.getElementById('inspectorToggle');
    const inspectorBody = document.getElementById('inspectorBody');
    if (inspectorToggle && inspectorBody) {
        inspectorToggle.addEventListener('click', () => {
            const collapsed = inspectorBody.classList.toggle('collapsed');
            inspectorToggle.textContent = collapsed ? '+' : '−';
            inspectorToggle.setAttribute('aria-expanded', String(!collapsed));
        });
    }

    const trackingSlider = document.getElementById('trackingSlider');
    const trackingVal = document.getElementById('trackingVal');
    if (trackingSlider) {
        trackingSlider.addEventListener('input', () => {
            const val = `${trackingSlider.value}em`;
            document.documentElement.style.setProperty('--type-tracking', val);
            if (trackingVal) trackingVal.textContent = val;
        });
    }

    const waveSlider = document.getElementById('waveSlider');
    const waveVal = document.getElementById('waveVal');
    if (waveSlider) {
        waveSlider.addEventListener('input', () => {
            waveAmp = parseFloat(waveSlider.value);
            if (waveVal) waveVal.textContent = waveAmp.toFixed(1);
        });
    }

    const wireframeBtn = document.getElementById('wireframeBtn');
    if (wireframeBtn) {
        wireframeBtn.addEventListener('click', () => {
            isWireframe = !isWireframe;
            wireframeBtn.classList.toggle('active', isWireframe);
            wireframeBtn.textContent = `WIREFRAME: ${isWireframe ? 'ON' : 'OFF'}`;
            if (threeCtx) {
                threeCtx.planeMat.wireframe = isWireframe;
                threeCtx.meshMat.wireframe = isWireframe;
            }
        });
    }

    const modeBtn = document.getElementById('modeBtn');
    function applyMode(mode) {
        document.body.setAttribute('data-mode', mode);
        if (modeBtn) modeBtn.textContent = `MODE: ${mode.toUpperCase()}`;
        if (threeCtx) {
            const palette = sceneColors[mode] || sceneColors.obsidian;
            threeCtx.scene.background.setHex(palette.bg);
            threeCtx.scene.fog.color.setHex(palette.bg);
            threeCtx.planeMat.color.setHex(palette.wave);
            threeCtx.meshMat.color.setHex(palette.mesh);
            threeCtx.moteMat.color.setHex(palette.particles);
        }
    }

    if (modeBtn) {
        modeBtn.addEventListener('click', () => {
            const next = document.body.getAttribute('data-mode') === 'obsidian' ? 'paper' : 'obsidian';
            applyMode(next);
        });
    }

    // 5. GSAP Chapter Reveals
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        gsap.from('.hero-center > *', {
            y: 34,
            opacity: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out'
        });

        gsap.utils.toArray('.chapter:not(.hero-chapter)').forEach((sec) => {
            gsap.from(sec.querySelectorAll('.section-heading, .spec-sheet, .work-item, .ledger-row, .studio-form'), {
                y: 28,
                opacity: 0,
                duration: 0.75,
                stagger: 0.08,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: sec,
                    start: 'top 80%',
                    once: true
                }
            });
        });
    }

    // 6. Stack Matrix Bars & Filter
    const stackSec = document.getElementById('chapter-2');
    const barFills = document.querySelectorAll('.row-bar span');
    if (stackSec && barFills.length) {
        const obs = new IntersectionObserver(
            (entries) => {
                if (!entries[0].isIntersecting) return;
                barFills.forEach((b) => {
                    const w = b.getAttribute('data-width');
                    if (w) b.style.width = w;
                });
                obs.disconnect();
            },
            { threshold: 0.2 }
        );
        obs.observe(stackSec);
    }

    document.querySelectorAll('[data-skill-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-skill-filter]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-skill-filter');
            document.querySelectorAll('.matrix-row').forEach((row) => {
                row.classList.toggle('hidden', filter !== 'all' && row.getAttribute('data-category') !== filter);
            });
        });
    });

    // 7. Project Modal
    const projectData = {
        codequest: {
            tag: 'OPEN SOURCE • EDTECH',
            title: '⚡ CodeQuest',
            description:
                "CodeQuest is an open-source, gamified coding platform. It reimagines developer education through a retro 8-bit arcade aesthetic, complete with chunky pixel borders, the classic 'Press Start 2P' typography, interactive sound synthesis, and immersive RPG progression mechanics.",
            stack: ['TypeScript', 'CSS', 'JavaScript'],
            repo: 'https://github.com/invincible2308/CommitCrew'
        },
        portfolio: {
            tag: '3D WEBGL • PORTFOLIO',
            title: 'Spatial 3D Resume & Portfolio',
            description:
                'A scroll-driven 3D WebGL portfolio built with Three.js, GSAP ScrollTrigger, and Lenis. Features a real-time undulating 3D wave terrain, camera fly-through chapters, floating Scene & Typography Inspector, Obsidian/Paper mode switch, and a downloadable PDF resume.',
            stack: ['Three.js', 'GSAP', 'Lenis', 'HTML/CSS/JS'],
            repo: 'https://github.com/invincible2308/Resume-web'
        }
    };

    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalTag = document.getElementById('modalTag');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalStack = document.getElementById('modalStack');
    const modalRepoLink = document.getElementById('modalRepoLink');

    const closeModal = () => {
        if (modal) modal.hidden = true;
    };

    document.querySelectorAll('[data-project]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const info = projectData[btn.getAttribute('data-project')];
            if (!info || !modal) return;
            modalTag.textContent = info.tag;
            modalTitle.textContent = info.title;
            modalDescription.textContent = info.description;
            modalRepoLink.href = info.repo;
            modalStack.innerHTML = info.stack.map((s) => `<span>${s}</span>`).join('');
            modal.hidden = false;
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) closeModal(); });

    // 8. Copy Email & Contact Form
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.getAttribute('data-email') || 'sameerkumariit21@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                showToast(`COPIED: ${email}`);
            } catch {
                showToast(`EMAIL: ${email}`);
            }
        });
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                showToast('PLEASE FILL ALL FIELDS');
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showToast('INVALID EMAIL ADDRESS');
                return;
            }
            showToast(`DISPATCHED — THANKS ${name.toUpperCase()}`);
            contactForm.reset();
        });
    }
});
