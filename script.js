
// =======================================
// TECHNORA 4.0 — INFINITE EXPERIENCE
// =======================================

document.addEventListener("DOMContentLoaded", () => {

  // MOBILE MENU
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  menu.addEventListener("click", () => {
    nav.classList.toggle("active");
    menu.textContent = nav.classList.contains("active") ? "✕" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("active");
      menu.textContent = "☰";
    });
  });

  // CURSOR LIGHT
  const glow = document.querySelector(".cursor-glow");

  if (window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("mousemove", event => {
      glow.style.left = event.clientX + "px";
      glow.style.top = event.clientY + "px";
    });
  } else {
    glow.style.display = "none";
  }

  // CINEMATIC SCROLL REVEALS
  const revealItems = document.querySelectorAll(
    ".about-layout, .section-heading, .event-card, .experience-content, .register-section h2, .main-cta"
  );

  revealItems.forEach(item => item.classList.add("reveal"));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, {
    threshold: 0.15
  });

  revealItems.forEach(item => observer.observe(item));

  // SCROLL PROGRESS INDICATOR
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  document.body.appendChild(progress);

  function updateProgress() {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const amount = scrollable > 0
      ? window.scrollY / scrollable
      : 0;

    progress.style.transform = `scaleX(${amount})`;
  }

  window.addEventListener("scroll", updateProgress, {
    passive: true
  });

  updateProgress();

  // 3D MOUSE INTERACTION
  const cards = document.querySelectorAll(".event-card");

  if (window.matchMedia("(pointer: fine)").matches) {
    cards.forEach(card => {
      card.addEventListener("mousemove", event => {
        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateY = ((x / rect.width) - 0.5) * 8;
        const rotateX = ((y / rect.height) - 0.5) * -8;

        card.style.transform =
          `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // SMOOTH INTERNAL NAVIGATION
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });

  console.log("TECHNORA 4.0 — INFINITE EXPERIENCE ONLINE");
});
