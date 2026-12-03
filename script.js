
// ======================================
// TECHNORA 4.0 — INTERACTIVE EXPERIENCE
// ======================================

const loader = document.getElementById("loader");
const posterFrame = document.getElementById("posterFrame");
const portal = document.getElementById("portal");
const closePortal = document.getElementById("closePortal");

const portalTag = document.getElementById("portalTag");
const portalTitle = document.getElementById("portalTitle");
const portalDescription = document.getElementById("portalDescription");
const portalDetails = document.getElementById("portalDetails");

const soundBtn = document.getElementById("soundBtn");

// ======================================
// LOADING SCREEN
// ======================================

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("hide");
  }, 1200);
});

// ======================================
// SECTION INFORMATION
// ======================================

const sections = {

  about: {
    tag: "DISCOVER TECHNORA",
    title: "BEYOND LIMITS.",
    description:
      "TECHNORA 4.0 is a celebration of technology, creativity and innovation. Explore a world where imagination meets the future.",
    cards: [
      {
        title: "TECHNOLOGY",
        text: "Discover new ideas, digital possibilities and emerging technologies."
      },
      {
        title: "CREATIVITY",
        text: "Experience imagination, design and creative expression."
      },
      {
        title: "INNOVATION",
        text: "Explore ideas that inspire the next generation."
      }
    ]
  },

  events: {
    tag: "THE EVENT EXPERIENCE",
    title: "EXPLORE EVENTS.",
    description:
      "Discover the event categories and activities of TECHNORA 4.0.",
    cards: [
      {
        title: "TECHNICAL EVENTS",
        text: "Technical competitions and technology-focused activities. Event details coming soon."
      },
      {
        title: "NON-TECHNICAL EVENTS",
        text: "Creative and engaging challenges. Event details coming soon."
      },
      {
        title: "WORKSHOPS",
        text: "Learning and exploring new possibilities. Details coming soon."
      }
    ]
  },

  experience: {
    tag: "THE TECHNORA UNIVERSE",
    title: "IMAGINE MORE.",
    description:
      "Step into an immersive experience celebrating digital art, creativity and the future of technology.",
    cards: [
      {
        title: "CREATE",
        text: "Turn your imagination into something extraordinary."
      },
      {
        title: "EXPLORE",
        text: "Discover new ideas and possibilities."
      },
      {
        title: "CONNECT",
        text: "Meet creative minds and technology enthusiasts."
      }
    ]
  },

  register: {
    tag: "BE PART OF IT",
    title: "JOIN THE FUTURE.",
    description:
      "Be part of TECHNORA 4.0. Registration information and official participation details will be announced here.",
    cards: [
      {
        title: "DATE",
        text: "13 January — as displayed on the event poster."
      },
      {
        title: "REGISTRATION",
        text: "Official registration details coming soon."
      },
      {
        title: "UPDATES",
        text: "Stay tuned for announcements and event information."
      }
    ]
  }

};

// ======================================
// OPEN INTERACTIVE PORTALS
// ======================================

function openPortal(sectionName) {

  const data = sections[sectionName];

  if (!data) return;

  portalTag.textContent = data.tag;
  portalTitle.textContent = data.title;
  portalDescription.textContent = data.description;

  portalDetails.innerHTML = "";

  data.cards.forEach(card => {

    const cardElement = document.createElement("div");

    cardElement.className = "detail-card";

    const heading = document.createElement("h3");
    heading.textContent = card.title;

    const paragraph = document.createElement("p");
    paragraph.textContent = card.text;

    cardElement.appendChild(heading);
    cardElement.appendChild(paragraph);

    portalDetails.appendChild(cardElement);

  });

  portal.classList.add("active");

  document.body.style.overflow = "hidden";

}

// ======================================
// POSTER HOTSPOT CLICKS
// ======================================

document.querySelectorAll(".hotspot").forEach(button => {

  button.addEventListener("click", () => {

    const section = button.dataset.section;

    openPortal(section);

  });

});

// ======================================
// CLOSE PORTAL
// ======================================

function returnToPoster() {

  portal.classList.remove("active");

  document.body.style.overflow = "";

}

closePortal.addEventListener("click", returnToPoster);

// ESCAPE KEY
document.addEventListener("keydown", event => {

  if (event.key === "Escape") {
    returnToPoster();
  }

});

// ======================================
// 3D MOUSE MOVEMENT
// ======================================

const posterExperience =
  document.querySelector(".poster-experience");

posterExperience.addEventListener("mousemove", event => {

  if (window.innerWidth <= 650) return;

  const rect = posterFrame.getBoundingClientRect();

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const rotateY = ((x - centerX) / centerX) * 5;
  const rotateX = ((centerY - y) / centerY) * 5;

  posterFrame.style.transform =
    `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

});

posterExperience.addEventListener("mouseleave", () => {

  posterFrame.style.transform =
    "rotateX(0deg) rotateY(0deg)";

});

// ======================================
// MOTION TOGGLE
// ======================================

let motionEnabled = true;

soundBtn.textContent = "MOTION ON";
soundBtn.setAttribute("aria-label", "Toggle motion effects");

soundBtn.addEventListener("click", () => {

  motionEnabled = !motionEnabled;

  soundBtn.textContent =
    motionEnabled ? "MOTION ON" : "MOTION OFF";

  posterFrame.style.transition =
    motionEnabled ? "transform .5s ease" : "none";

  if (!motionEnabled) {
    posterFrame.style.transform =
      "rotateX(0deg) rotateY(0deg)";
  }

});

// ======================================
// PREVENT ACCIDENTAL PAGE JUMPS
// ======================================

document.querySelectorAll(".brand").forEach(link => {

  link.addEventListener("click", event => {

    event.preventDefault();
    returnToPoster();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });

});

console.log("TECHNORA 4.0 experience loaded!");
