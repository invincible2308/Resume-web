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
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const canvas = document.getElementById('webglCanvas');
    let waveAmp = 1.75;
    let isWireframe = true;
    let sceneColors = {
        obsidian: { bg: 0x08090c, wave: 0xd9ff66, mesh: 0xd9ff66, particles: 0xf3f1ec },
        paper: { bg: 0xf2efe9, wave: 0x4f46e5, mesh: 0x4f46e5, particles: 0x4f46e5 }
    };

    let threeCtx = null;

    if (canvas && typeof THREE !== 'undefined') {
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(sceneColors.obsidian.bg);
        scene.fog = new THREE.FogExp2(sceneColors.obsidian.bg, 0.018);

        const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 160);
        camera.position.set(0, 3.8, 15);

        // 1. Undulating 3D Wireframe Terrain + Glowing Particle Ocean
        const planeGeo = new THREE.PlaneGeometry(66, 66, 48, 48);
        planeGeo.rotateX(-Math.PI / 2);
        const basePositions = Float32Array.from(planeGeo.attributes.position.array);

        const planeMat = new THREE.MeshBasicMaterial({
            color: sceneColors.obsidian.wave,
            wireframe: true,
            transparent: true,
            opacity: 0.45
        });
        const terrain = new THREE.Mesh(planeGeo, planeMat);
        terrain.position.y = -1.9;
        scene.add(terrain);

        // Glowing Particle Wave Ocean (mirrors terrain vertices)
        const wavePointsMat = new THREE.PointsMaterial({
            color: sceneColors.obsidian.wave,
            size: 0.25,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending
        });
        const wavePoints = new THREE.Points(planeGeo, wavePointsMat);
        wavePoints.position.y = -1.85;
        scene.add(wavePoints);

        // 2. Floating Spatial Polyhedra & Gyroscope Orbital Rings
        const polyGroup = new THREE.Group();
        const meshMat = new THREE.MeshBasicMaterial({
            color: sceneColors.obsidian.mesh,
            wireframe: true,
            transparent: true,
            opacity: 0.65
        });

        const ringMat = new THREE.MeshBasicMaterial({
            color: sceneColors.obsidian.wave,
            wireframe: true,
            transparent: true,
            opacity: 0.6
        });

        const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(2.5, 1), meshMat);
        ico.position.set(5.2, 1.8, 2);

        const heroRing = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.07, 12, 80), ringMat);
        heroRing.position.set(5.2, 1.8, 2);

        const heroRing2 = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.05, 12, 80), ringMat);
        heroRing2.position.set(5.2, 1.8, 2);

        const torus = new THREE.Mesh(new THREE.TorusKnotGeometry(1.9, 0.42, 96, 16), meshMat);
        torus.position.set(-6.0, 1.8, -9);

        const oct = new THREE.Mesh(new THREE.OctahedronGeometry(2.3, 0), meshMat);
        oct.position.set(5.8, 2.4, -21);

        polyGroup.add(ico, heroRing, heroRing2, torus, oct);
        scene.add(polyGroup);

        // 3. Swirling Starfield / Light Motes (scaled for mobile battery/perf)
        const moteCount = isMobile ? 300 : 850;
        const motePos = new Float32Array(moteCount * 3);
        for (let i = 0; i < moteCount; i++) {
            motePos[i * 3] = (Math.random() - 0.5) * 56;
            motePos[i * 3 + 1] = Math.random() * 24 - 2;
            motePos[i * 3 + 2] = (Math.random() - 0.5) * 64 - 8;
        }
        const moteGeo = new THREE.BufferGeometry();
        moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
        const moteMat = new THREE.PointsMaterial({
            color: sceneColors.obsidian.particles,
            size: 0.2,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending
        });
        const motes = new THREE.Points(moteGeo, moteMat);
        scene.add(motes);

        // 4. Shooting Light Streaks
        const streakMat = new THREE.LineBasicMaterial({
            color: sceneColors.obsidian.wave,
            transparent: true,
            opacity: 0.9
        });
        const streaks = Array.from({ length: isMobile ? 5 : 12 }, () => {
            const g = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(-4.2, 1.4, 0)
            ]);
            const line = new THREE.Line(g, streakMat);
            line.position.set((Math.random() - 0.5) * 38, Math.random() * 14 + 1, -Math.random() * 32);
            line.userData.speed = 0.18 + Math.random() * 0.22;
            scene.add(line);
            return line;
        });

        // Mouse Parallax & 3D Click Shockwaves
        const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        const shockwaves = [];
        window.addEventListener('mousemove', (e) => {
            pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
            pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        window.addEventListener('mousedown', (e) => {
            const nx = (e.clientX / window.innerWidth - 0.5) * 24;
            const nz = camera.position.z - 14 + (e.clientY / window.innerHeight - 0.5) * 16;
            shockwaves.push({ x: nx, z: nz, age: 0 });
        });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        threeCtx = { scene, planeMat, wavePointsMat, ringMat, streakMat, meshMat, moteMat };

        const clock = new THREE.Clock();
        function animate() {
            const t = clock.getElapsedTime();
            pointer.x += (pointer.tx - pointer.x) * 0.05;
            pointer.y += (pointer.ty - pointer.y) * 0.05;

            for (let s = shockwaves.length - 1; s >= 0; s--) {
                shockwaves[s].age += 0.28;
                if (shockwaves[s].age > 26) shockwaves.splice(s, 1);
            }

            // Animate Terrain & Particle Ocean Waves + 3D Shockwaves
            const pos = planeGeo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const bx = basePositions[i * 3];
                const bz = basePositions[i * 3 + 2];
                let wave =
                    Math.sin(bx * 0.22 + t * 1.1) * waveAmp * 0.72 +
                    Math.cos(bz * 0.22 + t * 0.85) * waveAmp * 0.72;

                for (let s = 0; s < shockwaves.length; s++) {
                    const sw = shockwaves[s];
                    const dist = Math.hypot(bx - sw.x, bz - sw.z);
                    const ringDist = Math.abs(dist - sw.age);
                    if (ringDist < 3.6) {
                        wave += Math.cos((ringDist / 3.6) * Math.PI * 0.5) * (1 - sw.age / 26) * 2.4;
                    }
                }
                pos.setY(i, wave);
            }
            pos.needsUpdate = true;

            // Rotate & Float Polyhedra + Orbital Ring
            ico.rotation.x = t * 0.26;
            ico.rotation.y = t * 0.35;
            ico.position.y = 2.0 + Math.sin(t * 0.9) * 0.45;

            heroRing.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.25;
            heroRing.rotation.y = t * 0.45;
            heroRing.position.y = ico.position.y;

            heroRing2.rotation.x = -Math.PI / 4 + Math.cos(t * 0.35) * 0.3;
            heroRing2.rotation.z = -t * 0.35;
            heroRing2.position.y = ico.position.y;

            torus.rotation.x = t * 0.22;
            torus.rotation.y = -t * 0.3;
            torus.position.y = 1.8 + Math.cos(t * 0.8) * 0.5;

            oct.rotation.y = t * 0.4;
            oct.rotation.z = t * 0.2;
            oct.position.y = 2.6 + Math.sin(t * 1.1) * 0.4;

            motes.rotation.y = t * 0.035;
            motes.rotation.x = Math.sin(t * 0.15) * 0.05;

            // Animate Shooting Streaks
            streaks.forEach((line) => {
                line.position.x += line.userData.speed;
                line.position.y -= line.userData.speed * 0.33;
                if (line.position.x > 22 || line.position.y < -4) {
                    line.position.x = -22 - Math.random() * 10;
                    line.position.y = 6 + Math.random() * 10;
                    line.position.z = -Math.random() * 28;
                }
            });

            // Scroll-driven Camera Fly-Through (T = 0 -> 5)
            const targetZ = 16 - scrollNorm * 34;
            const targetX = Math.sin(scrollNorm * Math.PI * 1.4) * 3.2 + pointer.x * 1.2;
            const targetY = 4.2 - scrollNorm * 1.4 - pointer.y * 0.8;

            camera.position.x += (targetX - camera.position.x) * 0.06;
            camera.position.y += (targetY - camera.position.y) * 0.06;
            camera.position.z += (targetZ - camera.position.z) * 0.06;
            camera.lookAt(pointer.x * 1.5, 0.5 - scrollNorm * 1.2, camera.position.z - 12);

            renderer.render(scene, camera);
            if (!prefersReducedMotion) {
                requestAnimationFrame(animate);
            }
        }
        animate();
    }

    // 4. Accent Color Theme Switcher (Website + 3D Scene)
    const themeWaveColors = {
        violet: 0xa855f7,
        lime: 0xd9ff66,
        cyan: 0x38bdf8
    };
    const themeDots = document.querySelectorAll('[data-theme-set]');

    function applyTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('sk_theme', theme);
        themeDots.forEach((d) => d.classList.toggle('active', d.getAttribute('data-theme-set') === theme));
        if (threeCtx && themeWaveColors[theme]) {
            const hex = themeWaveColors[theme];
            threeCtx.planeMat.color.setHex(hex);
            threeCtx.wavePointsMat.color.setHex(hex);
            threeCtx.ringMat.color.setHex(hex);
            threeCtx.meshMat.color.setHex(hex);
            threeCtx.streakMat.color.setHex(hex);
        }
    }

    const savedTheme = localStorage.getItem('sk_theme');
    if (savedTheme && themeWaveColors[savedTheme]) {
        applyTheme(savedTheme);
    }

    themeDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            applyTheme(dot.getAttribute('data-theme-set'));
        });
    });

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
            gsap.fromTo(
                sec,
                { scale: 0.96, opacity: 0.65 },
                {
                    scale: 1,
                    opacity: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: sec,
                        start: 'top 90%',
                        end: 'top 35%',
                        scrub: true
                    }
                }
            );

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

        gsap.utils.toArray('.spec-sheet, .studio-form').forEach((panel) => {
            gsap.to(panel, {
                y: -26,
                ease: 'none',
                scrollTrigger: {
                    trigger: panel,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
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
            repo: 'https://github.com/invincible2308/CommitCrew',
            demo: 'https://commit-crew-eight.vercel.app/'
        },
        portfolio: {
            tag: '3D WEBGL • PORTFOLIO',
            title: 'Spatial 3D Resume & Portfolio',
            description:
                'A scroll-driven 3D WebGL portfolio built with Three.js, GSAP ScrollTrigger, and Lenis. Features a real-time undulating 3D particle ocean, camera fly-through chapters, prismatic border-beam glow, accent theme switcher, and a downloadable PDF resume.',
            stack: ['Three.js', 'GSAP', 'Lenis', 'HTML/CSS/JS'],
            repo: 'https://github.com/invincible2308/Resume-web',
            demo: 'https://invincible2308.github.io/Resume-web/'
        }
    };

    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalTag = document.getElementById('modalTag');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalStack = document.getElementById('modalStack');
    const modalRepoLink = document.getElementById('modalRepoLink');
    const modalDemoLink = document.getElementById('modalDemoLink');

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
            if (modalDemoLink) {
                modalDemoLink.href = info.demo || info.repo;
                modalDemoLink.style.display = info.demo ? 'inline-flex' : 'none';
            }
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
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        contactForm.addEventListener('submit', async (e) => {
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

            const originalLabel = submitBtn ? submitBtn.textContent : 'Send Message →';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'SENDING...';
            }

            try {
                const res = await fetch('https://formsubmit.co/ajax/sameerkumariit21@gmail.com', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        message,
                        _subject: `Portfolio Message from ${name}`,
                        _captcha: 'false'
                    })
                });

                if (!res.ok) throw new Error('Network response was not ok');
                showToast(`SENT TO SAMEER — THANKS ${name.toUpperCase()}`);
                contactForm.reset();
            } catch {
                showToast('OPENING EMAIL CLIENT...');
                const subject = encodeURIComponent(`Portfolio Message from ${name}`);
                const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
                window.location.href = `mailto:sameerkumariit21@gmail.com?subject=${subject}&body=${body}`;
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalLabel;
                }
            }
        });
    }

    // 9. Interactive Cursor Follower & Glowing Particle Trail (Desktop)
    const cursorCanvas = document.getElementById('cursorCanvas');
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');

    if (cursorCanvas && cursorDot && cursorRing && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const cCtx = cursorCanvas.getContext('2d');
        let cw = (cursorCanvas.width = window.innerWidth);
        let ch = (cursorCanvas.height = window.innerHeight);

        window.addEventListener('resize', () => {
            cw = cursorCanvas.width = window.innerWidth;
            ch = cursorCanvas.height = window.innerHeight;
        });

        let mx = cw / 2;
        let my = ch / 2;
        let rx = mx;
        let ry = my;
        const trailParticles = [];

        function spawnCursorParticles(x, y, count, speedScale = 1) {
            const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#d9ff66';
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = (0.4 + Math.random() * 1.4) * speedScale;
                trailParticles.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    size: 1.5 + Math.random() * 2.5,
                    alpha: 0.9,
                    color: accent
                });
            }
        }

        window.addEventListener('mousemove', (e) => {
            mx = e.clientX;
            my = e.clientY;
            cursorDot.style.opacity = '1';
            cursorRing.style.opacity = '1';
            cursorDot.style.left = `${mx}px`;
            cursorDot.style.top = `${my}px`;
            spawnCursorParticles(mx, my, 2, 0.8);
        });

        window.addEventListener('mousedown', () => {
            cursorRing.classList.add('clicked');
            spawnCursorParticles(mx, my, 12, 2.2);
        });

        window.addEventListener('mouseup', () => {
            cursorRing.classList.remove('clicked');
        });

        document.addEventListener('mouseleave', () => {
            cursorDot.style.opacity = '0';
            cursorRing.style.opacity = '0';
        });

        document.querySelectorAll('a, button, .work-item, .matrix-row, .contact-row').forEach((el) => {
            el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
            el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
        });

        function renderCursor() {
            rx += (mx - rx) * 0.16;
            ry += (my - ry) * 0.16;
            cursorRing.style.left = `${rx}px`;
            cursorRing.style.top = `${ry}px`;

            cCtx.clearRect(0, 0, cw, ch);
            for (let i = trailParticles.length - 1; i >= 0; i--) {
                const p = trailParticles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.size *= 0.96;
                p.alpha -= 0.032;

                if (p.alpha <= 0.02 || p.size <= 0.2) {
                    trailParticles.splice(i, 1);
                    continue;
                }

                cCtx.beginPath();
                cCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                cCtx.fillStyle = p.color;
                cCtx.globalAlpha = p.alpha;
                cCtx.fill();
            }
            cCtx.globalAlpha = 1;
            requestAnimationFrame(renderCursor);
        }
        renderCursor();
    }

    // 10. Hero Typewriter Word Effect
    const typewriteEl = document.getElementById('typewriteWord');
    if (typewriteEl) {
        const words = ['intelligent', 'interactive', 'scalable', 'gamified'];
        let wordIdx = 0;
        let charIdx = words[0].length;
        let deleting = true;

        function tickTypewriter() {
            const current = words[wordIdx];
            if (deleting) {
                charIdx--;
                typewriteEl.textContent = current.slice(0, charIdx);
                if (charIdx === 0) {
                    deleting = false;
                    wordIdx = (wordIdx + 1) % words.length;
                    setTimeout(tickTypewriter, 320);
                    return;
                }
                setTimeout(tickTypewriter, 55);
            } else {
                charIdx++;
                typewriteEl.textContent = current.slice(0, charIdx);
                if (charIdx === current.length) {
                    deleting = true;
                    setTimeout(tickTypewriter, 1800);
                    return;
                }
                setTimeout(tickTypewriter, 85);
            }
        }
        setTimeout(tickTypewriter, 1800);
    }

    // 11. Prismatic Border-Beam & Holographic Card Glow Tracking
    const glowTargets = document.querySelectorAll(
        '.hero-frame, .spec-sheet, .gh-stat, .gh-heatmap-card, .matrix-row, .work-item, .ledger-row, .contact-row, .studio-form, .modal-card'
    );
    const tiltTargets = new Set(['spec-sheet', 'work-item', 'studio-form']);

    glowTargets.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const angle = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90;

            card.style.setProperty('--gx', `${x}px`);
            card.style.setProperty('--gy', `${y}px`);
            card.style.setProperty('--g-angle', `${angle.toFixed(1)}deg`);

            const shouldTilt = [...card.classList].some((cls) => tiltTargets.has(cls));
            if (shouldTilt && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                const rotY = ((x - cx) / cx) * 3.5;
                const rotX = ((cy - y) / cy) * 3.5;
                card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // 12. Cinematic Preloader Curtain
    const preloader = document.getElementById('preloader');
    const preloaderCount = document.getElementById('preloaderCount');
    const preloaderBar = document.getElementById('preloaderBar');
    if (preloader && preloaderCount && preloaderBar) {
        let pct = 0;
        const step = () => {
            pct = Math.min(100, pct + Math.floor(Math.random() * 14) + 8);
            preloaderCount.textContent = `${String(pct).padStart(2, '0')}%`;
            preloaderBar.style.width = `${pct}%`;
            if (pct < 100) {
                setTimeout(step, 42);
            } else {
                setTimeout(() => preloader.classList.add('done'), 180);
            }
        };
        step();
    }

    // 13. Magnetic Pull on Buttons & Nav Links
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll('.editorial-btn, .pdf-pill, .social-strip a, .top-jump').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - rect.left - rect.width / 2) * 0.28;
                const dy = (e.clientY - rect.top - rect.height / 2) * 0.28;
                btn.style.transform = `translate(${dx}px, ${dy}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // 14. Matrix / Hacker Text Scramble on Hover
    const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';
    document.querySelectorAll('.nav-item, .chapter-index, .eyebrow, .work-main h3').forEach((el) => {
        const originalText = el.textContent;
        let scrambleInterval = null;

        el.addEventListener('mouseenter', () => {
            let iter = 0;
            clearInterval(scrambleInterval);
            scrambleInterval = setInterval(() => {
                el.textContent = originalText
                    .split('')
                    .map((ch, idx) => {
                        if (ch === ' ' || idx < iter) return originalText[idx];
                        return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
                    })
                    .join('');
                iter += 0.6;
                if (iter >= originalText.length) {
                    clearInterval(scrambleInterval);
                    el.textContent = originalText;
                }
            }, 22);
        });
    });

    // 15. Kinetic Marquee Scroll Speed Boost
    const marqueeInner = document.getElementById('marqueeInner');
    if (marqueeInner) {
        let boostTimer = null;
        window.addEventListener('scroll', () => {
            marqueeInner.style.animationDuration = '11s';
            clearTimeout(boostTimer);
            boostTimer = setTimeout(() => {
                marqueeInner.style.animationDuration = '26s';
            }, 220);
        }, { passive: true });
    }

    // 16. Interactive Command Palette (Cmd+K / Ctrl+K)
    const cmdPalette = document.getElementById('cmdPalette');
    const cmdTrigger = document.getElementById('cmdTrigger');
    const cmdInput = document.getElementById('cmdInput');
    const cmdList = document.getElementById('cmdList');

    if (cmdPalette && cmdInput && cmdList) {
        const jumpTo = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return;
            if (lenis) lenis.scrollTo(el, { offset: -20 });
            else el.scrollIntoView({ behavior: 'smooth' });
        };

        const commands = [
            { label: 'Jump to [00] Horizon', cat: 'SECTION', action: () => jumpTo('#chapter-0') },
            { label: 'Jump to [01] Profile', cat: 'SECTION', action: () => jumpTo('#chapter-1') },
            { label: 'Jump to [02] Technical Stack', cat: 'SECTION', action: () => jumpTo('#chapter-2') },
            { label: 'Jump to [03] Selected Works', cat: 'SECTION', action: () => jumpTo('#chapter-3') },
            { label: 'Jump to [04] Journey', cat: 'SECTION', action: () => jumpTo('#chapter-4') },
            { label: 'Jump to [05] Contact', cat: 'SECTION', action: () => jumpTo('#chapter-5') },
            {
                label: 'Download Resume PDF',
                cat: 'ACTION',
                action: () => {
                    const a = document.createElement('a');
                    a.href = 'Sameer_Kumar_Resume.pdf';
                    a.download = 'Sameer_Kumar_Resume.pdf';
                    a.click();
                    showToast('DOWNLOADING RESUME PDF...');
                }
            },
            {
                label: 'Copy Email (sameerkumariit21@gmail.com)',
                cat: 'ACTION',
                action: async () => {
                    try {
                        await navigator.clipboard.writeText('sameerkumariit21@gmail.com');
                        showToast('COPIED: sameerkumariit21@gmail.com');
                    } catch {
                        showToast('EMAIL: sameerkumariit21@gmail.com');
                    }
                }
            },
            { label: 'Open ⚡ CodeQuest Live Demo', cat: 'LINK', action: () => window.open('https://commit-crew-eight.vercel.app/', '_blank', 'noopener') },
            { label: 'Open GitHub (@invincible2308)', cat: 'LINK', action: () => window.open('https://github.com/invincible2308', '_blank', 'noopener') },
            { label: 'Open LinkedIn Profile', cat: 'LINK', action: () => window.open('https://www.linkedin.com/in/sameer-kumar-872aab284/', '_blank', 'noopener') },
            { label: 'Open LeetCode (@sameer2308)', cat: 'LINK', action: () => window.open('https://leetcode.com/u/sameer2308/', '_blank', 'noopener') },
            { label: 'Theme: Cyber Lime', cat: 'THEME', action: () => applyTheme('lime') },
            { label: 'Theme: Violet Glow', cat: 'THEME', action: () => applyTheme('violet') },
            { label: 'Theme: Electric Cyan', cat: 'THEME', action: () => applyTheme('cyan') }
        ];

        let filtered = [...commands];
        let selectedIdx = 0;

        function renderCommands() {
            if (!filtered.length) {
                cmdList.innerHTML = '<li class="cmd-empty mono">NO MATCHING COMMANDS</li>';
                return;
            }
            cmdList.innerHTML = filtered
                .map(
                    (cmd, idx) =>
                        `<li class="cmd-item ${idx === selectedIdx ? 'selected' : ''}" data-cmd-idx="${idx}" role="option">
                            <span>${cmd.label}</span>
                            <span class="cmd-item-cat mono">${cmd.cat}</span>
                        </li>`
                )
                .join('');

            cmdList.querySelectorAll('.cmd-item').forEach((item) => {
                item.addEventListener('click', () => {
                    const idx = Number(item.getAttribute('data-cmd-idx'));
                    runCommand(idx);
                });
            });
        }

        function openPalette() {
            cmdPalette.hidden = false;
            cmdInput.value = '';
            filtered = [...commands];
            selectedIdx = 0;
            renderCommands();
            setTimeout(() => cmdInput.focus(), 10);
        }

        function closePalette() {
            cmdPalette.hidden = true;
        }

        function runCommand(idx) {
            const cmd = filtered[idx];
            if (!cmd) return;
            closePalette();
            cmd.action();
        }

        if (cmdTrigger) cmdTrigger.addEventListener('click', openPalette);

        cmdPalette.addEventListener('click', (e) => {
            if (e.target === cmdPalette) closePalette();
        });

        cmdInput.addEventListener('input', () => {
            const q = cmdInput.value.trim().toLowerCase();
            filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q));
            selectedIdx = 0;
            renderCommands();
        });

        cmdInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (filtered.length) {
                    selectedIdx = (selectedIdx + 1) % filtered.length;
                    renderCommands();
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (filtered.length) {
                    selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
                    renderCommands();
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                runCommand(selectedIdx);
            } else if (e.key === 'Escape') {
                closePalette();
            }
        });

        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (cmdPalette.hidden) openPalette();
                else closePalette();
            }
        });
    }

    // 17. Live GitHub Stats Strip (with 15-min localStorage cache)
    const ghReposEl = document.getElementById('ghRepos');
    const ghFollowersEl = document.getElementById('ghFollowers');
    const ghUpdatedEl = document.getElementById('ghUpdated');

    if (ghReposEl && ghFollowersEl && ghUpdatedEl) {
        const renderGhStats = (data) => {
            ghReposEl.textContent = String(data.public_repos ?? '--').padStart(2, '0');
            ghFollowersEl.textContent = String(data.followers ?? '--').padStart(2, '0');
            if (data.updated_at) {
                const d = new Date(data.updated_at);
                ghUpdatedEl.textContent = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
            }
        };

        const cacheKey = 'sk_gh_stats_v1';
        const cached = localStorage.getItem(cacheKey);
        let usedCache = false;
        if (cached) {
            try {
                const parsed = JSON.parse(cached);
                if (Date.now() - parsed.ts < 15 * 60 * 1000) {
                    renderGhStats(parsed.data);
                    usedCache = true;
                }
            } catch {
                // ignore bad cache
            }
        }

        if (!usedCache) {
            fetch('https://api.github.com/users/invincible2308')
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error('GitHub API error'))))
                .then((data) => {
                    renderGhStats(data);
                    localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
                })
                .catch(() => {
                    ghReposEl.textContent = '02+';
                    ghFollowersEl.textContent = 'GH';
                    ghUpdatedEl.textContent = 'ACTIVE';
                });
        }
    }

    // 18. Live GitHub Contributions Heatmap (with 30-min cache & graceful fallback)
    const ghGrid = document.getElementById('ghGrid');
    const ghMonths = document.getElementById('ghMonths');
    const ghContribTotal = document.getElementById('ghContribTotal');

    if (ghGrid && ghMonths && ghContribTotal) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const now = new Date();
        const orderedMonths = [];
        for (let i = 11; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            orderedMonths.push(monthNames[d.getMonth()]);
        }
        ghMonths.innerHTML = orderedMonths.map((m) => `<span>${m}</span>`).join('');

        const renderHeatmap = (contributions, totalCount) => {
            const recent = contributions.slice(-371); // ~53 weeks
            ghContribTotal.textContent = `${totalCount} CONTRIBUTIONS IN THE LAST YEAR`;
            ghGrid.innerHTML = recent
                .map((day) => {
                    const lvl = Math.min(4, Math.max(0, Number(day.level || 0)));
                    const title = `${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.date}`;
                    return `<i class="gh-cell lvl-${lvl}" title="${title}"></i>`;
                })
                .join('');
        };

        const hmCacheKey = 'sk_gh_heatmap_v1';
        const hmCached = localStorage.getItem(hmCacheKey);
        let usedHmCache = false;
        if (hmCached) {
            try {
                const parsed = JSON.parse(hmCached);
                if (Date.now() - parsed.ts < 30 * 60 * 1000) {
                    renderHeatmap(parsed.contributions, parsed.total);
                    usedHmCache = true;
                }
            } catch {
                // ignore bad cache
            }
        }

        if (!usedHmCache) {
            fetch('https://github-contributions-api.jogruber.de/v4/invincible2308?y=last')
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Heatmap API error'))))
                .then((data) => {
                    const total = data.total?.lastYear ?? data.contributions.reduce((s, c) => s + c.count, 0);
                    renderHeatmap(data.contributions, total);
                    localStorage.setItem(hmCacheKey, JSON.stringify({ ts: Date.now(), contributions: data.contributions, total }));
                })
                .catch(() => {
                    // Clean fallback pattern matching recent activity
                    const fallback = Array.from({ length: 371 }, (_, idx) => {
                        const date = new Date(Date.now() - (370 - idx) * 86400000).toISOString().slice(0, 10);
                        const isRecent = idx > 280;
                        const level = isRecent && idx % 5 === 0 ? ((idx % 4) + 1) : 0;
                        return { date, count: level * 2, level };
                    });
                    renderHeatmap(fallback, 91);
                });
        }
    }
});
