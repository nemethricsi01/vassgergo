// ---------- lightbox ----------
const lightbox = document.getElementById("lightbox");
const lightboxMedia = document.getElementById("lightboxMedia");
const lbTitle = document.getElementById("lbTitle");
const lbMeta = document.getElementById("lbMeta");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(el) {
  const { title, meta, src, bg, wide } = el.dataset;
  lightboxMedia.style.backgroundImage = `url("${src}")`;
  lightboxMedia.style.backgroundColor = bg || "";
  lightboxMedia.classList.toggle("wide", wide === "true");
  lbTitle.textContent = title;
  lbMeta.textContent = meta;
  lightbox.classList.add("open");
}
function closeLightbox() { lightbox.classList.remove("open"); }

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-zoom]");
  if (el) openLightbox(el);
});
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

// ---------- scroll reveal ----------
// Toggles rather than firing once, so scrolling back up past a piece
// hides it again and it replays on the way back down.
const revealTargets = document.querySelectorAll("[data-reveal], .section-title");
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    entry.target.classList.toggle("in-view", entry.isIntersecting);
  });
}, { threshold: 0.15 });
revealTargets.forEach((t) => io.observe(t));

// ---------- hero parallax ----------
const heroBg = document.querySelector(".hero-bg");
const heroSection = document.querySelector(".hero");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (heroBg && heroSection && !prefersReducedMotion) {
  let ticking = false;
  function updateParallax() {
    const rect = heroSection.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const offset = Math.min(window.scrollY * 0.25, 60);
      heroBg.style.transform = `translate3d(0, ${offset}px, 0)`;
    }
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateParallax();
}

// ---------- eye cursor ----------
const cursor = document.getElementById("cursorEye");
const irisGroup = cursor.querySelector(".iris-group");
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

if (!isCoarsePointer) {
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;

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

  // the eye watches the nearest link/artwork on the page rather than just the mouse
  const lookables = Array.from(document.querySelectorAll(interestSelector));
  const LOOK_SCAN_INTERVAL = 150;
  const LOOK_FALLOFF = 1200;
  let lookTarget = null;
  let lastLookScan = 0;
  let irisOx = 0;
  let irisOy = 0;

  function findNearestLookable(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const el of lookables) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const closestX = Math.max(r.left, Math.min(x, r.right));
      const closestY = Math.max(r.top, Math.min(y, r.bottom));
      const d = Math.hypot(closestX - x, closestY - y);
      if (d < bestDist) {
        bestDist = d;
        best = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, d };
      }
    }
    return best;
  }

  function tick(now) {
    // organic lag
    curX += (mouseX - curX) * 0.22;
    curY += (mouseY - curY) * 0.22;
    cursor.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;

    if (now - lastLookScan > LOOK_SCAN_INTERVAL) {
      lastLookScan = now;
      lookTarget = findNearestLookable(curX, curY);
    }

    let targetOx = 0;
    let targetOy = 0;
    if (lookTarget) {
      const angle = Math.atan2(lookTarget.cy - curY, lookTarget.cx - curX);
      const strength = Math.max(1 - lookTarget.d / LOOK_FALLOFF, 0.3);
      targetOx = Math.cos(angle) * 8 * strength;
      targetOy = Math.sin(angle) * 5 * strength;
    }
    irisOx += (targetOx - irisOx) * 0.15;
    irisOy += (targetOy - irisOy) * 0.15;
    irisGroup.style.transform = `translate(${irisOx}px, ${irisOy}px)`;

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

// ---------- animated favicon (blinks independently of the cursor) ----------
const favicon = document.querySelector('link[rel="icon"]');
if (favicon) {
  const openHref = favicon.getAttribute("href");
  const closedHref =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60'%3E%3Cellipse cx='50' cy='30' rx='46' ry='26' fill='%23ece6db'/%3E%3Cpath d='M8,30 Q50,44 92,30' stroke='%230b0d12' stroke-width='7' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

  function scheduleFaviconBlink() {
    const delay = 2400 + Math.random() * 3800;
    setTimeout(() => {
      favicon.setAttribute("href", closedHref);
      setTimeout(() => favicon.setAttribute("href", openHref), 150);
      scheduleFaviconBlink();
    }, delay);
  }
  scheduleFaviconBlink();
}
