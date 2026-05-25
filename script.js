const STORE_CONFIG = {
  whatsappNumber: "923263390990",
  facebookPage: "https://www.facebook.com/premiumtools990",
  storeName: "Premium Tools",
};

const cursorGlow = document.querySelector(".cursor-glow");
const lightSweep = document.querySelector(".light-sweep");
const canvas = document.querySelector("#scene");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let pointerX = window.innerWidth * 0.5;
let pointerY = window.innerHeight * 0.45;
let targetX = pointerX;
let targetY = pointerY;
let particles = [];

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.max(70, Math.floor((width * height) / 14000));
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 1.2 + 0.25,
    size: Math.random() * 2.2 + 0.6,
    speed: Math.random() * 0.36 + 0.12,
    hue: index % 3 === 0 ? 185 : index % 3 === 1 ? 145 : 325,
  }));
}

function drawScene() {
  pointerX += (targetX - pointerX) * 0.13;
  pointerY += (targetY - pointerY) * 0.13;

  ctx.clearRect(0, 0, width, height);

  const vanishingX = width / 2 + (pointerX - width / 2) * 0.05;
  const vanishingY = height / 2 + (pointerY - height / 2) * 0.05;

  for (const particle of particles) {
    particle.y -= particle.speed * particle.z;
    particle.x += Math.sin((particle.y + particle.z * 90) * 0.01) * 0.18;

    if (particle.y < -20) {
      particle.y = height + 20;
      particle.x = Math.random() * width;
    }

    const dx = particle.x - pointerX;
    const dy = particle.y - pointerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const glow = Math.max(0, 1 - distance / 280);
    const alpha = 0.18 + glow * 0.62;
    const size = particle.size * (1 + particle.z + glow * 2.8);

    ctx.beginPath();
    ctx.fillStyle = `hsla(${particle.hue}, 100%, ${68 + glow * 16}%, ${alpha})`;
    ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
    ctx.fill();

    if (glow > 0.18) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255, 255, 255, ${glow * 0.24})`;
      ctx.lineWidth = 1;
      ctx.moveTo(particle.x, particle.y);
      ctx.lineTo(vanishingX, vanishingY);
      ctx.stroke();
    }
  }

  requestAnimationFrame(drawScene);
}

function updateLight(x, y) {
  targetX = x;
  targetY = y;
  cursorGlow.style.transform = `translate3d(${x - cursorGlow.offsetWidth / 2}px, ${y - cursorGlow.offsetHeight / 2}px, 0)`;
  lightSweep.style.setProperty("--x", `${x}px`);
  lightSweep.style.setProperty("--y", `${y}px`);
}

function whatsappLink(message) {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function openExternal(url) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function attachActions() {
  document.querySelectorAll("[data-action='whatsapp']").forEach((link) => {
    link.setAttribute(
      "href",
      whatsappLink(`Hello ${STORE_CONFIG.storeName}, I want to buy a premium tool. Please send details.`),
    );
  });

  document.querySelectorAll("[data-action='facebook']").forEach((link) => {
    link.setAttribute("href", STORE_CONFIG.facebookPage);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  });

  document.querySelectorAll("[data-order]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = button.dataset.order;
      openExternal(whatsappLink(`Hello ${STORE_CONFIG.storeName}, I want to order ${product}. Please send price and delivery details.`));
    });
  });

  document.querySelector("#request-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const tool = document.querySelector("#tool-name").value.trim();
    const duration = document.querySelector("#tool-duration").value;
    const notes = document.querySelector("#tool-notes").value.trim();
    const message = [
      `Hello ${STORE_CONFIG.storeName}, I need an on-demand premium tool.`,
      `Tool: ${tool || "Not specified"}`,
      `Duration: ${duration}`,
      notes ? `Notes: ${notes}` : "",
      "Please check availability and price.",
    ]
      .filter(Boolean)
      .join("\n");

    openExternal(whatsappLink(message));
  });
}

function attachCardTilt() {
  document.querySelectorAll(".tool-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const tiltX = ((x / rect.width) - 0.5) * 8;
      const tiltY = ((0.5 - y / rect.height)) * 8;

      card.style.setProperty("--card-x", `${x}px`);
      card.style.setProperty("--card-y", `${y}px`);
      card.style.setProperty("--tilt-x", `${tiltX}deg`);
      card.style.setProperty("--tilt-y", `${tiltY}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  });
}

window.addEventListener("pointermove", (event) => updateLight(event.clientX, event.clientY));
window.addEventListener("resize", resizeCanvas);
window.addEventListener("load", () => {
  resizeCanvas();
  updateLight(pointerX, pointerY);
  attachActions();
  attachCardTilt();
  drawScene();
});
