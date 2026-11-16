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
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (home) {
  const rows = Array.from(home.querySelectorAll("details.row"));
  const openAll = home.querySelector(".aafx-openall");
  const rowSlides = new WeakMap();

  const rowIsOpeningOrOpen = (row) => !row.hasAttribute("data-closing") && row.open;

  function setRowOpen(row, open) {
    if (open === rowIsOpeningOrOpen(row)) {
      return;
    }

    const content = row.querySelector(".accordion-content");
    const wasVisible = row.open;
    content.classList.add("is-sliding");
    const height = wasVisible ? content.getBoundingClientRect().height : 0;
    const opacity = wasVisible ? getComputedStyle(content).opacity : 0;
    rowSlides.get(row)?.cancel();

    function finish() {
      row.open = open;
      row.removeAttribute("data-closing");
      content.classList.remove("is-sliding");
      content.inert = false;
      rowSlides.delete(row);
    }

    if (!open && content.contains(document.activeElement)) {
      row.querySelector("summary").focus({ preventScroll: true });
    }

    if (reducedMotion.matches || !content.animate) {
      finish();
      return;
    }

    row.open = true;
    row.toggleAttribute("data-closing", !open);
    content.inert = !open;

    const animation = content.animate([
      { maxHeight: `${height}px`, opacity },
      { maxHeight: `${open ? content.scrollHeight : 0}px`, opacity: open ? 1 : 0 }
    ], { duration: 300, easing: "cubic-bezier(0.25, 1, 0.5, 1)", fill: "both" });

    rowSlides.set(row, animation);
    animation.finished.then(() => {
      if (rowSlides.get(row) === animation) {
        finish();
        animation.cancel();
      }
    }, () => {
      // A newer request interrupted this slide.
    });
  }

  for (const row of rows) {
    const summary = row.querySelector("summary");
    const content = document.createElement("div");
    content.className = "accordion-content";

    while (summary.nextSibling) {
      content.append(summary.nextSibling);
    }

    row.append(content);
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      setRowOpen(row, !rowIsOpeningOrOpen(row));
      updateAccordionButton();
    });
  }

  const allOpen = () => rows.every(rowIsOpeningOrOpen);

  function updateAccordionButton() {
    if (openAll) {
      openAll.textContent = allOpen() ? "Close all ↑" : "Open all ↓";
    }
  }

  if (openAll && rows.length) {
    openAll.addEventListener("click", () => {
      const open = !allOpen();

      for (const row of rows) {
        setRowOpen(row, open);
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
    let switching = false;

    cards.forEach((card, index) => {
      const nextButton = card.querySelector("[data-fact-next]");

      nextButton.addEventListener("click", async () => {
        if (index !== current || switching) {
          return;
        }

        switching = true;
        const animate = !reducedMotion.matches && typeof card.animate === "function";
        const timing = { duration: 200, easing: "ease" };
        let exit;

        if (animate) {
          exit = card.animate([
            { opacity: 1, transform: "translateY(0)" },
            { opacity: 0, transform: "translateY(-6px)" }
          ], { ...timing, fill: "forwards" });

          await exit.finished;
        }

        cards[current].hidden = true;
        exit?.cancel();
        current = (current + 1) % cards.length;
        cards[current].hidden = false;
        cards[current].querySelector("[data-fact-next]").focus({ preventScroll: true });

        if (animate) {
          await cards[current].animate([
            { opacity: 0, transform: "translateY(6px)" },
            { opacity: 1, transform: "translateY(0)" }
          ], timing).finished;
        }

        switching = false;
      });
    });
  }
}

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
