(function () {
    "use strict";

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer = window.matchMedia("(pointer: fine)").matches;

    /* ---------- Footer year ---------- */
    var yearEl = document.getElementById("currentYear");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    /* ---------- Theme toggle ---------- */
    var themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", function () {
            var current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
            var next = current === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", next);
            try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
        });
    }

    /* ---------- Sticky nav + scroll progress + back-to-top ---------- */
    var nav = document.getElementById("topNav");
    var progress = document.getElementById("scrollProgress");
    var backTop = document.getElementById("backToTop");
    var ticking = false;

    function onScroll() {
        var y = window.scrollY || window.pageYOffset;
        if (nav) {
            nav.classList.toggle("scrolled", y > 24);
        }
        if (progress) {
            var height = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.width = (height > 0 ? (y / height) * 100 : 0) + "%";
        }
        if (backTop) {
            backTop.classList.toggle("show", y > 600);
        }
    }

    window.addEventListener("scroll", function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(function () {
                onScroll();
                ticking = false;
            });
        }
    }, { passive: true });
    onScroll();

    /* ---------- Mobile menu ---------- */
    var navToggle = document.getElementById("navToggle");
    var navLinks = document.getElementById("navLinks");

    function closeMenu() {
        if (navLinks) { navLinks.classList.remove("open"); }
        if (navToggle) {
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.setAttribute("aria-label", "Buka menu");
        }
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener("click", function () {
            var open = navLinks.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", String(open));
            navToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
        });
        navLinks.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", closeMenu);
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") { closeMenu(); }
        });
    }

    /* ---------- Scrollspy ---------- */
    var spySections = ["tentang", "keahlian", "pengalaman", "layanan", "harga", "kontak"]
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

    if ("IntersectionObserver" in window && spySections.length) {
        var spyObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting && navLinks) {
                    navLinks.querySelectorAll("a").forEach(function (link) {
                        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
                    });
                }
            });
        }, { rootMargin: "-40% 0px -55% 0px" });

        spySections.forEach(function (section) { spyObserver.observe(section); });
    }

    /* ---------- Typed role rotator ---------- */
    var typedEl = document.getElementById("typedRole");
    var roles = [
        "Web Developer", "Web Designer", "IT Support", "Digital Marketer",
        "Marketing Executive", "Sales Executive", "Customer Service", "Safety Officer"
    ];

    if (typedEl && !prefersReducedMotion) {
        var roleIndex = 0;
        var charIndex = roles[0].length;
        var deleting = false;

        function tick() {
            var word = roles[roleIndex];
            if (deleting) {
                charIndex -= 1;
            } else {
                charIndex += 1;
            }
            typedEl.textContent = word.slice(0, charIndex);

            var delay = deleting ? 38 : 85;
            if (!deleting && charIndex === word.length) {
                delay = 1600;
                deleting = true;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                delay = 320;
            }
            window.setTimeout(tick, delay);
        }
        window.setTimeout(tick, 1800);
    } else if (typedEl) {
        typedEl.textContent = roles[0];
    }

    /* ---------- Scroll reveal ---------- */
    var revealEls = document.querySelectorAll("[data-reveal]");

    function revealInViewport() {
        revealEls.forEach(function (el) {
            if (el.classList.contains("inview")) { return; }
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight - 40 && rect.bottom > 0) {
                el.classList.add("inview");
            }
        });
    }

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        revealEls.forEach(function (el, index) {
            el.style.transitionDelay = ((index % 3) * 70) + "ms";
        });

        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("inview");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

        revealEls.forEach(function (el) { revealObserver.observe(el); });

        // Fallback pass (anchor jumps, very tall screens, IO quirks)
        window.addEventListener("scroll", revealInViewport, { passive: true });
        window.addEventListener("resize", revealInViewport);
        window.addEventListener("load", revealInViewport);
        revealInViewport();
    } else {
        revealEls.forEach(function (el) { el.classList.add("inview"); });
    }

    /* ---------- Animated counters ---------- */
    function animateCounter(el) {
        var target = parseFloat(el.getAttribute("data-count"));
        var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
        if (isNaN(target)) { return; }

        function format(value) {
            return value.toFixed(decimals).replace(".", ",");
        }

        if (prefersReducedMotion) {
            el.textContent = format(target);
            return;
        }

        var duration = 1400;
        var start = null;
        function step(timestamp) {
            if (!start) { start = timestamp; }
            var progressVal = Math.min((timestamp - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progressVal, 3);
            el.textContent = format(target * eased);
            if (progressVal < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.textContent = format(target);
            }
        }
        window.requestAnimationFrame(step);
    }

    var counters = document.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window && counters.length) {
        var counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
        counters.forEach(animateCounter);
    }

    /* ---------- Skill bars ---------- */
    var skillEls = document.querySelectorAll(".skill");

    function fillSkill(el) {
        var value = el.getAttribute("data-value");
        var fill = el.querySelector(".bar i");
        if (value && fill) {
            fill.style.width = value + "%";
        }
    }

    function checkSkills() {
        skillEls.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight - 40 && rect.bottom > 0) {
                fillSkill(el);
            }
        });
    }

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        var skillObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    fillSkill(entry.target);
                    skillObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        skillEls.forEach(function (el) { skillObserver.observe(el); });
    } else {
        skillEls.forEach(fillSkill);
    }

    window.addEventListener("scroll", checkSkills, { passive: true });
    window.addEventListener("resize", checkSkills);
    window.addEventListener("load", checkSkills);
    checkSkills();

    /* ---------- Spotlight cards ---------- */
    if (!prefersReducedMotion && finePointer) {
        document.querySelectorAll(".spotlight").forEach(function (card) {
            card.addEventListener("mousemove", function (event) {
                var rect = card.getBoundingClientRect();
                card.style.setProperty("--mx", (event.clientX - rect.left) + "px");
                card.style.setProperty("--my", (event.clientY - rect.top) + "px");
            });
        });
    }

    /* ---------- Hero photo tilt + cursor glow ---------- */
    var photoCard = document.getElementById("photoCard");
    if (!prefersReducedMotion && finePointer && photoCard) {
        var wrap = photoCard.closest(".hero-photo-wrap");
        if (wrap) {
            wrap.addEventListener("mousemove", function (event) {
                var rect = wrap.getBoundingClientRect();
                var x = (event.clientX - rect.left) / rect.width - 0.5;
                var y = (event.clientY - rect.top) / rect.height - 0.5;
                photoCard.style.transform = "rotateY(" + (x * 8) + "deg) rotateX(" + (-y * 8) + "deg)";
            });
            wrap.addEventListener("mouseleave", function () {
                photoCard.style.transform = "";
            });
        }
    }

    var glow = document.getElementById("cursorGlow");
    if (!prefersReducedMotion && finePointer && glow) {
        var glowX = window.innerWidth / 2;
        var glowY = window.innerHeight / 3;
        var targetX = glowX;
        var targetY = glowY;
        var glowRunning = false;

        document.addEventListener("mousemove", function (event) {
            targetX = event.clientX;
            targetY = event.clientY;
            if (!glowRunning) {
                glowRunning = true;
                (function moveGlow() {
                    glowX += (targetX - glowX) * 0.08;
                    glowY += (targetY - glowY) * 0.08;
                    glow.style.transform = "translate(" + glowX + "px," + glowY + "px)";
                    if (Math.abs(targetX - glowX) > 0.5 || Math.abs(targetY - glowY) > 0.5) {
                        window.requestAnimationFrame(moveGlow);
                    } else {
                        glowRunning = false;
                    }
                })();
            }
        }, { passive: true });
    }

    /* ---------- Pricing tabs ---------- */
    var tabButtons = document.querySelectorAll(".tab-btn");
    tabButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            var targetId = btn.getAttribute("data-tab");
            tabButtons.forEach(function (other) {
                var active = other === btn;
                other.classList.toggle("is-active", active);
                other.setAttribute("aria-selected", String(active));
                var panel = document.getElementById("panel-" + other.getAttribute("data-tab"));
                if (panel) {
                    panel.classList.toggle("is-active", active);
                    panel.hidden = !active;
                }
            });
            void targetId;
        });
    });

    /* ---------- Contact form ---------- */
    var form = document.getElementById("contactForm");
    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var submitBtn = form.querySelector("button[type='submit']");
            var originalHTML = submitBtn ? submitBtn.innerHTML : "";
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengirim...';
            }

            function done(ok) {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalHTML;
                }
                if (typeof Swal !== "undefined") {
                    Swal.fire({
                        icon: ok ? "success" : "error",
                        title: ok ? "Email terkirim" : "Gagal mengirim email",
                        text: ok
                            ? "Terima kasih telah menghubungi saya!"
                            : "Silakan coba lagi nanti atau hubungi saya lewat WhatsApp/email langsung."
                    });
                } else {
                    window.alert(ok ? "Email terkirim. Terima kasih telah menghubungi saya!" : "Gagal mengirim email. Silakan coba lagi nanti.");
                }
                if (ok) { form.reset(); }
            }

            fetch(form.action, {
                method: "POST",
                body: new FormData(form),
                headers: { "Accept": "application/json" }
            }).then(function (response) {
                done(response.ok);
            }).catch(function () {
                done(false);
            });
        });
    }
})();
