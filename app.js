class PortfolioScene3D {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (!this.canvas || typeof window.THREE === "undefined" || this.prefersReducedMotion) {
            return;
        }

        this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
        this.scrollProgress = 0;
        this.clock = new window.THREE.Clock();

        this.initScene();
        this.bindEvents();
        this.animate();
    }

    getThemePalette(theme) {
        if (theme === "light") {
            return {
                primary: 0x059669,
                secondary: 0x2563eb,
                particles: 0x0f766e,
                fog: 0xf4f7fb
            };
        }

        return {
            primary: 0x10f587,
            secondary: 0x38bdf8,
            particles: 0x6ee7b7,
            fog: 0x05080f
        };
    }

    initScene() {
        const THREE = window.THREE;
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.scene = new THREE.Scene();
        const initialTheme = document.documentElement.getAttribute("data-color-scheme") || "dark";
        const palette = this.getThemePalette(initialTheme);
        this.scene.fog = new THREE.FogExp2(palette.fog, 0.055);

        this.camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
        this.camera.position.set(0, 0, 9.5);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        // Central 3D R2-D2 Astromech Group (positioned to the right on desktop)
        this.coreGroup = new THREE.Group();
        this.coreGroup.position.set(width > 960 ? 2.85 : 0, -0.15, 0);
        this.coreGroup.scale.setScalar(width > 960 ? 1.05 : 0.85);
        this.scene.add(this.coreGroup);

        // Materials
        this.bodyWhiteMat = new THREE.MeshStandardMaterial({
            color: 0xf1f5f9,
            roughness: 0.28,
            metalness: 0.25
        });
        this.domeSilverMat = new THREE.MeshStandardMaterial({
            color: 0xcbd5e1,
            roughness: 0.2,
            metalness: 0.82
        });
        this.droidBlueMat = new THREE.MeshStandardMaterial({
            color: palette.secondary,
            roughness: 0.3,
            metalness: 0.55
        });
        this.darkTrimMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.5,
            metalness: 0.6
        });
        this.eyeGlowMat = new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            emissive: palette.primary,
            emissiveIntensity: 1.6,
            roughness: 0.1
        });
        this.holoRedMat = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xef4444,
            emissiveIntensity: 1.4
        });

        // Droid Body Group
        this.droidBody = new THREE.Group();
        this.coreGroup.add(this.droidBody);

        // Main cylindrical torso
        const torso = new THREE.Mesh(
            new THREE.CylinderGeometry(0.92, 0.92, 1.65, 36),
            this.bodyWhiteMat
        );
        this.droidBody.add(torso);

        // Bottom bevel skirt
        const skirt = new THREE.Mesh(
            new THREE.CylinderGeometry(0.92, 0.72, 0.25, 36),
            this.bodyWhiteMat
        );
        skirt.position.y = -0.95;
        this.droidBody.add(skirt);

        // Blue chest panels & horizontal vents
        const chestBand1 = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 0.14, 0.12),
            this.droidBlueMat
        );
        chestBand1.position.set(0, 0.42, 0.88);
        const chestBand2 = chestBand1.clone();
        chestBand2.position.y = 0.2;
        const chestCore = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.48, 0.12),
            this.droidBlueMat
        );
        chestCore.position.set(0, -0.22, 0.88);
        this.droidBody.add(chestBand1, chestBand2, chestCore);

        // Side Legs & Angled Feet
        const buildLeg = (side) => {
            const legGroup = new THREE.Group();
            legGroup.position.set(side * 1.08, -0.15, 0);

            const shoulder = new THREE.Mesh(
                new THREE.CylinderGeometry(0.28, 0.28, 0.24, 24),
                this.bodyWhiteMat
            );
            shoulder.rotation.z = Math.PI / 2;
            shoulder.position.set(-side * 0.06, 0.65, 0);

            const strut = new THREE.Mesh(
                new THREE.BoxGeometry(0.26, 1.55, 0.44),
                this.bodyWhiteMat
            );
            strut.position.y = -0.05;

            const blueStrip = new THREE.Mesh(
                new THREE.BoxGeometry(0.28, 0.9, 0.16),
                this.droidBlueMat
            );
            blueStrip.position.y = 0.05;

            const foot = new THREE.Mesh(
                new THREE.BoxGeometry(0.38, 0.26, 0.78),
                this.bodyWhiteMat
            );
            foot.position.set(0, -0.92, 0.08);

            const footTrim = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 0.08, 0.8),
                this.darkTrimMat
            );
            footTrim.position.set(0, -1.03, 0.08);

            legGroup.add(shoulder, strut, blueStrip, foot, footTrim);
            return legGroup;
        };

        this.droidBody.add(buildLeg(-1), buildLeg(1));

        // Rotating Dome Head Group (tracks cursor)
        this.domeGroup = new THREE.Group();
        this.domeGroup.position.y = 0.82;
        this.coreGroup.add(this.domeGroup);

        const dome = new THREE.Mesh(
            new THREE.SphereGeometry(0.92, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2),
            this.domeSilverMat
        );
        this.domeGroup.add(dome);

        // Blue dome ring at base of head
        const domeRing = new THREE.Mesh(
            new THREE.CylinderGeometry(0.935, 0.935, 0.13, 36, 1, true),
            this.droidBlueMat
        );
        domeRing.position.y = 0.07;
        this.domeGroup.add(domeRing);

        // Main Eye Housing & Glowing Lens
        const eyeHousing = new THREE.Mesh(
            new THREE.BoxGeometry(0.34, 0.26, 0.22),
            this.droidBlueMat
        );
        eyeHousing.position.set(0, 0.38, 0.82);
        eyeHousing.rotation.x = -0.32;

        const mainEye = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.09, 0.08, 20),
            this.eyeGlowMat
        );
        mainEye.rotation.x = Math.PI / 2 - 0.32;
        mainEye.position.set(0, 0.4, 0.91);

        // Small Red Status Indicator
        const redIndicator = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 16, 16),
            this.holoRedMat
        );
        redIndicator.position.set(0.28, 0.26, 0.85);

        // Top Radar Dish / Crown Panel
        const topPanel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.36, 0.44, 0.08, 24),
            this.droidBlueMat
        );
        topPanel.position.y = 0.88;

        this.domeGroup.add(eyeHousing, mainEye, redIndicator, topPanel);

        // Hologram Base Ring under R2-D2
        const holoRingGeo = new THREE.TorusGeometry(1.75, 0.018, 12, 96);
        this.ringMat1 = new THREE.MeshBasicMaterial({
            color: palette.primary,
            transparent: true,
            opacity: 0.45
        });
        this.ring1 = new THREE.Mesh(holoRingGeo, this.ringMat1);
        this.ring1.rotation.x = Math.PI / 2;
        this.ring1.position.y = -1.45;
        this.coreGroup.add(this.ring1);

        const holoRingGeo2 = new THREE.TorusGeometry(2.15, 0.012, 12, 96);
        this.ringMat2 = new THREE.MeshBasicMaterial({
            color: palette.secondary,
            transparent: true,
            opacity: 0.28
        });
        this.ring2 = new THREE.Mesh(holoRingGeo2, this.ringMat2);
        this.ring2.rotation.x = Math.PI / 2;
        this.ring2.position.y = -1.45;
        this.coreGroup.add(this.ring2);

        // Lighting for 3D Droid
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.05);
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(4, 6, 6);
        const pointLight1 = new THREE.PointLight(palette.primary, 2.2, 20);
        pointLight1.position.set(3, 3, 5);
        const pointLight2 = new THREE.PointLight(palette.secondary, 1.8, 20);
        pointLight2.position.set(-4, -2, 4);
        this.scene.add(ambientLight, keyLight, pointLight1, pointLight2);
        this.pointLight1 = pointLight1;
        this.pointLight2 = pointLight2;

        // 3D Particle Field
        const particleCount = 420;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 26;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        this.particleMat = new THREE.PointsMaterial({
            color: palette.particles,
            size: 0.055,
            transparent: true,
            opacity: 0.65
        });
        this.particles = new THREE.Points(particleGeo, this.particleMat);
        this.scene.add(this.particles);
    }

    updateTheme(theme) {
        if (!this.scene) {
            return;
        }
        const palette = this.getThemePalette(theme);
        this.scene.fog.color.setHex(palette.fog);
        this.droidBlueMat.color.setHex(palette.secondary);
        this.eyeGlowMat.emissive.setHex(palette.primary);
        this.ringMat1.color.setHex(palette.primary);
        this.ringMat2.color.setHex(palette.secondary);
        this.particleMat.color.setHex(palette.particles);
        this.pointLight1.color.setHex(palette.primary);
        this.pointLight2.color.setHex(palette.secondary);
    }

    bindEvents() {
        window.addEventListener("pointermove", (event) => {
            this.mouse.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
            this.mouse.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
        });

        window.addEventListener("scroll", () => {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            this.scrollProgress = window.scrollY / maxScroll;
        }, { passive: true });

        window.addEventListener("resize", () => {
            if (!this.renderer || !this.camera) {
                return;
            }
            const width = window.innerWidth;
            const height = window.innerHeight;
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            this.coreGroup.position.x = width > 960 ? 2.85 : 0;
            this.coreGroup.scale.setScalar(width > 960 ? 1.05 : 0.85);
        });
    }

    animate() {
        window.requestAnimationFrame(() => this.animate());

        const elapsed = this.clock.getElapsedTime();

        // Smooth mouse interpolation
        this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
        this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

        // R2-D2 gentle zero-gravity hover & playful tilt
        const hoverY = Math.sin(elapsed * 1.6) * 0.14;
        this.coreGroup.position.y = -0.15 + hoverY - this.scrollProgress * 2.2;
        this.coreGroup.position.z = -this.scrollProgress * 2.6;
        this.coreGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.25 + this.mouse.x * 0.22;
        this.coreGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.04;

        // Independent dome head tracking toward cursor
        this.domeGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.35 + this.mouse.x * 0.65;
        this.domeGroup.rotation.x = -this.mouse.y * 0.16;

        // Hologram base rings rotation & pulse
        this.ring1.rotation.z = elapsed * 0.55;
        this.ring2.rotation.z = -elapsed * 0.38;
        const holoPulse = 1 + Math.sin(elapsed * 2.4) * 0.04;
        this.ring1.scale.set(holoPulse, holoPulse, 1);

        // Starfield drift
        this.particles.rotation.y = elapsed * 0.025 + this.mouse.x * 0.08;
        this.particles.position.y = this.scrollProgress * 3.5;

        this.camera.position.x = this.mouse.x * 0.45;
        this.camera.position.y = -this.mouse.y * 0.35;
        this.camera.lookAt(0, 0, 0);

        this.renderer.render(this.scene, this.camera);
    }
}

class PortfolioApp {
    constructor() {
        this.currentTheme = this.getSavedTheme() || this.getSystemTheme();
        this.isMenuOpen = false;
        this.terminalMessages = [
            "building ideas... compiling... done",
            "sketching product ideas across AI and edtech",
            "sharpening DevOps, DSA, and core CS",
            "turning side projects into shipped code"
        ];
        this.terminalMessageIndex = 0;
        this.heroPhrases = [
            "more curiosity than caution",
            "bugs, bash, and bad ideas worth testing",
            "systems, side quests, and stubborn debugging",
            "enough chaos to keep it interesting"
        ];
        this.heroPhraseIndex = 0;
        this.heroTypingTimeout = null;
        this.scene3d = null;

        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.updateThemeToggle();
        this.scene3d = new PortfolioScene3D("bg-canvas");
        this.setupEventListeners();
        this.setupSmoothScrolling();
        this.setupScrollProgress();
        this.setupActiveNavigation();
        this.setupScrollAnimations();
        this.setupCardTiltAndSpotlight();
        this.setupContactForm();
        this.setupProjectFilters();
        this.setupTerminalTabs();
        this.startTerminalTicker();
        this.startHeroTyping();
    }

    getSystemTheme() {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    getSavedTheme() {
        return window.localStorage.getItem("portfolio-theme");
    }

    applyTheme(theme) {
        document.documentElement.setAttribute("data-color-scheme", theme);
        this.currentTheme = theme;
        window.localStorage.setItem("portfolio-theme", theme);
        if (this.scene3d) {
            this.scene3d.updateTheme(theme);
        }
    }

    updateThemeToggle() {
        const themeToggleLabel = document.querySelector(".theme-toggle__label");
        const themeToggleIcon = document.getElementById("theme-toggle-icon");
        if (themeToggleLabel) {
            themeToggleLabel.textContent = this.currentTheme;
        }
        if (themeToggleIcon) {
            themeToggleIcon.textContent = this.currentTheme === "dark" ? "◐" : "☀";
        }
    }

    toggleTheme() {
        const nextTheme = this.currentTheme === "dark" ? "light" : "dark";
        this.applyTheme(nextTheme);
        this.updateThemeToggle();
    }

    toggleMobileMenu() {
        const menuToggle = document.getElementById("menu-toggle");
        const navMenu = document.getElementById("nav-menu");
        this.isMenuOpen = !this.isMenuOpen;

        if (!menuToggle || !navMenu) {
            return;
        }

        menuToggle.setAttribute("aria-expanded", String(this.isMenuOpen));
        navMenu.classList.toggle("active", this.isMenuOpen);
        document.body.style.overflow = this.isMenuOpen ? "hidden" : "";
    }

    closeMobileMenu() {
        if (!this.isMenuOpen) {
            return;
        }

        const menuToggle = document.getElementById("menu-toggle");
        const navMenu = document.getElementById("nav-menu");

        this.isMenuOpen = false;

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
        }

        if (navMenu) {
            navMenu.classList.remove("active");
        }

        document.body.style.overflow = "";
    }

    setupEventListeners() {
        const themeToggle = document.getElementById("theme-toggle");
        const menuToggle = document.getElementById("menu-toggle");

        if (themeToggle) {
            themeToggle.addEventListener("click", () => this.toggleTheme());
        }

        if (menuToggle) {
            menuToggle.addEventListener("click", () => this.toggleMobileMenu());
        }

        document.addEventListener("click", (event) => {
            const navbar = document.getElementById("navbar");
            if (this.isMenuOpen && navbar && !navbar.contains(event.target)) {
                this.closeMobileMenu();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                this.closeMobileMenu();
            }
        });
    }

    setupScrollProgress() {
        const progressBar = document.getElementById("scroll-progress");
        if (!progressBar) {
            return;
        }

        const updateProgress = () => {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const pct = Math.min(100, (window.scrollY / maxScroll) * 100);
            progressBar.style.width = `${pct}%`;
        };

        window.addEventListener("scroll", updateProgress, { passive: true });
        updateProgress();
    }

    setupSmoothScrolling() {
        const links = document.querySelectorAll('a[href^="#"]');
        links.forEach((link) => {
            link.addEventListener("click", (event) => {
                const href = link.getAttribute("href");
                const target = href ? document.querySelector(href) : null;

                if (!target) {
                    return;
                }

                event.preventDefault();
                const navHeight = document.getElementById("navbar")?.offsetHeight || 0;
                const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
                window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
                this.closeMobileMenu();
            });
        });
    }

    setupActiveNavigation() {
        const sections = document.querySelectorAll("main section[id]");
        const navLinks = document.querySelectorAll(".nav-link");

        if (!sections.length || !navLinks.length) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    const activeId = entry.target.id;
                    navLinks.forEach((link) => {
                        link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
                    });
                });
            },
            {
                rootMargin: "-20% 0px -60% 0px",
                threshold: 0.1
            }
        );

        sections.forEach((section) => observer.observe(section));
    }

    setupScrollAnimations() {
        const animatedElements = document.querySelectorAll(".reveal");
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        animatedElements.forEach((element, idx) => {
            element.style.transitionDelay = `${(idx % 4) * 60}ms`;
            observer.observe(element);
        });
    }

    setupCardTiltAndSpotlight() {
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const cards = document.querySelectorAll("[data-tilt]");

        cards.forEach((card) => {
            card.addEventListener("pointermove", (event) => {
                const rect = card.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                card.style.setProperty("--mouse-x", `${x}px`);
                card.style.setProperty("--mouse-y", `${y}px`);

                if (prefersReduced || window.innerWidth < 768) {
                    return;
                }

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -4.5;
                const rotateY = ((x - centerX) / centerX) * 4.5;

                card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
            });

            card.addEventListener("pointerleave", () => {
                card.style.transform = "";
            });
        });
    }

    setupTerminalTabs() {
        const tabs = document.querySelectorAll(".terminal__tab");
        const panels = document.querySelectorAll(".terminal__panel");

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                const view = tab.dataset.terminalView;

                tabs.forEach((item) => item.classList.toggle("active", item === tab));
                panels.forEach((panel) => {
                    panel.classList.toggle("active", panel.dataset.terminalPanel === view);
                });
            });
        });
    }

    startTerminalTicker() {
        const output = document.getElementById("terminal-output");
        if (!output) {
            return;
        }

        window.setInterval(() => {
            this.terminalMessageIndex = (this.terminalMessageIndex + 1) % this.terminalMessages.length;
            output.textContent = this.terminalMessages[this.terminalMessageIndex];
        }, 2600);
    }

    startHeroTyping() {
        const target = document.getElementById("hero-typed-text");
        if (!target) {
            return;
        }

        const typePhrase = (phrase, index = 0) => {
            target.textContent = phrase.slice(0, index);

            if (index < phrase.length) {
                this.heroTypingTimeout = window.setTimeout(() => typePhrase(phrase, index + 1), 42);
                return;
            }

            this.heroTypingTimeout = window.setTimeout(() => erasePhrase(phrase, phrase.length), 1400);
        };

        const erasePhrase = (phrase, index) => {
            target.textContent = phrase.slice(0, index);

            if (index > 0) {
                this.heroTypingTimeout = window.setTimeout(() => erasePhrase(phrase, index - 1), 24);
                return;
            }

            this.heroPhraseIndex = (this.heroPhraseIndex + 1) % this.heroPhrases.length;
            this.heroTypingTimeout = window.setTimeout(
                () => typePhrase(this.heroPhrases[this.heroPhraseIndex], 0),
                220
            );
        };

        typePhrase(this.heroPhrases[this.heroPhraseIndex], 0);
    }

    setupProjectFilters() {
        const filterButtons = document.querySelectorAll(".filter-chip");
        const projectCards = document.querySelectorAll(".project-card");

        filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const selected = button.dataset.filter || "all";

                filterButtons.forEach((item) => item.classList.toggle("active", item === button));
                projectCards.forEach((card) => {
                    const category = card.dataset.category || "";
                    const show = selected === "all" || category.split(" ").includes(selected);
                    card.classList.toggle("hidden", !show);
                });
            });
        });
    }

    setupContactForm() {
        const form = document.getElementById("contact-form");
        if (!form) {
            return;
        }

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.handleFormSubmission(form);
        });

        const inputs = form.querySelectorAll("input, textarea");
        inputs.forEach((input) => {
            input.addEventListener("blur", () => this.validateField(input));
            input.addEventListener("input", () => this.clearFieldError(input));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        let message = "";

        this.clearFieldError(field);

        if (field.name === "name") {
            if (value.length < 2) {
                message = "Name must be at least 2 characters.";
            }
        } else if (field.name === "email") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                message = "Enter a valid email address.";
            }
        } else if (field.name === "message") {
            if (value.length < 10) {
                message = "Message must be at least 10 characters.";
            }
        }

        if (message) {
            this.showFieldError(field, message);
            return false;
        }

        return true;
    }

    showFieldError(field, message) {
        field.classList.add("error");

        const error = document.createElement("div");
        error.className = "error-message";
        error.textContent = message;
        field.parentNode.appendChild(error);
    }

    clearFieldError(field) {
        field.classList.remove("error");
        const existingError = field.parentNode.querySelector(".error-message");
        if (existingError) {
            existingError.remove();
        }
    }

    async handleFormSubmission(form) {
        const fields = form.querySelectorAll("input, textarea");
        let isValid = true;

        fields.forEach((field) => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        if (!isValid) {
            this.showFormMessage("Please fix the highlighted fields.", "error");
            return;
        }

        const submitButton = form.querySelector('button[type="submit"]');
        const originalLabel = submitButton ? submitButton.textContent : "";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "sending...";
        }

        try {
            const formData = new FormData(form);
            await this.sendFormSubmission(formData);
            form.reset();
            this.showFormMessage("Message sent. Check your inbox if you expect a reply thread.", "success");
        } catch (error) {
            console.error(error);
            this.showFormMessage("Form delivery failed. Use the email link instead.", "error");
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalLabel;
            }
        }
    }

    async sendFormSubmission(formData) {
        const response = await fetch("https://formsubmit.co/ajax/karunkodeti@gmail.com", {
            method: "POST",
            body: formData,
            headers: {
                Accept: "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`Form request failed: ${response.status}`);
        }

        return response.json();
    }

    showFormMessage(message, type) {
        const form = document.getElementById("contact-form");
        if (!form) {
            return;
        }

        const existingMessage = form.querySelector(".form-message");
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageElement = document.createElement("div");
        messageElement.className = "form-message";
        messageElement.textContent = message;
        messageElement.style.color = type === "success" ? "var(--accent)" : "var(--danger)";
        form.appendChild(messageElement);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new PortfolioApp();
});
