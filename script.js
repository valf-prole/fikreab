"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
const page = document.querySelector("#page");
const mobileLayout = window.matchMedia("(max-width: 767px)");

if (menuToggle && mobileMenu) {
  const menuIsOpen = () => menuToggle.getAttribute("aria-expanded") === "true";

  function setMenuOpen(open, returnFocus = false) {
    const wasOpen = menuIsOpen();

    if (open) {
      const headerHeight = menuToggle.closest(".site-header").offsetHeight;
      document.documentElement.style.setProperty("--header-height", `${headerHeight}px`);
    }

    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close Menu" : "Open Menu");
    mobileMenu.hidden = !open;
    document.body.classList.toggle("menu-open", open);

    if (page) {
      page.inert = open;
    }

    if (open) {
      mobileMenu.querySelector("a")?.focus();
    } else if (wasOpen && returnFocus) {
      menuToggle.focus();
    }
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!menuIsOpen());
  });

  mobileMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false, true);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuIsOpen()) {
      event.preventDefault();
      setMenuOpen(false, true);
    }
  });

  mobileLayout.addEventListener("change", (event) => {
    if (!event.matches && menuIsOpen()) {
      setMenuOpen(false);
      document.querySelector('.desktop-nav a[aria-current="page"]')?.focus();
    }
  });
}

const home = document.querySelector("#aa");

if (home) {
  const rows = Array.from(home.querySelectorAll("details.row"));
  const openAll = home.querySelector(".aafx-openall");

  if (openAll && rows.length) {
    const allOpen = () => rows.every((row) => row.open);

    function updateAccordionButton() {
      openAll.textContent = allOpen() ? "Close all ↑" : "Open all ↓";
    }

    openAll.addEventListener("click", () => {
      const open = !allOpen();

      for (const row of rows) {
        row.open = open;
      }

      updateAccordionButton();
    });

    for (const row of rows) {
      row.addEventListener("toggle", updateAccordionButton);
    }

    updateAccordionButton();
  }

  const cards = Array.from(home.querySelectorAll("[data-fact-card]"));

  if (cards.length) {
    let current = 0;

    cards.forEach((card, index) => {
      const nextButton = card.querySelector("[data-fact-next]");

      nextButton.addEventListener("click", () => {
        if (index !== current) {
          return;
        }

        cards[current].hidden = true;
        current = (current + 1) % cards.length;
        cards[current].hidden = false;
        cards[current].querySelector("[data-fact-next]").focus({ preventScroll: true });
      });
    });
  }
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const counters = document.querySelectorAll("#aa .num, .aa-stat > *, .aar-stat b");

  function animateCounter(element) {
    const original = element.textContent.trim();
    const match = /^(~?)([\d,]+)(\+?)$/.exec(original);

    if (!match || element.childElementCount) {
      return;
    }

    const [, prefix, number, suffix] = match;
    const target = Number(number.replaceAll(",", ""));

    if (target < 2) {
      return;
    }

    let start;

    function render(timestamp) {
      start ??= timestamp;

      const progress = Math.min((timestamp - start) / 1200, 1);
      const count = Math.round(target * (1 - (1 - progress) ** 3));
      const formatted = number.includes(",") ? count.toLocaleString("en-US") : count;

      element.textContent = progress === 1 ? original : `${prefix}${formatted}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(render);
      }
    }

    requestAnimationFrame(render);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        animateCounter(entry.target);
      }
    }
  }, { threshold: 0.4 });

  counters.forEach((counter) => observer.observe(counter));
}
