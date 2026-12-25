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

        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.updateThemeToggle();
        this.setupEventListeners();
        this.setupSmoothScrolling();
        this.setupActiveNavigation();
        this.setupScrollAnimations();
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
    }

    updateThemeToggle() {
        const themeToggleLabel = document.querySelector(".theme-toggle__label");
        if (themeToggleLabel) {
            themeToggleLabel.textContent = this.currentTheme;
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
                const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 14;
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
        const animatedElements = document.querySelectorAll(".card, .section-heading");
        animatedElements.forEach((element) => element.classList.add("fade-in"));

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -60px 0px"
            }
        );

        animatedElements.forEach((element) => observer.observe(element));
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
