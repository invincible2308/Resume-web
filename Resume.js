document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const navItems = document.querySelectorAll('.nav-link');
    const scrollProgress = document.getElementById('scrollProgress');
    const hudChapter = document.getElementById('hudChapter');
    const backToTop = document.getElementById('backToTop');
    const toast = document.getElementById('toast');

    let toastTimer = null;
    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // 1. Lenis Smooth Scrolling + GSAP Sync
    let lenis = null;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });

        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((time) => lenis.raf(time * 1000));
            gsap.ticker.lagSmoothing(0);
        } else {
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        }
    }

    // Smooth anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;
            e.preventDefault();
            if (lenis) {
                lenis.scrollTo(targetEl, { offset: -70 });
            } else {
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            if (lenis) lenis.scrollTo(0);
            else window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 2. Mobile Nav Toggle
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });
        navItems.forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // 3. Scroll Progress, Navbar & Active Chapter HUD
    const sections = document.querySelectorAll('section[id]');
    function handleScroll() {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

        if (scrollProgress) scrollProgress.style.width = `${pct}%`;
        if (navbar) navbar.classList.toggle('scrolled', scrollY > 30);

        let currentId = 'home';
        let currentChapter = '01 / HERO';
        sections.forEach((sec) => {
            const top = sec.offsetTop - 180;
            if (scrollY >= top) {
                currentId = sec.getAttribute('id');
                currentChapter = sec.getAttribute('data-chapter') || currentChapter;
            }
        });

        if (hudChapter) hudChapter.textContent = currentChapter;
        navItems.forEach((link) => {
            const href = link.getAttribute('href').replace('#', '');
            link.classList.toggle('active', href === currentId);
        });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // 4. Theme Accent Switcher (HUD)
    const themeDots = document.querySelectorAll('[data-theme-set]');
    const savedTheme = localStorage.getItem('sk_theme');
    if (savedTheme) {
        document.body.setAttribute('data-theme', savedTheme);
        themeDots.forEach((d) => d.classList.toggle('active', d.getAttribute('data-theme-set') === savedTheme));
    }

    themeDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const theme = dot.getAttribute('data-theme-set');
            document.body.setAttribute('data-theme', theme);
            localStorage.setItem('sk_theme', theme);
            themeDots.forEach((d) => d.classList.remove('active'));
            dot.classList.add('active');
        });
    });

    // 5. Custom Cursor Follower (Desktop)
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    if (cursorDot && cursorRing && window.matchMedia('(hover: hover)').matches) {
        let mouseX = 0, mouseY = 0;
        let ringX = 0, ringY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.opacity = '1';
            cursorRing.style.opacity = '1';
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        });

        function animateRing() {
            ringX += (mouseX - ringX) * 0.16;
            ringY += (mouseY - ringY) * 0.16;
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;
            requestAnimationFrame(animateRing);
        }
        animateRing();

        document.querySelectorAll('a, button, .spotlight-card').forEach((el) => {
            el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
            el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
        });
    }

    // 6. Magnetic Buttons
    if (window.matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('.magnetic').forEach((el) => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const dx = (e.clientX - rect.left - rect.width / 2) * 0.25;
                const dy = (e.clientY - rect.top - rect.height / 2) * 0.25;
                el.style.transform = `translate(${dx}px, ${dy}px)`;
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = '';
            });
        });
    }

    // 7. 3D Perspective Tilt + Spotlight Glow on Cards
    document.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mx', `${x}px`);
            card.style.setProperty('--my', `${y}px`);

            if (card.classList.contains('tilt-card') && window.matchMedia('(hover: hover)').matches) {
                const rotateY = ((x / rect.width) - 0.5) * 9;
                const rotateX = ((y / rect.height) - 0.5) * -9;
                card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            if (card.classList.contains('tilt-card')) {
                card.style.transform = '';
            }
        });
    });

    // 8. Lettra-inspired Interactive Particle & Ripple Hero Canvas
    const canvas = document.getElementById('heroCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = (canvas.width = canvas.offsetWidth);
        let height = (canvas.height = canvas.offsetHeight);
        const mouse = { x: -9999, y: -9999 };
        const ripples = [];

        const particleCount = Math.min(70, Math.floor((width * height) / 18000));
        const particles = Array.from({ length: particleCount }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.55,
            vy: (Math.random() - 0.5) * 0.55,
            r: Math.random() * 2 + 1
        }));

        window.addEventListener('resize', () => {
            width = canvas.width = canvas.offsetWidth;
            height = canvas.height = canvas.offsetHeight;
        });

        canvas.parentElement.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });

        canvas.parentElement.addEventListener('mouseleave', () => {
            mouse.x = -9999;
            mouse.y = -9999;
        });

        canvas.parentElement.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            ripples.push({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                radius: 8,
                alpha: 0.65
            });
        });

        function drawCanvas() {
            ctx.clearRect(0, 0, width, height);
            const accentColor = getComputedStyle(document.body).getPropertyValue('--accent-light').trim() || '#c084fc';

            // Update & draw particles
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                const dx = p.x - mouse.x;
                const dy = p.y - mouse.y;
                const dist = Math.hypot(dx, dy);

                if (dist < 110 && dist > 0) {
                    p.x += (dx / dist) * 1.4;
                    p.y += (dy / dist) * 1.4;
                }

                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = accentColor;
                ctx.globalAlpha = 0.45;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const d = Math.hypot(p.x - q.x, p.y - q.y);
                    if (d < 130) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = accentColor;
                        ctx.globalAlpha = (1 - d / 130) * 0.16;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            // Draw click ripples
            for (let i = ripples.length - 1; i >= 0; i--) {
                const r = ripples[i];
                r.radius += 4;
                r.alpha *= 0.94;
                ctx.beginPath();
                ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
                ctx.strokeStyle = accentColor;
                ctx.globalAlpha = r.alpha;
                ctx.lineWidth = 1.5;
                ctx.stroke();
                if (r.alpha < 0.03) ripples.splice(i, 1);
            }

            ctx.globalAlpha = 1;
            requestAnimationFrame(drawCanvas);
        }
        drawCanvas();
    }

    // 9. GSAP + ScrollTrigger Animations
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Hero stagger entrance
        gsap.from('.hero-stagger', {
            y: 36,
            opacity: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out'
        });

        // Section headers reveal
        gsap.utils.toArray('.section-header').forEach((header) => {
            gsap.from(header, {
                y: 30,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: header,
                    start: 'top 86%',
                    once: true
                }
            });
        });

        // Staggered Bento, Skills, Projects, Contact cards
        ['.bento-grid', '.skills-grid', '.projects-grid', '.contact-cards'].forEach((gridSel) => {
            const grid = document.querySelector(gridSel);
            if (!grid) return;
            gsap.from(grid.children, {
                y: 32,
                scale: 0.97,
                opacity: 0,
                duration: 0.7,
                stagger: 0.1,
                ease: 'power2.out',
                clearProps: 'transform',
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 85%',
                    once: true
                }
            });
        });

        // Scrubbed Timeline Line Fill
        const timelineFill = document.getElementById('timelineLineFill');
        const timelineWrap = document.querySelector('.timeline-wrap');
        if (timelineFill && timelineWrap) {
            gsap.to(timelineFill, {
                height: '100%',
                ease: 'none',
                scrollTrigger: {
                    trigger: timelineWrap,
                    start: 'top 75%',
                    end: 'bottom 65%',
                    scrub: true
                }
            });
        }
    }

    // 10. Skill Progress Bars & Animated Counters
    const progressFills = document.querySelectorAll('.progress-fill');
    const skillsSec = document.getElementById('skills');
    if (skillsSec && progressFills.length) {
        const skillObs = new IntersectionObserver(
            (entries) => {
                if (!entries[0].isIntersecting) return;
                progressFills.forEach((fill) => {
                    const w = fill.getAttribute('data-width');
                    if (w) fill.style.width = w;
                });
                skillObs.disconnect();
            },
            { threshold: 0.2 }
        );
        skillObs.observe(skillsSec);
    }

    const counters = document.querySelectorAll('.counter');
    const aboutSec = document.getElementById('about');
    if (aboutSec && counters.length) {
        const countObs = new IntersectionObserver(
            (entries) => {
                if (!entries[0].isIntersecting) return;
                counters.forEach((counter) => {
                    const target = Number(counter.getAttribute('data-target') || 0);
                    const suffix = counter.getAttribute('data-suffix') || '';
                    const start = performance.now();
                    function tick(now) {
                        const progress = Math.min((now - start) / 1100, 1);
                        counter.textContent = `${Math.floor(progress * target)}${suffix}`;
                        if (progress < 1) requestAnimationFrame(tick);
                        else counter.textContent = `${target}${suffix}`;
                    }
                    requestAnimationFrame(tick);
                });
                countObs.disconnect();
            },
            { threshold: 0.25 }
        );
        countObs.observe(aboutSec);
    }

    // 11. Skill & Project Category Filters
    document.querySelectorAll('[data-skill-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-skill-filter]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-skill-filter');
            document.querySelectorAll('.skill-card').forEach((card) => {
                card.classList.toggle('hidden', filter !== 'all' && card.getAttribute('data-category') !== filter);
            });
        });
    });

    document.querySelectorAll('[data-project-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-project-filter]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-project-filter');
            document.querySelectorAll('.project-card').forEach((card) => {
                const cats = (card.getAttribute('data-category') || '').split(' ');
                card.classList.toggle('hidden', filter !== 'all' && !cats.includes(filter));
            });
        });
    });

    // 12. Project Details Modal
    const projectData = {
        codequest: {
            tag: 'Open Source • EdTech',
            title: '⚡ CodeQuest',
            description:
                "CodeQuest is an open-source, gamified coding platform. It reimagines developer education through a retro 8-bit arcade aesthetic, complete with chunky pixel borders, the classic 'Press Start 2P' typography, interactive sound synthesis, and immersive RPG progression mechanics.",
            stack: ['TypeScript', 'CSS', 'JavaScript'],
            repo: 'https://github.com/invincible2308/CommitCrew'
        },
        portfolio: {
            tag: 'Portfolio • Motion UI',
            title: 'Interactive Portfolio & Resume',
            description:
                'A motion-driven personal portfolio powered by GSAP ScrollTrigger, Lenis smooth scrolling, an interactive particle-ripple hero canvas, 3D tilt cards, theme switcher HUD, and a downloadable ATS-friendly PDF resume.',
            stack: ['HTML5', 'CSS3', 'JavaScript', 'GSAP', 'Lenis'],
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

    document.querySelectorAll('.card-detail-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const info = projectData[btn.getAttribute('data-project')];
            if (!info || !modal) return;
            modalTag.textContent = info.tag;
            modalTitle.textContent = info.title;
            modalDescription.textContent = info.description;
            modalRepoLink.href = info.repo;
            modalStack.innerHTML = info.stack.map((item) => `<span>${item}</span>`).join('');
            modal.hidden = false;
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) closeModal(); });

    // 13. Copy Email & Contact Form
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.getAttribute('data-email') || 'sameerkumariit21@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                showToast(`Copied ${email} to clipboard!`);
            } catch {
                showToast(`Email: ${email}`);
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
                showToast('Please fill out all fields.');
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showToast('Please enter a valid email address.');
                return;
            }
            showToast(`Thanks ${name}! Message recorded.`);
            contactForm.reset();
        });
    }
});
