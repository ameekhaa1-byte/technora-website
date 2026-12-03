const menuToggle = document.querySelector("#menuToggle");
const nav = document.querySelector("#nav");
if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

// Soft pointer lighting and sculpture movement on devices with a mouse.
if (window.matchMedia("(pointer:fine)").matches) {
  document.addEventListener("pointermove", event => {
    document.documentElement.style.setProperty("--mx", `${event.clientX}px`);
    document.documentElement.style.setProperty("--my", `${event.clientY}px`);
    const object = document.querySelector("#chromeObject");
    if (object) {
      const x = (event.clientX / window.innerWidth - .5) * 9;
      const y = (event.clientY / window.innerHeight - .5) * -9;
      object.style.marginLeft = `${x}px`;
      object.style.marginTop = `${y}px`;
    }
    document.querySelectorAll(".portal-card").forEach(card => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--px", `${event.clientX - rect.left}px`);
      card.style.setProperty("--py", `${event.clientY - rect.top}px`);
    });
  });
}

const worlds = {
  technical: {
    number: "DIMENSION 01 / TECH",
    title: "TECHNICAL",
    description: "Challenge your logic. Build what's next."
  },
  creative: {
    number: "DIMENSION 02 / CREATE",
    title: "CREATIVE",
    description: "Turn imagination into something extraordinary."
  },
  gaming: {
    number: "DIMENSION 03 / PLAY",
    title: "GAMING",
    description: "Think fast. Play smart. Own the moment."
  }
};

const transition = document.querySelector("#worldTransition");
const panel = document.querySelector("#worldPanel");
const worldName = document.querySelector("#worldName");
const worldNumber = document.querySelector("#worldNumber");
const worldTitle = document.querySelector("#worldTitle");
const worldDescription = document.querySelector("#worldDescription");
const worldClose = document.querySelector("#worldClose");

function enterWorld(key) {
  const world = worlds[key];
  if (!world) return;
  worldName.textContent = world.title;
  worldNumber.textContent = world.number;
  worldTitle.textContent = world.title;
  worldDescription.textContent = world.description;
  transition.classList.add("active");
  transition.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  window.setTimeout(() => {
    transition.classList.remove("active");
    panel.classList.add("active");
    panel.setAttribute("aria-hidden", "false");
    worldClose.focus();
  }, 850);
}
function closeWorld() {
  panel.classList.remove("active");
  panel.setAttribute("aria-hidden", "true");
  transition.classList.add("active");
  window.setTimeout(() => {
    transition.classList.remove("active");
    transition.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
  }, 450);
}
document.querySelectorAll(".portal-card").forEach(card => {
  card.addEventListener("click", () => enterWorld(card.dataset.world));
});
worldClose.addEventListener("click", closeWorld);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && panel.classList.contains("active")) closeWorld();
});
