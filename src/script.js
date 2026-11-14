
// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function () {
    // Opening Animation: Retro-IT System Boot Preloader
    const preloader = document.getElementById('intro-preloader');
    if (preloader && !preloader.classList.contains('is-complete')) {
        const barFill = document.getElementById('preloader-bar-fill');
        const percentEl = document.getElementById('preloader-percent');
        const statusEl = document.getElementById('preloader-status-text');
        const skipBtn = document.getElementById('preloader-skip');
        const logLines = preloader.querySelectorAll('.preloader-log-line');

        let preloaderFinished = false;
        const duration = 1600;
        const startTime = performance.now();

        function finishPreloader() {
            if (preloaderFinished) return;
            preloaderFinished = true;
            if (window.__preloaderFailsafe) {
                clearTimeout(window.__preloaderFailsafe);
            }
            document.removeEventListener('keydown', onPreloaderEsc);

            if (barFill) barFill.style.width = '100%';
            if (percentEl) percentEl.textContent = '100%';
            if (statusEl) statusEl.textContent = 'BOOT_COMPLETE // READY';
            logLines.forEach(line => line.classList.add('is-visible'));

            document.body.classList.remove('preloader-lock');
            document.body.classList.add('preloader-done');
            preloader.classList.add('is-complete');

            setTimeout(() => {
                preloader.style.display = 'none';
                preloader.setAttribute('aria-hidden', 'true');
            }, 1750);
        }

        function onPreloaderEsc(e) {
            if (e.key === 'Escape') {
                finishPreloader();
            }
        }

        if (skipBtn) {
            skipBtn.addEventListener('click', finishPreloader);
        }
        document.addEventListener('keydown', onPreloaderEsc);

        function animateBootProgress(now) {
            if (preloaderFinished) return;
            const elapsed = now - startTime;
            const rawProgress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - rawProgress, 3);
            const pct = Math.min(100, Math.round(eased * 100));

            if (barFill) barFill.style.width = pct + '%';
            if (percentEl) percentEl.textContent = String(pct).padStart(2, '0') + '%';

            if (pct >= 28 && logLines[1]) logLines[1].classList.add('is-visible');
            if (pct >= 62 && logLines[2]) logLines[2].classList.add('is-visible');
            if (pct >= 94) {
                if (logLines[3]) logLines[3].classList.add('is-visible');
                if (statusEl) statusEl.textContent = 'BOOT_COMPLETE // READY';
            }

            if (rawProgress < 1) {
                requestAnimationFrame(animateBootProgress);
            } else {
                setTimeout(finishPreloader, 320);
            }
        }

        requestAnimationFrame(animateBootProgress);
    } else {
        if (window.__preloaderFailsafe) {
            clearTimeout(window.__preloaderFailsafe);
        }
        document.body.classList.remove('preloader-lock');
        document.body.classList.add('preloader-done');
    }

    // Toggle theme
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check for saved theme preference or respect OS preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            body.classList.toggle('dark-mode');
            const isDarkMode = body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
            themeToggle.innerHTML = isDarkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
    }

    // Mobile menu toggle
    const hamburger = document.getElementById('hamburger');
    const navList = document.querySelector('.nav-list');

    if (hamburger) {
        hamburger.addEventListener('click', function () {
            navList.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', function (e) {
        if (navList && hamburger &&
            !navList.contains(e.target) && !hamburger.contains(e.target)) {
            navList.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });

    // Close mobile menu on ESC key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navList) {
            navList.classList.remove('active');
            hamburger && hamburger.classList.remove('active');
        }
    });

    // Close mobile menu when scrolling
    window.addEventListener('scroll', function () {
        if (navList && navList.classList.contains('active')) {
            navList.classList.remove('active');
            hamburger && hamburger.classList.remove('active');
        }
    }, { passive: true });

    // Navigation (Desktop links & Mobile Bottom Tab Bar)
    const navLinks = document.querySelectorAll('.nav-link');
    const bottomTabItems = document.querySelectorAll('.bottom-tab-item');
    let isProgrammaticScroll = false;
    let scrollSpyLockTimer = null;

    function setActiveNavigation(targetId) {
        if (!targetId) return;
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${targetId}`) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        bottomTabItems.forEach(tab => {
            const href = tab.getAttribute('href');
            const dataTab = tab.getAttribute('data-tab');
            const sectionsAttr = tab.getAttribute('data-sections') || dataTab || '';
            const mappedSections = sectionsAttr.split(',').map(s => s.trim()).filter(Boolean);
            if (href === `#${targetId}` || dataTab === targetId || mappedSections.includes(targetId)) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });
    }

    function scrollToSection(targetId) {
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            const headerOffset = window.innerWidth <= 768 ? 64 : 80;
            const elementPosition = targetSection.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            isProgrammaticScroll = true;
            clearTimeout(scrollSpyLockTimer);
            setActiveNavigation(targetId);

            window.scrollTo({
                top: Math.max(0, offsetPosition),
                behavior: 'smooth'
            });

            scrollSpyLockTimer = setTimeout(() => {
                isProgrammaticScroll = false;
            }, 850);
        }
    }

    // Desktop nav link clicks
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
            if (navList) navList.classList.remove('active');
            if (hamburger) hamburger.classList.remove('active');
        });
    });

    // Mobile bottom tab clicks
    bottomTabItems.forEach(tab => {
        tab.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });

    // Update active nav & bottom tabs on scroll (Scrollspy)
    let isScrollingScheduled = false;
    window.addEventListener('scroll', function () {
        if (isProgrammaticScroll) {
            isScrollingScheduled = false;
            return;
        }
        if (!isScrollingScheduled) {
            window.requestAnimationFrame(() => {
                if (isProgrammaticScroll) {
                    isScrollingScheduled = false;
                    return;
                }
                let current = 'home';
                const sections = document.querySelectorAll('section');
                const scrollPos = window.scrollY + Math.min(220, window.innerHeight * 0.35);

                sections.forEach(section => {
                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.offsetHeight;
                    if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                        current = section.getAttribute('id');
                    }
                });

                // If scrolled near page bottom, highlight contact
                if ((window.innerHeight + window.pageYOffset) >= document.documentElement.scrollHeight - 80) {
                    current = 'contact';
                }

                setActiveNavigation(current);
                isScrollingScheduled = false;
            });
            isScrollingScheduled = true;
        }
    }, { passive: true });

    // Typed.js simulation
    const typedTextElement = document.querySelector('.typed-text');
    if (typedTextElement) {
        const textArray = ['Web Developer', 'UI/UX Designer', 'Photographer', 'Cybersecurity'];
        let textIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function typeText() {
            const currentText = textArray[textIndex];
            if (isDeleting) {
                typedTextElement.textContent = currentText.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typedTextElement.textContent = currentText.substring(0, charIndex + 1);
                charIndex++;
            }

            let typeSpeed = 150;
            if (isDeleting) typeSpeed /= 2;

            if (!isDeleting && charIndex === currentText.length) {
                typeSpeed = 2000; // Pause at end
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % textArray.length;
            }
            setTimeout(typeText, typeSpeed);
        }
        typeText();
    }

    // Header Blur Effect
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.style.padding = '0.5rem 0';
                header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.3)';
            } else {
                header.style.padding = '1rem 0';
                header.style.boxShadow = 'none';
            }
        });
    }

    // Resume Modal Logic
    const cvBtn = document.getElementById('download-cv-btn');
    const cvModal = document.getElementById('cv-request-modal');
    const cvCloseBtn = document.getElementById('cv-request-close');
    const cvOverlay = document.querySelector('.cv-request-overlay');
    const cvForm = document.getElementById('cv-request-form');

    function openCvModal() {
        if (cvModal) {
            cvModal.style.display = 'block'; // Or add class 'active'
            cvModal.classList.add('active'); // Ensure consistent styling
            document.body.style.overflow = 'hidden';
        }
    }

    function closeCvModal() {
        if (cvModal) {
            cvModal.style.display = 'none';
            cvModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (cvBtn) cvBtn.addEventListener('click', (e) => { e.preventDefault(); openCvModal(); });
    if (cvCloseBtn) cvCloseBtn.addEventListener('click', closeCvModal);
    if (cvOverlay) cvOverlay.addEventListener('click', closeCvModal);

    if (cvForm) {
        cvForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            try {
                const cooldownUntil = parseInt(sessionStorage.getItem('cv_req_cooldown') || '0', 10);
                const remainingSec = Math.ceil((cooldownUntil - Date.now()) / 1000);
                if (remainingSec > 0) {
                    alert(`Mohon tunggu ${remainingSec} detik sebelum mengirim permintaan lagi.`);
                    return;
                }
            } catch (storageErr) {}

            const name = document.getElementById('cv-name').value.trim();
            const email = document.getElementById('cv-email').value.trim();
            const company = document.getElementById('cv-company').value.trim();
            const message = document.getElementById('cv-message').value.trim();

            if (!name || name.length > 100) {
                alert('Nama lengkap wajib diisi (maksimal 100 karakter).');
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) {
                alert('Masukkan alamat email yang valid (maksimal 150 karakter).');
                return;
            }
            if (company.length > 120) {
                alert('Nama perusahaan maksimal 120 karakter.');
                return;
            }
            if (message.length > 1000) {
                alert('Pesan maksimal 1000 karakter.');
                return;
            }

            const submitBtn = cvForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            try {
                const { error } = await supabaseClient.from('cv_requests').insert([
                    { name, email, company, message, status: 'pending' }
                ]);

                if (error) throw error;
                try {
                    sessionStorage.setItem('cv_req_cooldown', String(Date.now() + 60000));
                } catch (storageErr) {}
                alert('Permintaan Anda berhasil dikirim! Saya akan meninjau dan mengirimkan CV ke email Anda segera.');
                closeCvModal();
                cvForm.reset();

            } catch (error) {
                console.error('Error submitting request:', error);
                alert('Terjadi kesalahan saat mengirim permintaan: ' + error.message);
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

    // Image Lightbox Logic
    const lightbox = document.getElementById('image-lightbox');
    const lightboxContainer = document.getElementById('lightbox-container');
    const lightboxClose = document.getElementById('lightbox-close');

    // Helper to detect PDF
    window.isPDF = function (src) {
        return src && src.toLowerCase().endsWith('.pdf');
    }

    window.openLightbox = function (src) {
        const safeSrc = sanitizeUrl(src, '');
        if (!lightbox || !safeSrc) return;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        lightboxContainer.innerHTML = '';

        if (isPDF(safeSrc)) {
            lightboxContainer.classList.add('pdf-viewer');
            const pdfEmbed = document.createElement('iframe');
            pdfEmbed.className = 'pdf-embed';
            pdfEmbed.src = safeSrc;
            pdfEmbed.style.width = '100%';
            pdfEmbed.style.height = '100%';
            lightboxContainer.appendChild(pdfEmbed);
            document.querySelector('.lightbox-controls').style.display = 'none';
        } else {
            lightboxContainer.classList.remove('pdf-viewer');
            const img = document.createElement('img');
            img.src = safeSrc;
            img.className = 'lightbox-image';
            img.id = 'lightbox-image';
            lightboxContainer.appendChild(img);
            document.querySelector('.lightbox-controls').style.display = 'flex';
        }
    }

    function closeLightbox() {
        if (lightbox) lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) closeLightbox();
    });

    // Profile Modal Logic
    const profileModal = document.getElementById('profile-modal');
    const profileModalOverlay = document.getElementById('profile-modal-overlay');
    const profileModalClose = document.getElementById('profile-modal-close');
    const profileStage = document.getElementById('profile-cutout-trigger')
        || document.querySelector('.profile-circle')
        || document.querySelector('.profile-image');

    function openProfileModal() {
        if (profileModal) {
            profileModal.style.display = '';
            profileModal.classList.add('active');
            document.body.style.overflow = 'hidden';

            // Stop any previously playing instance first
            if (window.profileAudio) {
                window.profileAudio.pause();
                window.profileAudio.currentTime = 0;
            }

            // Create fresh Audio — plays on user gesture (click), so no autoplay block
            const audio = new Audio('assets/audio/music.mp3');
            audio.volume = 0.4;
            audio.loop = true;
            audio.play().catch(() => { });
            window.profileAudio = audio;
        }
    }

    function closeProfileModal() {
        if (profileModal) {
            profileModal.classList.remove('active');
            profileModal.style.display = '';
            document.body.style.overflow = '';

            // Stop music when modal closes
            if (window.profileAudio) {
                window.profileAudio.pause();
                window.profileAudio.currentTime = 0;
                window.profileAudio = null;
            }
        }
    }

    if (profileStage) {
        profileStage.addEventListener('click', openProfileModal);
    }
    if (profileModalClose) profileModalClose.addEventListener('click', closeProfileModal);
    if (profileModalOverlay) profileModalOverlay.addEventListener('click', closeProfileModal);
    if (profileModal) {
        profileModal.addEventListener('click', (e) => {
            if (e.target === profileModal) closeProfileModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && profileModal && profileModal.classList.contains('active')) {
            closeProfileModal();
        }
    });

    // Load Dynamic Content
    loadDynamicContent();
});


function initStatsAnimation() {
    const stats = document.querySelectorAll('.stat-number');
    if (stats.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const el = entry.target;
            if (entry.isIntersecting) {
                const target = parseInt(el.getAttribute('data-target'));
                // Animate when in view
                if (!isNaN(target)) {
                    animateCounter(el, target);
                }
            } else {
                // Reset when out of view to allowing replay
                if (el.dataset.timerId) {
                    clearInterval(parseInt(el.dataset.timerId));
                    delete el.dataset.timerId;
                }
                el.innerText = "0";
            }
        });
    }, { threshold: 0.5 });

    stats.forEach(stat => observer.observe(stat));
}


// --- DYNAMIC CONTENT ---
window.projectDataMap = {};

// --- PROFESSIONAL DYNAMIC CONTENT RENDERER ---
// Mengatur tampilan agar Rapi, Interaktif, dan Profesional.

// --- SECURITY SANITIZATION HELPERS ---
function escapeHtml(val) {
    if (val === null || val === undefined) return '';
    return String(val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeUrl(url, fallback = '') {
    if (!url || typeof url !== 'string') return fallback;
    const cleaned = url.trim().replace(/[\u0000-\u001F\u007F]/g, '');
    if (!cleaned) return fallback;
    if (/^https?:\/\//i.test(cleaned)) {
        try {
            const parsed = new URL(cleaned);
            if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
                return cleaned;
            }
        } catch (e) {
            return fallback;
        }
        return fallback;
    }
    const isSafeRelative = /^assets\//i.test(cleaned)
        || /^\.\//.test(cleaned)
        || (/^\//.test(cleaned) && !/^\/\//.test(cleaned));
    if (isSafeRelative && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned)) {
        return cleaned;
    }
    return fallback;
}

// --- DYNAMIC CONTENT RENDERER ---
window.projectDataMap = {};
window.allProjects = []; // Store raw data
window.portfolioSwiper = null;

async function loadDynamicContent() {
    let projectCount = 0;
    let certCount = 0;
    let skillCount = 0;

    // 1. PROJECTS (The "Portfolio" Section)
    const pWrapper = document.getElementById('portfolio-wrapper');
    if (pWrapper) {
        try {
            const { data, error } = await supabaseClient
                .from('projects')
                .select('*')
                .order('created_at', { ascending: false });

            if (data && data.length > 0) {
                // Save global reference
                window.allProjects = data;
                data.forEach(p => window.projectDataMap[p.id] = p);

                // Initial Render
                renderPortfolio('all');

                // Calculate Stats
                projectCount = data.filter(p => p.category !== 'Certificate').length;
                certCount = data.filter(p => p.category === 'Certificate').length;

                // Update DOM for Animations
                const pCounter = document.getElementById('count-projects');
                const cCounter = document.getElementById('count-certificates');
                if (pCounter) pCounter.setAttribute('data-target', projectCount);
                if (cCounter) cCounter.setAttribute('data-target', certCount);

            } else {
                pWrapper.innerHTML = '<div class="swiper-slide"><div style="width:100%; text-align:center; padding:3rem;">Belum ada project.</div></div>';
            }
        } catch (e) {
            console.error('Portfolio Error:', e);
            pWrapper.innerHTML = '<div class="swiper-slide"><div style="color:red; text-align:center;">Gagal memuat portfolio.</div></div>';
        }
    }

    // 2. EXPERIENCE — Accordion (Work) + Card Grid (Education)
    const workAccordion = document.getElementById('experience-work');
    const eduGrid = document.getElementById('experience-edu');
    if (workAccordion || eduGrid) {
        try {
            const { data } = await supabaseClient.from('experience').select('*').order('id', { ascending: false });
            if (data && data.length > 0) {
                const workItems = data.filter(e => e.type !== 'education');
                const eduItems = data.filter(e => e.type === 'education');

                // ── Accordion for Work Experience ──
                function renderAccordion(items, container) {
                    if (!container) return;
                    if (items.length === 0) {
                        container.innerHTML = '<div class="acc-empty"><i class="fas fa-inbox" style="font-size:2rem;margin-bottom:0.5rem;display:block"></i>No work experience yet.</div>';
                        return;
                    }
                    container.innerHTML = items.map((e, idx) => {
                        const safeTitle = escapeHtml(e.title);
                        const safeCompany = escapeHtml(e.company || '');
                        const safePeriod = e.period ? `<span class="acc-date"><i class="far fa-calendar-alt" style="margin-right:4px"></i>${escapeHtml(e.period)}</span>` : '';
                        const safeDesc = e.description ? escapeHtml(e.description) : '<em style="opacity:.6">No description provided.</em>';
                        return `
                        <div class="acc-item${idx === 0 ? ' open' : ''}">
                            <button class="acc-header" aria-expanded="${idx === 0}">
                                <div class="acc-icon">
                                    <i class="fas fa-briefcase"></i>
                                </div>
                                <div class="acc-meta">
                                    <div class="acc-title" title="${safeTitle}">${safeTitle}</div>
                                    <div class="acc-sub">
                                        <span class="acc-company">${safeCompany}</span>
                                        ${safePeriod}
                                    </div>
                                </div>
                                <i class="fas fa-chevron-down acc-chevron"></i>
                            </button>
                            <div class="acc-body">
                                <div class="acc-body-inner">
                                    <p class="acc-desc">${safeDesc}</p>
                                </div>
                            </div>
                        </div>`;
                    }).join('');

                    // Toggle handler via event delegation
                    container.addEventListener('click', function (e) {
                        const header = e.target.closest('.acc-header');
                        if (!header) return;
                        const item = header.closest('.acc-item');
                        const isOpen = item.classList.contains('open');

                        // Close all
                        container.querySelectorAll('.acc-item').forEach(i => {
                            i.classList.remove('open');
                            i.querySelector('.acc-header').setAttribute('aria-expanded', 'false');
                        });

                        // Toggle clicked (open if was closed)
                        if (!isOpen) {
                            item.classList.add('open');
                            header.setAttribute('aria-expanded', 'true');
                        }
                    });
                }

                // ── Accordion for Education (same pattern, different icon & empty message) ──
                function renderEduAccordion(items, container) {
                    if (!container) return;
                    if (items.length === 0) {
                        container.innerHTML = '<div class="acc-empty"><i class="fas fa-inbox" style="font-size:2rem;margin-bottom:0.5rem;display:block"></i>No education data yet.</div>';
                        return;
                    }
                    container.innerHTML = items.map((e, idx) => {
                        const safeTitle = escapeHtml(e.title);
                        const safeCompany = escapeHtml(e.company || '');
                        const safePeriod = e.period ? `<span class="acc-date"><i class="far fa-calendar-alt" style="margin-right:4px"></i>${escapeHtml(e.period)}</span>` : '';
                        const safeDesc = e.description ? escapeHtml(e.description) : '<em style="opacity:.6">No description provided.</em>';
                        return `
                        <div class="acc-item${idx === 0 ? ' open' : ''}">
                            <button class="acc-header" aria-expanded="${idx === 0}">
                                <div class="acc-icon">
                                    <i class="fas fa-graduation-cap"></i>
                                </div>
                                <div class="acc-meta">
                                    <div class="acc-title" title="${safeTitle}">${safeTitle}</div>
                                    <div class="acc-sub">
                                        <span class="acc-company">${safeCompany}</span>
                                        ${safePeriod}
                                    </div>
                                </div>
                                <i class="fas fa-chevron-down acc-chevron"></i>
                            </button>
                            <div class="acc-body">
                                <div class="acc-body-inner">
                                    <p class="acc-desc">${safeDesc}</p>
                                </div>
                            </div>
                        </div>`;
                    }).join('');

                    // Toggle handler
                    container.addEventListener('click', function (ev) {
                        const header = ev.target.closest('.acc-header');
                        if (!header) return;
                        const item = header.closest('.acc-item');
                        const isOpen = item.classList.contains('open');
                        container.querySelectorAll('.acc-item').forEach(i => {
                            i.classList.remove('open');
                            i.querySelector('.acc-header').setAttribute('aria-expanded', 'false');
                        });
                        if (!isOpen) {
                            item.classList.add('open');
                            header.setAttribute('aria-expanded', 'true');
                        }
                    });
                }

                renderAccordion(workItems, workAccordion);
                renderEduAccordion(eduItems, eduGrid);
            } else {
                if (workAccordion) workAccordion.innerHTML = '<div class="acc-empty">No experience data yet.</div>';
                if (eduGrid) eduGrid.innerHTML = '<div class="acc-empty">No education data yet.</div>';
            }
        } catch (e) { console.error('Exp Error:', e); }
    }

    // 3. SKILLS
    const sContainer = document.getElementById('skills-container');
    if (sContainer) {
        try {
            const { data } = await supabaseClient.from('skills').select('*').order('id', { ascending: true });
            if (data && data.length > 0) {
                const categories = {};
                data.forEach(s => {
                    if (!categories[s.category]) categories[s.category] = [];
                    categories[s.category].push(s);
                });
                sContainer.innerHTML = Object.keys(categories).map(cat => `
                    <div class="skill-category animate-on-scroll">
                        <h3>${escapeHtml(cat)}</h3>
                        <div class="skills-logo-grid">
                            ${categories[cat].map(s => {
                                const safeName = escapeHtml(s.name);
                                const safeIconClass = escapeHtml(String(s.icon_value || '').replace(/[^a-zA-Z0-9 _-]/g, ''));
                                const safeIconUrl = escapeHtml(sanitizeUrl(s.icon_value, 'assets/images/placeholder.jpg'));
                                return `
                                <div class="skill-item-logo" title="${safeName}">
                                    ${s.icon_type === 'icon' ? `<i class="${safeIconClass} colored"></i>` : `<img src="${safeIconUrl}" alt="${safeName}">`}
                                    <span>${safeName}</span>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>
                `).join('');
                initScrollAnimation(sContainer);

                // Calculate Stats
                skillCount = data.length;
                const sCounter = document.getElementById('count-skills');
                if (sCounter) sCounter.setAttribute('data-target', skillCount);
            }
        } catch (e) { console.error('Skills Error:', e); }
    }

    // Trigger Animation after data is ready
    setTimeout(initStatsAnimation, 500);
}

// Helper: Render Swiper Slides
function renderPortfolio(filter) {
    const wrapper = document.getElementById('portfolio-wrapper');
    if (!wrapper) return;

    // Filter Data
    const filtered = window.allProjects.filter(p => {
        if (filter === 'all') return true;
        // Normalize
        let cat = p.category || 'Other';
        if (cat === 'Web Development' || cat === 'Mobile App') cat = 'Development';
        // Check match
        return cat.replace(/\s+/g, '-') === filter || cat === filter;
    });

    if (filtered.length === 0) {
        wrapper.innerHTML = '<div class="swiper-slide" style="display:flex; justify-content:center; align-items:center;">No items found.</div>';
    } else {
        // Generate Slides
        wrapper.innerHTML = filtered.map(p => {
            let displayCategory = p.category || 'Other';
            if (displayCategory === 'Web Development' || displayCategory === 'Mobile App') displayCategory = 'Development';
            const categoryClass = String(displayCategory).replace(/[^a-zA-Z0-9_-]/g, '-');
            const safeImg = escapeHtml(sanitizeUrl(p.image_url, 'assets/images/placeholder.jpg'));
            const safeTitle = escapeHtml(p.title);
            const safeDesc = escapeHtml(p.short_desc || '');
            const safeCat = escapeHtml(displayCategory);
            const safeId = escapeHtml(p.id);

            return `
             <div class="swiper-slide">
                <div class="portfolio-item ${categoryClass}" data-project-id="${safeId}">
                    <div class="portfolio-img">
                        <img src="${safeImg}" alt="${safeTitle}" loading="lazy" onerror="this.src='assets/images/placeholder.jpg'">
                    </div>
                    <div class="portfolio-content">
                        <span class="category-badge ${categoryClass.toLowerCase()}">${safeCat}</span>
                        <h3>${safeTitle}</h3>
                        <p>${safeDesc}</p>
                        <div class="tech-stack">
                            ${(p.tech_stack || []).slice(0, 3).map(t => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
                            ${(p.tech_stack || []).length > 3 ? '<span class="tech-tag">...</span>' : ''}
                        </div>
                    </div>
                </div>
             </div>
             `;
        }).join('');

        if (!wrapper.dataset.delegated) {
            wrapper.addEventListener('click', (e) => {
                const card = e.target.closest('.portfolio-item[data-project-id]');
                if (card) {
                    window.openProjectDetail(card.getAttribute('data-project-id'));
                }
            });
            wrapper.dataset.delegated = '1';
        }
    }

    // Re-init Swiper
    if (window.portfolioSwiper) {
        window.portfolioSwiper.destroy(true, true);
    }
    initSwiper();
}

function initSwiper() {
    window.portfolioSwiper = new Swiper(".mySwiper", {
        // Mobile baseline: 1 card per slide with peek, smooth swipe
        slidesPerView: 1.08,
        spaceBetween: 14,
        centeredSlides: true,
        loop: false,
        speed: 400,
        grabCursor: true,
        watchOverflow: true,
        pagination: {
            el: ".swiper-pagination",
            clickable: true,
        },
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
        breakpoints: {
            // Large phone / small tablet landscape
            560: {
                slidesPerView: 1.35,
                spaceBetween: 18,
                centeredSlides: true,
            },
            // Tablet portrait: 2 clean columns
            768: {
                slidesPerView: 2,
                spaceBetween: 24,
                centeredSlides: false,
            },
            // Desktop: 3 clean columns in a neat, balanced gallery row
            1024: {
                slidesPerView: 3,
                spaceBetween: 28,
                centeredSlides: false,
            }
        }
    });
}

// Portfolio filtering Listener
document.addEventListener('DOMContentLoaded', () => {
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const filter = this.getAttribute('data-filter');
                renderPortfolio(filter);
            });
        });
    }

    // Experience Tab Switching
    const expTabBtns = document.querySelectorAll('.exp-tab-btn');
    expTabBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            // Update buttons
            expTabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Update panels
            const target = this.getAttribute('data-tab');
            document.querySelectorAll('.exp-tab-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            const activePanel = document.getElementById('exp-panel-' + target);
            if (activePanel) activePanel.classList.add('active');
        });
    });
});

// Helper: Animate Counter
function animateCounter(el, target) {
    // Clear existing timer if running to prevent overlap
    if (el.dataset.timerId) {
        clearInterval(parseInt(el.dataset.timerId));
    }

    let current = 0;
    const duration = 1500; // 1.5 seconds for smoothness
    const steps = 60;
    const increment = target / steps;
    const intervalTime = duration / steps;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            el.innerText = target + "+";
            clearInterval(timer);
            delete el.dataset.timerId;
        } else {
            el.innerText = Math.ceil(current) + "+";
        }
    }, intervalTime);

    el.dataset.timerId = timer;
}

// Helper: Scroll Animation
function initScrollAnimation(container) {
    if (!container) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible'); // Use .visible class in CSS logic
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    container.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

// --- OPEN DETAILED MODAL ---
// --- OPEN DETAILED MODAL ---
// --- OPEN DETAILED MODAL ---
window.modalSwiper = null;

window.openProjectDetail = async function (id) {
    const p = window.projectDataMap[id];
    if (!p) return;

    const modal = document.getElementById('project-detail-modal');
    if (modal) {
        // Populate Texts
        const safeCategoryClass = String(p.category || 'Other').replace(/[^a-zA-Z0-9_-]/g, '-');
        document.getElementById('project-category').textContent = p.category || 'Other';
        document.getElementById('project-category').className = `project-category-badge ${safeCategoryClass}`;
        document.getElementById('project-title').textContent = p.title;
        document.getElementById('project-short-desc').textContent = p.short_desc || '';
        document.getElementById('project-full-desc').textContent = p.description || p.short_desc || 'No detailed description available.';

        // Meta Information
        const metaContainer = document.createElement('div');
        metaContainer.style.marginBottom = '20px';
        metaContainer.style.color = 'var(--text-lighter)';
        metaContainer.style.fontSize = '0.9rem';

        let metaHtml = '';
        if (p.client) metaHtml += `<span style="margin-right: 15px;"><i class="fas fa-user-tie"></i> ${escapeHtml(p.client)}</span>`;
        if (p.date_completed) {
            const date = new Date(p.date_completed).toLocaleDateString(undefined, { year: 'numeric', month: 'long' });
            metaHtml += `<span><i class="far fa-calendar-alt"></i> ${escapeHtml(date)}</span>`;
        }

        const existingMeta = document.getElementById('project-meta-info');
        if (existingMeta) existingMeta.remove();

        metaContainer.id = 'project-meta-info';
        metaContainer.innerHTML = metaHtml;
        document.querySelector('.project-detail-header').appendChild(metaContainer);

        // --- IMAGE / GALLERY LOGIC ---
        const imgContainer = document.querySelector('.project-detail-image');
        imgContainer.innerHTML = ''; // Clear prev

        if (!imgContainer.dataset.delegated) {
            imgContainer.addEventListener('click', (ev) => {
                const target = ev.target.closest('[data-lightbox-src]');
                if (target) {
                    window.openLightbox(target.getAttribute('data-lightbox-src'));
                }
            });
            imgContainer.dataset.delegated = '1';
        }

        // Destroy existing modal swiper if any
        if (window.modalSwiper) {
            window.modalSwiper.destroy(true, true);
            window.modalSwiper = null;
        }

        const isCertificate = p.category === 'Certificate';
        const safeCoverUrl = sanitizeUrl(p.image_url, 'assets/images/placeholder.jpg');

        if (isCertificate) {
            // CATEGORY: CERTIFICATE
            // Requirement: Cukup tampilkan satu gambar sertifikat.
            imgContainer.className = 'project-detail-image'; // Reset class

            // Check if PDF or Image
            if (window.isPDF(safeCoverUrl)) {
                imgContainer.classList.add('pdf-container');
                const pdfEmbed = document.createElement('iframe');
                pdfEmbed.className = 'pdf-embed';
                pdfEmbed.src = safeCoverUrl;
                pdfEmbed.style.width = '100%';
                pdfEmbed.style.height = '400px';
                imgContainer.appendChild(pdfEmbed);
            } else {
                const img = document.createElement('img');
                img.src = safeCoverUrl;
                img.id = 'project-image';
                img.onclick = () => window.openLightbox(safeCoverUrl);
                imgContainer.appendChild(img);
            }
        } else {
            // CATEGORY: DEVELOPMENT, UI/UX, CYBER SECURITY (and others)
            // Requirement: Tampilkan dokumentasi dalam bentuk slide (carousel).
            // Slide harus mengambil semua gambar dari project_images + Cover Image.

            imgContainer.className = 'project-detail-image gallery-mode';

            // 1. Start with Cover Image (Thumbnail Utama)
            let galleryImages = safeCoverUrl ? [safeCoverUrl] : [];

            // 2. Fetch additional images from project_images table
            try {
                const { data: dbGallery, error } = await supabaseClient
                    .from('project_images')
                    .select('image_url')
                    .eq('project_id', p.id)
                    .order('id', { ascending: true });

                if (!error && dbGallery && dbGallery.length > 0) {
                    const dbUrls = dbGallery.map(i => sanitizeUrl(i.image_url, '')).filter(Boolean);
                    galleryImages = [...galleryImages, ...dbUrls];
                    galleryImages = [...new Set(galleryImages)]; // Deduplicate
                }
            } catch (err) {
                console.error("Gallery fetch error:", err);
            }

            // 3. Render Swiper Structure
            // Jika tidak ada gambar tambahan, galleryImages.length == 1 -> Tampil Cover Saja (Static)
            let slidesHtml = galleryImages.map(rawUrl => {
                const safeSlideUrl = escapeHtml(sanitizeUrl(rawUrl, 'assets/images/placeholder.jpg'));
                if (window.isPDF(rawUrl)) {
                    // PDF: tampilkan sebagai iframe embed yang bisa diklik untuk fullscreen
                    return `
                    <div class="swiper-slide modal-slide pdf-slide">
                        <div class="pdf-slide-wrapper" data-lightbox-src="${safeSlideUrl}">
                            <iframe src="${safeSlideUrl}" class="pdf-slide-iframe" loading="lazy" title="Project PDF Documentation"></iframe>
                            <div class="pdf-slide-overlay">
                                <i class="fas fa-file-pdf"></i>
                                <span>Klik untuk membuka PDF</span>
                            </div>
                        </div>
                    </div>`;
                } else {
                    return `
                    <div class="swiper-slide modal-slide">
                        <img src="${safeSlideUrl}" data-lightbox-src="${safeSlideUrl}" alt="Project Documentation" loading="lazy" onerror="this.style.display='none'">
                    </div>`;
                }
            }).join('');

            imgContainer.innerHTML = `
                <div class="swiper modalSwiper">
                    <div class="swiper-wrapper">
                        ${slidesHtml}
                    </div>
                    ${galleryImages.length > 1 ? `
                        <div class="swiper-button-next modal-next"></div>
                        <div class="swiper-button-prev modal-prev"></div>
                        <div class="swiper-pagination modal-pagination"></div>
                    ` : ''}
                </div>
            `;

            // 4. Initialize Swiper
            // Only loop if we have multiple slides
            setTimeout(() => {
                window.modalSwiper = new Swiper(".modalSwiper", {
                    slidesPerView: 1,
                    spaceBetween: 10,
                    loop: galleryImages.length > 1,
                    observer: true,
                    observeParents: true,
                    navigation: {
                        nextEl: ".modal-next",
                        prevEl: ".modal-prev",
                    },
                    pagination: {
                        el: ".modal-pagination",
                        clickable: true,
                    },
                    grabCursor: true,
                    autoplay: galleryImages.length > 1 ? {
                        delay: 5000,
                        disableOnInteraction: false
                    } : false
                });
            }, 50);
        }

        // Tech Stack
        const techContainer = document.getElementById('project-tech-stack');
        if (techContainer) {
            techContainer.innerHTML = p.tech_stack
                ? p.tech_stack.map(t => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')
                : '';
        }

        // Features (List)
        const featsContainer = document.getElementById('project-features');
        if (featsContainer) {
            if (p.features && Array.isArray(p.features) && p.features.length > 0) {
                featsContainer.innerHTML = p.features.map(f => `<li>${escapeHtml(f)}</li>`).join('');
                featsContainer.parentElement.style.display = 'block';
            } else {
                featsContainer.parentElement.style.display = 'none';
            }
        }

        // Links
        const githubLink = document.getElementById('project-github-link');
        const liveLink = document.getElementById('project-live-link');
        const linksSection = document.getElementById('project-links-section');

        let hasLinks = false;
        const safeGithubUrl = sanitizeUrl(p.github_url, '');
        const safeLiveUrl = sanitizeUrl(p.live_url, '');

        if (githubLink) {
            if (safeGithubUrl) {
                githubLink.href = safeGithubUrl;
                githubLink.rel = 'noopener noreferrer';
                githubLink.style.display = 'inline-block';
                hasLinks = true;
            } else {
                githubLink.style.display = 'none';
            }
        }
        if (liveLink) {
            if (safeLiveUrl) {
                liveLink.href = safeLiveUrl;
                liveLink.rel = 'noopener noreferrer';
                liveLink.style.display = 'inline-block';
                hasLinks = true;
            } else {
                liveLink.style.display = 'none';
            }
        }

        if (linksSection) {
            linksSection.style.display = hasLinks ? 'block' : 'none';
        }

        // Show Modal
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// Close Project Detail Modal Logic
document.addEventListener('DOMContentLoaded', () => {
    const pModal = document.getElementById('project-detail-modal');
    const pClose = document.getElementById('project-detail-close');
    const pOverlay = document.querySelector('.project-detail-overlay');

    const closePModal = () => {
        if (pModal) {
            pModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    };

    if (pClose) pClose.addEventListener('click', closePModal);
    if (pOverlay) pOverlay.addEventListener('click', closePModal);
});
