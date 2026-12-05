document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const navItems = document.querySelectorAll('.nav-link');
    const backToTop = document.getElementById('backToTop');
    const toast = document.getElementById('toast');

    let toastTimer = null;
    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Mobile Navigation Toggle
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

    // Navbar scroll styling, Back-to-Top, and Active Nav Link
    const sections = document.querySelectorAll('section[id]');
    function handleScroll() {
        const scrollY = window.scrollY;

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 30);
        }

        if (backToTop) {
            backToTop.classList.toggle('visible', scrollY > 450);
        }

        let currentId = '';
        sections.forEach((section) => {
            const top = section.offsetTop - 130;
            const height = section.offsetHeight;
            if (scrollY >= top && scrollY < top + height) {
                currentId = section.getAttribute('id');
            }
        });

        navItems.forEach((link) => {
            const href = link.getAttribute('href').replace('#', '');
            link.classList.toggle('active', href === currentId);
        });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Scroll Reveal & Skill Bars Animation
    const revealEls = document.querySelectorAll('.reveal');
    const progressFills = document.querySelectorAll('.progress-fill');

    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');

                if (entry.target.id === 'skills') {
                    progressFills.forEach((fill) => {
                        const targetWidth = fill.getAttribute('data-width');
                        if (targetWidth) {
                            fill.style.width = targetWidth;
                        }
                    });
                }

                revealObserver.unobserve(entry.target);
            });
        },
        { threshold: 0.14 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    // Animated Counters in Stats Bar
    const counters = document.querySelectorAll('.counter');
    const statsSection = document.querySelector('.stats');
    let countersAnimated = false;

    if (statsSection && counters.length) {
        const statsObserver = new IntersectionObserver(
            (entries) => {
                if (countersAnimated) return;
                if (entries[0].isIntersecting) {
                    countersAnimated = true;
                    counters.forEach((counter) => {
                        const target = Number(counter.getAttribute('data-target') || 0);
                        const suffix = counter.getAttribute('data-suffix') || '';
                        const duration = 1000;
                        const start = performance.now();

                        function updateCounter(now) {
                            const progress = Math.min((now - start) / duration, 1);
                            const value = Math.floor(progress * target);
                            counter.textContent = `${value}${suffix}`;
                            if (progress < 1) {
                                requestAnimationFrame(updateCounter);
                            } else {
                                counter.textContent = `${target}${suffix}`;
                            }
                        }

                        requestAnimationFrame(updateCounter);
                    });
                    statsObserver.disconnect();
                }
            },
            { threshold: 0.35 }
        );
        statsObserver.observe(statsSection);
    }

    // Skill Category Filtering
    const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
    const skillCards = document.querySelectorAll('.skill');

    skillFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            skillFilterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-skill-filter');
            skillCards.forEach((card) => {
                const category = card.getAttribute('data-category');
                const matches = filter === 'all' || category === filter;
                card.classList.toggle('hidden', !matches);
            });
        });
    });

    // Project Category Filtering
    const projectFilterBtns = document.querySelectorAll('[data-project-filter]');
    const projectCards = document.querySelectorAll('.project-card');

    projectFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            projectFilterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-project-filter');
            projectCards.forEach((card) => {
                const categories = (card.getAttribute('data-category') || '').split(' ');
                const matches = filter === 'all' || categories.includes(filter);
                card.classList.toggle('hidden', !matches);
            });
        });
    });

    // Project Details Modal
    const projectData = {
        portfolio: {
            tag: 'Web • Portfolio',
            title: 'Personal Resume & Portfolio',
            description:
                'A dark-themed, responsive portfolio website crafted with semantic HTML5, modern CSS Grid/Flexbox, and vanilla JavaScript. Includes interactive skill & project filters, scroll-reveal animations, animated counters, and a print-ready resume layout.',
            stack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI'],
            repo: 'https://github.com/invincible2308/Resume-web'
        },
        'study-ai': {
            tag: 'AI / ML',
            title: 'AI Study Assistant',
            description:
                'A Python-based study helper designed to summarize lecture notes and generate quick-review flashcards, helping students revise key concepts faster.',
            stack: ['Python', 'NLP Basics', 'CLI'],
            repo: 'https://github.com/invincible2308'
        },
        'task-tracker': {
            tag: 'JavaScript',
            title: 'Interactive Task Tracker',
            description:
                'A lightweight productivity web application with priority tags, category filtering, and automatic persistence using browser localStorage.',
            stack: ['HTML5', 'CSS Grid', 'JavaScript', 'localStorage'],
            repo: 'https://github.com/invincible2308'
        },
        'algo-viz': {
            tag: 'Algorithms',
            title: 'Sorting Algorithm Visualizer',
            description:
                'An educational browser tool that animates Bubble, Selection, and Insertion Sort step-by-step using async/await and adjustable animation speeds.',
            stack: ['JavaScript', 'Async/Await', 'CSS Flexbox'],
            repo: 'https://github.com/invincible2308'
        }
    };

    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalTag = document.getElementById('modalTag');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalStack = document.getElementById('modalStack');
    const modalRepoLink = document.getElementById('modalRepoLink');

    function closeModal() {
        if (modal) modal.hidden = true;
    }

    document.querySelectorAll('.card-detail-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-project');
            const info = projectData[key];
            if (!info || !modal) return;

            modalTag.textContent = info.tag;
            modalTitle.textContent = info.title;
            modalDescription.textContent = info.description;
            modalRepoLink.href = info.repo;
            modalStack.innerHTML = info.stack.map((item) => `<span>${item}</span>`).join('');
            modal.hidden = false;
        });
    });

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && !modal.hidden) {
            closeModal();
        }
    });

    // Copy Email Button
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.getAttribute('data-email') || 'sameer@example.com';
            try {
                await navigator.clipboard.writeText(email);
                showToast(`Copied ${email} to clipboard!`);
            } catch {
                showToast(`Email: ${email}`);
            }
        });
    }

    // Download / Print Resume Button
    const printResumeBtn = document.getElementById('printResumeBtn');
    if (printResumeBtn) {
        printResumeBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // Contact Form Handling
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                showToast('Please fill out all fields before sending.');
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showToast('Please enter a valid email address.');
                return;
            }

            showToast(`Thanks ${name}! Your message has been recorded.`);
            contactForm.reset();
        });
    }
});
