"use strict";

/* ─── DOM REFERENCES ─── */
const navbar = document.getElementById("navbar");
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
const backToTop = document.getElementById("backToTop");
const submitBtn = document.getElementById("submitBtn");
const formSuccess = document.getElementById("formSuccess");

// 1. HERO SLIDER

/* All slide elements and dot buttons */
const slides = Array.from(document.querySelectorAll(".slide"));
const dots = Array.from(document.querySelectorAll(".dot"));
const prevArrow = document.getElementById("prevArrow");
const nextArrow = document.getElementById("nextArrow");

let currentSlide = 0;
let autoSlideTimer = null;
const AUTO_DELAY = 5000;

/**
 * showSlide(index)
 * Removes .active from current slide, adds it to target slide,
 * updates dots, and re-triggers text animations.
 */

function showSlide(index) {
  // Wrap around: -1 → last, length → 0
  if (index < 0) index = slides.length - 1;
  if (index >= slides.length) index = 0;

  // Remove active from old slide
  slides[currentSlide].classList.remove("active");
  dots[currentSlide].classList.remove("active");

  // Set new current
  currentSlide = index;
  slides[currentSlide].classList.add("active");
  dots[currentSlide].classList.add("active");
}

/** nextSlide — advances by one, resets auto-timer */
function nextSlide() {
  showSlide(currentSlide + 1);
  resetAutoTimer();
}

/** prevSlide — goes back one, resets auto-timer */
function prevSlide() {
  showSlide(currentSlide - 1);
  resetAutoTimer();
}

/** resetAutoTimer — clears existing timer, starts fresh */
function resetAutoTimer() {
  clearInterval(autoSlideTimer);
  autoSlideTimer = setInterval(nextSlide, AUTO_DELAY);
}

// Wire up arrow buttons
prevArrow.addEventListener("click", prevSlide);
nextArrow.addEventListener("click", nextSlide);

// Wire up dot buttons
dots.forEach((dot, i) => {
  dot.addEventListener("click", () => {
    showSlide(i);
    resetAutoTimer();
  });
});

// Start auto-sliding on load
autoSlideTimer = setInterval(nextSlide, AUTO_DELAY);

// Pause slider on hover (better UX — user can read content)
const heroEl = document.getElementById("hero");
heroEl.addEventListener("mouseenter", () => clearInterval(autoSlideTimer));
heroEl.addEventListener("mouseleave", resetAutoTimer);

// Swipe support for mobile
let touchStartX = 0;
heroEl.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; }, { passive: true });
heroEl.addEventListener("touchend", e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) {        // Swipe threshold: 50px
    diff > 0 ? nextSlide() : prevSlide();
  }
});

/* 2. NAVBAR — Sticky scroll + shadow */
window.addEventListener("scroll", () => {
  // Scroll-triggered navbar shadow
  navbar.classList.toggle("scrolled", window.scrollY > 60);

  // Show / hide back-to-top button
  backToTop.classList.toggle("visible", window.scrollY > 400);

  // Highlight active nav link
  highlightActiveNavLink();
});

/* 3. HAMBURGER MOBILE MENU */
hamburger.addEventListener("click", () => {
  const isOpen = hamburger.classList.toggle("open");
  navLinks.classList.toggle("open", isOpen);
  hamburger.setAttribute("aria-expanded", isOpen);
});

// Close mobile menu when any nav link is clicked
navLinks.addEventListener("click", e => {
  if (e.target.tagName === "A") {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
  }
});

/*  4. ACTIVE NAV LINK HIGHLIGHTING (on scroll) */
function highlightActiveNavLink() {
  const sections = document.querySelectorAll("section[id]");
  const scrollY = window.scrollY + navbar.offsetHeight + 20;

  sections.forEach(section => {
    const top = section.offsetTop;
    const h = section.offsetHeight;
    const id = section.getAttribute("id");
    const link = navLinks.querySelector(`a[href="#${id}"]`);
    if (link) {
      link.classList.toggle("active", scrollY >= top && scrollY < top + h);
    }
  });
}

/* 5. SMOOTH SCROLL (anchor links with navbar offset) */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    const id = this.getAttribute("href");
    if (id === "#") return;
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
});

/* 6. SCROLL-TRIGGERED REVEAL ANIMATIONS (Intersection Observer) */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target); // Only animate once
    }
  });
}, {
  threshold: 0.1,
  rootMargin: "0px 0px -40px 0px"
});

document.querySelectorAll(".animate-on-scroll").forEach(el => revealObserver.observe(el));

/* 7. STAGGER ANIMATION — Grid children appear one by one */
function applyStagger(containerSelector, childSelector, stepMs = 70) {
  document.querySelectorAll(containerSelector).forEach(container => {
    container.querySelectorAll(childSelector).forEach((child, i) => {
      child.style.transitionDelay = `${i * stepMs}ms`;
    });
  });
}

applyStagger(".services-grid", ".service-card", 60);
applyStagger(".fleet-grid", ".fleet-card", 60);
applyStagger(".tech-grid", ".tech-card", 100);
applyStagger(".clients-grid", ".client-logo", 50);
applyStagger(".about-cards", ".about-card", 80);

/* 8. COUNTER ANIMATION (stats bar) */
function animateCounter(el) {
  const target = parseInt(el.getAttribute("data-count"), 10);
  const stepMs = 25;
  const steps = 2000 / stepMs;
  const increment = target / steps;
  let current = 0;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      el.textContent = target;
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current);
    }
  }, stepMs);
}

/* Trigger counters when stats bar enters viewport */
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll("[data-count]").forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const statsBar = document.getElementById("stats-bar");
if (statsBar) counterObserver.observe(statsBar);

/* 9. BACK TO TOP */
backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* 10. CONTACT FORM with validation + simulated submission */
// function handleFormSubmit() {
//   const nameEl    = document.getElementById("name");
//   const phoneEl   = document.getElementById("phone");
//   const messageEl = document.getElementById("message");

//   const name    = nameEl.value.trim();
//   const phone   = phoneEl.value.trim();
//   const message = messageEl.value.trim();

//   // Validate fields
//   if (!name) { markError(nameEl, "Please enter your name."); return; }
//   if (!phone || phone.replace(/\D/g,"").length < 10) {
//     markError(phoneEl, "Please enter a valid phone number."); return;
//   }
//   if (!message) { markError(messageEl, "Please enter a message."); return; }

//   // Show loading state
//   submitBtn.disabled = true;
//   submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

//   // Simulate API call with setTimeout (replace with real fetch in production)
//   setTimeout(() => {
//     formSuccess.classList.remove("hidden");
//     nameEl.value = phoneEl.value = messageEl.value = "";

//     submitBtn.innerHTML = '<i class="fas fa-check"></i> Sent!';
//     submitBtn.style.background = "#00a050";
//     submitBtn.style.borderColor = "#00a050";

//     // Reset button after 4 seconds
//     setTimeout(() => {
//       submitBtn.disabled = false;
//       submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
//       submitBtn.style.background = "";
//       submitBtn.style.borderColor = "";
//     }, 4000);
//   }, 1200);
// }


function handleFormSubmit() {
  const nameEl = document.getElementById("name");
  const phoneEl = document.getElementById("phone");
  const messageEl = document.getElementById("message");

  const name = nameEl.value.trim();
  const phone = phoneEl.value.trim();
  const message = messageEl.value.trim();

  if (!name) {
    markError(nameEl, "Please enter your name.");
    showToast("Please enter your name.", "error");
    return;
  }
  if (!phone || phone.replace(/\D/g, "").length < 10) {
    markError(phoneEl, "Please enter a valid phone number.");
    showToast("Please enter a valid 10-digit phone number.", "error");
    return;
  }
  if (!message) {
    markError(messageEl, "Please enter a message.");
    showToast("Please write a message before sending.", "error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

  setTimeout(() => {
    nameEl.value = phoneEl.value = messageEl.value = "";

    submitBtn.innerHTML = '<i class="fas fa-check"></i> Sent!';
    submitBtn.style.background = "#00a050";
    submitBtn.style.borderColor = "#00a050";

    showToast("Thank you! We'll get back to you within 24 hours. ✨");

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
      submitBtn.style.background = "";
      submitBtn.style.borderColor = "";
    }, 4000);
  }, 1200);
}



/* Mark field as invalid with red border, auto-clear on input */
function markError(inputEl, msg) {
  inputEl.style.borderColor = "#e74c3c";
  inputEl.style.boxShadow = "0 0 0 3px rgba(231,76,60,0.12)";
  inputEl.focus();
  console.warn("Form validation:", msg);

  inputEl.addEventListener("input", function clearErr() {
    inputEl.style.borderColor = "";
    inputEl.style.boxShadow = "";
    inputEl.removeEventListener("input", clearErr);
  });
}

/* Expose for inline onclick in HTML */
window.handleFormSubmit = handleFormSubmit;

/* 11. IMAGE FALLBACK — hero slides */
slides.forEach((slide, i) => {
  const bgUrl = slide.style.backgroundImage.replace(/url\(['"]?|['"]?\)/g, "");
  if (bgUrl) {
    const img = new Image();
    img.src = bgUrl;
    const fallbacks = [
      "linear-gradient(135deg, #0a1628 0%, #1a2a4a 100%)",
      "linear-gradient(135deg, #0f1e38 0%, #1e3060 100%)",
      "linear-gradient(135deg, #0a1628 0%, #0d2040 100%)",
      "linear-gradient(135deg, #060e1a 0%, #0a1628 100%)"
    ];
    img.onerror = () => {
      slide.style.backgroundImage = fallbacks[i % fallbacks.length];
    };
  }
});

/* INIT — Run checks on DOMContentLoaded */
document.addEventListener("DOMContentLoaded", () => {
  // Sync navbar state if page loads mid-scroll (e.g. browser refresh)
  if (window.scrollY > 60) navbar.classList.add("scrolled");

  // Trigger initial active link check
  highlightActiveNavLink();

  console.log("Imperia Travels (White Theme) — Initialized ✓");
  console.log(`Slider: ${slides.length} slides, auto-advancing every ${AUTO_DELAY / 1000}s`);
});


/* ─── TOAST NOTIFICATION ─── */
function showToast(message, type = "success", duration = 3500) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toastMsg");
  const toastIcon = document.getElementById("toastIcon");

  toastMsg.textContent = message;
  toast.className = "toast"; // reset classes

  if (type === "error") {
    toast.classList.add("error");
    toastIcon.className = "fas fa-exclamation-circle";
  } else {
    toastIcon.className = "fas fa-check-circle";
  }

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}