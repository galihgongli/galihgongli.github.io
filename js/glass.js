(function () {
    "use strict";

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Automatic footer year
    var yearEl = document.getElementById("currentYear");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Scroll reveal: add the hidden state from JS only, so the page
    // remains fully readable if this script fails to load.
    var revealTargets = document.querySelectorAll(
        ".header, .about, .education, .experience, .service, " +
        ".price-table, .contact, .footer, .large-btn, " +
        ".srv-col, .exp-col, .edu-col"
    );

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        revealTargets.forEach(function (el, index) {
            el.classList.add("reveal");
            el.style.transitionDelay = ((index % 3) * 70) + "ms";
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

        revealTargets.forEach(function (el) {
            observer.observe(el);
        });

        // Fallback: reveal anything already inside the viewport
        // (covers cases where IntersectionObserver does not fire,
        // e.g. anchor jumps or very tall screens).
        function revealInViewport() {
            revealTargets.forEach(function (el) {
                if (el.classList.contains("is-visible")) {
                    return;
                }
                var rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight - 40 && rect.bottom > 0) {
                    el.classList.add("is-visible");
                    observer.unobserve(el);
                }
            });
        }

        var fallbackTicking = false;
        function onScrollFallback() {
            if (fallbackTicking) {
                return;
            }
            fallbackTicking = true;
            window.requestAnimationFrame(function () {
                revealInViewport();
                fallbackTicking = false;
            });
        }

        window.addEventListener("scroll", onScrollFallback, { passive: true });
        window.addEventListener("resize", onScrollFallback);
        window.addEventListener("load", revealInViewport);
        revealInViewport();
    } else if (!prefersReducedMotion) {
        // No IntersectionObserver support: show everything ourselves
        revealTargets.forEach(function (el) {
            el.classList.add("reveal", "is-visible");
        });
    }

    // Skill bars: fill when the skills block scrolls into view.
    // (Fallback alongside the jQuery Waypoints handler in main.js,
    // so the bars are guaranteed to fill even if Waypoints misses.)
    var skillBlocks = document.querySelectorAll(".about .skills");

    function fillSkills(block) {
        block.querySelectorAll(".progress-bar").forEach(function (bar) {
            var value = bar.getAttribute("aria-valuenow");
            if (value) {
                bar.style.width = value + "%";
            }
        });
    }

    function checkSkills() {
        skillBlocks.forEach(function (block) {
            var rect = block.getBoundingClientRect();
            if (rect.top < window.innerHeight - 40 && rect.bottom > 0) {
                fillSkills(block);
            }
        });
    }

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        var skillsObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    fillSkills(entry.target);
                    skillsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        skillBlocks.forEach(function (block) {
            skillsObserver.observe(block);
        });
    } else {
        skillBlocks.forEach(fillSkills);
    }

    window.addEventListener("scroll", checkSkills, { passive: true });
    window.addEventListener("resize", checkSkills);
    window.addEventListener("load", checkSkills);
    checkSkills();

    // Subtle parallax on the background orbs (desktop pointers only)
    var orbs = document.querySelectorAll(".orb");
    if (!prefersReducedMotion && orbs.length && window.matchMedia("(pointer: fine)").matches) {
        var ticking = false;
        document.addEventListener("mousemove", function (event) {
            if (ticking) {
                return;
            }
            ticking = true;
            window.requestAnimationFrame(function () {
                var x = (event.clientX / window.innerWidth - 0.5) * 28;
                var y = (event.clientY / window.innerHeight - 0.5) * 28;
                orbs.forEach(function (orb, index) {
                    var depth = (index + 1) * 0.55;
                    orb.style.translate = (x * depth) + "px " + (y * depth) + "px";
                });
                ticking = false;
            });
        });
    }
})();
