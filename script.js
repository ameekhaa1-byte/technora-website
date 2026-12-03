
// TECHNORA 4.0 — INTERACTIVE EXPERIENCE

document.addEventListener("DOMContentLoaded", () => {

  // MOBILE NAVIGATION
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
    menuToggle.textContent =
      navLinks.classList.contains("active") ? "✕" : "☰";
  });

  document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
      menuToggle.textContent = "☰";
    });
  });

  // CURSOR LIGHT EFFECT — DESKTOP ONLY
  const cursorGlow = document.querySelector(".cursor-glow");

  if (window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("mousemove", event => {
      cursorGlow.style.left = event.clientX + "px";
      cursorGlow.style.top = event.clientY + "px";
    });
  } else {
    cursorGlow.style.display = "none";
  }

  // SCROLL REVEAL ANIMATIONS
  const revealElements = document.querySelectorAll(
    ".section-label, .about-layout, .section-heading, .event-card, .experience-content, .register-section h2, .main-cta"
  );

  revealElements.forEach(element => {
    element.classList.add("reveal");
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12
    });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }

  // INTERACTIVE EVENT CARDS
  document.querySelectorAll(".event-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;

      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      card.style.setProperty("--mouse-x", x + "px");
      card.style.setProperty("--mouse-y", y + "px");
    });
  });

  // CURRENT YEAR
  console.log("TECHNORA 4.0 — SYSTEM ONLINE");
});
