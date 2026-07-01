// ---------- lightbox ----------
const lightbox = document.getElementById("lightbox");
const lightboxMedia = document.getElementById("lightboxMedia");
const lbTitle = document.getElementById("lbTitle");
const lbMeta = document.getElementById("lbMeta");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(el) {
  const { title, meta, file, bg, wide } = el.dataset;
  lightboxMedia.style.backgroundImage = `url(images/${file})`;
  lightboxMedia.style.backgroundColor = bg;
  lightboxMedia.classList.toggle("wide", wide === "true");
  lbTitle.textContent = title;
  lbMeta.textContent = meta;
  lightbox.classList.add("open");
}
function closeLightbox() { lightbox.classList.remove("open"); }

document.querySelectorAll(".artwork").forEach((el) => {
  el.addEventListener("click", () => openLightbox(el));
});
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

// ---------- scroll reveal ----------
const revealTargets = document.querySelectorAll("[data-reveal], .section-title");
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in-view");
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealTargets.forEach((t) => io.observe(t));

// ---------- eye cursor ----------
const cursor = document.getElementById("cursorEye");
const irisGroup = cursor.querySelector(".iris-group");
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

if (!isCoarsePointer) {
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;
  let lastX = mouseX;
  let lastY = mouseY;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  document.addEventListener("mousedown", () => cursor.classList.add("blink"));
  document.addEventListener("mouseup", () => cursor.classList.remove("blink"));
  document.addEventListener("mouseleave", () => cursor.classList.add("eye-hide"));
  document.addEventListener("mouseenter", () => cursor.classList.remove("eye-hide"));

  const interestSelector = "a, button, .artwork, .contact-email";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(interestSelector)) cursor.classList.add("eye-interest");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(interestSelector)) cursor.classList.remove("eye-interest");
  });

  function tick() {
    // organic lag
    curX += (mouseX - curX) * 0.22;
    curY += (mouseY - curY) * 0.22;
    cursor.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;

    // subtle iris look toward motion direction
    const dx = mouseX - lastX;
    const dy = mouseY - lastY;
    lastX = mouseX;
    lastY = mouseY;
    const dist = Math.min(Math.hypot(dx, dy), 20);
    if (dist > 0.5) {
      const angle = Math.atan2(dy, dx);
      const ox = Math.cos(angle) * (dist / 20) * 5;
      const oy = Math.sin(angle) * (dist / 20) * 3;
      irisGroup.style.transform = `translate(${ox}px, ${oy}px)`;
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // idle involuntary blink
  function scheduleIdleBlink() {
    const delay = 2600 + Math.random() * 3200;
    setTimeout(() => {
      cursor.classList.add("blink");
      setTimeout(() => cursor.classList.remove("blink"), 130);
      scheduleIdleBlink();
    }, delay);
  }
  scheduleIdleBlink();
}
